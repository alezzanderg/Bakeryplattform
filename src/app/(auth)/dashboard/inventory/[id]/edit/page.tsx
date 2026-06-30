import Link from "next/link";
import { notFound } from "next/navigation";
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
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { updateInventoryItem } from "@/lib/dashboard/mutations";
import { getInventoryItemById } from "@/lib/dashboard/queries";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function EditInventoryItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orgId = await getActiveOrganizationId();
  const item = orgId ? await getInventoryItemById(orgId, id) : null;

  if (!item) {
    notFound();
  }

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
        title="Editar artículo"
        description={`Modifica ${item.name}.`}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={updateInventoryItem} className="grid gap-5 sm:grid-cols-2">
            <input type="hidden" name="id" value={item.id} />
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={item.name}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kind">Tipo</Label>
              <select
                id="kind"
                name="kind"
                className={selectClass}
                defaultValue={item.kind}
              >
                <option value="ingredient">Ingrediente</option>
                <option value="packaging">Empaque</option>
              </select>
            </div>
            <InventoryUnitSelect defaultValue={item.unit} />
            <div className="space-y-2">
              <Label htmlFor="quantity">Cantidad en stock</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                step="0.001"
                min="0"
                defaultValue={item.quantity}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Stock mínimo</Label>
              <Input
                id="minStock"
                name="minStock"
                type="number"
                step="0.001"
                min="0"
                defaultValue={item.minStock}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitCost">Coste unitario</Label>
              <Input
                id="unitCost"
                name="unitCost"
                type="number"
                step="0.0001"
                min="0"
                required
                defaultValue={item.unitCost}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Proveedor</Label>
              <Input
                id="supplier"
                name="supplier"
                defaultValue={item.supplier}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                Guardar cambios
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
