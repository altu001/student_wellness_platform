import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

async function generateAIReport(student: any, daily: any, usage: any) {
  const attendance = student.attendancePct || 100;
  const marks = student.academicScore || 100;
  const sleep = daily?.sleepHours || 7;
  const focus = daily?.focusScore || 70;
  
  let socialTime = 0;
  let gamingTime = 0;
  let eduTime = 0;
  let chatTime = 0;

  if (usage && usage.appsJson) {
    try {
      const apps = JSON.parse(usage.appsJson);
      for (const a of apps) {
        if (a.category === "Social") socialTime += a.usageMinutes;
        if (a.category === "Entertainment" || a.category === "Gaming") gamingTime += a.usageMinutes;
        if (a.category === "Education") eduTime += a.usageMinutes;
        if (a.category === "Chatting") chatTime += a.usageMinutes;
      }
    } catch(e){}
  }

  const totalScreenMins = socialTime + gamingTime + eduTime + chatTime;
  const screenHours = (totalScreenMins / 60).toFixed(1);

  let state = "Productive";
  let risk = "Low";
  
  if (sleep < 6 || attendance < 75 || marks < 65 || totalScreenMins > 300) {
    state = "Stressed / Non-productive";
    risk = "High";
  }

  // Generate natural language
  let report = `Hi ${student.name.split(" ")[0]}! I'm Synapse AI 🧠.\nI've analyzed your digital footprint and here is your personalized report.\n\n`;
  report += `📊 **Your Snapshot:**\n`;
  report += `- **Digital State:** ${state}\n`;
  report += `- **Screen Time:** ${screenHours}h today\n`;
  report += `- **Sleep:** ${sleep}h avg\n`;
  report += `- **Academic Performance:** ${marks}%\n`;
  report += `- **Attendance:** ${attendance}%\n\n`;

  report += `🔍 **Deep Analysis:**\n`;
  if (state === "Stressed / Non-productive") {
    report += `I noticed your screen time is quite high, primarily driven by `;
    if (socialTime > gamingTime) report += `Social Media (${(socialTime/60).toFixed(1)}h). `;
    else report += `Gaming & Entertainment (${(gamingTime/60).toFixed(1)}h). `;
    report += `\nThis correlates with your current academic score (${marks}%) and lower attendance. Lack of sleep (${sleep}h) is also impacting your focus.\n\n`;
    report += `💡 **Recommendations:**\n`;
    report += `1. **App Lock:** Try putting app limits on Instagram/YouTube after 10 PM. This will increase deep sleep by an estimated 1.5 hours.\n`;
    report += `2. **Study Mode:** Switch your phone to 'Do Not Disturb' during the day. Your education app usage is currently low (${(eduTime/60).toFixed(1)}h).\n`;
  } else {
    report += `You are doing exceptionally well! Your focus score is high (${focus}%), and you are getting adequate sleep.\n\n`;
    report += `💡 **Recommendations:**\n`;
    report += `Keep maintaining this balance. Your education app usage is healthy, and your attendance is great. You're on track to improve your academic scores even further.\n`;
  }

  report += `\nWhat specific habit would you like to work on today?`;

  return report;
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const student = await prisma.studentProfile.findUnique({
      where: { userId: session.userId }
    });

    if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const daily = await prisma.dailyLog.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: "desc" }
    });

    const usage = await prisma.appUsageLog.findFirst({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" }
    });

    const reportText = await generateAIReport(student, daily, usage);

    return NextResponse.json({ success: true, report: reportText });

  } catch (error) {
    console.error("AI Agent API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message } = await req.json();

    // Very basic rule-based response for chat
    let reply = "I'm still learning! But based on your metrics, I'd suggest starting by optimizing your sleep schedule and limiting social media apps at night.";
    
    if (message.toLowerCase().includes("sleep")) {
      reply = "To improve your sleep, I highly recommend stopping all gaming and social media apps at least 1 hour before bed. The blue light is currently reducing your sleep depth.";
    } else if (message.toLowerCase().includes("study") || message.toLowerCase().includes("marks")) {
      reply = "Your academic score has room for improvement. I noticed you don't use education apps much. Try replacing 30 mins of social media with Coursera or reading apps. I can help set a focus timer!";
    } else if (message.toLowerCase().includes("attendance")) {
      reply = "Attending classes regularly is heavily correlated with higher focus and marks. Try setting a strict morning alarm and putting your phone out of reach at night.";
    }

    return NextResponse.json({ success: true, reply });

  } catch (error) {
    console.error("AI Agent API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
