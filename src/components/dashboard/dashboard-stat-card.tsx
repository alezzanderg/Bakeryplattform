import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardStatCardProps = {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  tone?: "indigo" | "sky" | "violet" | "slate";
};

const toneStyles = {
  indigo: "bg-primary/10 text-primary",
  sky: "bg-chart-2/15 text-chart-2",
  violet: "bg-chart-4/15 text-chart-4",
  slate: "bg-muted text-muted-foreground",
};

const toneGlow = {
  indigo: "bg-primary/10",
  sky: "bg-chart-2/15",
  violet: "bg-chart-4/15",
  slate: "bg-muted-foreground/10",
};

function getTrend(change: string) {
  const trimmed = change.trimStart();
  if (trimmed.startsWith("+")) return "up" as const;
  if (trimmed.startsWith("-")) return "down" as const;
  return "neutral" as const;
}

export function DashboardStatCard({
  title,
  value,
  change,
  icon: Icon,
  tone = "indigo",
}: DashboardStatCardProps) {
  const trend = getTrend(change);

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-border hover:shadow-md">
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-10 -right-10 size-28 rounded-full blur-2xl transition-opacity duration-300 opacity-60 group-hover:opacity-100",
          toneGlow[tone],
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105",
            toneStyles[tone],
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <div className="relative mt-3 flex items-center gap-1.5">
        {trend !== "neutral" ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-semibold",
              trend === "up"
                ? "bg-chart-3/15 text-chart-3"
                : "bg-destructive/10 text-destructive",
            )}
          >
            {trend === "up" ? (
              <TrendingUpIcon className="size-3" />
            ) : (
              <TrendingDownIcon className="size-3" />
            )}
            {change.trimStart().split(" ")[0]}
          </span>
        ) : null}
        <p className="truncate text-xs font-medium text-muted-foreground">
          {trend === "neutral"
            ? change
            : change.trimStart().split(" ").slice(1).join(" ")}
        </p>
      </div>
    </div>
  );
}
