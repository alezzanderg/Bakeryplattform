"use server";

import { redirect } from "next/navigation";

import { getActiveOrganizationId } from "@/lib/auth/active-org";
import { getCurrentUser } from "@/lib/auth/server";
import { getBaseUrl } from "@/lib/base-url";
import { canManageBilling, getSubscription, LIVE_STATUSES } from "@/lib/billing/access";
import { grantPendingRewards, hasReferralDiscount } from "@/lib/billing/referrals";
import { getPlanPrices, getStripe } from "@/lib/billing/stripe";
import { sql } from "@/lib/db";
import { getLocale } from "@/lib/i18n/server";

const BILLING_PATH = "/dashboard/billing";
// Stripe exige que la prueba termine al menos 48 h después de crear la sesión.
const MIN_TRIAL_MS = 49 * 60 * 60 * 1000;

async function requireBillingManager() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const orgId = await getActiveOrganizationId();
  if (!orgId) redirect("/dashboard");
  if (!(await canManageBilling(orgId, user.id))) {
    redirect(`${BILLING_PATH}?error=role`);
  }
  const stripe = getStripe();
  const subscription = await getSubscription(orgId);
  if (!stripe || !subscription) redirect(`${BILLING_PATH}?error=unavailable`);
  return { user, orgId, stripe, subscription };
}

export async function startCheckout(formData: FormData) {
  const { user, orgId, stripe, subscription } = await requireBillingManager();

  // Ya suscrita: los cambios se hacen en el portal, no con otra suscripción.
  if (subscription.status && LIVE_STATUSES.includes(subscription.status)) {
    return openBillingPortal();
  }

  const interval = formData.get("interval") === "year" ? "year" : "month";
  const price = (await getPlanPrices()).find((p) => p.interval === interval);
  if (!price) redirect(`${BILLING_PATH}?error=unavailable`);

  let customerId = subscription.stripeCustomerId;
  if (!customerId) {
    const [org] = await sql`
      select name from neon_auth.organization where id = ${orgId}`;
    const customer = await stripe.customers.create({
      email: user.email,
      name: (org?.name as string) ?? user.name,
      metadata: { organization_id: orgId },
    });
    const [row] = await sql`
      update public.subscriptions
      set stripe_customer_id = coalesce(stripe_customer_id, ${customer.id})
      where organization_id = ${orgId}
      returning stripe_customer_id`;
    customerId = row.stripe_customer_id as string;
  }
  await grantPendingRewards(orgId);

  const coupon = process.env.STRIPE_REFERRAL_COUPON;
  const discounted =
    coupon && !subscription.stripeSubscriptionId && (await hasReferralDiscount(orgId));
  const trialEnd = subscription.trialEndsAt?.getTime() ?? 0;
  const baseUrl = await getBaseUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: price.id, quantity: 1 }],
    locale: await getLocale(),
    client_reference_id: orgId,
    integration_identifier: "bakery_saas_qmzvtkhd",
    ...(discounted ? { discounts: [{ coupon }] } : { allow_promotion_codes: true }),
    // Si se suscribe durante la prueba, conserva los días que le quedan.
    ...(trialEnd > Date.now() + MIN_TRIAL_MS
      ? { subscription_data: { trial_end: Math.floor(trialEnd / 1000) } }
      : {}),
    success_url: `${baseUrl}${BILLING_PATH}?checkout=success`,
    cancel_url: `${baseUrl}${BILLING_PATH}`,
  });

  if (!session.url) redirect(`${BILLING_PATH}?error=unavailable`);
  redirect(session.url);
}

export async function openBillingPortal() {
  const { stripe, subscription } = await requireBillingManager();
  if (!subscription.stripeCustomerId) redirect(BILLING_PATH);

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    locale: await getLocale(),
    return_url: `${await getBaseUrl()}${BILLING_PATH}`,
  });
  redirect(session.url);
}
