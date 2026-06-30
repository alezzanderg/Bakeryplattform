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

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function NewInventoryItemPage() {
  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/inventory"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a Inventario
      </Link>

      <DashboardPageHeader
        title="Nuevo artículo"
        description="Materia prima o material de empaque."
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createInventoryItem} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" name="name" required placeholder="Harina de trigo" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kind">Tipo</Label>
              <select id="kind" name="kind" className={selectClass} defaultValue="ingredient">
                <option value="ingredient">Ingrediente</option>
                <option value="packaging">Empaque</option>
              </select>
            </div>
            <div className="space-y-2">
              <InventoryUnitSelect defaultValue="ud" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Cantidad en stock</Label>
              <Input id="quantity" name="quantity" type="number" step="0.001" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Stock mínimo</Label>
              <Input id="minStock" name="minStock" type="number" step="0.001" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitCost">Coste unitario</Label>
              <Input id="unitCost" name="unitCost" type="number" step="0.0001" min="0" required placeholder="0.80" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Proveedor</Label>
              <Input id="supplier" name="supplier" placeholder="Molinos del Sur" className="h-10 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                Guardar artículo
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/inventory" />}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
