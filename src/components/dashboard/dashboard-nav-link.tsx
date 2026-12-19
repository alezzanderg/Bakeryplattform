"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardNavLinkProps = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  onNavigate?: () => void;
};

export function DashboardNavLink({
  title,
  href,
  icon: Icon,
  badge,
  onNavigate,
}: DashboardNavLinkProps) {
  const pathname = usePathname();
  const isActive =
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        isActive
          ? "bg-sidebar-primary text-sidebar-primary-foreground"
          : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      <Icon className="size-4.5 shrink-0" />
      <span className="flex-1 truncate">{title}</span>
      {badge ? (
        <span
          className={cn(
            "min-w-5 rounded-full px-1.5 text-center text-xs font-semibold tabular-nums",
            isActive ? "bg-sidebar/15" : "bg-sidebar-accent text-white",
          )}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
