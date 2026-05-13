import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "INSTITUTE_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const institute = await prisma.institute.findUnique({
      where: { id: session.instituteId },
      select: { name: true }
    });

    const alerts = await prisma.aIAlert.findMany({
      where: {
        student: { instituteId: session.instituteId }
      },
      include: {
        student: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const students = await prisma.studentProfile.findMany({
      where: { instituteId: session.instituteId },
      select: {
        id: true,
        name: true,
        rollNumber: true,
        department: true,
        year: true,
        user: { select: { email: true } }
      }
    });

    const formattedAlerts = alerts.map(alert => {
      // Calculate how long ago the alert was generated
      const diffInMs = new Date().getTime() - alert.createdAt.getTime();
      const diffInMins = Math.floor(diffInMs / 60000);
      const timestamp = diffInMins < 60 
        ? `${diffInMins} mins ago` 
        : diffInMins < 1440 ? `${Math.floor(diffInMins / 60)} hours ago` : `${Math.floor(diffInMins / 1440)} days ago`;

      return {
        id: alert.id,
        // Mocking STU-ID for privacy
        studentId: `STU-${alert.studentId.substring(0, 4).toUpperCase()}`,
        department: alert.student.department,
        year: alert.student.year,
        riskLevel: alert.riskLevel,
        aiSummary: alert.aiExplanation,
        timestamp
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        instituteName: institute?.name || "Institute",
        alerts: formattedAlerts,
        registeredStudents: students,
        stats: {
          totalMonitored: students.length,
          activeAlerts: alerts.length
        }
      }
    });
  } catch (error) {
    console.error("Institute Alerts API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
