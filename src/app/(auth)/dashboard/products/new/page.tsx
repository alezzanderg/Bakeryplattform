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

export default function NewProductPage() {
  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/products"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a Cakes
      </Link>

      <DashboardPageHeader
        title="Añadir cake"
        description="Crea un cake. Los ingredientes y el empaque podrás añadirlos después."
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createProduct} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" name="name" required placeholder="Red Velvet Cake" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Input id="category" name="category" placeholder="Clásicos" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salePrice">Precio de venta</Label>
              <Input id="salePrice" name="salePrice" type="number" step="0.01" min="0" required placeholder="52" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input id="stock" name="stock" type="number" min="0" defaultValue="0" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="productionTimeMinutes">Tiempo de producción (min)</Label>
              <Input id="productionTimeMinutes" name="productionTimeMinutes" type="number" min="0" defaultValue="60" className="h-10 rounded-xl" />
            </div>
            <label className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" name="active" defaultChecked className="size-4 rounded border-input accent-primary" />
              <span className="text-sm font-medium">Activo (disponible para la venta)</span>
            </label>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                Guardar cake
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/products" />}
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
