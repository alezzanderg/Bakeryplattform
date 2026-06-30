import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth/server";

const authMiddleware = auth.middleware({ loginUrl: "/login" });

export default async function proxy(request: NextRequest) {
  // Server Actions POST to dashboard routes with this header. The auth
  // middleware was redirecting them to /login, breaking form submissions.
  if (request.method === "POST" && request.headers.has("next-action")) {
    return NextResponse.next();
  }

  // Neon Auth handler (login, signup, callbacks…).
  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  return authMiddleware(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
