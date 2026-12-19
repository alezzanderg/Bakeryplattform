import type Stripe from "stripe";

import { LIVE_STATUSES } from "@/lib/billing/access";
import { qualifyReferral, voidReferral } from "@/lib/billing/referrals";
import { getStripe } from "@/lib/billing/stripe";
import { sql } from "@/lib/db";

type Ref = string | { id: string } | null | undefined;
const idOf = (ref: Ref) => (typeof ref === "string" ? ref : ref?.id);

async function orgForCustomer(customer: Ref): Promise<string | null> {
  const id = idOf(customer);
  if (!id) return null;
  const [row] = await sql`
    select organization_id from public.subscriptions where stripe_customer_id = ${id}`;
  return (row?.organization_id as string) ?? null;
}

/**
 * Copia el estado actual desde Stripe. Se vuelve a leer la suscripción en vez
 * de usar el evento porque Stripe no garantiza el orden de entrega.
 */
async function syncSubscription(stripe: Stripe, subscriptionId: string) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const item = subscription.items.data[0];
  const live = LIVE_STATUSES.includes(subscription.status);
  const periodEnd = item ? new Date(item.current_period_end * 1000).toISOString() : null;

  // Una suscripción terminada no pisa a otra más reciente que sigue vigente.
  await sql`
    update public.subscriptions
    set stripe_subscription_id = ${subscription.id},
        status = ${subscription.status},
        billing_interval = ${item?.price.recurring?.interval ?? null},
        current_period_end = ${periodEnd},
        cancel_at_period_end = ${subscription.cancel_at_period_end || subscription.cancel_at != null}
    where stripe_customer_id = ${idOf(subscription.customer)}
      and (stripe_subscription_id is null
           or stripe_subscription_id = ${subscription.id}
           or ${live}::boolean)`;
}

async function handleEvent(stripe: Stripe, event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const id = idOf(event.data.object.subscription);
      if (id) await syncSubscription(stripe, id);
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(stripe, event.data.object.id);
      break;
    case "invoice.paid":
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const id = idOf(invoice.parent?.subscription_details?.subscription);
      if (!id) break;
      await syncSubscription(stripe, id);
      // La factura de 0 de la prueba no cuenta como primer pago.
      if (event.type === "invoice.paid" && invoice.amount_paid > 0) {
        const orgId = await orgForCustomer(invoice.customer);
        if (orgId) await qualifyReferral(orgId);
      }
      break;
    }
    case "charge.refunded": {
      if (!event.data.object.refunded) break; // reembolso parcial
      const orgId = await orgForCustomer(event.data.object.customer);
      if (orgId) await voidReferral(orgId);
      break;
    }
    case "charge.dispute.created": {
      const chargeId = idOf(event.data.object.charge);
      if (!chargeId) break;
      const charge = await stripe.charges.retrieve(chargeId);
      const orgId = await orgForCustomer(charge.customer);
      if (orgId) await voidReferral(orgId);
      break;
    }
  }
}

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Not configured", { status: 503 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    await handleEvent(stripe, event);
  } catch (error) {
    // Con un 500, Stripe reintenta. Todas las operaciones son idempotentes.
    console.error(`Error en el webhook ${event.type}:`, error);
    return new Response("Webhook error", { status: 500 });
  }
  return new Response(null, { status: 204 });
}
