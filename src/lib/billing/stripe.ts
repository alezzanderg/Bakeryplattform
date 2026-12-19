import "server-only";

import Stripe from "stripe";

import { formatMoney } from "@/lib/format";

let client: Stripe | null = null;

/** Cliente de Stripe, o null si aún no está configurado. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_API_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

export type BillingInterval = "month" | "year";

export type PlanPrice = {
  id: string;
  interval: BillingInterval;
  /** Importe en la unidad mínima de la moneda (centavos). */
  amount: number;
  currency: string;
};

const CACHE_MS = 10 * 60 * 1000;
let cached: { prices: PlanPrice[]; expires: number } | null = null;

/** Precios del plan, leídos de Stripe. Vacío si no hay configuración. */
export async function getPlanPrices(): Promise<PlanPrice[]> {
  if (cached && cached.expires > Date.now()) return cached.prices;

  const stripe = getStripe();
  if (!stripe) return [];
  const ids: [BillingInterval, string | undefined][] = [
    ["month", process.env.STRIPE_PRICE_MONTHLY],
    ["year", process.env.STRIPE_PRICE_YEARLY],
  ];

  try {
    const prices: PlanPrice[] = [];
    for (const [interval, id] of ids) {
      if (!id) continue;
      const price = await stripe.prices.retrieve(id);
      if (!price.active || price.unit_amount == null) continue;
      prices.push({
        id,
        interval,
        amount: price.unit_amount,
        currency: price.currency.toUpperCase(),
      });
    }
    cached = { prices, expires: Date.now() + CACHE_MS };
    return prices;
  } catch (error) {
    console.error("No se pudieron leer los precios de Stripe:", error);
    return [];
  }
}

export function formatPrice(price: PlanPrice): string {
  // Stripe guarda el importe en la unidad mínima (centavos).
  const digits =
    new Intl.NumberFormat("en-US", { style: "currency", currency: price.currency })
      .resolvedOptions().maximumFractionDigits ?? 2;
  return formatMoney(price.amount / 10 ** digits, price.currency);
}
