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
import { ShareChart } from "@/components/ui/share-chart";
import { CHART_COLORS, CHART_REST_COLOR, topWithRest } from "@/lib/dashboard/chart-colors";
import { formatStatValue } from "@/lib/dashboard/format-stat";
import type {
  AnalyticsStat,
  TopProductAnalytics,
} from "@/lib/dashboard/types";
import type { WeeklyRevenue } from "@/lib/dashboard/weekly-revenue";
import { useLocale, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export function AnalyticsPageContent({
  analyticsStats,
  topProductsAnalytics,
  weeklySales,
}: {
  analyticsStats: AnalyticsStat[];
  topProductsAnalytics: TopProductAnalytics[];
  weeklySales: WeeklyRevenue[];
}) {
  const t = useT();
  const { formatCurrency, formatNumber, formatPercent } = useAppSettings();
  const revenue = topWithRest(topProductsAnalytics, (product) => product.revenue, 4);
  const revenueSegments = [
    ...revenue.top.map((product, index) => ({
      label: product.name,
      value: product.revenue,
      color: CHART_COLORS[index % CHART_COLORS.length],
    })),
    ...(revenue.rest > 0 ? [{ label: t("Otros"), value: revenue.rest, color: CHART_REST_COLOR }] : []),
  ];

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Estadísticas")}
        description={t("Cómo va tu pastelería: ingresos, pedidos y clientas que repiten.")}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {analyticsStats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border/60 bg-card p-5"
          >
            <p className="text-sm font-medium text-muted-foreground">{t(stat.label)}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {formatStatValue(stat, { formatCurrency, formatNumber, formatPercent })}
            </p>
            {stat.change ? (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-primary">
                <TrendingUpIcon className="size-3.5" />
                {stat.change}{" "}{t("vs. periodo anterior")}
              </p>
            ) : null}
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <DashboardPanel>
          <DashboardPanelHeader
            title={t("Ventas por semana")}
            description={t("{total} en las últimas {n} semanas, por fecha de entrega", {
              total: formatCurrency(weeklySales.reduce((sum, week) => sum + week.revenue, 0)),
              n: weeklySales.length,
            })}
          />
          <DashboardPanelContent>
            <WeeklySalesChart weeks={weeklySales} formatCurrency={formatCurrency} />
          </DashboardPanelContent>
        </DashboardPanel>

        <DashboardPanel>
          <DashboardPanelHeader
            title={t("Cakes más rentables")}
            description={t("Por ingresos generados")}
          />
          <DashboardPanelContent>
            {revenueSegments.length > 0 ? (
              <ShareChart variant="pie" segments={revenueSegments} formatValue={formatCurrency} />
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("Aún no hay ventas en este periodo.")}
              </p>
            )}
          </DashboardPanelContent>
        </DashboardPanel>
      </div>
    </DashboardPageContainer>
  );
}

function WeeklySalesChart({
  weeks,
  formatCurrency,
}: {
  weeks: WeeklyRevenue[];
  formatCurrency: (value: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const max = Math.max(...weeks.map((week) => week.revenue), 0);
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const label = (week: WeeklyRevenue) => day.format(new Date(`${week.weekStart}T00:00:00Z`));

  if (max === 0) {
    return (
      <p className="flex h-48 items-center justify-center text-center text-sm text-muted-foreground">
        {t("Aún no hay ventas en estas semanas. Aparecerán aquí al registrar pedidos.")}
      </p>
    );
  }

  return (
    <ol className="flex h-56 items-stretch gap-2" aria-label={t("Ventas por semana")}>
      {weeks.map((week, index) => {
        const current = index === weeks.length - 1;
        const description = t("Semana del {date}: {total}, {n} pedidos", {
          date: label(week),
          total: formatCurrency(week.revenue),
          n: week.orders,
        });
        return (
          <li key={week.weekStart} className="group flex min-w-0 flex-1 flex-col items-center gap-2">
            <span className="sr-only">{description}</span>
            <div aria-hidden className="relative flex w-full flex-1 items-end" title={description}>
              <div
                className={cn(
                  "w-full rounded-t-lg motion-safe:transition-colors",
                  current ? "bg-primary" : "bg-primary/35 group-hover:bg-primary/60",
                )}
                style={{ height: week.revenue > 0 ? `max(${(week.revenue / max) * 100}%, 4px)` : 0 }}
              />
              <span className="pointer-events-none absolute inset-x-0 -top-1 hidden -translate-y-full text-center text-xs font-semibold whitespace-nowrap group-hover:block">
                {formatCurrency(week.revenue)}
              </span>
            </div>
            <span aria-hidden className={cn("text-xs text-muted-foreground", current && "font-semibold text-foreground")}>
              {label(week)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
