"use client";

import Link from "next/link";
import { AlertTriangleIcon, PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { InventoryItemActions } from "@/components/dashboard/inventory-item-actions";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { ShareChart } from "@/components/ui/share-chart";
import { CHART_COLORS, CHART_REST_COLOR, topWithRest } from "@/lib/dashboard/chart-colors";
import type { InventoryItem } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

function getStockStatus(quantity: number, minStock: number) {
  if (quantity <= minStock) return "low";
  if (quantity <= minStock * 1.5) return "warning";
  return "ok";
}

export function InventoryPageContent({
  inventoryItems,
  deleteAction,
}: {
  inventoryItems: InventoryItem[];
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const t = useT();
  const { formatCurrency, formatQuantity } = useAppSettings();

  const stockValue = (item: InventoryItem) => Math.max(item.quantity, 0) * item.unitCost;
  const totalStockValue = inventoryItems.reduce((sum, item) => sum + stockValue(item), 0);
  const stock = topWithRest(inventoryItems, stockValue, 5);
  const stockSegments = [
    ...stock.top.map((item, index) => ({
      label: item.name,
      value: stockValue(item),
      color: CHART_COLORS[index % CHART_COLORS.length],
    })),
    ...(stock.rest > 0 ? [{ label: t("Otros"), value: stock.rest, color: CHART_REST_COLOR }] : []),
  ];

  const lowStockCount = inventoryItems.filter(
    (item) => item.quantity <= item.minStock,
  ).length;

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Inventario")}
        description={t("Control de materias primas, costes unitarios y stock de almacén.")}
        actions={
          <>
            {lowStockCount > 0 ? (
              <Button variant="outline" className="rounded-xl">
                <AlertTriangleIcon />
                {lowStockCount}{" "}{t("alertas")}
              </Button>
            ) : null}
            <Button
              className="rounded-xl"
              render={<Link href="/dashboard/inventory/new" />}
            >
              <PlusIcon />
              {t("Añadir artículo")}
            </Button>
          </>
        }
      />

      {totalStockValue > 0 ? (
        <DashboardPanel>
          <DashboardPanelHeader
            title={t("Dinero en tu almacén")}
            description={t("Tienes {total} en stock. Así se reparte.", {
              total: formatCurrency(totalStockValue),
            })}
          />
          <DashboardPanelContent>
            <ShareChart segments={stockSegments} formatValue={formatCurrency} />
          </DashboardPanelContent>
        </DashboardPanel>
      ) : null}

      <DashboardPanel>
        <DashboardPanelContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">{t("Artículo")}</th>
                <th className="px-5 py-3 font-medium">{t("Proveedor")}</th>
                <th className="px-5 py-3 font-medium">{t("Coste unit.")}</th>
                <th className="px-5 py-3 font-medium">{t("Cantidad")}</th>
                <th className="px-5 py-3 font-medium">{t("Mínimo")}</th>
                <th className="px-5 py-3 font-medium">{t("Estado")}</th>
                <th className="px-5 py-3 text-right font-medium">{t("Acciones")}</th>
              </tr>
            </thead>
            <tbody>
              {inventoryItems.map((item) => {
                const status = getStockStatus(item.quantity, item.minStock);

                return (
                  <tr
                    key={item.id}
                    className="border-b border-border/40 last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-5 py-4 font-medium">{item.name}</td>
                    <td className="px-5 py-4 text-muted-foreground">{item.supplier}</td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {formatCurrency(item.unitCost)}/{item.unit}
                    </td>
                    <td className="px-5 py-4">
                      {formatQuantity(item.quantity, item.unit)}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {formatQuantity(item.minStock, item.unit)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                          status === "low" && "bg-destructive/10 text-destructive",
                          status === "warning" && "bg-chart-2/15 text-chart-2",
                          status === "ok" && "bg-primary/10 text-primary",
                        )}
                      >
                        {status === "low"
                          ? t("Stock bajo")
                          : status === "warning"
                            ? t("Por agotarse")
                            : "OK"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <InventoryItemActions
                        itemId={item.id}
                        itemName={item.name}
                        deleteAction={deleteAction}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
