import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { billingConfig } from "@/config/site";
import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { isChef } from "@/lib/auth/chef";
import { getCurrentUser } from "@/lib/auth/server";
import { attachReferral, REFERRAL_COOKIE } from "@/lib/billing/referrals";
import { sql } from "@/lib/db";

export const LIVE_STATUSES = ["active", "trialing", "past_due"];

export type Subscription = {
  complimentary: boolean;
  trialEndsAt: Date | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  status: string | null;
  billingInterval: string | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
};

const toDate = (value: unknown) => (value ? new Date(value as string) : null);

/**
 * Suscripción de la pastelería. La primera vez crea la fila con su prueba
 * gratis (una por persona) y la vincula con el enlace de referido, si lo hubo.
 */
export const getSubscription = cache(
  async (orgId: string): Promise<Subscription | null> => {
    let [row] = await sql`
      select * from public.subscriptions where organization_id = ${orgId}`;

    if (!row) {
      const [created] = await sql`
        with owner as (
          select m."userId" as id,
                 not exists (
                   select 1 from public.subscriptions s where s.trial_user_id = m."userId"
                 ) as eligible
          from neon_auth.member m
          where m."organizationId" = ${orgId} and m.role = 'owner'
          order by m."createdAt"
          limit 1
        )
        insert into public.subscriptions (organization_id, trial_ends_at, trial_user_id)
        select ${orgId}::uuid,
               case when eligible then now() + make_interval(days => ${billingConfig.trialDays}::int) end,
               case when eligible then id end
        from owner
        on conflict do nothing
        returning *`;

      if (created?.trial_user_id) {
        const code = (await cookies()).get(REFERRAL_COOKIE)?.value;
        if (code) await attachReferral(orgId, code);
      }
      [row] = created
        ? [created]
        : await sql`select * from public.subscriptions where organization_id = ${orgId}`;
    }
    if (!row) return null;

    return {
      complimentary: Boolean(row.complimentary),
      trialEndsAt: toDate(row.trial_ends_at),
      stripeCustomerId: (row.stripe_customer_id as string) ?? null,
      stripeSubscriptionId: (row.stripe_subscription_id as string) ?? null,
      status: (row.status as string) ?? null,
      billingInterval: (row.billing_interval as string) ?? null,
      currentPeriodEnd: toDate(row.current_period_end),
      cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    };
  },
);

export type AccessState = "complimentary" | "subscribed" | "trial" | "expired";

export function accessState(subscription: Subscription | null): AccessState {
  if (!subscription) return "expired";
  if (subscription.complimentary) return "complimentary";
  if (subscription.status && LIVE_STATUSES.includes(subscription.status)) {
    return "subscribed";
  }
  return subscription.trialEndsAt && subscription.trialEndsAt > new Date()
    ? "trial"
    : "expired";
}

export async function orgHasAccess(orgId: string): Promise<boolean> {
  if (await isChef()) return true;
  return accessState(await getSubscription(orgId)) !== "expired";
}

/**
 * Pastelería activa con acceso vigente. Sin acceso, lleva a la página de
 * suscripción. Null si el usuario aún no tiene pastelería. Cada página y
 * acción debe llamarla: un layout no protege a sus páginas.
 */
export async function requireSubscribedOrg(): Promise<string | null> {
  const orgId = await getActiveOrganizationId();
  if (!orgId) return null;
  if (!(await orgHasAccess(orgId))) redirect("/dashboard/billing");
  return orgId;
}

/** Usuaria con suscripción vigente, para las recetas y la comunidad. */
export async function requireMember() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!(await requireSubscribedOrg())) redirect("/dashboard");
  return { user, isChef: await isChef() };
}

/** True si el usuario puede gestionar el cobro de la pastelería. */
export async function canManageBilling(orgId: string, userId: string) {
  const rows = await sql`
    select 1 from neon_auth.member
    where "organizationId" = ${orgId} and "userId" = ${userId}
      and role in ('owner', 'admin')`;
  return rows.length > 0;
}
