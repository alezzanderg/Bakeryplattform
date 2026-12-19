"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  CakeIcon,
  ClockIcon,
  PencilIcon,
  SoupIcon,
  UtensilsCrossedIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { ProductIngredientsTable } from "@/components/dashboard/product-ingredients-table";
import { Button } from "@/components/ui/button";
import type { Product, Recipe } from "@/lib/dashboard/types";
import { useT } from "@/lib/i18n/client";

type RecipeDetailContentProps = {
  recipe: Recipe;
  product: Product | null;
};

export function RecipeDetailContent({
  recipe,
  product,
}: RecipeDetailContentProps) {
  const t = useT();

  const facts = [
    { label: t("Tiempo de preparación"), value: recipe.prepTime, icon: ClockIcon },
    { label: t("Rinde"), value: recipe.yield, icon: CakeIcon },
    {
      label: t("Ingredientes"),
      value: `${recipe.ingredients}`,
      icon: SoupIcon,
    },
  ];

  return (
    <DashboardPageContainer className="max-w-7xl">
      <Link
        href="/dashboard/recipes"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Recetas")}
      </Link>

      <DashboardPageHeader
        title={recipe.name}
        description={[t("Ficha técnica"), recipe.category].filter(Boolean).join(" · ")}
        actions={
          <>
            {product ? (
              <Button
                variant="outline"
                className="rounded-xl"
                render={<Link href={`/dashboard/products/${product.id}`} />}
              >
                <CakeIcon />
                {t("Ver cake")}
              </Button>
            ) : null}
            <Button
              className="rounded-xl"
              render={<Link href={`/dashboard/recipes/${recipe.id}/edit`} />}
            >
              <PencilIcon />
              {t("Editar receta")}
            </Button>
          </>
        }
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <fact.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{fact.value}</p>
              <p className="truncate text-xs font-medium text-muted-foreground">
                {fact.label}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <DashboardPanel>
            <DashboardPanelHeader
              title={t("Preparación")}
              description={t("Sigue los pasos en orden")}
            />
            <DashboardPanelContent>
              <ol className="space-y-4">
                {recipe.steps.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </DashboardPanelContent>
          </DashboardPanel>
        </div>

        <div className="min-w-0 xl:col-span-7">
          <DashboardPanel className="h-full">
            <DashboardPanelHeader
              title={t("Ingredientes y costo")}
              description={product ? t("Por unidad producida") : undefined}
            />
            <DashboardPanelContent className="p-0 sm:p-0">
              {product ? (
                <ProductIngredientsTable product={product} className="px-5 pb-5" />
              ) : (
                <div className="px-5 pb-5">
                  <div className="flex flex-col items-center gap-2 rounded-xl bg-muted/40 px-4 py-10 text-center">
                    <UtensilsCrossedIcon className="size-6 text-muted-foreground" />
                    <p className="text-sm font-medium text-muted-foreground">
                      {t("Esta receta aún no tiene ficha de costos vinculada.")}
                    </p>
                  </div>
                </div>
              )}
            </DashboardPanelContent>
          </DashboardPanel>
        </div>
      </div>
    </DashboardPageContainer>
  );
}
