import { type NextRequest, NextResponse } from "next/server";

import { billingConfig } from "@/config/site";
import { isReferralCode, REFERRAL_COOKIE } from "@/lib/billing/referrals";

/** Enlace de referido: recuerda el código y lleva al registro. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = (await params).code.toLowerCase();
  const response = NextResponse.redirect(new URL("/signup", request.url));
  if (isReferralCode(code)) {
    response.cookies.set(REFERRAL_COOKIE, code, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: billingConfig.referralCookieDays * 24 * 60 * 60,
    });
  }
  return response;
}
