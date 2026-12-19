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
import { ShareChart } from "@/components/ui/share-chart";
import { calculateProductCost } from "@/lib/dashboard/product-cost";
import type { Product, Recipe } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";

type ProductDetailContentProps = {
  product: Product;
  recipe: Recipe | null;
};

export function ProductDetailContent({
  product,
  recipe,
}: ProductDetailContentProps) {
  const t = useT();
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
        {t("Volver a Cakes")}
      </Link>

      <DashboardPageHeader
        title={product.name}
        description={[t("Ficha de producto"), product.category].filter(Boolean).join(" · ")}
        actions={
          <>
            {recipe ? (
              <Button
                variant="outline"
                className="rounded-xl"
                render={<Link href={`/dashboard/recipes/${recipe.id}`} />}
              >
                <BookOpenIcon />
                {t("Ver receta")}
              </Button>
            ) : null}
            <Button
              className="rounded-xl"
              render={<Link href={`/dashboard/products/${product.id}/edit`} />}
            >
              <PencilIcon />
              {t("Editar cake")}
            </Button>
          </>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox label={t("Precio de venta")} value={formatCurrency(product.salePrice)} />
        <StatBox label={t("Empaquetado")} value={formatCurrency(cost.packagingCost)} />
        <StatBox
          label={t("Coste total")}
          value={formatCurrency(cost.totalCost)}
          valueClassName="text-primary"
        />
        <StatBox
          label={t("Margen")}
          value={`${formatCurrency(cost.margin)} · ${cost.marginPercent.toFixed(0)}%`}
          valueClassName={cost.margin >= 0 ? "text-chart-2" : "text-destructive"}
        />
        <StatBox
          label={t("Tiempo de producción")}
          value={formatDuration(product.productionTimeMinutes)}
        />
        <StatBox
          label={t("Stock disponible")}
          value={`${product.stock} ${t("uds")}`}
          valueClassName={stockTone}
        />
        <StatBox
          label={t("Estado")}
          value={product.active ? t("Activo") : t("Inactivo")}
          valueClassName={product.active ? "text-primary" : "text-muted-foreground"}
        />
      </section>

      <DashboardPanel>
        <DashboardPanelHeader
          title={t("A dónde va el precio de venta")}
          description={
            cost.margin >= 0
              ? t("De cada venta de {price}, esto cubre tus costos y esto te queda.", {
                  price: formatCurrency(product.salePrice),
                })
              : t("El costo supera el precio de venta: pierdes {loss} en cada cake.", {
                  loss: formatCurrency(-cost.margin),
                })
          }
        />
        <DashboardPanelContent>
          <ShareChart
            segments={[
              { label: t("Ingredientes"), value: cost.ingredientsCost, color: "var(--share-1)" },
              { label: t("Empaque"), value: cost.packagingCost, color: "var(--share-2)" },
              { label: t("Mano de obra"), value: cost.laborCost, color: "var(--share-3)" },
              ...(cost.margin > 0
                ? [{ label: t("Tu ganancia"), value: cost.margin, color: "var(--share-4)" }]
                : []),
            ]}
            formatValue={formatCurrency}
          />
        </DashboardPanelContent>
      </DashboardPanel>

      <DashboardPanel>
        <DashboardPanelHeader
          title={t("Desglose de costos")}
          description={t("Ingredientes, mano de obra y margen")}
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
    <div className="rounded-2xl border border-border/60 bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-lg font-semibold", valueClassName)}>{value}</p>
    </div>
  );
}
