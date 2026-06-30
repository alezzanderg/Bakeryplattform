"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CakeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MapPinIcon,
  PlusIcon,
  ShoppingBagIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Fulfillment, Order } from "@/lib/dashboard/types";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const fulfillmentStyles: Record<
  Fulfillment,
  { dot: string; chip: string; icon: typeof MapPinIcon }
> = {
  Entrega: {
    dot: "bg-chart-5",
    chip: "bg-chart-5/15 text-chart-5",
    icon: MapPinIcon,
  },
  Recogida: {
    dot: "bg-chart-2",
    chip: "bg-chart-2/15 text-chart-2",
    icon: ShoppingBagIcon,
  },
};

export function DeliveryCalendarContent({ orders }: { orders: Order[] }) {
  const { formatCurrency } = useAppSettings();

  const today = useMemo(() => new Date(), []);
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const ordersByDate = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const order of orders) {
      const list = map.get(order.deliveryDate) ?? [];
      list.push(order);
      map.set(order.deliveryDate, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.deliveryTime.localeCompare(b.deliveryTime));
    }
    return map;
  }, []);

  const cells = useMemo(() => {
    const firstOfMonth = new Date(view.year, view.month, 1);
    const startWeekday = (firstOfMonth.getDay() + 6) % 7; // Lunes = 0

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(view.year, view.month, 1 - startWeekday + index);
      const key = dateKey(date.getFullYear(), date.getMonth(), date.getDate());
      return {
        key,
        day: date.getDate(),
        inMonth: date.getMonth() === view.month,
        deliveries: ordersByDate.get(key) ?? [],
      };
    });
  }, [view, ordersByDate]);

  const monthLabel = capitalize(
    new Intl.DateTimeFormat("es", { month: "long", year: "numeric" }).format(
      new Date(view.year, view.month, 1),
    ),
  );

  const selectedOrders = ordersByDate.get(selectedKey) ?? [];
  const selectedDate = useMemo(() => {
    const [year, month, day] = selectedKey.split("-").map(Number);
    return new Date(year, month - 1, day);
  }, [selectedKey]);
  const selectedLabel = capitalize(
    new Intl.DateTimeFormat("es", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(selectedDate),
  );

  // Resumen rápido
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const weekStartKey = dateKey(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate(),
  );
  const weekEndKey = dateKey(
    weekEnd.getFullYear(),
    weekEnd.getMonth(),
    weekEnd.getDate(),
  );

  const todayCount = ordersByDate.get(todayKey)?.length ?? 0;
  const weekCount = orders.filter(
    (order) =>
      order.deliveryDate >= weekStartKey && order.deliveryDate <= weekEndKey,
  ).length;
  const pendingTotal = orders
    .filter(
      (order) => order.status !== "Entregado" && order.status !== "Cancelado",
    )
    .reduce((sum, order) => sum + (order.total - order.deposit), 0);

  function changeMonth(delta: number) {
    setView((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function goToToday() {
    setView({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  }

  const summary = [
    { label: "Entregas hoy", value: String(todayCount), tone: "bg-primary/10 text-primary" },
    { label: "Esta semana", value: String(weekCount), tone: "bg-chart-2/15 text-chart-2" },
    {
      label: "Pendiente de cobro",
      value: formatCurrency(pendingTotal),
      tone: "bg-chart-3/15 text-chart-3",
    },
  ];

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Calendario de entregas"
        description="Visualiza qué cakes se entregan o recogen cada día. Nunca cruces un pedido."
        actions={
          <Button
            className="rounded-xl"
            render={
              <Link
                href={`/dashboard/orders/new?deliveryDate=${selectedKey}`}
              />
            }
          >
            <PlusIcon />
            Nuevo pedido
          </Button>
        }
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-sm"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                item.tone,
              )}
            >
              {item.label === "Pendiente de cobro" ? "$" : item.value}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold tabular-nums">
                {item.value}
              </p>
              <p className="truncate text-xs font-medium text-muted-foreground">
                {item.label}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Calendario */}
        <section className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm sm:p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold">{monthLabel}</h3>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={goToToday}
              >
                Hoy
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-lg"
                onClick={() => changeMonth(-1)}
                aria-label="Mes anterior"
              >
                <ChevronLeftIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-lg"
                onClick={() => changeMonth(1)}
                aria-label="Mes siguiente"
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((weekday) => (
              <div
                key={weekday}
                className="py-1 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {weekday}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedKey;
              const count = cell.deliveries.length;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedKey(cell.key)}
                  className={cn(
                    "flex min-h-16 flex-col rounded-xl border p-1.5 text-left transition-colors sm:min-h-24",
                    isSelected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-transparent hover:border-border hover:bg-muted/50",
                    !cell.inMonth && "opacity-40",
                  )}
                  aria-current={isToday ? "date" : undefined}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground",
                      )}
                    >
                      {cell.day}
                    </span>
                    {count > 0 ? (
                      <span className="flex size-4 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary sm:hidden">
                        {count}
                      </span>
                    ) : null}
                  </div>

                  {count > 0 ? (
                    <div className="mt-1 hidden flex-col gap-0.5 sm:flex">
                      {cell.deliveries.slice(0, 2).map((order) => {
                        const style = fulfillmentStyles[order.fulfillment];
                        return (
                          <span
                            key={order.id}
                            className="flex items-center gap-1 rounded-md bg-muted/70 px-1 py-0.5 text-[10px] font-medium"
                          >
                            <span
                              className={cn("size-1.5 shrink-0 rounded-full", style.dot)}
                            />
                            <span className="tabular-nums text-muted-foreground">
                              {order.deliveryTime}
                            </span>
                            <span className="truncate">
                              {order.customer.split(" ")[0]}
                            </span>
                          </span>
                        );
                      })}
                      {count > 2 ? (
                        <span className="px-1 text-[10px] font-semibold text-muted-foreground">
                          +{count - 2} más
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* Agenda del día */}
        <section className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
          <div className="mb-4">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Agenda del día
            </p>
            <h3 className="font-heading text-lg font-semibold">{selectedLabel}</h3>
            <p className="text-sm text-muted-foreground">
              {selectedOrders.length === 0
                ? "Sin entregas programadas"
                : `${selectedOrders.length} ${
                    selectedOrders.length === 1 ? "entrega" : "entregas"
                  }`}
            </p>
          </div>

          {selectedOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-muted/40 px-4 py-10 text-center">
              <span className="text-4xl">🎂</span>
              <p className="text-sm font-medium text-muted-foreground">
                Día libre de entregas
              </p>
              <p className="text-xs text-muted-foreground">
                Un buen momento para preparar masa con anticipación.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {selectedOrders.map((order) => {
                const style = fulfillmentStyles[order.fulfillment];
                const FulfillmentIcon = style.icon;
                const pending = order.total - order.deposit;

                return (
                  <li key={order.id}>
                   <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="block rounded-xl border border-border/60 bg-background/40 p-3 transition-colors hover:border-primary/50 hover:bg-primary/5"
                   >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                        <ClockIcon className="size-3.5 text-muted-foreground" />
                        {order.deliveryTime}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          style.chip,
                        )}
                      >
                        <FulfillmentIcon className="size-3" />
                        {order.fulfillment}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-sm font-semibold">{order.customer}</span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {order.code}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                      <CakeIcon className="mt-0.5 size-3.5 shrink-0" />
                      {order.items}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/50 pt-2.5">
                      <DashboardStatusBadge status={order.status} />
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">
                          {formatCurrency(order.total)}
                        </p>
                        <p
                          className={cn(
                            "text-[11px] font-medium tabular-nums",
                            pending > 0 ? "text-destructive" : "text-chart-2",
                          )}
                        >
                          {pending > 0
                            ? `Saldo ${formatCurrency(pending)}`
                            : "Pagado ✓"}
                        </p>
                      </div>
                    </div>
                   </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </DashboardPageContainer>
  );
}
