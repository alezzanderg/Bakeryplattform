"use client";

import type { DashboardNavGroup } from "@/config/dashboard-nav";

import { DashboardNavLink } from "./dashboard-nav-link";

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
  return (
    <nav className="flex flex-col gap-7" aria-label="Panel de navegación">
      {groups.map((group, index) => (
        <div key={group.label ?? `group-${index}`} className="flex flex-col gap-1.5">
          {group.label ? (
            <p className="px-3 text-[11px] font-semibold tracking-widest text-muted-foreground/70 uppercase">
              {group.label}
            </p>
          ) : null}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => {
              const dynamicBadge = navBadges?.[item.href];
              return (
                <li key={item.href}>
                  <DashboardNavLink
                    {...item}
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
