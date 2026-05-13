import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();
    if (!session || session.role !== "INSTITUTE_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Fetch students that have given consent & have their privacy toggles set to allow AI analysis
    const students = await prisma.studentProfile.findMany({
      where: {
        instituteId: session.instituteId,
        consentGiven: true
      },
      include: {
        dailyLogs: {
          orderBy: { logDate: "desc" },
          take: 7, // Take last 7 days
        },
      },
    });

    let newAlertsCount = 0;

    // 2. Loop through each student and send their data to the AI microservice
    for (const student of students) {
      if (student.dailyLogs.length === 0) continue;

      // Calculate averages from the logs for the microservice
      const totalSleep = student.dailyLogs.reduce((acc, log) => acc + log.sleepHours, 0);
      const totalScreen = student.dailyLogs.reduce((acc, log) => acc + log.screenTime, 0);
      const totalFocus = student.dailyLogs.reduce((acc, log) => acc + log.focusScore, 0);
      const count = student.dailyLogs.length;

      const payload = {
        student_id: student.id,
        department: student.department,
        year: student.year,
        logs: [
          {
            sleep_hours: totalSleep / count,
            screen_time: totalScreen / count,
            focus_score: totalFocus / count,
            emotional_state: student.dailyLogs[0].emotionalState // most recent
          }
        ]
      };

      try {
        const aiResponse = await fetch("http://127.0.0.1:8000/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!aiResponse.ok) {
          console.error(`AI Microservice error for student ${student.id}: ${aiResponse.statusText}`);
          continue;
        }

        const analysis = await aiResponse.json();

        // 3. If risk level is not LOW, save a new AIAlert
        if (analysis.risk_level && analysis.risk_level !== "LOW") {
          await prisma.aIAlert.create({
            data: {
              studentId: student.id,
              riskLevel: analysis.risk_level,
              alertMessage: analysis.alert_message,
              aiExplanation: analysis.ai_explanation,
            },
          });
          newAlertsCount++;
        }
      } catch (aiErr) {
        console.error(`Failed to reach AI microservice for ${student.id}:`, aiErr);
      }
    }

    return NextResponse.json({ success: true, newAlertsGenerated: newAlertsCount });
  } catch (error) {
    console.error("Trigger Analysis Error:", error);
    return NextResponse.json({ error: "Failed to trigger analysis" }, { status: 500 });
  }
}
