import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProduct } from "@/lib/dashboard/mutations";
import { getT } from "@/lib/i18n/server";

export default async function NewProductPage() {
  const t = await getT();
  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/products"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Cakes")}
      </Link>

      <DashboardPageHeader
        title={t("Añadir cake")}
        description={t("Crea un cake. Los ingredientes y el empaque podrás añadirlos después.")}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createProduct} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">{t("Nombre")}</Label>
              <Input id="name" name="name" required placeholder="Red Velvet Cake" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">{t("Categoría")}</Label>
              <Input id="category" name="category" placeholder={t("Clásicos")} className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salePrice">{t("Precio de venta")}</Label>
              <Input id="salePrice" name="salePrice" type="number" step="0.01" min="0" required placeholder="52" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">{t("Stock")}</Label>
              <Input id="stock" name="stock" type="number" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productionTimeMinutes">{t("Tiempo de producción (min)")}</Label>
              <Input id="productionTimeMinutes" name="productionTimeMinutes" type="number" min="0" defaultValue="60" className="h-10 rounded-xl" />
            </div>
            <label className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" name="active" defaultChecked className="size-4 rounded border-input accent-primary" />
              <span className="text-sm font-medium">{t("Activo (disponible para la venta)")}</span>
            </label>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                {t("Guardar cake")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/products" />}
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
