import { cookies, headers } from "next/headers";

import { createTranslator, isLocale, LOCALE_COOKIE, type Locale } from "./core";

/** Idioma elegido (cookie) o, en su defecto, el preferido del navegador. */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const accepted = (await headers()).get("accept-language") ?? "";
  for (const part of accepted.split(",")) {
    const language = part.trim().slice(0, 2).toLowerCase();
    if (isLocale(language)) return language;
  }
  return "es";
}

export async function getT() {
  return createTranslator(await getLocale());
}
