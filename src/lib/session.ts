import { cookies } from "next/headers";
import { decrypt } from "./auth";

export async function getSession() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;
  if (!sessionToken) return null;
  try {
    return await decrypt(sessionToken);
  } catch {
    return null;
  }
}
