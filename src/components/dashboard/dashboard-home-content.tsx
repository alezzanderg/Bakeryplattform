"use client";

import Link from "next/link";
import {
  ArrowUpRightIcon,
  CakeIcon,
  ClipboardListIcon,
  PackageIcon,
  PlusIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardStatCard,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useCurrentUser } from "@/components/dashboard/current-user-provider";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { formatStatValue } from "@/lib/dashboard/format-stat";
import type { HomeStat, HomeTopProduct, Order } from "@/lib/dashboard/types";

const statIcons = {
  "Ventas de hoy": ArrowUpRightIcon,
  "Pedidos activos": ShoppingBagIcon,
  "Cakes del día": CakeIcon,
  "Clientes recurrentes": UsersIcon,
} as const;

const statTones = {
  "Ventas de hoy": "indigo",
  "Pedidos activos": "sky",
  "Cakes del día": "violet",
  "Clientes recurrentes": "slate",
} as const;

const quickActions = [
  { label: "Registrar pedido", icon: ClipboardListIcon, href: "/dashboard/orders/new" },
  { label: "Añadir cake", icon: CakeIcon, href: "/dashboard/products/new" },
  { label: "Revisar inventario", icon: PackageIcon, href: "/dashboard/inventory" },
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
  const { formatCurrency, formatNumber, formatPercent } = useAppSettings();
  const user = useCurrentUser();
  const firstName = user?.name?.split(" ")[0] ?? "María";

  const maxSold = Math.max(1, ...topProducts.map((product) => product.sold));

  return (
    <DashboardPageContainer>
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/20 via-accent/45 to-chart-3/25 p-6 shadow-sm sm:p-8">
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-8 right-6 text-8xl opacity-30 select-none"
        >
          🎂
        </span>
        <div className="relative flex flex-col gap-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-card/70 px-3 py-1 text-xs font-semibold text-primary backdrop-blur">
                <CakeIcon className="size-3.5" />
                Viernes, 26 de junio
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                Buenos días, {firstName} 👋
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Tienes 5 pedidos pendientes y 4 cakes listos para recoger. Un buen día para vender Red Velvet.
              </p>
            </div>
            <Button
              size="lg"
              className="shrink-0 rounded-xl"
              render={<Link href="/dashboard/orders/new" />}
            >
              <PlusIcon />
              Nuevo pedido de cake
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                className="rounded-lg bg-card/60"
                render={<Link href={action.href} />}
              >
                <action.icon className="size-4" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <DashboardPageHeader
        title="Resumen del día"
        description="Métricas clave de tu panadería en tiempo real."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {homeStats.map((stat) => (
          <DashboardStatCard
            key={stat.title}
            title={stat.title}
            value={formatStatValue(stat, {
              formatCurrency,
              formatNumber,
              formatPercent,
            })}
            change={stat.change}
            icon={statIcons[stat.title as keyof typeof statIcons]}
            tone={statTones[stat.title as keyof typeof statTones]}
          />
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="rounded-2xl border border-border/50 bg-card p-5 shadow-sm lg:col-span-3">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-lg font-semibold">Pedidos recientes</h3>
              <p className="text-sm text-muted-foreground">Última actividad de la tienda</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="rounded-lg text-primary"
              render={<Link href="/dashboard/orders" />}
            >
              Ver todos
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

        <section className="rounded-2xl border border-border/50 bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-5">
            <h3 className="font-heading text-lg font-semibold">Cakes más vendidos</h3>
            <p className="text-sm text-muted-foreground">Top cakes — 30 días</p>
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
                      {formatNumber(product.sold)} vendidos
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
