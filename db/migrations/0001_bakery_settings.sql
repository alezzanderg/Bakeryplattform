-- ============================================================================
-- Dolce Oliv · Esquema de la app sobre Neon Auth (Better Auth)
-- ----------------------------------------------------------------------------
-- Neon Auth ya provee y MANTIENE en el esquema `neon_auth`:
--   user, session, account, verification, jwks   → identidad y sesiones
--   organization, member, invitation             → multi-tenant, roles, invitaciones
--
-- Por lo tanto:
--   La "pastelería" (tenant)      = neon_auth.organization
--   Sus miembros y roles          = neon_auth.member        (owner / admin / member)
--   Invitaciones de personal      = neon_auth.invitation
--   El usuario actual / sesión    = neon_auth.user / neon_auth.session
--                                   (la org activa: session.activeOrganizationId)
--
-- Aquí SOLO añadimos lo que Neon Auth no cubre: los ajustes de negocio, y más
-- adelante las tablas de dominio (products, orders, inventory_items, …).
-- ============================================================================

create extension if not exists pgcrypto;

-- ===================== Ajustes de negocio por pastelería ====================
-- 1:1 con la organización de Neon Auth. Reemplaza el localStorage de settings.ts
-- (moneda, locale, unidad de peso, costo de mano de obra por hora, zona horaria).

create table if not exists public.bakery_settings (
  organization_id    uuid primary key references neon_auth.organization (id) on delete cascade,
  currency           text not null default 'USD',
  locale             text not null default 'es-ES',
  weight_unit        text not null default 'kg',
  hourly_labor_rate  numeric(10, 2) not null default 18,
  timezone           text not null default 'UTC',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.bakery_settings is 'Ajustes de negocio por organización (pastelería) de Neon Auth.';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bakery_settings_set_updated_at on public.bakery_settings;
create trigger bakery_settings_set_updated_at
  before update on public.bakery_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- PATRÓN para las tablas de dominio (siguiente paso). Cada una lleva
-- organization_id y se scopea por la organización activa de la sesión
-- (Better Auth expone session.activeOrganizationId), o por RLS si se activa
-- Neon RLS con los JWT de Neon Auth.
--
--   create table public.products (
--     id               uuid primary key default gen_random_uuid(),
--     organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
--     name             text not null,
--     category         text,
--     sale_price       numeric(10,2) not null default 0,
--     stock            integer not null default 0,
--     active           boolean not null default true,
--     production_time_minutes integer not null default 0,
--     created_at       timestamptz not null default now(),
--     updated_at       timestamptz not null default now()
--   );
--   create index on public.products (organization_id);
--
-- Acceso (capa de app): toda query filtra por la org activa, p. ej.
--   select * from products where organization_id = $activeOrg;
-- y se valida el rol del miembro (neon_auth.member.role) antes de escribir.
-- ============================================================================
