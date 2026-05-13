import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/auth";
import { cookies } from "next/headers";

async function getUserId(req: NextRequest): Promise<string | null> {
  // Try Bearer token (mobile)
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    try {
      const payload = await decrypt(auth.slice(7));
      return payload.userId;
    } catch { return null; }
  }
  // Try session cookie (web)
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (session) {
    try {
      const payload = await decrypt(session);
      return payload.userId;
    } catch { return null; }
  }
  return null;
}

export async function GET(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const consent = await prisma.userConsent.findUnique({ where: { userId } });
  return NextResponse.json({ success: true, consent: consent ?? null });
}

export async function POST(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  const consent = await prisma.userConsent.upsert({
    where: { userId },
    create: { userId, ...body, completedAt: body.onboardingCompleted ? new Date() : null },
    update: { ...body, completedAt: body.onboardingCompleted ? new Date() : undefined },
  });

  return NextResponse.json({ success: true, consent });
}
