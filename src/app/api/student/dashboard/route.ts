import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: {
        studentProfile: {
          include: {
            dailyLogs: {
              orderBy: { logDate: "asc" },
              take: 7
            }
          }
        }
      }
    });

    if (!user || !user.studentProfile) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    // Format data for the dashboard charts
    const formattedLogs = user.studentProfile.dailyLogs.map(log => {
      const dayStr = log.logDate.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        day: dayStr,
        focus: log.focusScore,
        energy: log.sleepHours * 10, // Mock calculation for chart
        hours: log.sleepHours,
        screenTime: log.screenTime,
        emotional: log.emotionalState
      };
    });

    // Mock app usage data (could be added to DB later)
    const appUsageData = [
      { name: "VS Code", value: 45, color: "#2563eb" },
      { name: "Chrome", value: 30, color: "#60a5fa" },
      { name: "Notion", value: 15, color: "#93c5fd" },
      { name: "Discord", value: 10, color: "#cbd5e1" },
    ];

    // Calculate averages
    const avgSleep = formattedLogs.reduce((acc, curr) => acc + curr.hours, 0) / (formattedLogs.length || 1);
    const avgFocus = formattedLogs.reduce((acc, curr) => acc + curr.focus, 0) / (formattedLogs.length || 1);

    const institute = user.instituteId
      ? await prisma.institute.findUnique({ where: { id: user.instituteId }, select: { name: true } })
      : null;

    return NextResponse.json({
      success: true,
      data: {
        user: { email: user.email, ...user.studentProfile },
        instituteName: institute?.name || null,
        productivityData: formattedLogs,
        sleepData: formattedLogs,
        appUsageData,
        metrics: {
          avgSleep: avgSleep.toFixed(1),
          avgFocus: avgFocus.toFixed(0)
        }
      }
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
