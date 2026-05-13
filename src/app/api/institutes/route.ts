import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const institutes = await prisma.institute.findMany({
      select: { id: true, name: true }
    });
    return NextResponse.json({ success: true, institutes });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to load institutes" }, { status: 500 });
  }
}
