import { beforeAll, beforeEach, expect, test, vi } from "vitest";

import { createBakery, createUser, migrate, sql } from "./db";

const state = vi.hoisted(() => ({
  user: null as { id: string; name: string; email: string } | null,
  orgId: null as string | null,
  calls: [] as { method: string; args: unknown }[],
  error: null as { code: string } | null,
}));

vi.mock("@/lib/db", async () => ({ sql: (await import("./db")).sql }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers(),
}));
vi.mock("@/lib/auth/active-org", () => ({ getActiveOrganizationId: async () => state.orgId }));
vi.mock("@/lib/auth/server", () => {
  const call = (method: string) => async (args: unknown) => {
    state.calls.push({ method, args });
    return state.error ? { data: null, error: state.error } : { data: {}, error: null };
  };
  return {
    getCurrentUser: async () => state.user,
    auth: {
      updateUser: call("updateUser"),
      changePassword: call("changePassword"),
      getSession: call("getSession"),
      organization: { update: call("organization.update") },
    },
  };
});

const { saveAccount, changePassword, saveBusiness } = await import("@/lib/settings/actions");

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const business = {
  name: "Dolce Oliv",
  email: "hola@dolce.com",
  phone: "+1 305 555 0100",
  address: "Calle 8, Miami",
  openTime: "08:00",
  closeTime: "18:30",
};

let owner: string;
let member: string;
let org: string;

beforeAll(async () => {
  await migrate(async () => {});
  owner = await createUser("Constanza Arenas");
  member = await createUser("Ana");
  org = await createBakery("Vieja", owner);
  await sql`insert into neon_auth.member ("organizationId", "userId", role) values (${org}, ${member}, 'member')`;
});

beforeEach(() => {
  state.user = { id: owner, name: "Constanza Arenas", email: "a@example.com" };
  state.orgId = org;
  state.calls = [];
  state.error = null;
});

test("guarda el nombre completo y refresca la sesión", async () => {
  const result = await saveAccount({}, form({ firstName: " Alezzander ", lastName: "Garcia" }));
  expect(result.ok).toBeTruthy();
  expect(state.calls[0]).toEqual({ method: "updateUser", args: { name: "Alezzander Garcia" } });
  expect(state.calls[1]).toMatchObject({
    method: "getSession",
    args: { query: { disableCookieCache: "true" } },
  });
});

test("no guarda un nombre vacío ni sin sesión", async () => {
  expect((await saveAccount({}, form({ firstName: "  " }))).error).toBeTruthy();
  state.user = null;
  expect((await saveAccount({}, form({ firstName: "Ana" }))).error).toBeTruthy();
  expect(state.calls).toEqual([]);
});

test("cambia la contraseña y valida antes de llamar", async () => {
  const short = await changePassword({}, form({ currentPassword: "x", newPassword: "123", confirmPassword: "123" }));
  expect(short.error).toMatch(/8/);
  const mismatch = await changePassword({}, form({ currentPassword: "x", newPassword: "12345678", confirmPassword: "87654321" }));
  expect(mismatch.error).toMatch(/coinciden/);
  expect(state.calls).toEqual([]);

  const ok = await changePassword({}, form({ currentPassword: "vieja", newPassword: "nueva-segura", confirmPassword: "nueva-segura" }));
  expect(ok.ok).toBeTruthy();
  expect(state.calls[0]).toEqual({
    method: "changePassword",
    args: { currentPassword: "vieja", newPassword: "nueva-segura", revokeOtherSessions: true },
  });
});

test("explica una contraseña actual incorrecta", async () => {
  state.error = { code: "INVALID_PASSWORD" };
  const result = await changePassword({}, form({ currentPassword: "mal", newPassword: "nueva-segura", confirmPassword: "nueva-segura" }));
  expect(result.error).toMatch(/actual no es correcta/);
});

test("guarda los datos de la pastelería", async () => {
  expect((await saveBusiness({}, form(business))).ok).toBeTruthy();
  expect(state.calls[0]).toEqual({
    method: "organization.update",
    args: { organizationId: org, data: { name: "Dolce Oliv" } },
  });
  const [row] = await sql`select * from public.bakery_settings where organization_id = ${org}`;
  expect(row).toMatchObject({
    business_email: "hola@dolce.com",
    business_phone: "+1 305 555 0100",
    business_address: "Calle 8, Miami",
    open_time: "08:00",
    close_time: "18:30",
  });

  // Guardar otra vez actualiza la misma fila sin perder los ajustes de costes.
  await sql`update public.bakery_settings set hourly_labor_rate = 25 where organization_id = ${org}`;
  await saveBusiness({}, form({ ...business, phone: "" }));
  const rows = await sql`select * from public.bakery_settings where organization_id = ${org}`;
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ business_phone: "", hourly_labor_rate: "25.00" });
});

test("solo propietaria o administradora cambian la pastelería", async () => {
  state.user = { id: member, name: "Ana", email: "ana@example.com" };
  const result = await saveBusiness({}, form(business));
  expect(result.error).toMatch(/propietaria/);
  expect(state.calls).toEqual([]);
});

test("rechaza email y horario inválidos", async () => {
  expect((await saveBusiness({}, form({ ...business, email: "no-es-email" }))).error).toBeTruthy();
  expect((await saveBusiness({}, form({ ...business, openTime: "25:00" }))).error).toBeTruthy();
  expect(state.calls).toEqual([]);
});
