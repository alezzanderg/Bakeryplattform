"use client";

import { TrendingUpIcon } from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { useAppSettings } from "@/components/dashboard/settings-provider";
import { formatStatValue } from "@/lib/dashboard/format-stat";
import type {
  AnalyticsStat,
  TopProductAnalytics,
} from "@/lib/dashboard/types";

export function AnalyticsPageContent({
  analyticsStats,
  topProductsAnalytics,
}: {
  analyticsStats: AnalyticsStat[];
  topProductsAnalytics: TopProductAnalytics[];
}) {
  const { formatCurrency, formatNumber, formatPercent } = useAppSettings();

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Estadísticas"
        description="Rendimiento de tu pastelería de cakes en los últimos 30 días."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {analyticsStats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {formatStatValue(stat, { formatCurrency, formatNumber, formatPercent })}
            </p>
            {stat.change ? (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
                <TrendingUpIcon className="size-3.5" />
                {stat.change} vs. periodo anterior
              </p>
            ) : null}
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <DashboardPanel>
          <DashboardPanelHeader
            title="Ventas por semana"
            description="Evolución de ingresos"
          />
          <DashboardPanelContent>
            <div className="flex h-48 items-end justify-between gap-2">
              {[40, 65, 55, 80, 72, 90, 85].map((height, index) => (
                <div key={index} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-lg bg-primary/20 transition-colors hover:bg-primary/30"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {["L", "M", "X", "J", "V", "S", "D"][index]}
                  </span>
                </div>
              ))}
            </div>
          </DashboardPanelContent>
        </DashboardPanel>

        <DashboardPanel>
          <DashboardPanelHeader
            title="Cakes más rentables"
            description="Por ingresos generados"
          />
          <DashboardPanelContent className="space-y-4">
            {topProductsAnalytics.map((product) => (
              <div key={product.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{product.name}</span>
                  <span className="text-muted-foreground">
                    {formatCurrency(product.revenue)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${product.share}%` }}
                  />
                </div>
              </div>
            ))}
          </DashboardPanelContent>
        </DashboardPanel>
      </div>
    </DashboardPageContainer>
  );
}
