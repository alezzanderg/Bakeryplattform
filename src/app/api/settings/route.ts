import {
  apiError,
  apiOk,
  withApiOrg,
} from "@/lib/api/handler";
import {
  loadAppSettings,
  saveAppSettings,
} from "@/lib/dashboard/settings-db";
import type { AppSettings } from "@/lib/dashboard/settings";

function parseSettingsPatch(body: unknown): Partial<AppSettings> {
  if (!body || typeof body !== "object") return {};

  const record = body as Record<string, unknown>;
  const patch: Partial<AppSettings> = {};

  if (typeof record.currency === "string" && record.currency.trim()) {
    patch.currency = record.currency.trim();
  }
  if (typeof record.locale === "string" && record.locale.trim()) {
    patch.locale = record.locale.trim();
  }
  if (typeof record.weightUnit === "string") {
    patch.weightUnit = record.weightUnit as AppSettings["weightUnit"];
  }
  if (typeof record.hourlyLaborRate === "number" && record.hourlyLaborRate >= 0) {
    patch.hourlyLaborRate = record.hourlyLaborRate;
  }

  return patch;
}

export async function GET() {
  return withApiOrg(async ({ orgId }) => {
    return apiOk(await loadAppSettings(orgId));
  }, { allowExpired: true });
}

export async function PATCH(request: Request) {
  return withApiOrg(async ({ orgId }) => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return apiError("JSON inválido", 400);
    }

    const patch = parseSettingsPatch(body);
    if (Object.keys(patch).length === 0) {
      return apiError("No hay campos válidos para actualizar", 400);
    }

    return apiOk(await saveAppSettings(orgId, patch));
  });
}
