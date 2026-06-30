"use client";

import Link from "next/link";
import { ArrowUpRightIcon, PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { ProductIngredientsTable } from "@/components/dashboard/product-ingredients-table";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { calculateProductCost } from "@/lib/dashboard/product-cost";
import type { Product } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

export function ProductsPageContent({ products }: { products: Product[] }) {
  const { settings, formatCurrency, formatDuration } = useAppSettings();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Productos"
        description="Catálogo de cakes con ingredientes, tiempo de producción, mano de obra y coste total."
        actions={
          <Button
            className="rounded-xl"
            render={<Link href="/dashboard/products/new" />}
          >
            <PlusIcon />
            Añadir cake
          </Button>
        }
      />

      <div className="flex flex-col gap-5">
        {products.map((product) => {
          const cost = calculateProductCost(product, settings.hourlyLaborRate);

          return (
            <DashboardPanel key={product.id}>
              <DashboardPanelHeader
                title={product.name}
                description={product.category}
                action={
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide",
                        product.active
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {product.active ? "Activo" : "Inactivo"}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-lg"
                      render={<Link href={`/dashboard/products/${product.id}`} />}
                    >
                      Ver ficha
                      <ArrowUpRightIcon />
                    </Button>
                  </div>
                }
              />
              <DashboardPanelContent className="space-y-5">
                <div className="flex flex-wrap gap-6 text-sm">
                  <div>
                    <p className="text-muted-foreground">Precio venta</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(product.salePrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Coste materiales</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(cost.ingredientsCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Empaquetado</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(cost.packagingCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Mano de obra</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(cost.laborCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Coste total</p>
                    <p className="text-lg font-semibold text-primary">
                      {formatCurrency(cost.totalCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tiempo</p>
                    <p className="text-lg font-semibold">
                      {formatDuration(product.productionTimeMinutes)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Stock</p>
                    <p
                      className={cn(
                        "text-lg font-semibold",
                        product.stock === 0 && "text-destructive",
                        product.stock > 0 && product.stock <= 5 && "text-chart-2",
                      )}
                    >
                      {product.stock} uds
                    </p>
                  </div>
                </div>

                <ProductIngredientsTable product={product} />
              </DashboardPanelContent>
            </DashboardPanel>
          );
        })}
      </div>
    </DashboardPageContainer>
  );
}
