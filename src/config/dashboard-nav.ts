import {
  LayoutDashboardIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  CakeIcon,
  BookOpenIcon,
  WarehouseIcon,
  UsersIcon,
  TrendingUpIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export type DashboardNavGroup = {
  label?: string;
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
        title: "Recetas",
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
        title: "Configuración",
        href: "/dashboard/settings",
        icon: SettingsIcon,
      },
    ],
  },
];
