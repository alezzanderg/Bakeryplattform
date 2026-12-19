"use client";

import { useTransition } from "react";

import { setLocale } from "@/lib/i18n/actions";
import { useLocale } from "@/lib/i18n/client";
import { LOCALES } from "@/lib/i18n/core";
import { cn } from "@/lib/utils";

const NAMES = { es: "Español", en: "English" } as const;

export function LanguageSwitcher({ className }: { className?: string }) {
  const current = useLocale();
  const [pending, startTransition] = useTransition();

  return (
    <div
      className={cn("flex rounded-full bg-card/70 p-0.5", className)}
      role="group"
      aria-label="Idioma / Language"
    >
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={NAMES[locale]}
          aria-pressed={locale === current}
          disabled={pending}
          onClick={() => startTransition(() => setLocale(locale))}
          className={cn(
            "h-7 min-w-9 rounded-full px-2 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            locale === current
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
