/**
 * Colores de los gráficos de reparto (ShareChart): rosa, celeste, caramelo,
 * menta y lila, en tonos pastel. Cada parte lleva un color distinto; úsalos en
 * este orden. Cambian en modo oscuro.
 */
export const CHART_COLORS = [
  "var(--share-1)",
  "var(--share-2)",
  "var(--share-3)",
  "var(--share-4)",
  "var(--share-5)",
] as const;

/** Color para agrupar lo que no cabe en el gráfico («Otros»). */
export const CHART_REST_COLOR = "var(--share-rest)";

/** Las `max` partes más grandes y el resto sumado en una sola. */
export function topWithRest<T>(
  items: T[],
  value: (item: T) => number,
  max: number,
): { top: T[]; rest: number } {
  const sorted = [...items].sort((a, b) => value(b) - value(a));
  const top = sorted.length > max + 1 ? sorted.slice(0, max) : sorted;
  const rest = sorted.slice(top.length).reduce((sum, item) => sum + value(item), 0);
  return { top, rest };
}
