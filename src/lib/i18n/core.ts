import { en, type MessageKey } from "./en";

export type { MessageKey };

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

export type Params = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: Params) => string;

/**
 * El texto en español es la clave; `en.ts` contiene su traducción. Como
 * `MessageKey` sale de ese diccionario, un texto sin traducir no compila.
 */
export function createTranslator(locale: Locale): Translate {
  return (key, params) => {
    const text: string = locale === "en" ? en[key] : key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  };
}
