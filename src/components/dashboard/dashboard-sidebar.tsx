"use client";

import Link from "next/link";
import { XIcon } from "lucide-react";

import { dashboardNav } from "@/config/dashboard-nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { CherriesIcon } from "@/components/brand-icons";

import { DashboardNav } from "./dashboard-nav";
import { siteConfig } from "@/config/site";
import { useT } from "@/lib/i18n/client";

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
  const t = useT();
  return (
    <>
      <div
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col transition-transform duration-300 ease-out",
          "lg:relative lg:z-auto lg:h-full lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          className,
        )}
      >
        <div className="flex h-full min-h-0 flex-col bg-sidebar p-3 text-sidebar-foreground">
          <div className="flex items-center justify-between gap-3 px-2 py-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 text-white"
              onClick={onClose}
            >
              <CherriesIcon className="size-9 shrink-0" />
              <div className="leading-tight">
                <p className="font-heading text-2xl text-white">
                  {siteConfig.name}
                </p>
                <p className="mt-1 text-sm text-sidebar-foreground/75">
                  {t("con la chef {name}", { name: siteConfig.chef.name })}
                </p>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-white hover:bg-sidebar-accent hover:text-white lg:hidden"
              onClick={onClose}
              aria-label={t("Cerrar menú")}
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

        </div>
      </aside>
    </>
  );
}
