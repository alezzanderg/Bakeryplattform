import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth/server";

const authMiddleware = auth.middleware({ loginUrl: "/login" });

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Neon Auth handler (login, signup, callbacks…).
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Stripe no tiene sesión: el webhook valida su propia firma.
  if (pathname === "/api/stripe/webhook") {
    return NextResponse.next();
  }

  // Server Actions POST to dashboard routes with this header. The auth
  // middleware was redirecting them to /login, breaking form submissions.
  // The header is client-controlled, so never skip auth for /api routes:
  // Server Actions only POST to page routes. Each action/layout must still
  // validate the session itself (this check is only optimistic).
  if (
    request.method === "POST" &&
    request.headers.has("next-action") &&
    !pathname.startsWith("/api/")
  ) {
    return NextResponse.next();
  }

  return authMiddleware(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
