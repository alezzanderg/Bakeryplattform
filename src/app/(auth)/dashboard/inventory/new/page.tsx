import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { InventoryUnitSelect } from "@/components/dashboard/inventory-unit-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createInventoryItem } from "@/lib/dashboard/mutations";
import { getT } from "@/lib/i18n/server";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function NewInventoryItemPage() {
  const t = await getT();
  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/inventory"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Inventario")}
      </Link>

      <DashboardPageHeader
        title={t("Nuevo artículo")}
        description={t("Materia prima o material de empaque.")}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createInventoryItem} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">{t("Nombre")}</Label>
              <Input id="name" name="name" required placeholder={t("Harina de trigo")} className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kind">{t("Tipo")}</Label>
              <select id="kind" name="kind" className={selectClass} defaultValue="ingredient">
                <option value="ingredient">{t("Ingrediente")}</option>
                <option value="packaging">{t("Empaque")}</option>
              </select>
            </div>
            <div className="space-y-2">
              <InventoryUnitSelect defaultValue="ud" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">{t("Cantidad en stock")}</Label>
              <Input id="quantity" name="quantity" type="number" step="0.001" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">{t("Stock mínimo")}</Label>
              <Input id="minStock" name="minStock" type="number" step="0.001" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitCost">{t("Coste unitario")}</Label>
              <Input id="unitCost" name="unitCost" type="number" step="0.0001" min="0" required placeholder="0.80" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">{t("Proveedor")}</Label>
              <Input id="supplier" name="supplier" placeholder={t("Molinos del Sur")} className="h-10 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                {t("Guardar artículo")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/inventory" />}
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
