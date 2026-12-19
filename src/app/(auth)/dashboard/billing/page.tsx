import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SubmitButton } from "@/components/community/forms";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
} from "@/components/dashboard";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { isChef } from "@/lib/auth/chef";
import { getCurrentUser } from "@/lib/auth/server";
import { accessState, canManageBilling, getSubscription } from "@/lib/billing/access";
import { openBillingPortal, startCheckout } from "@/lib/billing/actions";
import { hasReferralDiscount } from "@/lib/billing/referrals";
import { formatPrice, getPlanPrices } from "@/lib/billing/stripe";
import type { MessageKey } from "@/lib/i18n/core";
import { getLocale, getT } from "@/lib/i18n/server";

const ERRORS: Record<string, MessageKey> = {
  role: "Solo la propietaria o una administradora puede gestionar la suscripción.",
  unavailable: "Los pagos no están disponibles en este momento.",
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Suscripción") };
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; checkout?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orgId = await getActiveOrganizationId();
  if (!orgId) redirect("/dashboard");

  const [t, locale, params, subscription, prices, canManage, discount, chef] =
    await Promise.all([
      getT(),
      getLocale(),
      searchParams,
      getSubscription(orgId),
      getPlanPrices(),
      canManageBilling(orgId, user.id),
      hasReferralDiscount(orgId),
      isChef(),
    ]);

  const state = chef ? "complimentary" : accessState(subscription);
  const date = (value: Date | null | undefined) =>
    value ? new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(value) : "";

  const summary = {
    complimentary: t("Tu pastelería tiene acceso completo sin costo."),
    subscribed: subscription?.cancelAtPeriodEnd
      ? t("Cancelaste la suscripción. Mantienes el acceso hasta el {date}.", {
          date: date(subscription.currentPeriodEnd),
        })
      : subscription?.status === "past_due"
        ? t("No pudimos cobrar tu última factura. Actualiza tu método de pago.")
        : t("Suscripción activa. Próxima renovación: {date}.", {
            date: date(subscription?.currentPeriodEnd),
          }),
    trial: t("Estás en la prueba gratis hasta el {date}.", {
      date: date(subscription?.trialEndsAt),
    }),
    expired: t("Tu acceso terminó. Tus datos siguen guardados: suscríbete para volver a usarlos."),
  }[state];

  const error = params.error ? ERRORS[params.error] : undefined;
  const choosing = state === "trial" || state === "expired";

  return (
    <DashboardPageContainer className="max-w-3xl">
      <DashboardPageHeader title={t("Suscripción")} description={summary} />

      {error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {t(error)}
        </p>
      ) : null}
      {params.checkout === "success" && state !== "subscribed" ? (
        <p role="status" className="rounded-xl bg-accent px-4 py-3 text-sm font-medium text-accent-foreground">
          {t("Recibimos tu suscripción. Puede tardar un minuto en activarse; recarga la página.")}
        </p>
      ) : null}

      {choosing && discount ? (
        <p className="text-sm font-medium">
          {t("Llegaste con un enlace de referido: el descuento se aplica al pagar.")}
        </p>
      ) : null}

      {choosing && prices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t(ERRORS.unavailable)}</p>
      ) : null}

      {choosing && prices.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {prices.map((price) => (
            <DashboardPanel key={price.id}>
              <DashboardPanelContent className="space-y-5">
                <h2 className="text-lg font-semibold">
                  {price.interval === "year" ? t("Anual") : t("Mensual")}
                </h2>
                <p>
                  <span className="font-heading text-3xl tabular-nums">
                    {formatPrice(price)}
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {price.interval === "year" ? t("al año") : t("al mes")}
                  </span>
                </p>
                <form action={startCheckout}>
                  <input type="hidden" name="interval" value={price.interval} />
                  <SubmitButton disabled={!canManage} className="w-full">
                    {t("Suscribirme")}
                  </SubmitButton>
                </form>
              </DashboardPanelContent>
            </DashboardPanel>
          ))}
        </div>
      ) : null}

      {choosing && !canManage ? (
        <p className="text-sm text-muted-foreground">{t(ERRORS.role)}</p>
      ) : null}

      {subscription?.stripeCustomerId && canManage ? (
        <form action={openBillingPortal}>
          <SubmitButton variant="outline">{t("Gestionar pagos y facturas")}</SubmitButton>
        </form>
      ) : null}
    </DashboardPageContainer>
  );
}
