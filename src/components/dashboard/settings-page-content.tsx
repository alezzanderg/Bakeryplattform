"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BellIcon,
  Building2Icon,
  CoinsIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { useCurrentUser } from "@/components/dashboard/current-user-provider";
import { TeamSettings } from "@/components/dashboard/team-settings";
import { UnitsCurrencySettings } from "@/components/dashboard/units-currency-settings";
import { authClient } from "@/lib/auth/client";
import { getInitials } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const notificationOptions = [
  {
    id: "new-order",
    label: "Nuevo pedido recibido",
    description: "Aviso cuando entra un pedido de cake.",
  },
  {
    id: "low-stock",
    label: "Stock bajo en inventario",
    description: "Alerta cuando un ingrediente está por agotarse.",
  },
  {
    id: "daily-summary",
    label: "Resumen diario de ventas",
    description: "Email con ventas y pedidos del día.",
  },
];

const settingsTabs = ["account", "business", "team", "units", "notifications"] as const;
type SettingsTab = (typeof settingsTabs)[number];

function isSettingsTab(value: string | null): value is SettingsTab {
  return settingsTabs.includes(value as SettingsTab);
}

export function SettingsPageContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    isSettingsTab(tabParam) ? tabParam : "account",
  );

  const user = useCurrentUser();
  const displayName = user?.name ?? "";

  const [account, setAccount] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  // Sincroniza los campos (controlados) cuando llega el usuario autenticado.
  useEffect(() => {
    const [first, ...rest] = (user?.name ?? "").split(" ");
    setAccount((prev) => ({
      ...prev,
      firstName: first ?? "",
      lastName: rest.join(" "),
      email: user?.email ?? "",
    }));
  }, [user?.name, user?.email]);

  // Información de la pastelería = organización activa de Neon Auth.
  const activeOrg = authClient.useActiveOrganization();
  const orgName = activeOrg.data?.name ?? "";

  const [business, setBusiness] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    openTime: "07:00",
    closeTime: "20:00",
  });

  useEffect(() => {
    setBusiness((prev) => ({ ...prev, name: orgName }));
  }, [orgName]);

  useEffect(() => {
    if (isSettingsTab(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title="Configuración"
        description="Administra tu cuenta, pastelería, costes y preferencias del panel."
        actions={
          <Button className="rounded-xl">Guardar cambios</Button>
        }
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (isSettingsTab(value)) setActiveTab(value);
        }}
        className="gap-6"
      >
        <div className="overflow-x-auto pb-1">
          <TabsList
            variant="line"
            className="h-auto w-max min-w-full justify-start gap-1 bg-transparent p-0 sm:min-w-0"
          >
            <TabsTrigger value="account" className="gap-2 px-3 py-2">
              <UserIcon />
              Cuenta
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2 px-3 py-2">
              <Building2Icon />
              Negocio
            </TabsTrigger>
            <TabsTrigger value="team" className="gap-2 px-3 py-2">
              <UsersIcon />
              Equipo
            </TabsTrigger>
            <TabsTrigger value="units" className="gap-2 px-3 py-2">
              <CoinsIcon />
              Unidades y costes
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2 px-3 py-2">
              <BellIcon />
              Notificaciones
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="account" className="space-y-5">
          <DashboardPanel>
            <DashboardPanelHeader
              title="Perfil de cuenta"
              description="Tu información personal en el panel"
            />
            <DashboardPanelContent className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-primary to-chart-4 text-lg font-bold text-primary-foreground">
                  {user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={displayName}
                      className="size-full object-cover"
                    />
                  ) : (
                    getInitials(displayName || "·")
                  )}
                </span>
                <div className="space-y-2">
                  <p className="font-medium">{displayName || "Tu cuenta"}</p>
                  <p className="text-sm text-muted-foreground">
                    {user?.email ?? ""}
                  </p>
                  <Button variant="outline" size="sm" className="rounded-lg">
                    Cambiar foto
                  </Button>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-first-name">Nombre</Label>
                  <Input
                    id="profile-first-name"
                    value={account.firstName}
                    onChange={(event) =>
                      setAccount((prev) => ({
                        ...prev,
                        firstName: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-last-name">Apellidos</Label>
                  <Input
                    id="profile-last-name"
                    value={account.lastName}
                    onChange={(event) =>
                      setAccount((prev) => ({
                        ...prev,
                        lastName: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={account.email}
                    onChange={(event) =>
                      setAccount((prev) => ({
                        ...prev,
                        email: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-phone">Teléfono</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    placeholder="+34 600 000 000"
                    value={account.phone}
                    onChange={(event) =>
                      setAccount((prev) => ({
                        ...prev,
                        phone: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="profile-role">Rol</Label>
                  <select
                    id="profile-role"
                    defaultValue="admin"
                    className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-xs"
                  >
                    <option value="admin">Administradora</option>
                    <option value="baker">Pastelera</option>
                    <option value="staff">Equipo</option>
                  </select>
                </div>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader
              title="Seguridad"
              description="Actualiza tu contraseña de acceso"
            />
            <DashboardPanelContent className="grid max-w-xl gap-5">
              <div className="space-y-2">
                <Label htmlFor="current-password">Contraseña actual</Label>
                <Input id="current-password" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Nueva contraseña</Label>
                <Input id="new-password" type="password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar contraseña</Label>
                <Input id="confirm-password" type="password" />
              </div>
              <div>
                <Button variant="outline" size="sm" className="rounded-lg">
                  Actualizar contraseña
                </Button>
              </div>
            </DashboardPanelContent>
          </DashboardPanel>
        </TabsContent>

        <TabsContent value="business" className="space-y-5">
          <DashboardPanel>
            <DashboardPanelHeader
              title="Información de la pastelería"
              description="Datos visibles en pedidos y facturas"
            />
            <DashboardPanelContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bakery-name">Nombre</Label>
                <Input
                  id="bakery-name"
                  placeholder="Nombre de tu pastelería"
                  value={business.name}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bakery-email">Email de contacto</Label>
                <Input
                  id="bakery-email"
                  type="email"
                  placeholder="hola@tupasteleria.com"
                  value={business.email}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, email: event.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bakery-phone">Teléfono</Label>
                <Input
                  id="bakery-phone"
                  placeholder="+34 600 000 000"
                  value={business.phone}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, phone: event.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bakery-address">Dirección</Label>
                <Input
                  id="bakery-address"
                  placeholder="Calle, número, ciudad"
                  value={business.address}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, address: event.target.value }))
                  }
                />
              </div>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader
              title="Horario de apertura"
              description="Define cuándo aceptas pedidos de cakes"
            />
            <DashboardPanelContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="open-time">Apertura</Label>
                <Input
                  id="open-time"
                  type="time"
                  value={business.openTime}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, openTime: event.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="close-time">Cierre</Label>
                <Input
                  id="close-time"
                  type="time"
                  value={business.closeTime}
                  onChange={(event) =>
                    setBusiness((prev) => ({ ...prev, closeTime: event.target.value }))
                  }
                />
              </div>
            </DashboardPanelContent>
          </DashboardPanel>
        </TabsContent>

        <TabsContent value="team">
          <TeamSettings />
        </TabsContent>

        <TabsContent value="units">
          <DashboardPanel>
            <DashboardPanelHeader
              title="Unidades y costes"
              description="Moneda, unidades de peso y tarifa horaria de mano de obra"
            />
            <DashboardPanelContent>
              <UnitsCurrencySettings />
            </DashboardPanelContent>
          </DashboardPanel>
        </TabsContent>

        <TabsContent value="notifications">
          <DashboardPanel>
            <DashboardPanelHeader
              title="Notificaciones"
              description="Elige qué alertas quieres recibir"
            />
            <DashboardPanelContent className="space-y-3">
              {notificationOptions.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/60 px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <span className="space-y-0.5">
                    <span className="block text-sm font-medium">
                      {option.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
                  />
                </label>
              ))}
            </DashboardPanelContent>
          </DashboardPanel>
        </TabsContent>
      </Tabs>
    </DashboardPageContainer>
  );
}
