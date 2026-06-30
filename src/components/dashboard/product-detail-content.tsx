"use client";

import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon, PencilIcon } from "lucide-react";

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
import type { Product, Recipe } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

type ProductDetailContentProps = {
  product: Product;
  recipe: Recipe | null;
};

export function ProductDetailContent({
  product,
  recipe,
}: ProductDetailContentProps) {
  const { settings, formatCurrency, formatDuration } = useAppSettings();
  const cost = calculateProductCost(product, settings.hourlyLaborRate);

  const stockTone =
    product.stock === 0
      ? "text-destructive"
      : product.stock <= 5
        ? "text-chart-2"
        : "text-foreground";

  return (
    <DashboardPageContainer>
      <Link
        href="/dashboard/products"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a Cakes
      </Link>

      <DashboardPageHeader
        title={product.name}
        description={`Ficha de producto · ${product.category}`}
        actions={
          <>
            {recipe ? (
              <Button
                variant="outline"
                className="rounded-xl"
                render={<Link href={`/dashboard/recipes/${recipe.id}`} />}
              >
                <BookOpenIcon />
                Ver receta
              </Button>
            ) : null}
            <Button
              className="rounded-xl"
              render={<Link href={`/dashboard/products/${product.id}/edit`} />}
            >
              <PencilIcon />
              Editar cake
            </Button>
          </>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox label="Precio de venta" value={formatCurrency(product.salePrice)} />
        <StatBox label="Empaquetado" value={formatCurrency(cost.packagingCost)} />
        <StatBox
          label="Coste total"
          value={formatCurrency(cost.totalCost)}
          valueClassName="text-primary"
        />
        <StatBox
          label="Margen"
          value={`${formatCurrency(cost.margin)} · ${cost.marginPercent.toFixed(0)}%`}
          valueClassName={cost.margin >= 0 ? "text-chart-2" : "text-destructive"}
        />
        <StatBox
          label="Tiempo de producción"
          value={formatDuration(product.productionTimeMinutes)}
        />
        <StatBox
          label="Stock disponible"
          value={`${product.stock} uds`}
          valueClassName={stockTone}
        />
        <StatBox
          label="Estado"
          value={product.active ? "Activo" : "Inactivo"}
          valueClassName={product.active ? "text-primary" : "text-muted-foreground"}
        />
      </section>

      <DashboardPanel>
        <DashboardPanelHeader
          title="Desglose de costos"
          description="Ingredientes, mano de obra y margen"
        />
        <DashboardPanelContent>
          <ProductIngredientsTable product={product} />
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}

function StatBox({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-lg font-semibold", valueClassName)}>{value}</p>
    </div>
  );
}
