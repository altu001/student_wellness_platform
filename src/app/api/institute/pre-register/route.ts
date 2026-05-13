import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "INSTITUTE_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const students = Array.isArray(body) ? body : [body];

    let registeredCount = 0;

    for (const student of students) {
      if (!student.email) continue;
      
      const existing = await prisma.preRegisteredStudent.findUnique({
        where: { email: student.email }
      });

      if (!existing) {
        await prisma.preRegisteredStudent.create({
          data: {
            instituteId: session.instituteId,
            email: student.email,
            name: student.name || null,
            rollNumber: student.rollNumber || null
          }
        });
        registeredCount++;
      }
    }

    return NextResponse.json({ success: true, count: registeredCount });
  } catch (error) {
    console.error("Pre-register API Error:", error);
    return NextResponse.json({ success: false, error: "Failed to pre-register students" }, { status: 500 });
  }
}
