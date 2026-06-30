"use client";

import Link from "next/link";
import { SparklesIcon, XIcon } from "lucide-react";

import { dashboardNav } from "@/config/dashboard-nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { DashboardNav } from "./dashboard-nav";

type DashboardSidebarProps = {
  open?: boolean;
  onClose?: () => void;
  className?: string;
  navBadges?: Record<string, number>;
};

export function DashboardSidebar({
  open = false,
  onClose,
  className,
  navBadges,
}: DashboardSidebarProps) {
  return (
    <>
      <div
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-[17.5rem] shrink-0 flex-col transition-transform duration-300 ease-out",
          "lg:relative lg:z-auto lg:h-full lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          className,
        )}
      >
        <div className="flex h-full min-h-0 flex-col rounded-none bg-sidebar p-3 shadow-none lg:my-3 lg:ml-3 lg:rounded-2xl lg:border lg:border-sidebar-border/60 lg:shadow-sm">
          <div className="flex items-center justify-between gap-3 px-2 py-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-3"
              onClick={onClose}
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-chart-4 text-primary-foreground shadow-sm shadow-primary/30">
                <SparklesIcon className="size-4.5" />
              </span>
              <div className="leading-tight">
                <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
                  Dolce Oliv
                </p>
                <p className="text-[11px] font-medium text-muted-foreground">
                  Pastelería de cakes 🍰
                </p>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={onClose}
              aria-label="Cerrar menú"
            >
              <XIcon />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-1 py-2">
            <DashboardNav
              groups={dashboardNav}
              onNavigate={onClose}
              navBadges={navBadges}
            />
          </div>

          <div className="mt-auto p-2">
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/15 via-accent/40 to-chart-3/20 p-4">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-6 -right-4 text-5xl opacity-40"
              >
                🧁
              </span>
              <p className="relative text-sm font-semibold text-foreground">
                Horneando algo nuevo
              </p>
              <p className="relative mt-1 text-xs leading-relaxed text-muted-foreground">
                Próximamente: pedidos personalizados de cakes y alertas de ingredientes.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
