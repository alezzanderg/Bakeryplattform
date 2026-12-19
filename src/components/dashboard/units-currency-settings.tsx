"use client";

import {
  CURRENCY_OPTIONS,
  WEIGHT_UNIT_OPTIONS,
  type WeightUnit,
} from "@/lib/dashboard/settings";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { calculateLaborCost } from "@/lib/dashboard/product-cost";
import { useT } from "@/lib/i18n/client";

export function UnitsCurrencySettings() {
  const t = useT();
  const {
    settings,
    updateSettings,
    resetSettings,
    formatCurrency,
    formatQuantity,
    formatDuration,
  } = useAppSettings();

  const exampleLaborCost = calculateLaborCost(18, settings.hourlyLaborRate);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="currency">{t("Moneda")}</Label>
          <select
            id="currency"
            value={settings.currency}
            onChange={(event) =>
              updateSettings({ currency: event.target.value })
            }
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {CURRENCY_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {t(option.label)} ({option.symbol}) — {option.code}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            {t("Se aplicará en precios, costes y márgenes.")}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight-unit">{t("Unidad de peso")}</Label>
          <select
            id="weight-unit"
            value={settings.weightUnit}
            onChange={(event) =>
              updateSettings({ weightUnit: event.target.value as WeightUnit })
            }
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {WEIGHT_UNIT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            {t("Convierte automáticamente g, kg, lb y oz al mostrar cantidades.")}
          </p>
        </div>

        <div className="space-y-2 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="hourly-labor-rate">{t("Coste mano de obra (por hora)")}</Label>
          <Input
            id="hourly-labor-rate"
            type="number"
            min={0}
            step={0.5}
            value={settings.hourlyLaborRate}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (!Number.isNaN(value) && value >= 0) {
                updateSettings({ hourlyLaborRate: value });
              }
            }}
          />
          <p className="text-xs text-muted-foreground">
            {t("Se multiplica por el tiempo de producción de cada producto.")}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
        <p className="text-sm font-medium">{t("Vista previa")}</p>
        <div className="mt-3 flex flex-wrap gap-6 text-sm">
          <div>
            <p className="text-muted-foreground">{t("Precio ejemplo")}</p>
            <p className="font-semibold">{formatCurrency(2.5)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t("Materiales ejemplo")}</p>
            <p className="font-semibold">{formatCurrency(0.387)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t("Mano de obra (18 min)")}</p>
            <p className="font-semibold">{formatCurrency(exampleLaborCost)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t("Tiempo ejemplo")}</p>
            <p className="font-semibold">{formatDuration(18)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t("Peso (desde 0,05 kg)")}</p>
            <p className="font-semibold">{formatQuantity(0.05, "kg")}</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={resetSettings}
        >
          {t("Restaurar valores predeterminados")}
        </Button>
      </div>
    </div>
  );
}
