"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  BanIcon,
  CheckIcon,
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
import { authClient } from "@/lib/auth/client";
import { formatDateTime } from "@/lib/format";
import { useLocale, useT } from "@/lib/i18n/client";

type OrderDetailContentProps = {
  order: Order;
  customer: Customer | null;
  cancelAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
  statusAction: (formData: FormData) => Promise<void>;
};

function formatDeliveryDate(isoDate: string, locale: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const label = new Intl.DateTimeFormat(locale, {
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
  statusAction,
}: OrderDetailContentProps) {
  const t = useT();
  const locale = useLocale();
  const bakeryName =
    authClient.useActiveOrganization().data?.name ?? t("nuestra pastelería");
  const { formatCurrency } = useAppSettings();

  const pending = order.total - order.deposit;
  const firstName = order.customer.split(" ")[0];
  const deliveryLabel = formatDeliveryDate(order.deliveryDate, locale);

  const FulfillmentIcon =
    order.fulfillment === "Entrega" ? MapPinIcon : ShoppingBagIcon;

  const message = t(
    "¡Hola {name}! Tu pedido {code} ({items}) está confirmado para el {date} a las {time}. ¡Gracias por tu compra en {bakery}! 🍰",
    {
      name: firstName,
      code: order.code,
      items: order.items,
      date: deliveryLabel,
      time: order.deliveryTime,
      bakery: bakeryName,
    },
  );

  return (
    <DashboardPageContainer>
      <Link
        href="/dashboard/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Pedidos")}
      </Link>

      <DashboardPageHeader
        title={t("Pedido {code}", { code: order.code })}
        description={t("Creado {date}", { date: formatDateTime(order.date, locale) })}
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
                {t("Confirmar por WhatsApp")}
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
                  {t("Cancelar pedido")}
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("¿Cancelar el pedido")}{" "}{order.code}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("El pedido quedará marcado como cancelado y dejará de contar como activo. Después podrás eliminarlo.")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogClose
                      render={<Button variant="outline" className="rounded-xl" />}
                    >
                      {t("Volver")}
                    </AlertDialogClose>
                    <form action={cancelAction}>
                      <input type="hidden" name="id" value={order.id} />
                      <ConfirmSubmitButton>
                        <BanIcon />
                        {t("Sí, cancelar pedido")}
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
                  {t("Eliminar pedido")}
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("¿Eliminar el pedido")}{" "}{order.code}?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("Esta acción no se puede deshacer. El pedido desaparecerá de la lista, el calendario y las estadísticas.")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogClose
                      render={<Button variant="outline" className="rounded-xl" />}
                    >
                      {t("Volver")}
                    </AlertDialogClose>
                    <form action={deleteAction}>
                      <input type="hidden" name="id" value={order.id} />
                      <ConfirmSubmitButton>
                        <Trash2Icon />
                        {t("Sí, eliminar pedido")}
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
          {order.status !== "Cancelado" ? (
            <OrderStatusStepper order={order} action={statusAction} />
          ) : null}

          <DashboardPanel>
            <DashboardPanelHeader title={t("Detalle del pedido")} />
            <DashboardPanelContent>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CakeIcon className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{order.items}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("Total del pedido")}
                  </p>
                </div>
                <p className="text-lg font-semibold tabular-nums">
                  {formatCurrency(order.total)}
                </p>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader title={t("Entrega")} />
            <DashboardPanelContent className="grid gap-4 sm:grid-cols-3">
              <InfoRow
                icon={FulfillmentIcon}
                label={t("Modalidad")}
                value={order.fulfillment}
              />
              <InfoRow
                icon={CalendarDaysIcon}
                label={t("Fecha")}
                value={deliveryLabel}
              />
              <InfoRow
                icon={ClockIcon}
                label={t("Hora")}
                value={order.deliveryTime}
              />
            </DashboardPanelContent>
          </DashboardPanel>
        </div>

        <div className="space-y-5">
          <DashboardPanel>
            <DashboardPanelHeader title={t("Pago")} />
            <DashboardPanelContent className="space-y-3">
              <Row label={t("Total")} value={formatCurrency(order.total)} />
              <Row label={t("Anticipo")} value={formatCurrency(order.deposit)} />
              <div className="flex items-center justify-between border-t border-border/60 pt-3">
                <span className="text-sm font-semibold">{t("Saldo pendiente")}</span>
                <span
                  className={cn(
                    "text-base font-semibold tabular-nums",
                    pending > 0 ? "text-destructive" : "text-chart-2",
                  )}
                >
                  {pending > 0 ? formatCurrency(pending) : t("Pagado ✓")}
                </span>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader title={t("Cliente")} />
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
                      {customer.orders}{" "}{t("pedidos")}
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
                    {t("Ver ficha del cliente")}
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

const ORDER_STEPS = ["Nuevo", "En preparación", "Listo", "Entregado"] as const;

/** Los pasos de un pedido; tocar uno lo guarda como estado actual. */
function OrderStatusStepper({
  order,
  action,
}: {
  order: Order;
  action: (formData: FormData) => Promise<void>;
}) {
  const t = useT();
  const current = ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number]);

  return (
    <DashboardPanel>
      <DashboardPanelHeader
        title={t("Estado del pedido")}
        description={t("Toca un paso para cambiar el estado.")}
      />
      <DashboardPanelContent>
        <form action={action}>
          <input type="hidden" name="id" value={order.id} />
          <StatusSteps current={current} />
        </form>
      </DashboardPanelContent>
    </DashboardPanel>
  );
}

function StatusSteps({ current }: { current: number }) {
  const t = useT();
  const { pending } = useFormStatus();

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {ORDER_STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step}>
            <button
              type="submit"
              name="status"
              value={step}
              disabled={pending || active}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                active && "border-primary bg-primary text-primary-foreground",
                done && "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15",
                !active && !done && "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                pending && !active && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  active ? "bg-primary-foreground/20" : done ? "bg-primary/15" : "bg-muted",
                )}
              >
                {done ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              {t(step)}
            </button>
          </li>
        );
      })}
    </ol>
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
