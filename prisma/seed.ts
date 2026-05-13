import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");
  
  const pwdHash = await bcrypt.hash("password123", 10);

  // Create mock Institute
  const institute = await prisma.institute.create({
    data: {
      name: "Tech University",
      address: "123 Tech Campus, Silicon Valley",
      email: "admin@tech.edu",
      users: {
        create: {
          email: "admin@tech.edu",
          passwordHash: pwdHash,
          role: "INSTITUTE_ADMIN"
        }
      }
    }
  });

  // Pre-register some students for this institute
  await prisma.preRegisteredStudent.createMany({
    data: [
      {
        instituteId: institute.id,
        email: "alex@tech.edu",
        name: "Alex Johnson",
        rollNumber: "CS-2024-001"
      },
      {
        instituteId: institute.id,
        email: "sarah@tech.edu",
        name: "Sarah Williams",
        rollNumber: "ME-2024-042"
      }
    ]
  });

  // Create an actual registered student who "claimed" their pre-registration
  const studentUser = await prisma.user.create({
    data: {
      email: "alex@tech.edu",
      passwordHash: pwdHash,
      role: "STUDENT",
      instituteId: institute.id,
      studentProfile: {
        create: {
          instituteId: institute.id,
          department: "Computer Science",
          year: "Junior",
          name: "Alex Johnson",
          rollNumber: "CS-2024-001",
          consentGiven: true,
          privacySettings: JSON.stringify({ shareAttendance: true, shareAppUsage: true, allowAIAnalysis: true })
        }
      }
    },
    include: {
      studentProfile: true
    }
  });

  // Update the pre-registered row to show it was claimed
  await prisma.preRegisteredStudent.update({
    where: { email: "alex@tech.edu" },
    data: { isRegistered: true }
  });

  const studentProfileId = studentUser.studentProfile!.id;

  // Create mock daily logs for the past 7 days
  const today = new Date();
  const logsData = [
    { daysAgo: 6, sleep: 6.5, focus: 75, screenTime: 5.0, emotional: "Neutral" },
    { daysAgo: 5, sleep: 7.2, focus: 82, screenTime: 4.5, emotional: "Good" },
    { daysAgo: 4, sleep: 5.5, focus: 65, screenTime: 6.2, emotional: "Stressed" },
    { daysAgo: 3, sleep: 8.0, focus: 90, screenTime: 4.0, emotional: "Excellent" },
    { daysAgo: 2, sleep: 7.5, focus: 85, screenTime: 4.2, emotional: "Good" },
    { daysAgo: 1, sleep: 9.0, focus: 40, screenTime: 8.0, emotional: "Relaxed" },
    { daysAgo: 0, sleep: 8.5, focus: 50, screenTime: 7.5, emotional: "Relaxed" },
  ];

  for (const data of logsData) {
    const logDate = new Date(today);
    logDate.setDate(today.getDate() - data.daysAgo);
    
    await prisma.dailyLog.create({
      data: {
        studentId: studentProfileId,
        logDate: logDate,
        sleepHours: data.sleep,
        focusScore: data.focus,
        screenTime: data.screenTime,
        emotionalState: data.emotional
      }
    });
  }

  // Create mock AI Alerts
  await prisma.aIAlert.createMany({
    data: [
      {
        studentId: studentProfileId,
        riskLevel: "CRITICAL",
        alertMessage: "High probability of severe burnout.",
        aiExplanation: "Multiple negative patterns detected: 15% drop in attendance over 2 weeks, correlated with consecutive nights of <4h estimated sleep."
      },
      {
        studentId: studentProfileId,
        riskLevel: "HIGH",
        alertMessage: "Academic decline alert.",
        aiExplanation: "Midterm scores dropped by 2 grades compared to historical baseline. Associated with elevated isolation metrics."
      }
    ]
  });

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
