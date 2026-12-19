"use client";

import { ClockIcon, PackageIcon } from "lucide-react";

import { calculateProductCost } from "@/lib/dashboard/product-cost";
import type { Product } from "@/lib/dashboard/types";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

type ProductIngredientsTableProps = {
  product: Product;
  className?: string;
};

export function ProductIngredientsTable({
  product,
  className,
}: ProductIngredientsTableProps) {
  const t = useT();
  const { settings, formatCurrency, formatQuantity, formatDuration } = useAppSettings();
  const cost = calculateProductCost(product, settings.hourlyLaborRate);

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full min-w-full table-fixed text-sm">
          <colgroup>
            <col className="w-[38%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border/60 bg-muted/30 text-left text-muted-foreground">
              <th className="px-5 py-3 font-medium">{t("Concepto")}</th>
              <th className="px-5 py-3 font-medium">{t("Cantidad / Tiempo")}</th>
              <th className="px-5 py-3 font-medium">{t("Coste unit.")}</th>
              <th className="px-5 py-3 text-right font-medium">{t("Subtotal")}</th>
            </tr>
          </thead>
          <tbody>
            {cost.lines.map(({ ingredient, item, lineCost }) => (
              <tr
                key={`${product.id}-${ingredient.inventoryItemId}`}
                className="border-b border-border/40"
              >
                <td className="px-5 py-3.5 font-medium">{item.name}</td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {formatQuantity(ingredient.quantity, item.unit)}
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {formatCurrency(item.unitCost)}/{item.unit}
                </td>
                <td className="px-5 py-3.5 text-right font-medium">
                  {formatCurrency(lineCost)}
                </td>
              </tr>
            ))}
            {cost.packagingLines.length > 0 ? (
              <>
                <tr className="border-b border-border/40 bg-muted/20">
                  <td
                    colSpan={4}
                    className="px-5 py-2 text-xs font-semibold text-muted-foreground"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <PackageIcon className="size-3.5" />
                      {t("Empaquetado")}
                    </span>
                  </td>
                </tr>
                {cost.packagingLines.map(({ ingredient, item, lineCost }) => (
                  <tr
                    key={`pk-${product.id}-${ingredient.inventoryItemId}`}
                    className="border-b border-border/40"
                  >
                    <td className="px-5 py-3.5 font-medium">{item.name}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {formatQuantity(ingredient.quantity, item.unit)}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {formatCurrency(item.unitCost)}/{item.unit}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium">
                      {formatCurrency(lineCost)}
                    </td>
                  </tr>
                ))}
              </>
            ) : null}
            <tr className="border-b border-border/40 bg-muted/10">
              <td className="px-5 py-3.5 font-medium">
                <span className="inline-flex items-center gap-2">
                  <ClockIcon className="size-3.5 text-muted-foreground" />
                  {t("Mano de obra")}
                </span>
              </td>
              <td className="px-5 py-3.5 text-muted-foreground">
                {formatDuration(cost.productionTimeMinutes)}
              </td>
              <td className="px-5 py-3.5 text-muted-foreground">
                {formatCurrency(cost.hourlyLaborRate)}/h
              </td>
              <td className="px-5 py-3.5 text-right font-medium">
                {formatCurrency(cost.laborCost)}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="border-b border-border/40 bg-muted/10">
              <td
                colSpan={3}
                className="px-5 py-3 text-right text-sm text-muted-foreground"
              >
                {t("Materiales")}
              </td>
              <td className="px-5 py-3 text-right text-sm font-medium">
                {formatCurrency(cost.ingredientsCost)}
              </td>
            </tr>
            {cost.packagingCost > 0 ? (
              <tr className="border-b border-border/40 bg-muted/10">
                <td
                  colSpan={3}
                  className="px-5 py-3 text-right text-sm text-muted-foreground"
                >
                  {t("Empaquetado")}
                </td>
                <td className="px-5 py-3 text-right text-sm font-medium">
                  {formatCurrency(cost.packagingCost)}
                </td>
              </tr>
            ) : null}
            <tr className="border-b border-border/40 bg-muted/10">
              <td
                colSpan={3}
                className="px-5 py-3 text-right text-sm text-muted-foreground"
              >
                {t("Mano de obra")}
              </td>
              <td className="px-5 py-3 text-right text-sm font-medium">
                {formatCurrency(cost.laborCost)}
              </td>
            </tr>
            <tr className="bg-muted/20">
              <td
                colSpan={3}
                className="px-5 py-3.5 text-right text-sm font-semibold"
              >
                {t("Coste total de producción")}
              </td>
              <td className="px-5 py-3.5 text-right text-base font-semibold text-primary">
                {formatCurrency(cost.totalCost)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
          <p className="text-xs text-muted-foreground">{t("Tiempo de producción")}</p>
          <p className="mt-1 text-lg font-semibold">
            {formatDuration(cost.productionTimeMinutes)}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
          <p className="text-xs text-muted-foreground">{t("Precio de venta")}</p>
          <p className="mt-1 text-lg font-semibold">{formatCurrency(cost.salePrice)}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
          <p className="text-xs text-muted-foreground">{t("Margen bruto")}</p>
          <p
            className={cn(
              "mt-1 text-lg font-semibold",
              cost.margin >= 0 ? "text-primary" : "text-destructive",
            )}
          >
            {formatCurrency(cost.margin)}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
          <p className="text-xs text-muted-foreground">{t("Margen %")}</p>
          <p
            className={cn(
              "mt-1 text-lg font-semibold",
              cost.marginPercent >= 50
                ? "text-primary"
                : cost.marginPercent >= 30
                  ? "text-chart-2"
                  : "text-destructive",
            )}
          >
            {cost.marginPercent.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}
