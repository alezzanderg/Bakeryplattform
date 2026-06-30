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
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
          isActive
            ? "bg-primary-foreground/15"
            : "bg-muted/80 group-hover:bg-background",
        )}
      >
        <Icon
          className={cn(
            "size-4",
            isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        />
      </span>
      <span className="flex-1 truncate">{title}</span>
      {badge ? (
        <span
          className={cn(
            "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
            isActive
              ? "bg-primary-foreground/20 text-primary-foreground"
              : "bg-primary/10 text-primary",
          )}
        >
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
