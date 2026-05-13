import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

const DEPARTMENTS = ["Computer Science", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const NAMES = ["Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah", "Ian", "Jane", "Kevin", "Laura", "Mike", "Nina", "Oscar", "Paul", "Quinn", "Rachel", "Sam", "Tina", "Uma", "Victor", "Wendy", "Xander", "Yara", "Zack"];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(array: any[]) {
  return array[randomInt(0, array.length - 1)];
}

async function main() {
  console.log("Starting seed script...");

  // 1. Ensure an Institute exists
  let institute = await prisma.institute.findFirst();
  if (!institute) {
    institute = await prisma.institute.create({
      data: {
        name: "Global Institute of Technology",
        email: "admin@git.edu",
      }
    });
    console.log("Created Institute:", institute.name);
  }

  // 2. Hash a common password
  const passwordHash = await bcrypt.hash("password123", 10);

  // 3. Generate 50 Students
  for (let i = 1; i <= 50; i++) {
    const firstName = randomItem(NAMES);
    const lastName = randomItem(NAMES) + "son";
    const name = `${firstName} ${lastName}`;
    const email = `student${i}_${crypto.randomBytes(4).toString('hex')}@git.edu`;
    const department = randomItem(DEPARTMENTS);
    const year = randomItem(YEARS);
    const rollNumber = `ROLL-${1000 + i}`;

    // Determine digital behavior type
    const isAtRisk = Math.random() < 0.2; // 20% are at risk
    
    // Set parameters based on risk
    const attendancePct = isAtRisk ? randomInt(40, 70) : randomInt(75, 100);
    const academicScore = isAtRisk ? randomInt(35, 65) : randomInt(70, 98);
    const screenTimeMins = isAtRisk ? randomInt(300, 600) : randomInt(120, 240); // 5-10 hours vs 2-4 hours
    const sleepHours = isAtRisk ? randomInt(4, 6) : randomInt(7, 9);
    const focusScore = isAtRisk ? randomInt(30, 60) : randomInt(65, 95);

    // Create User & Profile
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "STUDENT",
        name,
        instituteId: institute.id,
        studentProfile: {
          create: {
            instituteId: institute.id,
            department,
            year,
            rollNumber,
            name,
            consentGiven: true,
            attendancePct,
            academicScore,
            privacySettings: JSON.stringify({ shareAttendance: true, shareAppUsage: true, allowAIAnalysis: true })
          }
        },
        userConsent: {
          create: {
            consentNotifications: true,
            consentAppUsage: true,
            consentSleepTracking: true,
            consentLocation: false,
            consentAcademicData: true,
            privacyLevel: "FULL",
            onboardingCompleted: true,
            completedAt: new Date()
          }
        }
      },
      include: {
        studentProfile: true
      }
    });

    const studentProfileId = user.studentProfile!.id;

    // Create DailyLog
    await prisma.dailyLog.create({
      data: {
        studentId: studentProfileId,
        sleepHours,
        screenTime: screenTimeMins / 60,
        focusScore,
        emotionalState: isAtRisk ? "Stressed" : "Calm",
      }
    });

    // Create AppUsageLog
    // Break down screen time into categories
    let gamingTime = 0, socialTime = 0, eduTime = 0, chatTime = 0;
    
    if (isAtRisk) {
      socialTime = Math.floor(screenTimeMins * 0.4);
      gamingTime = Math.floor(screenTimeMins * 0.3);
      chatTime = Math.floor(screenTimeMins * 0.2);
      eduTime = Math.floor(screenTimeMins * 0.1);
    } else {
      socialTime = Math.floor(screenTimeMins * 0.2);
      gamingTime = Math.floor(screenTimeMins * 0.1);
      chatTime = Math.floor(screenTimeMins * 0.2);
      eduTime = Math.floor(screenTimeMins * 0.5);
    }

    const appsData = [
      { packageName: "com.instagram.android", label: "Instagram", category: "Social", usageMinutes: socialTime },
      { packageName: "com.whatsapp", label: "WhatsApp", category: "Chatting", usageMinutes: chatTime },
      { packageName: "com.google.android.youtube", label: "YouTube", category: "Entertainment", usageMinutes: gamingTime }, // treating yt as gaming/ent
      { packageName: "com.coursera.android", label: "Coursera", category: "Education", usageMinutes: eduTime },
    ];

    await prisma.appUsageLog.create({
      data: {
        userId: user.id,
        date: new Date().toISOString().split('T')[0],
        totalScreenMinutes: screenTimeMins,
        appsJson: JSON.stringify(appsData),
        lateNightUsage: isAtRisk
      }
    });

    // Generate Alert if At Risk
    if (screenTimeMins > 300 && attendancePct < 75) {
      await prisma.aIAlert.create({
        data: {
          studentId: studentProfileId,
          riskLevel: "CRITICAL",
          alertMessage: `High Digital Burnout & Low Attendance: ${name}`,
          aiExplanation: `Student is showing critical signs of disengagement. Screen time averages ${(screenTimeMins/60).toFixed(1)}h/day (heavily social/gaming). Concurrently, attendance has dropped to ${attendancePct}%. Immediate intervention recommended.`,
        }
      });
    }

    console.log(`Created Student ${i}/50: ${name} (${isAtRisk ? 'At Risk' : 'Normal'})`);
  }

  console.log("Database seeded successfully with 50 students.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
