"use client";

import Link from "next/link";
import { AlertTriangleIcon, PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { InventoryItemActions } from "@/components/dashboard/inventory-item-actions";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import type { InventoryItem } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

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
  const { formatCurrency, formatQuantity } = useAppSettings();

  const lowStockCount = inventoryItems.filter(
    (item) => item.quantity <= item.minStock,
  ).length;

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Inventario"
        description="Control de materias primas, costes unitarios y stock de almacén."
        actions={
          <>
            {lowStockCount > 0 ? (
              <Button variant="outline" className="rounded-xl">
                <AlertTriangleIcon />
                {lowStockCount} alertas
              </Button>
            ) : null}
            <Button
              className="rounded-xl"
              render={<Link href="/dashboard/inventory/new" />}
            >
              <PlusIcon />
              Añadir artículo
            </Button>
          </>
        }
      />

      <DashboardPanel>
        <DashboardPanelContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">Artículo</th>
                <th className="px-5 py-3 font-medium">Proveedor</th>
                <th className="px-5 py-3 font-medium">Coste unit.</th>
                <th className="px-5 py-3 font-medium">Cantidad</th>
                <th className="px-5 py-3 font-medium">Mínimo</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Acciones</th>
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
                          ? "Stock bajo"
                          : status === "warning"
                            ? "Por agotarse"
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
