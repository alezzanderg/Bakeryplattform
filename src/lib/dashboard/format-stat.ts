import type { AnalyticsStat } from "@/lib/dashboard/types";

type Formatters = {
  formatCurrency: (value: number) => string;
  formatNumber: (value: number) => string;
  formatPercent: (value: number) => string;
};

export function formatStatValue(
  stat: Pick<AnalyticsStat, "value" | "format">,
  formatters: Formatters,
): string {
  switch (stat.format) {
    case "currency":
      return formatters.formatCurrency(stat.value);
    case "percent":
      return formatters.formatPercent(stat.value);
    default:
      return formatters.formatNumber(stat.value);
  }
}
