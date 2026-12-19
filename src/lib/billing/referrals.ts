import "server-only";

import { randomInt } from "node:crypto";

import { sql } from "@/lib/db";
import { getPlanPrices, getStripe } from "./stripe";

export const REFERRAL_COOKIE = "ref";

// Sin caracteres que se confundan al leerlos (0/o, 1/l/i).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function isReferralCode(value: string) {
  return /^[a-z0-9]{8}$/.test(value);
}

/** Código de referido de la pastelería. Lo crea la primera vez. */
export async function getReferralCode(orgId: string): Promise<string> {
  const code = Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  const [row] = await sql`
    insert into public.referral_codes (organization_id, code)
    values (${orgId}, ${code})
    on conflict (organization_id) do update set code = referral_codes.code
    returning code`;
  return row.code as string;
}

/** Vincula una pastelería nueva con quien la refirió. Ignora autorreferidos. */
export async function attachReferral(orgId: string, code: string) {
  if (!isReferralCode(code)) return;
  await sql`
    insert into public.referrals (referrer_organization_id, referred_organization_id)
    select rc.organization_id, ${orgId}::uuid
    from public.referral_codes rc
    where rc.code = ${code}
      and not exists (
        select 1
        from neon_auth.member a
        join neon_auth.member b on a."userId" = b."userId"
        where a."organizationId" = rc.organization_id
          and b."organizationId" = ${orgId}::uuid
      )
    on conflict do nothing`;
}

export type ReferralStatus = "pending" | "qualified" | "rewarded" | "void";

export async function getReferrals(orgId: string) {
  const rows = await sql`
    select r.id, r.status, r.created_at, o.name
    from public.referrals r
    join neon_auth.organization o on o.id = r.referred_organization_id
    where r.referrer_organization_id = ${orgId}
    order by r.created_at desc`;
  return rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    status: row.status as ReferralStatus,
    createdAt: new Date(row.created_at as string).toISOString(),
  }));
}

/** True si la pastelería llegó por un enlace y aún no ha pagado. */
export async function hasReferralDiscount(orgId: string) {
  const rows = await sql`
    select 1 from public.referrals
    where referred_organization_id = ${orgId} and status = 'pending'`;
  return rows.length > 0;
}

/** Primer pago de una referida: abona el mes gratis a quien la refirió. */
export async function qualifyReferral(referredOrgId: string) {
  await sql`
    update public.referrals set status = 'qualified'
    where referred_organization_id = ${referredOrgId} and status = 'pending'`;
  const [referral] = await sql`
    select referrer_organization_id from public.referrals
    where referred_organization_id = ${referredOrgId} and status = 'qualified'`;
  if (referral) await grantPendingRewards(referral.referrer_organization_id as string);
}

/**
 * Abona como saldo en Stripe los meses gratis ganados. Si la pastelería aún no
 * es clienta de Stripe, quedan en `qualified` y se abonan al suscribirse.
 */
export async function grantPendingRewards(orgId: string) {
  const stripe = getStripe();
  if (!stripe) return;

  const pending = await sql`
    select r.id, s.stripe_customer_id
    from public.referrals r
    join public.subscriptions s on s.organization_id = r.referrer_organization_id
    where r.referrer_organization_id = ${orgId}
      and r.status = 'qualified'
      and s.stripe_customer_id is not null`;
  if (pending.length === 0) return;

  const monthly = (await getPlanPrices()).find((price) => price.interval === "month");
  if (!monthly) throw new Error("Falta el precio mensual para abonar el referido.");
  const currency = monthly.currency.toLowerCase();

  for (const referral of pending) {
    await stripe.customers.createBalanceTransaction(
      referral.stripe_customer_id as string,
      { amount: -monthly.amount, currency, description: "Referral reward" },
      { idempotencyKey: `referral-reward-${referral.id}` },
    );
    await sql`
      update public.referrals
      set status = 'rewarded', reward_amount = ${monthly.amount}, reward_currency = ${currency}
      where id = ${referral.id} and status = 'qualified'`;
  }
}

/** Pago reembolsado o disputado: anula el referido y retira el crédito. */
export async function voidReferral(referredOrgId: string) {
  const [referral] = await sql`
    select r.id, r.status, r.reward_amount, r.reward_currency, s.stripe_customer_id
    from public.referrals r
    left join public.subscriptions s on s.organization_id = r.referrer_organization_id
    where r.referred_organization_id = ${referredOrgId}
      and r.status in ('qualified', 'rewarded')`;
  if (!referral) return;

  if (referral.status === "rewarded" && referral.stripe_customer_id) {
    await getStripe()?.customers.createBalanceTransaction(
      referral.stripe_customer_id as string,
      {
        amount: Number(referral.reward_amount),
        currency: referral.reward_currency as string,
        description: "Referral reward reversed",
      },
      { idempotencyKey: `referral-reversal-${referral.id}` },
    );
  }
  await sql`update public.referrals set status = 'void' where id = ${referral.id}`;
}
