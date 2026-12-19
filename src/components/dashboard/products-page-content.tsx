"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { calculateProductCost } from "@/lib/dashboard/product-cost";
import type { Product } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

export function ProductsPageContent({ products }: { products: Product[] }) {
  const t = useT();
  const { settings, formatCurrency } = useAppSettings();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Productos")}
        description={t("Precio, coste y ganancia de cada cake. Abre su ficha para ver ingredientes y mano de obra.")}
        actions={
          <Button className="rounded-xl" render={<Link href="/dashboard/products/new" />}>
            <PlusIcon />
            {t("Añadir cake")}
          </Button>
        }
      />

      <DashboardPanel>
        <DashboardPanelContent className="overflow-x-auto p-0">
          {products.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <p className="font-medium">{t("Aún no tienes cakes en tu catálogo.")}</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {t("Añade tu primer cake con sus ingredientes para saber cuánto te cuesta y cuánto ganas.")}
              </p>
              <Button className="mt-2 rounded-xl" render={<Link href="/dashboard/products/new" />}>
                <PlusIcon />
                {t("Añadir cake")}
              </Button>
            </div>
          ) : (
            <table className="w-full text-sm sm:min-w-[680px]">
              <thead>
                <tr className="border-b border-border/60 text-left text-muted-foreground">
                  <th className="px-3 py-3 sm:px-5 font-medium">{t("Cake")}</th>
                  <th className="whitespace-nowrap px-3 py-3 sm:px-5 text-right font-medium">{t("Precio venta")}</th>
                  <th className="hidden px-3 py-3 sm:px-5 text-right font-medium sm:table-cell">{t("Coste total")}</th>
                  <th className="px-3 py-3 sm:px-5 text-right font-medium">{t("Ganancia")}</th>
                  <th className="hidden px-3 py-3 sm:px-5 text-right font-medium sm:table-cell">{t("Stock")}</th>
                  <th className="hidden px-3 py-3 sm:px-5 font-medium sm:table-cell">{t("Estado")}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const cost = calculateProductCost(product, settings.hourlyLaborRate);
                  const href = `/dashboard/products/${product.id}`;

                  return (
                    <tr
                      key={product.id}
                      className="relative border-b border-border/40 last:border-0 hover:bg-muted/40"
                    >
                      <td className="px-3 py-4 sm:px-5">
                        {/* El enlace cubre toda la fila: se abre la ficha con un clic en cualquier parte. */}
                        <Link
                          href={href}
                          className="font-semibold text-primary after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {product.category}
                          {/* En el móvil no hay columna de stock: va aquí. */}
                          <span
                            className={cn(
                              "sm:hidden",
                              product.stock === 0 && "font-semibold text-destructive",
                              product.stock > 0 && product.stock <= 5 && "font-semibold text-chart-3",
                            )}
                          >
                            {product.category ? " · " : ""}
                            {product.stock} {t("uds")}
                          </span>
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 sm:px-5 text-right font-semibold tabular-nums">
                        {formatCurrency(product.salePrice)}
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-4 sm:px-5 text-right tabular-nums text-muted-foreground sm:table-cell">
                        {formatCurrency(cost.totalCost)}
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap px-3 py-4 sm:px-5 text-right font-semibold tabular-nums",
                          cost.margin >= 0 ? "text-chart-2" : "text-destructive",
                        )}
                      >
                        {formatCurrency(cost.margin)}
                        <span className="block text-xs font-medium opacity-80 sm:ml-1.5 sm:inline">
                          {cost.marginPercent.toFixed(0)}%
                        </span>
                      </td>
                      <td
                        className={cn(
                          "hidden whitespace-nowrap px-3 py-4 sm:px-5 text-right tabular-nums sm:table-cell",
                          product.stock === 0 && "font-semibold text-destructive",
                          product.stock > 0 && product.stock <= 5 && "font-semibold text-chart-3",
                        )}
                      >
                        {product.stock} {t("uds")}
                      </td>
                      <td className="hidden px-3 py-4 sm:px-5 sm:table-cell">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-semibold",
                            product.active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                          )}
                        >
                          {product.active ? t("Activo") : t("Inactivo")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
