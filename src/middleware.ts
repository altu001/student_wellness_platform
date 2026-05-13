import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decrypt } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get("session")?.value;
  
  // Protect /student and /institute routes
  if (request.nextUrl.pathname.startsWith("/student") || request.nextUrl.pathname.startsWith("/institute")) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    try {
      const parsed = await decrypt(sessionCookie);
      
      // Role checks
      if (request.nextUrl.pathname.startsWith("/student") && parsed.role !== "STUDENT") {
        return NextResponse.redirect(new URL("/institute", request.url));
      }
      if (request.nextUrl.pathname.startsWith("/institute") && parsed.role !== "INSTITUTE_ADMIN") {
        return NextResponse.redirect(new URL("/student", request.url));
      }
      
    } catch (e) {
      // Invalid token
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/institute/:path*"],
};
