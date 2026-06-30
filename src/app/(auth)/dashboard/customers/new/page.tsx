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
import { createCustomer } from "@/lib/dashboard/mutations";

export default function NewCustomerPage() {
  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/customers"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a Clientes
      </Link>

      <DashboardPageHeader
        title="Nuevo cliente"
        description="Añade un cliente a tu base."
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createCustomer} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nombre</Label>
              <Input id="name" name="name" required placeholder="María García" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Correo</Label>
              <Input id="email" name="email" type="email" placeholder="maria@email.com" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" name="phone" type="tel" placeholder="(555) 123-4567" className="h-10 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                Guardar cliente
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/customers" />}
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
