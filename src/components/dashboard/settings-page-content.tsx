"use client";

import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useState,
} from "react";
import { Building2Icon, CoinsIcon, Loader2Icon, UserIcon, UsersIcon } from "lucide-react";
import { toast } from "sonner";

import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { TeamSettings } from "@/components/dashboard/team-settings";
import { UnitsCurrencySettings } from "@/components/dashboard/units-currency-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ORGANIZATION_ROLE_LABELS, type OrganizationRole } from "@/lib/auth/organization-roles";
import { getInitials, type SessionUser } from "@/lib/auth/session";
import { useT } from "@/lib/i18n/client";
import {
  changePassword,
  saveAccount,
  saveBusiness,
  type SettingsFormState,
} from "@/lib/settings/actions";

const settingsTabs = ["account", "business", "team", "units"] as const;
type SettingsTab = (typeof settingsTabs)[number];

function isSettingsTab(value: string | null): value is SettingsTab {
  return settingsTabs.includes(value as SettingsTab);
}

type Business = {
  name: string;
  email: string;
  phone: string;
  address: string;
  openTime: string;
  closeTime: string;
};

type Action = (state: SettingsFormState, data: FormData) => Promise<SettingsFormState>;

/**
 * Formulario con Server Action que conserva lo escrito si hay error (React
 * vacía el formulario al terminar una acción) y avisa al guardar.
 */
function useSettingsForm(action: Action, success: string, { resetOnSuccess = false } = {}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const [form, setForm] = useState<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!state.ok) return;
    toast.success(success);
    if (resetOnSuccess) form?.reset();
  }, [state.ok, success, resetOnSuccess, form]);

  return {
    state,
    pending,
    props: {
      ref: setForm,
      onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      },
    },
  };
}

function FormError({ state }: { state: SettingsFormState }) {
  return state.error ? (
    <p role="alert" className="text-sm font-medium text-destructive">
      {state.error}
    </p>
  ) : null;
}

function SaveButton({ form, pending, label }: { form: string; pending: boolean; label: string }) {
  return (
    <Button type="submit" form={form} size="lg" disabled={pending}>
      {pending ? <Loader2Icon className="animate-spin" /> : null}
      {label}
    </Button>
  );
}

export function SettingsPageContent({
  user,
  hasPassword,
  role,
  business,
}: {
  user: SessionUser;
  hasPassword: boolean;
  role: string | null;
  business: Business;
}) {
  const t = useT();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    isSettingsTab(tabParam) ? tabParam : "account",
  );

  const account = useSettingsForm(saveAccount, t("Perfil guardado"));
  const password = useSettingsForm(changePassword, t("Contraseña actualizada"), {
    resetOnSuccess: true,
  });
  const bakery = useSettingsForm(saveBusiness, t("Datos de la pastelería guardados"));

  const canEditBusiness = role === "owner" || role === "admin";
  const roleLabel =
    role && role in ORGANIZATION_ROLE_LABELS
      ? t(ORGANIZATION_ROLE_LABELS[role as OrganizationRole])
      : null;
  const [firstName, ...rest] = user.name.split(" ");

  // Las pestañas de equipo y unidades guardan cada cambio al momento.
  const headerSave =
    activeTab === "account" ? (
      <SaveButton form="account-form" pending={account.pending} label={t("Guardar cambios")} />
    ) : activeTab === "business" && canEditBusiness ? (
      <SaveButton form="business-form" pending={bakery.pending} label={t("Guardar cambios")} />
    ) : null;

  return (
    <DashboardPageContainer>
      <DashboardPageHeader
        title={t("Configuración")}
        description={t("Administra tu cuenta, pastelería, costes y preferencias del panel.")}
        actions={headerSave}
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
              {t("Cuenta")}
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2 px-3 py-2">
              <Building2Icon />
              {t("Negocio")}
            </TabsTrigger>
            <TabsTrigger value="team" className="gap-2 px-3 py-2">
              <UsersIcon />
              {t("Equipo")}
            </TabsTrigger>
            <TabsTrigger value="units" className="gap-2 px-3 py-2">
              <CoinsIcon />
              {t("Unidades y costes")}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="account" className="space-y-5">
          <DashboardPanel>
            <DashboardPanelHeader
              title={t("Perfil de cuenta")}
              description={t("Tu información personal en el panel")}
            />
            <DashboardPanelContent>
              <form id="account-form" {...account.props} className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-lg font-bold text-primary-foreground">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                    ) : (
                      getInitials(user.name || "·")
                    )}
                  </span>
                  <div>
                    <p className="font-medium">{user.name || t("Tu cuenta")}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    {roleLabel ? (
                      <p className="text-sm text-muted-foreground">{roleLabel}</p>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-first-name">{t("Nombre")}</Label>
                    <Input
                      id="profile-first-name"
                      name="firstName"
                      required
                      maxLength={60}
                      autoComplete="given-name"
                      defaultValue={firstName}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-last-name">{t("Apellidos")}</Label>
                    <Input
                      id="profile-last-name"
                      name="lastName"
                      maxLength={80}
                      autoComplete="family-name"
                      defaultValue={rest.join(" ")}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="profile-email">Email</Label>
                    <Input
                      id="profile-email"
                      type="email"
                      value={user.email}
                      readOnly
                      aria-describedby="profile-email-help"
                      className="bg-muted/50 sm:max-w-md"
                    />
                    <p id="profile-email-help" className="text-sm text-muted-foreground">
                      {t("Es el correo con el que inicias sesión.")}
                    </p>
                  </div>
                </div>
                <FormError state={account.state} />
                <SaveButton form="account-form" pending={account.pending} label={t("Guardar cambios")} />
              </form>
            </DashboardPanelContent>
          </DashboardPanel>

          <DashboardPanel>
            <DashboardPanelHeader
              title={t("Seguridad")}
              description={
                hasPassword
                  ? t("Actualiza tu contraseña de acceso")
                  : t("Tu cuenta entra con Google y no tiene contraseña.")
              }
            />
            {hasPassword ? (
              <DashboardPanelContent>
                <form id="password-form" {...password.props} className="grid max-w-xl gap-5">
                  {/* Para que el gestor de contraseñas sepa a qué cuenta pertenece. */}
                  <input type="hidden" name="username" autoComplete="username" value={user.email} />
                  <div className="space-y-2">
                    <Label htmlFor="current-password">{t("Contraseña actual")}</Label>
                    <Input
                      id="current-password"
                      name="currentPassword"
                      type="password"
                      required
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">{t("Nueva contraseña")}</Label>
                    <Input
                      id="new-password"
                      name="newPassword"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">{t("Confirmar contraseña")}</Label>
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t("Se cerrará la sesión en tus otros dispositivos.")}
                  </p>
                  <FormError state={password.state} />
                  <div>
                    <SaveButton
                      form="password-form"
                      pending={password.pending}
                      label={t("Actualizar contraseña")}
                    />
                  </div>
                </form>
              </DashboardPanelContent>
            ) : null}
          </DashboardPanel>
        </TabsContent>

        <TabsContent value="business">
          <form id="business-form" {...bakery.props} className="space-y-5">
            <fieldset disabled={!canEditBusiness} className="space-y-5">
              <DashboardPanel>
                <DashboardPanelHeader
                  title={t("Información de la pastelería")}
                  description={t("Datos visibles en pedidos y facturas")}
                />
                <DashboardPanelContent className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="bakery-name">{t("Nombre")}</Label>
                    <Input
                      id="bakery-name"
                      name="name"
                      required
                      maxLength={80}
                      placeholder={t("Nombre de tu pastelería")}
                      defaultValue={business.name}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bakery-email">{t("Email de contacto")}</Label>
                    <Input
                      id="bakery-email"
                      name="email"
                      type="email"
                      maxLength={120}
                      placeholder={t("hola@tupasteleria.com")}
                      defaultValue={business.email}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bakery-phone">{t("Teléfono")}</Label>
                    <Input
                      id="bakery-phone"
                      name="phone"
                      type="tel"
                      maxLength={40}
                      placeholder="+1 305 555 0100"
                      defaultValue={business.phone}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bakery-address">{t("Dirección")}</Label>
                    <Input
                      id="bakery-address"
                      name="address"
                      maxLength={200}
                      placeholder={t("Calle, número, ciudad")}
                      defaultValue={business.address}
                    />
                  </div>
                </DashboardPanelContent>
              </DashboardPanel>

              <DashboardPanel>
                <DashboardPanelHeader
                  title={t("Horario de apertura")}
                  description={t("Define cuándo aceptas pedidos de cakes")}
                />
                <DashboardPanelContent className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="open-time">{t("Apertura")}</Label>
                    <Input
                      id="open-time"
                      name="openTime"
                      type="time"
                      required
                      defaultValue={business.openTime}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="close-time">{t("Cierre")}</Label>
                    <Input
                      id="close-time"
                      name="closeTime"
                      type="time"
                      required
                      defaultValue={business.closeTime}
                    />
                  </div>
                </DashboardPanelContent>
              </DashboardPanel>
            </fieldset>
            {canEditBusiness ? (
              <>
                <FormError state={bakery.state} />
                <SaveButton form="business-form" pending={bakery.pending} label={t("Guardar cambios")} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("Solo la propietaria o una administradora puede cambiar los datos de la pastelería.")}
              </p>
            )}
          </form>
        </TabsContent>

        <TabsContent value="team">
          <TeamSettings />
        </TabsContent>

        <TabsContent value="units">
          <DashboardPanel>
            <DashboardPanelHeader
              title={t("Unidades y costes")}
              description={t("Moneda, unidades de peso y tarifa horaria de mano de obra")}
            />
            <DashboardPanelContent>
              <UnitsCurrencySettings />
            </DashboardPanelContent>
          </DashboardPanel>
        </TabsContent>
      </Tabs>
    </DashboardPageContainer>
  );
}
