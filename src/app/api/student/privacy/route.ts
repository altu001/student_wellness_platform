import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { settings } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: { studentProfile: true }
    });

    if (!user || !user.studentProfile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update the privacy settings string (since it's SQLite, we store JSON as string)
    await prisma.studentProfile.update({
      where: { id: user.studentProfile.id },
      data: {
        privacySettings: JSON.stringify(settings)
      }
    });

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Privacy update error:", error);
    return NextResponse.json({ success: false, error: "Failed to update privacy settings" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: { studentProfile: true }
    });

    if (!user || !user.studentProfile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const settingsStr = user.studentProfile.privacySettings;
    const settings = settingsStr ? JSON.parse(settingsStr) : {};

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to get settings" }, { status: 500 });
  }
}
