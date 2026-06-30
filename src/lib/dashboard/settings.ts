export type WeightUnit = "g" | "kg" | "lb" | "oz";

export type AppSettings = {
  currency: string;
  locale: string;
  weightUnit: WeightUnit;
  hourlyLaborRate: number;
};

export const DEFAULT_SETTINGS: AppSettings = {
  currency: "USD",
  locale: "en-US",
  weightUnit: "kg",
  hourlyLaborRate: 18,
};

export const CURRENCY_OPTIONS = [
  { code: "USD", label: "Dólar estadounidense", symbol: "$", locale: "en-US" },
  { code: "EUR", label: "Euro", symbol: "€", locale: "es-ES" },
  { code: "GBP", label: "Libra esterlina", symbol: "£", locale: "en-GB" },
  { code: "MXN", label: "Peso mexicano", symbol: "$", locale: "es-MX" },
  { code: "ARS", label: "Peso argentino", symbol: "$", locale: "es-AR" },
  { code: "COP", label: "Peso colombiano", symbol: "$", locale: "es-CO" },
] as const;

export const WEIGHT_UNIT_OPTIONS = [
  { value: "g" as const, label: "Gramos (g)" },
  { value: "kg" as const, label: "Kilogramos (kg)" },
  { value: "lb" as const, label: "Libras (lb)" },
  { value: "oz" as const, label: "Onzas (oz)" },
];

const WEIGHT_UNITS: WeightUnit[] = ["g", "kg", "lb", "oz"];

const GRAMS_PER_UNIT: Record<WeightUnit, number> = {
  g: 1,
  kg: 1000,
  lb: 453.592,
  oz: 28.3495,
};

export const SETTINGS_STORAGE_KEY = "dolce-oliv-settings-v3";

export function isWeightUnit(unit: string): unit is WeightUnit {
  return WEIGHT_UNITS.includes(unit as WeightUnit);
}

export function convertWeight(
  quantity: number,
  fromUnit: WeightUnit,
  toUnit: WeightUnit,
): number {
  if (fromUnit === toUnit) return quantity;

  const grams = quantity * GRAMS_PER_UNIT[fromUnit];
  return grams / GRAMS_PER_UNIT[toUnit];
}

export function getLocaleForCurrency(currency: string): string {
  return (
    CURRENCY_OPTIONS.find((option) => option.code === currency)?.locale ??
    DEFAULT_SETTINGS.locale
  );
}

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;

  try {
    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!stored) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(stored) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hourlyLaborRate:
        typeof parsed.hourlyLaborRate === "number" && parsed.hourlyLaborRate >= 0
          ? parsed.hourlyLaborRate
          : DEFAULT_SETTINGS.hourlyLaborRate,
      locale: parsed.locale ?? getLocaleForCurrency(parsed.currency ?? DEFAULT_SETTINGS.currency),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function createFormatters(settings: AppSettings = DEFAULT_SETTINGS) {
  function formatCurrency(value: number): string {
    return new Intl.NumberFormat(settings.locale, {
      style: "currency",
      currency: settings.currency,
    }).format(value);
  }

  function formatQuantity(quantity: number, unit: string): string {
    let displayQuantity = quantity;
    let displayUnit = unit;

    if (isWeightUnit(unit) && unit !== settings.weightUnit) {
      displayQuantity = convertWeight(quantity, unit, settings.weightUnit);
      displayUnit = settings.weightUnit;
    }

    const formatted = new Intl.NumberFormat(settings.locale, {
      maximumFractionDigits: displayQuantity < 1 ? 3 : 2,
    }).format(displayQuantity);

    return `${formatted} ${displayUnit}`;
  }

  function formatNumber(value: number): string {
    return new Intl.NumberFormat(settings.locale).format(value);
  }

  function formatPercent(value: number): string {
    return new Intl.NumberFormat(settings.locale, {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(value / 100);
  }

  function formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);

    if (remainingMinutes === 0) {
      return `${hours} h`;
    }

    return `${hours} h ${remainingMinutes} min`;
  }

  return { formatCurrency, formatQuantity, formatNumber, formatPercent, formatDuration };
}
