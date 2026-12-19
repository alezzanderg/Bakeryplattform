"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLocale, useT } from "@/lib/i18n/client";

export function TrialBanner({ endsAt }: { endsAt: string }) {
  const t = useT();
  const locale = useLocale();
  if (usePathname() === "/dashboard/billing") return null;

  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(
    new Date(endsAt),
  );
  return (
    <p className="mx-auto mt-5 flex w-full max-w-6xl flex-wrap justify-between gap-x-4 gap-y-1 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
      <span suppressHydrationWarning>
        {t("Tu prueba gratis termina el {date}.", { date })}
      </span>
      <Link href="/dashboard/billing" className="font-semibold underline underline-offset-4">
        {t("Ver suscripción")}
      </Link>
    </p>
  );
}
