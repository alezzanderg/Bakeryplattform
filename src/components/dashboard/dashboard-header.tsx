"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  BellIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "lucide-react";

import { dashboardNav } from "@/config/dashboard-nav";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/components/dashboard/current-user-provider";
import { signOut } from "@/lib/auth/actions";
import { getInitials } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
  onMenuClick?: () => void;
  className?: string;
};

function getPageTitle(pathname: string) {
  const items = dashboardNav.flatMap((group) => group.items);

  return (
    items
      .filter(
        (item) =>
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href)),
      )
      .sort((a, b) => b.href.length - a.href.length)[0]?.title ?? "Inicio"
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="rounded-full text-muted-foreground"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={
        !mounted
          ? "Cambiar tema"
          : isDark
            ? "Activar modo claro"
            : "Activar modo oscuro"
      }
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}

export function DashboardHeader({
  onMenuClick,
  className,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const user = useCurrentUser();
  const displayName = user?.name ?? "Invitada";
  const initials = user ? getInitials(user.name) : "·";

  return (
    <header
      className={cn(
        "flex h-16 shrink-0 items-center justify-between gap-6 px-4 lg:px-6",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 rounded-full lg:hidden"
          onClick={onMenuClick}
          aria-label="Abrir menú"
        >
          <MenuIcon />
        </Button>

        <h1 className="truncate font-heading text-xl font-semibold tracking-tight">
          {pageTitle}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <ThemeToggle />

        <Button
          variant="ghost"
          size="icon-sm"
          className="relative rounded-full text-muted-foreground"
          aria-label="Notificaciones"
        >
          <BellIcon />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-background" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="ml-1 rounded-full"
                aria-label="Cuenta"
              />
            }
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-linear-to-br from-primary to-chart-4 text-xs font-bold text-primary-foreground">
              {initials}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <span className="block truncate font-medium">{displayName}</span>
                {user?.email ? (
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                ) : null}
              </DropdownMenuLabel>
              <DropdownMenuItem render={<Link href="/dashboard/settings?tab=account" />}>
                <UserIcon />
                Perfil
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
                <SettingsIcon />
                Configuración
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
                <LogOutIcon />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
