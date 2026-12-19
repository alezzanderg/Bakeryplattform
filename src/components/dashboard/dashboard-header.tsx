"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from "lucide-react";

import { dashboardNav } from "@/config/dashboard-nav";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { LanguageSwitcher } from "@/components/language-switcher";
import { useT } from "@/lib/i18n/client";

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
  const t = useT();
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
          ? t("Cambiar tema")
          : isDark
            ? t("Activar modo claro")
            : t("Activar modo oscuro")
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
  const t = useT();
  const pathname = usePathname();
  const pageTitle = t(getPageTitle(pathname));
  const user = useCurrentUser();
  const displayName = user?.name ?? t("Invitada");
  const initials = user ? getInitials(user.name) : "·";

  return (
    <header
      className={cn(
        "flex h-14 shrink-0 border-b border-border/70 items-center justify-between gap-6 px-4 lg:px-6",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 rounded-full lg:hidden"
          onClick={onMenuClick}
          aria-label={t("Abrir menú")}
        >
          <MenuIcon />
        </Button>

        <p className="truncate text-sm font-semibold text-muted-foreground">{pageTitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <LanguageSwitcher />
        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="ml-1 shrink-0 overflow-hidden rounded-full border-0 p-0 hover:bg-transparent"
                aria-label={t("Cuenta")}
              />
            }
          >
            <Avatar className="size-8 group-hover/button:brightness-110">
              {user?.image ? <AvatarImage src={user.image} alt={displayName} referrerPolicy="no-referrer" /> : null}
              <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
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
                {t("Perfil")}
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
                <SettingsIcon />
                {t("Configuración")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
                <LogOutIcon />
                {t("Cerrar sesión")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
