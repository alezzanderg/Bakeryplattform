import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Falta DATABASE_URL en .env.local");
  process.exit(1);
}

const sql = neon(databaseUrl);
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), "migrations");

/** Divide un script SQL respetando bloques dollar-quoted ($$ ... $$). */
function splitSqlStatements(source) {
  const statements = [];
  let buffer = "";
  let i = 0;

  while (i < source.length) {
    if (source[i] === "$") {
      let j = i + 1;
      while (j < source.length && /[a-zA-Z0-9_]/.test(source[j])) j++;
      if (source[j] !== "$") {
        buffer += source[i];
        i++;
        continue;
      }
      const tag = source.slice(i, j + 1);
      const end = source.indexOf(tag, j + 1);
      if (end === -1) throw new Error("Bloque dollar-quoted sin cerrar en migración");
      buffer += source.slice(i, end + tag.length);
      i = end + tag.length;
      continue;
    }

    if (source[i] === ";") {
      const stmt = buffer.trim();
      if (stmt) statements.push(stmt);
      buffer = "";
      i++;
      continue;
    }

    buffer += source[i];
    i++;
  }

  const tail = buffer.trim();
  if (tail) statements.push(tail);
  return statements;
}

async function ensureMigrationsTable() {
  await sql`
    create table if not exists public.schema_migrations (
      version     text primary key,
      applied_at  timestamptz not null default now()
    )`;
}

async function appliedVersions() {
  const rows = await sql`select version from public.schema_migrations order by version`;
  return new Set(rows.map((row) => row.version));
}

async function runMigrationFile(fileName) {
  const filePath = join(migrationsDir, fileName);
  const contents = readFileSync(filePath, "utf8");
  const statements = splitSqlStatements(contents);

  for (const statement of statements) {
    await sql.query(statement);
  }

  await sql`insert into public.schema_migrations (version) values (${fileName})`;
}

async function main() {
  await ensureMigrationsTable();
  const done = await appliedVersions();

  const files = readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (done.has(file)) {
      console.log(`skip  ${file}`);
      continue;
    }
    console.log(`apply ${file}`);
    await runMigrationFile(file);
    console.log(`done  ${file}`);
  }

  console.log("Migraciones al día.");
}

main().catch((error) => {
  console.error("Error al migrar:", error);
  process.exit(1);
});
