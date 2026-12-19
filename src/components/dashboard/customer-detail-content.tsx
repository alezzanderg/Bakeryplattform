"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  MailIcon,
  PhoneIcon,
  ShoppingBagIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { formatUsPhone } from "@/lib/format";
import type { Customer, Order } from "@/lib/dashboard/types";
import { whatsappLink } from "@/lib/dashboard/whatsapp";
import { authClient } from "@/lib/auth/client";
import { useT } from "@/lib/i18n/client";

type CustomerDetailContentProps = {
  customer: Customer;
  orders: Order[];
};

export function CustomerDetailContent({
  customer,
  orders: customerOrders,
}: CustomerDetailContentProps) {
  const t = useT();
  const { formatCurrency } = useAppSettings();

  const recentSpend = customerOrders.reduce(
    (sum, order) => sum + order.total,
    0,
  );
  const bakeryName =
    authClient.useActiveOrganization().data?.name ?? t("nuestra pastelería");
  const firstName = customer.name.split(" ")[0];
  const message = t(
    "¡Hola {name}! Te saludamos desde {bakery} 🍰 ¿En qué cake podemos ayudarte hoy?",
    { name: firstName, bakery: bakeryName },
  );

  const stats = [
    { label: t("Pedidos totales"), value: String(customer.orders) },
    { label: t("Último pedido"), value: customer.lastOrder },
    { label: t("Compras recientes"), value: formatCurrency(recentSpend) },
  ];

  return (
    <DashboardPageContainer>
      <Link
        href="/dashboard/customers"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("Volver a Clientes")}
      </Link>

      <DashboardPageHeader
        title={customer.name}
        description={t("Ficha de cliente e historial de compras.")}
        actions={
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
            WhatsApp
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <DashboardPanel className="lg:col-span-1">
          <DashboardPanelContent className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                {customer.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">
                  {customer.name}
                </p>
              </div>
            </div>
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
          </DashboardPanelContent>
        </DashboardPanel>

        <section className="grid gap-3 sm:grid-cols-3 lg:col-span-2 lg:content-start">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border/60 bg-card p-4"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </section>
      </div>

      <DashboardPanel>
        <DashboardPanelHeader
          title={t("Historial de pedidos")}
          description={t("{n} pedidos registrados", { n: customerOrders.length })}
        />
        <DashboardPanelContent className="p-0">
          {customerOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <ShoppingBagIcon className="size-6 text-muted-foreground" />
              <p className="text-sm font-medium text-muted-foreground">
                {t("Sin pedidos recientes")}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {customerOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {order.code}
                        </span>
                        <DashboardStatusBadge status={order.status} />
                      </div>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {order.items}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
