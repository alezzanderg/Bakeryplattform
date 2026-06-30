import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("Falta DATABASE_URL en el entorno (.env.local).");
}

/**
 * Cliente SQL de Neon (HTTP). Úsalo solo en el servidor (Server Components,
 * Route Handlers, Server Actions) — nunca en el cliente, ya que DATABASE_URL
 * es secreto.
 *
 *   import { sql } from "@/lib/db";
 *   const rows = await sql`select * from bakery_settings where organization_id = ${orgId}`;
 *
 * La identidad y las organizaciones las gestiona Neon Auth (esquema neon_auth);
 * aquí solo accedemos a las tablas de la app (bakery_settings, dominio…).
 */
export const sql = neon(process.env.DATABASE_URL);
