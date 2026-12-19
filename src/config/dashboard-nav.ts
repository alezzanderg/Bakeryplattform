import {
  LayoutDashboardIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  CakeIcon,
  BookOpenIcon,
  WarehouseIcon,
  UsersIcon,
  ChefHatIcon,
  MessagesSquareIcon,
  GiftIcon,
  CreditCardIcon,
  TrendingUpIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";

import type { MessageKey } from "@/lib/i18n/core";

export type DashboardNavItem = {
  title: MessageKey;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export type DashboardNavGroup = {
  label?: MessageKey;
  items: DashboardNavItem[];
};

export const dashboardNav: DashboardNavGroup[] = [
  {
    items: [
      {
        title: "Inicio",
        href: "/dashboard",
        icon: LayoutDashboardIcon,
      },
      {
        title: "Estadísticas",
        href: "/dashboard/analytics",
        icon: TrendingUpIcon,
      },
    ],
  },
  {
    label: "Aprende y conecta",
    items: [
      {
        title: "Recetas de la chef",
        href: "/dashboard/chef",
        icon: ChefHatIcon,
      },
      {
        title: "Comunidad",
        href: "/dashboard/community",
        icon: MessagesSquareIcon,
      },
      {
        title: "Referidos",
        href: "/dashboard/referrals",
        icon: GiftIcon,
      },
    ],
  },
  {
    label: "Tu pastelería",
    items: [
      {
        title: "Calendario",
        href: "/dashboard/calendar",
        icon: CalendarDaysIcon,
      },
      {
        title: "Pedidos",
        href: "/dashboard/orders",
        icon: ShoppingBagIcon,
      },
      {
        title: "Cakes",
        href: "/dashboard/products",
        icon: CakeIcon,
      },
      {
        title: "Mis recetas",
        href: "/dashboard/recipes",
        icon: BookOpenIcon,
      },
      {
        title: "Inventario",
        href: "/dashboard/inventory",
        icon: WarehouseIcon,
      },
      {
        title: "Clientes",
        href: "/dashboard/customers",
        icon: UsersIcon,
      },
    ],
  },
  {
    label: "Sistema",
    items: [
      {
        title: "Suscripción",
        href: "/dashboard/billing",
        icon: CreditCardIcon,
      },
      {
        title: "Configuración",
        href: "/dashboard/settings",
        icon: SettingsIcon,
      },
    ],
  },
];
