"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, encrypt } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function registerInstitute(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) return { error: "Missing fields" };

  try {
    const existing = await prisma.institute.findUnique({ where: { email } });
    if (existing) return { error: "Institute with this email already exists" };

    const pwdHash = await hashPassword(password);

    const institute = await prisma.institute.create({
      data: {
        name,
        email,
        users: {
          create: {
            email,
            passwordHash: pwdHash,
            role: "INSTITUTE_ADMIN"
          }
        }
      },
      include: {
        users: true
      }
    });

    const user = institute.users[0];
    const sessionToken = await encrypt({ id: user.id, role: user.role, instituteId: institute.id });
    const cookieStore = await cookies();
    cookieStore.set("session", sessionToken, { httpOnly: true, secure: true, maxAge: 60 * 60 * 24 });
  } catch (e) {
    return { error: "Failed to register institute" };
  }

  redirect("/institute");
}

export async function loginInstitute(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) return { error: "Missing fields" };

  const user = await prisma.user.findFirst({
    where: { email, role: "INSTITUTE_ADMIN" }
  });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Invalid credentials" };
  }

  const sessionToken = await encrypt({ id: user.id, role: user.role, instituteId: user.instituteId });
  const cookieStore = await cookies();
  cookieStore.set("session", sessionToken, { httpOnly: true, secure: true, maxAge: 60 * 60 * 24 });

  redirect("/institute");
}

export async function registerStudent(formData: FormData) {
  const email = formData.get("email") as string;
  const instituteId = formData.get("instituteId") as string;
  const password = formData.get("password") as string;

  if (!email || !instituteId || !password) return { error: "Missing fields" };

  // 1. Verify pre-registration
  const preReg = await prisma.preRegisteredStudent.findFirst({
    where: { email, instituteId }
  });

  if (!preReg) {
    return { error: "This email is not authorized for this institute. Please contact your institute." };
  }

  if (preReg.isRegistered) {
    return { error: "Student already registered" };
  }

  try {
    const pwdHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: pwdHash,
        role: "STUDENT",
        instituteId,
        studentProfile: {
          create: {
            instituteId,
            name: preReg.name,
            rollNumber: preReg.rollNumber,
          }
        }
      }
    });

    await prisma.preRegisteredStudent.update({
      where: { id: preReg.id },
      data: { isRegistered: true }
    });

    const sessionToken = await encrypt({ id: user.id, role: user.role, instituteId });
    const cookieStore = await cookies();
    cookieStore.set("session", sessionToken, { httpOnly: true, secure: true, maxAge: 60 * 60 * 24 });
  } catch (e) {
    return { error: "Failed to register student" };
  }

  redirect("/student");
}

export async function loginStudent(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) return { error: "Missing fields" };

  const user = await prisma.user.findFirst({
    where: { email, role: "STUDENT" }
  });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Invalid credentials" };
  }

  const sessionToken = await encrypt({ id: user.id, role: user.role, instituteId: user.instituteId });
  const cookieStore = await cookies();
  cookieStore.set("session", sessionToken, { httpOnly: true, secure: true, maxAge: 60 * 60 * 24 });

  redirect("/student");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
  redirect("/");
}
