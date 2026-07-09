"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  BanIcon,
  CakeIcon,
  CalendarDaysIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShoppingBagIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";

import { useFormStatus } from "react-dom";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatUsPhone } from "@/lib/format";
import type { Customer, Order } from "@/lib/dashboard/types";
import { whatsappLink } from "@/lib/dashboard/whatsapp";
import { cn } from "@/lib/utils";

type OrderDetailContentProps = {
  order: Order;
  customer: Customer | null;
  cancelAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
};

function formatDeliveryDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const label = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function OrderDetailContent({
  order,
  customer,
  cancelAction,
  deleteAction,
}: OrderDetailContentProps) {
  const { formatCurrency } = useAppSettings();

  const pending = order.total - order.deposit;
  const firstName = order.customer.split(" ")[0];
  const deliveryLabel = formatDeliveryDate(order.deliveryDate);

  const FulfillmentIcon =
    order.fulfillment === "Entrega" ? MapPinIcon : ShoppingBagIcon;

  const message = `¡Hola ${firstName}! Tu pedido ${order.code} (${order.items}) está confirmado para el ${deliveryLabel.toLowerCase()} a las ${order.deliveryTime}. ¡Gracias por tu compra en Dolce Oliv! 🍰`;

  return (
    <DashboardPageContainer>
      <Link
        href="/dashboard/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Volver a Pedidos
      </Link>

      <DashboardPageHeader
        title={`Pedido ${order.code}`}
        description={`Creado ${order.date}`}
        actions={
          <>
            <DashboardStatusBadge status={order.status} className="self-center" />
            {customer && order.status !== "Cancelado" ? (
              <Button
                className="rounded-xl bg-chart-2 text-white hover:bg-chart-2/90"
                render={
                  <a
                    href={whatsappLink(customer.phone, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <PhoneIcon />
                Confirmar por WhatsApp
              </Button>
            ) : null}
            {order.status !== "Cancelado" && order.status !== "Entregado" ? (
              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="outline"
                      className="rounded-xl text-destructive hover:text-destructive"
                    />
                  }
                >
                  <BanIcon />
                  Cancelar pedido
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      ¿Cancelar el pedido {order.code}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      El pedido quedará marcado como cancelado y dejará de
                      contar como activo. Después podrás eliminarlo.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogClose
                      render={<Button variant="outline" className="rounded-xl" />}
                    >
                      Volver
                    </AlertDialogClose>
                    <form action={cancelAction}>
                      <input type="hidden" name="id" value={order.id} />
                      <ConfirmSubmitButton>
                        <BanIcon />
                        Sí, cancelar pedido
                      </ConfirmSubmitButton>
                    </form>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
            {order.status === "Cancelado" ? (
              <AlertDialog>
                <AlertDialogTrigger
                  render={<Button variant="destructive" className="rounded-xl" />}
                >
                  <Trash2Icon />
                  Eliminar pedido
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      ¿Eliminar el pedido {order.code}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. El pedido desaparecerá
                      de la lista, el calendario y las estadísticas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogClose
                      render={<Button variant="outline" className="rounded-xl" />}
                    >
                      Volver
                    </AlertDialogClose>
                    <form action={deleteAction}>
                      <input type="hidden" name="id" value={order.id} />
                      <ConfirmSubmitButton>
                        <Trash2Icon />
                        Sí, eliminar pedido
                      </ConfirmSubmitButton>
                    </form>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <DashboardPanel>
            <DashboardPanelHeader title="Detalle del pedido" />
            <DashboardPanelContent>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CakeIcon className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{order.items}</p>
                  <p className="text-sm text-muted-foreground">
                    Total del pedido
                  </p>
                </div>
                <p className="text-lg font-semibold tabular-nums">
                  {formatCurrency(order.total)}
                </p>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader title="Entrega" />
            <DashboardPanelContent className="grid gap-4 sm:grid-cols-3">
              <InfoRow
                icon={FulfillmentIcon}
                label="Modalidad"
                value={order.fulfillment}
              />
              <InfoRow
                icon={CalendarDaysIcon}
                label="Fecha"
                value={deliveryLabel}
              />
              <InfoRow
                icon={ClockIcon}
                label="Hora"
                value={order.deliveryTime}
              />
            </DashboardPanelContent>
          </DashboardPanel>
        </div>

        <div className="space-y-5">
          <DashboardPanel>
            <DashboardPanelHeader title="Pago" />
            <DashboardPanelContent className="space-y-3">
              <Row label="Total" value={formatCurrency(order.total)} />
              <Row label="Anticipo" value={formatCurrency(order.deposit)} />
              <div className="flex items-center justify-between border-t border-border/60 pt-3">
                <span className="text-sm font-semibold">Saldo pendiente</span>
                <span
                  className={cn(
                    "text-base font-semibold tabular-nums",
                    pending > 0 ? "text-destructive" : "text-chart-2",
                  )}
                >
                  {pending > 0 ? formatCurrency(pending) : "Pagado ✓"}
                </span>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader title="Cliente" />
            <DashboardPanelContent className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {order.customer
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{order.customer}</p>
                  {customer ? (
                    <p className="text-xs text-muted-foreground">
                      {customer.orders} pedidos
                    </p>
                  ) : null}
                </div>
              </div>

              {customer ? (
                <>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <MailIcon className="size-3.5 shrink-0" />
                      {customer.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <PhoneIcon className="size-3.5 shrink-0" />
                      {formatUsPhone(customer.phone)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-lg"
                    render={<Link href={`/dashboard/customers/${customer.id}`} />}
                  >
                    <UserIcon />
                    Ver ficha del cliente
                  </Button>
                </>
              ) : null}
            </DashboardPanelContent>
          </DashboardPanel>
        </div>
      </div>
    </DashboardPageContainer>
  );
}

function ConfirmSubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="destructive"
      className="w-full rounded-xl sm:w-auto"
      disabled={pending}
    >
      {children}
    </Button>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPinIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium tabular-nums">{value}</span>
    </div>
  );
}
