import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/auth";

async function getUserId(req: NextRequest): Promise<string | null> {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    try { const p = await decrypt(auth.slice(7)); return p.userId; } catch { return null; }
  }
  return null;
}

export async function POST(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { date, totalScreenMinutes, apps, lateNightUsage, estimatedSleepStart } = body;

  await prisma.appUsageLog.upsert({
    where: { userId_date: { userId, date } } as any,
    create: {
      userId, date,
      totalScreenMinutes: totalScreenMinutes ?? 0,
      appsJson: JSON.stringify(apps ?? []),
      lateNightUsage: lateNightUsage ?? false,
      estimatedSleepStart: estimatedSleepStart ?? null,
    },
    update: {
      totalScreenMinutes: totalScreenMinutes ?? 0,
      appsJson: JSON.stringify(apps ?? []),
      lateNightUsage: lateNightUsage ?? false,
      estimatedSleepStart: estimatedSleepStart ?? null,
    },
  });

  return NextResponse.json({ success: true });
}

export async function GET(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const logs = await prisma.appUsageLog.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: 7,
  });

  return NextResponse.json({
    success: true,
    logs: logs.map(l => ({ ...l, apps: JSON.parse(l.appsJson) })),
  });
}
