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
import { createOrder } from "@/lib/dashboard/mutations";
import { getT } from "@/lib/i18n/server";

const selectClass =
  "h-10 w-full rounded-xl border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ deliveryDate?: string }>;
}) {
  const t = await getT();
  const { deliveryDate } = await searchParams;
  const defaultDeliveryDate =
    deliveryDate && /^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)
      ? deliveryDate
      : undefined;

  return (
    <DashboardPageContainer className="max-w-2xl">
      <Link
        href="/dashboard/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Pedidos")}
      </Link>

      <DashboardPageHeader
        title={t("Nuevo pedido")}
        description={t("Registra un pedido de cake con su fecha de entrega.")}
      />

      <DashboardPanel>
        <DashboardPanelContent>
          <form action={createOrder} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="customerName">{t("Cliente")}</Label>
              <Input id="customerName" name="customerName" required placeholder={t("Nombre del cliente")} className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="items">{t("Detalle del pedido")}</Label>
              <Input id="items" name="items" required placeholder="1 Red Velvet Cake, 1 Lemon Cake" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="total">{t("Total")}</Label>
              <Input id="total" name="total" type="number" step="0.01" min="0" required placeholder="97" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deposit">{t("Anticipo")}</Label>
              <Input id="deposit" name="deposit" type="number" step="0.01" min="0" placeholder="40" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">{t("Estado")}</Label>
              <select id="status" name="status" className={selectClass} defaultValue="Nuevo">
                <option value="Nuevo">{t("Nuevo")}</option>
                <option value="En preparación">{t("En preparación")}</option>
                <option value="Listo">{t("Listo")}</option>
                <option value="Entregado">{t("Entregado")}</option>
                <option value="Cancelado">{t("Cancelado")}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fulfillment">{t("Modalidad")}</Label>
              <select id="fulfillment" name="fulfillment" className={selectClass} defaultValue="Recogida">
                <option value="Recogida">{t("Recogida")}</option>
                <option value="Entrega">{t("Entrega")}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryDate">{t("Fecha de entrega")}</Label>
              <Input
                id="deliveryDate"
                name="deliveryDate"
                type="date"
                required
                defaultValue={defaultDeliveryDate}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryTime">{t("Hora")}</Label>
              <Input id="deliveryTime" name="deliveryTime" type="time" className="h-10 rounded-xl" />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-xl">
                {t("Crear pedido")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl"
                render={<Link href="/dashboard/orders" />}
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
