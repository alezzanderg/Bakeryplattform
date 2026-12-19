import type { Metadata } from "next";

import { CopyLink } from "@/components/copy-link";
import {
  DashboardPageContainer,
  DashboardPageHeader,
  DashboardPanel,
  DashboardPanelContent,
  DashboardPanelHeader,
} from "@/components/dashboard";
import { siteConfig } from "@/config/site";
import { requireSubscribedOrg } from "@/lib/billing/access";
import { getReferralCode, getReferrals, type ReferralStatus } from "@/lib/billing/referrals";
import { getBaseUrl } from "@/lib/base-url";
import { whatsappLink } from "@/lib/dashboard/whatsapp";
import { formatDateTime } from "@/lib/format";
import type { MessageKey } from "@/lib/i18n/core";
import { getLocale, getT } from "@/lib/i18n/server";
import { redirect } from "next/navigation";

const STATUS: Record<ReferralStatus, MessageKey> = {
  pending: "Registrada, aún no paga",
  qualified: "Mes ganado, se abona cuando te suscribas",
  rewarded: "Mes gratis abonado",
  void: "Pago devuelto",
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Referidos") };
}

export default async function ReferralsPage() {
  const orgId = await requireSubscribedOrg();
  if (!orgId) redirect("/dashboard");

  const [t, locale, code, referrals, baseUrl] = await Promise.all([
    getT(),
    getLocale(),
    getReferralCode(orgId),
    getReferrals(orgId),
    getBaseUrl(),
  ]);
  const url = `${baseUrl}/r/${code}`;
  const earned = referrals.filter(
    (r) => r.status === "rewarded" || r.status === "qualified",
  ).length;
  const message = t(
    "Organizo mi negocio de cakes con {app} y aprendo con las recetas de la chef {chef}. Pruébalo gratis: {url}",
    { app: siteConfig.name, chef: siteConfig.chef.name, url },
  );

  return (
    <DashboardPageContainer className="max-w-4xl">
      <DashboardPageHeader
        title={t("Invita y gana meses gratis")}
        description={t("Por cada pastelera que se suscriba con tu enlace ganas un mes gratis cuando haga su primer pago.")}
      />

      <DashboardPanel>
        <DashboardPanelHeader title={t("Tu enlace")} />
        <DashboardPanelContent className="space-y-4">
          <CopyLink url={url} />
          <a
            href={whatsappLink("", message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-semibold text-primary hover:underline"
          >
            {t("Compartir por WhatsApp")}
          </a>
        </DashboardPanelContent>
      </DashboardPanel>

      <DashboardPanel>
        <DashboardPanelHeader
          title={t("Tus referidas")}
          description={t("{n} meses gratis ganados", { n: earned })}
        />
        <DashboardPanelContent>
          {referrals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("Cuando alguien se registre con tu enlace aparecerá aquí.")}
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {referrals.map((referral) => (
                <li key={referral.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <span>
                    <span className="font-semibold">{referral.name}</span>{" "}
                    <span className="text-muted-foreground">
                      {formatDateTime(referral.createdAt, locale)}
                    </span>
                  </span>
                  <span>{t(STATUS[referral.status])}</span>
                </li>
              ))}
            </ul>
          )}
        </DashboardPanelContent>
      </DashboardPanel>
    </DashboardPageContainer>
  );
}
