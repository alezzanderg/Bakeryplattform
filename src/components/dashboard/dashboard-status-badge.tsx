"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import type { OrderStatus } from "@/lib/dashboard/types";

const statusStyles: Record<OrderStatus, string> = {
  Nuevo: "bg-primary/10 text-primary",
  "En preparación": "bg-chart-2/15 text-chart-2",
  Listo: "bg-chart-3/15 text-chart-3",
  Entregado: "bg-muted text-muted-foreground",
  Cancelado: "bg-destructive/10 text-destructive",
};

type DashboardStatusBadgeProps = {
  status: OrderStatus;
  className?: string;
};

export function DashboardStatusBadge({ status, className }: DashboardStatusBadgeProps) {
  const t = useT();

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
        statusStyles[status],
        className,
      )}
    >
      {t(status)}
    </span>
  );
}
