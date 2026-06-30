"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardStatusBadge,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/dashboard/types";

export function OrdersPageContent({ orders }: { orders: Order[] }) {
  const { formatCurrency } = useAppSettings();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Pedidos"
        description="Gestiona pedidos de cakes y haz seguimiento de entregas."
        actions={
          <Button
            className="rounded-xl"
            render={<Link href="/dashboard/orders/new" />}
          >
            <PlusIcon />
            Nuevo pedido
          </Button>
        }
      />

      <DashboardPanel>
        <DashboardPanelContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">Pedido</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Detalle</th>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border/40 last:border-0 hover:bg-muted/40"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {order.code}
                    </Link>
                  </td>
                  <td className="px-5 py-4 font-medium">{order.customer}</td>
                  <td className="max-w-[200px] truncate px-5 py-4 text-muted-foreground">
                    {order.items}
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">{order.date}</td>
                  <td className="px-5 py-4">
                    <DashboardStatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-4 text-right font-semibold">
                    {formatCurrency(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
