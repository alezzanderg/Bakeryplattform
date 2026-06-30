import { sql } from "@/lib/db";
import { getBakerySettings, type BakerySettings } from "@/lib/dashboard/queries";
import {
  DEFAULT_SETTINGS,
  getLocaleForCurrency,
  isWeightUnit,
  type AppSettings,
} from "@/lib/dashboard/settings";

export function bakeryToAppSettings(row: BakerySettings | null): AppSettings {
  if (!row) return DEFAULT_SETTINGS;

  return {
    currency: row.currency || DEFAULT_SETTINGS.currency,
    locale: row.locale || DEFAULT_SETTINGS.locale,
    weightUnit: isWeightUnit(row.weightUnit)
      ? row.weightUnit
      : DEFAULT_SETTINGS.weightUnit,
    hourlyLaborRate:
      row.hourlyLaborRate >= 0
        ? row.hourlyLaborRate
        : DEFAULT_SETTINGS.hourlyLaborRate,
  };
}

export async function loadAppSettings(orgId: string): Promise<AppSettings> {
  return bakeryToAppSettings(await getBakerySettings(orgId));
}

export async function saveAppSettings(
  orgId: string,
  patch: Partial<AppSettings>,
): Promise<AppSettings> {
  const current = await loadAppSettings(orgId);
  const next: AppSettings = {
    ...current,
    ...patch,
    locale:
      patch.locale ??
      (patch.currency
        ? getLocaleForCurrency(patch.currency)
        : current.locale),
  };

  await sql`
    insert into public.bakery_settings
      (organization_id, currency, locale, weight_unit, hourly_labor_rate)
    values
      (${orgId}, ${next.currency}, ${next.locale}, ${next.weightUnit},
       ${next.hourlyLaborRate})
    on conflict (organization_id) do update set
      currency = excluded.currency,
      locale = excluded.locale,
      weight_unit = excluded.weight_unit,
      hourly_labor_rate = excluded.hourly_labor_rate,
      updated_at = now()`;

  return next;
}
