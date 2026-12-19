"use client";

import Link from "next/link";
import {
  CakeIcon,
  PackageIcon,
  PlusIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardStatCard,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useCurrentUser } from "@/components/dashboard/current-user-provider";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { formatStatValue } from "@/lib/dashboard/format-stat";
import type { HomeStat, HomeTopProduct, Order } from "@/lib/dashboard/types";
import { useLocale, useT } from "@/lib/i18n/client";

const quickActions = [
  { label: "Revisar inventario", icon: PackageIcon, href: "/dashboard/inventory", primary: false },
  { label: "Añadir cake", icon: CakeIcon, href: "/dashboard/products/new", primary: false },
  { label: "Nuevo pedido", icon: PlusIcon, href: "/dashboard/orders/new", primary: true },
] as const;

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function DashboardHomeContent({
  homeStats,
  recentOrders,
  topProducts,
}: {
  homeStats: HomeStat[];
  recentOrders: Order[];
  topProducts: HomeTopProduct[];
}) {
  const t = useT();
  const locale = useLocale();
  const activeStat = homeStats.find((stat) => stat.title === "Pedidos activos");
  const { formatCurrency, formatNumber, formatPercent } = useAppSettings();
  const user = useCurrentUser();
  const firstName = user?.name?.split(" ")[0] ?? "";

  const maxSold = Math.max(1, ...topProducts.map((product) => product.sold));

  return (
    <DashboardPageContainer>
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-2">
          <p suppressHydrationWarning className="text-sm text-muted-foreground first-letter:uppercase">
            {new Intl.DateTimeFormat(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(new Date())}
          </p>
          <h1 className="font-heading text-4xl text-balance sm:text-5xl">
            {t("Hola, {name}", { name: firstName })}
          </h1>
          <p className="text-muted-foreground">
            {t("Tienes {active} pedidos activos y {ready} listos para entregar.", {
              active: activeStat?.value ?? 0,
              ready: activeStat?.count ?? 0,
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Button
              key={action.href}
              variant={action.primary ? "default" : "outline"}
              size="lg"
              render={<Link href={action.href} />}
            >
              <action.icon />
              {t(action.label)}
            </Button>
          ))}
        </div>
      </section>

      <section
        aria-label={t("Resumen del día")}
        className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4"
      >
        {homeStats.map((stat) => (
          <DashboardStatCard
            key={stat.title}
            title={t(stat.title)}
            value={formatStatValue(stat, {
              formatCurrency,
              formatNumber,
              formatPercent,
            })}
            change={t(stat.change, { n: stat.count })}
          />
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="rounded-2xl border border-border/50 bg-card p-5 lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{t("Pedidos recientes")}</h3>
              <p className="text-sm text-muted-foreground">{t("Última actividad de la tienda")}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-lg text-primary"
              render={<Link href="/dashboard/orders" />}
            >
              {t("Ver todos")}
            </Button>
          </div>
          <ul className="divide-y divide-border/60">
            {recentOrders.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(order.customer)}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{order.customer}</span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {order.code}
                      </span>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{order.items}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
                  <DashboardStatusBadge status={order.status} />
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-border/50 bg-card p-5 lg:col-span-2">
          <div className="mb-5">
            <h3 className="text-lg font-semibold">{t("Cakes más vendidos")}</h3>
            <p className="text-sm text-muted-foreground">{t("Top cakes — 30 días")}</p>
          </div>
          <ul className="space-y-4">
            {topProducts.map((product, index) => (
              <li key={product.name} className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatNumber(product.sold)}{" "}{t("vendidos")}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-chart-3">{product.trend}</span>
                </div>
                <div className="ml-11 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary/70"
                    style={{ width: `${Math.round((product.sold / maxSold) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardPageContainer>
  );
}
