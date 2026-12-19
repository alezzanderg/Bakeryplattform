import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { RecipeStepsEditor } from "@/components/dashboard/recipe-steps-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { createRecipe } from "@/lib/dashboard/mutations";
import { getProducts } from "@/lib/dashboard/queries";
import { getT } from "@/lib/i18n/server";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function NewRecipePage() {
  const t = await getT();
  const orgId = await requireSubscribedOrg();
  const products = orgId ? await getProducts(orgId) : [];

  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/recipes"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Recetas")}
      </Link>

      <DashboardPageHeader
        title={t("Nueva receta")}
        description={t("Ficha técnica con los pasos de preparación.")}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createRecipe} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">{t("Nombre")}</Label>
              <Input id="name" name="name" required placeholder="Red Velvet Cake" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">{t("Categoría")}</Label>
              <Input id="category" name="category" placeholder={t("Clásicos")} className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yield">{t("Rinde")}</Label>
              <Input id="yield" name="yield" placeholder="1 cake (10 porciones)" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prepTime">{t("Tiempo de preparación")}</Label>
              <Input id="prepTime" name="prepTime" placeholder="1 h 45 min" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productId">{t("Cake vinculado (opcional)")}</Label>
              <select id="productId" name="productId" className={selectClass} defaultValue="">
                <option value="">{t("— Ninguno —")}</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <RecipeStepsEditor />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                {t("Guardar receta")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/recipes" />}
              >
                {t("Cancelar")}
              </Button>
            </div>
          </form>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
