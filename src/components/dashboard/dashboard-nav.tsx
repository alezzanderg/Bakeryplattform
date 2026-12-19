"use client";

import type { DashboardNavGroup } from "@/config/dashboard-nav";

import { DashboardNavLink } from "./dashboard-nav-link";
import { useT } from "@/lib/i18n/client";

type DashboardNavProps = {
  groups: DashboardNavGroup[];
  onNavigate?: () => void;
  navBadges?: Record<string, number>;
};

export function DashboardNav({
  groups,
  onNavigate,
  navBadges,
}: DashboardNavProps) {
  const t = useT();
  return (
    <nav className="flex flex-col gap-7" aria-label={t("Panel de navegación")}>
      {groups.map((group, index) => (
        <div key={group.label ?? `group-${index}`} className="flex flex-col gap-1.5">
          {group.label ? (
            <p className="px-3 pb-1 text-sm text-sidebar-foreground/60">
              {t(group.label)}
            </p>
          ) : null}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => {
              const dynamicBadge = navBadges?.[item.href];
              return (
                <li key={item.href}>
                  <DashboardNavLink
                    {...item}
                    title={t(item.title)}
                    badge={dynamicBadge ? String(dynamicBadge) : item.badge}
                    onNavigate={onNavigate}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
