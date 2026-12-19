import { beforeAll, beforeEach, expect, test, vi } from "vitest";

import { createBakery, createUser, migrate, sql } from "./db";

const state = vi.hoisted(() => ({
  refCookie: undefined as string | undefined,
  event: {} as unknown,
  subscription: {} as Record<string, unknown>,
  credits: [] as { customer: string; amount: number; key: string }[],
}));

vi.mock("@/lib/db", async () => ({ sql: (await import("./db")).sql }));
vi.mock("@/lib/auth/server", () => ({ auth: {}, getCurrentUser: async () => null }));
vi.mock("@/lib/auth/active-org", () => ({ getActiveOrganizationId: async () => null }));
vi.mock("@/lib/auth/chef", () => ({ isChef: async () => false }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (state.refCookie ? { value: state.refCookie } : undefined),
  }),
}));
vi.mock("@/lib/billing/stripe", () => ({
  getPlanPrices: async () => [
    { id: "price_m", interval: "month", amount: 1900, currency: "USD" },
  ],
  getStripe: () => ({
    webhooks: {
      constructEventAsync: async (_body: string, signature: string) => {
        if (signature !== "valid") throw new Error("bad signature");
        return state.event;
      },
    },
    subscriptions: { retrieve: async () => state.subscription },
    customers: {
      createBalanceTransaction: async (
        customer: string,
        { amount }: { amount: number },
        { idempotencyKey: key }: { idempotencyKey: string },
      ) => {
        if (!state.credits.some((c) => c.key === key)) {
          state.credits.push({ customer, amount, key });
        }
      },
    },
  }),
}));

const { accessState, getSubscription, orgHasAccess } = await import("@/lib/billing/access");
const { getReferralCode, getReferrals, grantPendingRewards } = await import(
  "@/lib/billing/referrals"
);
const { POST } = await import("@/app/api/stripe/webhook/route");
const { getDirectory, getPost, getPosts } = await import("@/lib/community/queries");

let legacyOrg: string;
let n = 0;

async function newBakery() {
  const user = await createUser(`Ana ${++n}`);
  return { user, org: await createBakery(`Cakes ${n}`, user) };
}

async function setCustomer(org: string, customer: string) {
  await sql`
    update public.subscriptions set stripe_customer_id = ${customer}
    where organization_id = ${org}`;
}

async function send(type: string, object: unknown, signature = "valid") {
  state.event = { type, data: { object } };
  const response = await POST(
    new Request("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: "{}",
      headers: { "stripe-signature": signature },
    }),
  );
  return response.status;
}

const invoice = (customer: string, amount_paid: number) => ({
  customer,
  amount_paid,
  parent: { subscription_details: { subscription: `sub_${customer}` } },
});

function stripeSubscription(customer: string, status: string, id = `sub_${customer}`) {
  return {
    id,
    customer,
    status,
    cancel_at_period_end: false,
    cancel_at: null,
    items: {
      data: [{ current_period_end: 1900000000, price: { recurring: { interval: "month" } } }],
    },
  };
}

beforeAll(async () => {
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  await migrate(async () => {
    legacyOrg = await createBakery("Anterior", await createUser("Anterior"));
  });
});

beforeEach(() => {
  state.refCookie = undefined;
  state.credits = [];
});

test("las pastelerías anteriores conservan el acceso", async () => {
  expect(accessState(await getSubscription(legacyOrg))).toBe("complimentary");
});

test("una pastelería nueva recibe 14 días y pierde el acceso al terminar", async () => {
  const { org } = await newBakery();
  const subscription = await getSubscription(org);
  expect(accessState(subscription)).toBe("trial");
  const days = (subscription!.trialEndsAt!.getTime() - Date.now()) / 86_400_000;
  expect(Math.round(days)).toBe(14);

  await sql`
    update public.subscriptions set trial_ends_at = now() - interval '1 minute'
    where organization_id = ${org}`;
  expect(await orgHasAccess(org)).toBe(false);
});

test("crear otra pastelería no da una segunda prueba", async () => {
  const { user, org } = await newBakery();
  await getSubscription(org);
  const second = await createBakery("Segunda", user);
  expect(accessState(await getSubscription(second))).toBe("expired");
});

test("nadie puede referirse a sí misma", async () => {
  const { user, org } = await newBakery();
  state.refCookie = await getReferralCode(org);
  await getSubscription(await createBakery("Otra mía", user));
  expect(await getReferrals(org)).toEqual([]);
});

test("el primer pago de la referida abona un solo mes, y un reembolso lo retira", async () => {
  const referrer = await newBakery();
  await getSubscription(referrer.org);
  state.refCookie = await getReferralCode(referrer.org);
  expect(await getReferralCode(referrer.org)).toBe(state.refCookie);

  const referred = await newBakery();
  await getSubscription(referred.org);
  await setCustomer(referred.org, "cus_b");
  state.subscription = stripeSubscription("cus_b", "active");

  // Factura de 0 al empezar la prueba: todavía no cuenta.
  expect(await send("invoice.paid", invoice("cus_b", 0))).toBe(204);
  expect((await getReferrals(referrer.org))[0].status).toBe("pending");
  expect(accessState(await getSubscription(referred.org))).toBe("subscribed");

  // Quien refiere aún no es clienta de Stripe: el mes queda pendiente.
  await send("invoice.paid", invoice("cus_b", 1900));
  expect((await getReferrals(referrer.org))[0].status).toBe("qualified");
  expect(state.credits).toEqual([]);

  await setCustomer(referrer.org, "cus_a");
  await grantPendingRewards(referrer.org);
  await send("invoice.paid", invoice("cus_b", 1900)); // renovación o reintento
  expect(state.credits.map((c) => [c.customer, c.amount])).toEqual([["cus_a", -1900]]);
  expect((await getReferrals(referrer.org))[0].status).toBe("rewarded");

  await send("charge.refunded", { refunded: true, customer: "cus_b" });
  expect(state.credits.map((c) => c.amount)).toEqual([-1900, 1900]);
  expect((await getReferrals(referrer.org))[0].status).toBe("void");
});

test("el webhook exige firma y no deja que una suscripción vieja pise la vigente", async () => {
  const { org } = await newBakery();
  await getSubscription(org);
  await setCustomer(org, "cus_c");
  state.subscription = stripeSubscription("cus_c", "active", "sub_new");
  expect(await send("customer.subscription.updated", { id: "sub_new" }, "forged")).toBe(400);
  expect((await getSubscription(org))!.status).toBeNull();

  await send("customer.subscription.updated", { id: "sub_new" });
  state.subscription = stripeSubscription("cus_c", "canceled", "sub_old");
  await send("customer.subscription.deleted", { id: "sub_old" });
  expect(await getSubscription(org)).toMatchObject({
    status: "active",
    stripeSubscriptionId: "sub_new",
  });
});

test("recetas y comunidad: feed, guardadas, borrado y directorio", async () => {
  const { user } = await newBakery();
  const text = { title: "Tres leches", summary: "", ingredients: ["Leche"], steps: ["Mezclar"] };
  const recipe = JSON.stringify({ minutes: 60, servings: "10", es: text, en: null });
  const [a] = await sql`
    insert into public.posts (kind, author_id, recipe)
    values ('recipe', ${user}, ${recipe}::jsonb) returning id`;
  await sql`insert into public.posts (kind, author_id, body) values ('community', ${user}, 'Hola')`;

  const { posts } = await getPosts(user, "recipe");
  expect(posts).toHaveLength(1);
  expect(posts[0].recipe!.es.title).toBe("Tres leches");
  expect((await getPosts(user, "recipe", { savedOnly: true })).posts).toEqual([]);

  await sql`insert into public.post_saves (post_id, user_id) values (${a.id}, ${user})`;
  await sql`insert into public.post_likes (post_id, user_id) values (${a.id}, ${user})`;
  const saved = await getPosts(user, "recipe", { savedOnly: true });
  expect(saved.posts[0]).toMatchObject({ likes: 1, liked: true, saved: true, comments: 0 });

  expect(await getPost(user, "recipe", "no-es-uuid")).toBeNull();
  await sql`update public.posts set deleted_at = now() where id = ${a.id}`;
  expect(await getPost(user, "recipe", a.id as string)).toBeNull();

  await sql`insert into public.profiles (user_id, city, listed) values (${user}, 'Miami', true)`;
  expect(await getDirectory("miam")).toHaveLength(1);
  expect(await getDirectory("%")).toHaveLength(0);
});
