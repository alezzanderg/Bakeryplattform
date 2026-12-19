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
import { formatDateTime } from "@/lib/format";
import { useLocale, useT } from "@/lib/i18n/client";

export function OrdersPageContent({ orders }: { orders: Order[] }) {
  const t = useT();
  const locale = useLocale();
  const { formatCurrency } = useAppSettings();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Pedidos")}
        description={t("Gestiona pedidos de cakes y haz seguimiento de entregas.")}
        actions={
          <Button
            className="rounded-xl"
            render={<Link href="/dashboard/orders/new" />}
          >
            <PlusIcon />
            {t("Nuevo pedido")}
          </Button>
        }
      />

      <DashboardPanel>
        <DashboardPanelContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="px-5 py-3 font-medium">{t("Pedido")}</th>
                <th className="px-5 py-3 font-medium">{t("Cliente")}</th>
                <th className="px-5 py-3 font-medium">{t("Detalle")}</th>
                <th className="px-5 py-3 font-medium">{t("Fecha")}</th>
                <th className="px-5 py-3 font-medium">{t("Estado")}</th>
                <th className="px-5 py-3 text-right font-medium">{t("Total")}</th>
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
                  <td className="px-5 py-4 text-muted-foreground">{formatDateTime(order.date, locale)}</td>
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
