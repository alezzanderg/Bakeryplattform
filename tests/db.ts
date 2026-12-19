import { readdirSync, readFileSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

/** Postgres en memoria con las migraciones reales y la misma API que `neon()`. */
export const pg = new PGlite({ extensions: { pgcrypto } });

export const sql = Object.assign(
  async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const text = strings.reduce((acc, part, i) => acc + (i ? `$${i}` : "") + part, "");
    return (await pg.query<Record<string, unknown>>(text, values)).rows;
  },
  {
    query: async (text: string, values: unknown[]) =>
      (await pg.query<Record<string, unknown>>(text, values)).rows,
  },
);

/** `beforeSaas` corre antes de la migración 0004, para simular datos previos. */
export async function migrate(beforeSaas: () => Promise<void>) {
  // Lo mínimo del esquema que gestiona Neon Auth.
  await pg.exec(`
    create schema neon_auth;
    create table neon_auth."user" (id uuid primary key default gen_random_uuid(), name text, email text, image text);
    create table neon_auth.organization (id uuid primary key default gen_random_uuid(), name text);
    create table neon_auth.member (
      id uuid primary key default gen_random_uuid(),
      "organizationId" uuid references neon_auth.organization, "userId" uuid references neon_auth."user",
      role text, "createdAt" timestamptz default now());`);
  for (const file of readdirSync("db/migrations").sort()) {
    if (file.startsWith("0004")) await beforeSaas();
    await pg.exec(readFileSync(`db/migrations/${file}`, "utf8"));
  }
}

export async function createUser(name: string): Promise<string> {
  const [row] = await sql`insert into neon_auth."user" (name) values (${name}) returning id`;
  return row.id as string;
}

export async function createBakery(name: string, ownerId: string): Promise<string> {
  const [org] = await sql`insert into neon_auth.organization (name) values (${name}) returning id`;
  await sql`
    insert into neon_auth.member ("organizationId", "userId", role)
    values (${org.id}, ${ownerId}, 'owner')`;
  return org.id as string;
}
