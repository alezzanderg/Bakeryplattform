/**
 * Formatea un teléfono al estilo de EE. UU.: (xxx) xxx-xxxx.
 * Acepta cualquier entrada; usa los últimos 10 dígitos. Si no hay 10 dígitos,
 * devuelve el valor original recortado.
 */
export function formatUsPhone(input: string | null | undefined): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");
  const ten = digits.slice(-10);
  if (ten.length !== 10) return input.trim();
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}

/** Fecha y hora cortas en el idioma de la interfaz. */
export function formatDateTime(iso: string, locale: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/**
 * Dinero con punto decimal, coma de miles y la moneda detrás: "1,840.50 US$".
 * El símbolo sale del español porque no es ambiguo ("US$", "MXN", "€"),
 * a diferencia de "$", que comparten varias monedas.
 */
export function formatMoney(value: number, currency: string): string {
  const symbol =
    new Intl.NumberFormat("es", { style: "currency", currency })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? currency;
  const digits =
    new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  const number = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
  return `${number} ${symbol}`;
}
