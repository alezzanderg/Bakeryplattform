-- ============================================================================
-- Dolce Oliv · Tablas de dominio (multi-tenant por organización de Neon Auth)
-- ----------------------------------------------------------------------------
-- Cada tabla lleva organization_id → la pastelería (neon_auth.organization).
-- El acceso se scopea en la CAPA DE LA APP: toda query filtra por la
-- organización activa de la sesión (Better Auth: session.activeOrganizationId),
-- y el cliente de DB se usa solo en el servidor. (Se puede endurecer luego con
-- Neon RLS Authorize usando auth.user_id() + los JWT de Neon Auth.)
-- ============================================================================

create extension if not exists pgcrypto;

-- =============================== inventory_items ============================
create table if not exists public.inventory_items (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  name             text not null,
  unit             text not null,
  quantity         numeric(12, 3) not null default 0,
  min_stock        numeric(12, 3) not null default 0,
  supplier         text,
  unit_cost        numeric(12, 4) not null default 0,
  kind             text not null default 'ingredient', -- 'ingredient' | 'packaging'
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists inventory_items_org_idx on public.inventory_items (organization_id);

-- ================================= products =================================
create table if not exists public.products (
  id                       uuid primary key default gen_random_uuid(),
  organization_id          uuid not null references neon_auth.organization (id) on delete cascade,
  name                     text not null,
  category                 text,
  sale_price               numeric(12, 2) not null default 0,
  stock                    integer not null default 0,
  active                   boolean not null default true,
  production_time_minutes  integer not null default 0,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
create index if not exists products_org_idx on public.products (organization_id);

-- ===================== product_components (ingredientes + empaque) ==========
create table if not exists public.product_components (
  id                 uuid primary key default gen_random_uuid(),
  organization_id    uuid not null references neon_auth.organization (id) on delete cascade,
  product_id         uuid not null references public.products (id) on delete cascade,
  inventory_item_id  uuid not null references public.inventory_items (id) on delete restrict,
  quantity           numeric(12, 3) not null default 0,
  kind               text not null default 'ingredient', -- 'ingredient' | 'packaging'
  created_at         timestamptz not null default now()
);
create index if not exists product_components_product_idx on public.product_components (product_id);
create index if not exists product_components_org_idx on public.product_components (organization_id);

-- ================================= recipes ==================================
create table if not exists public.recipes (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  product_id       uuid references public.products (id) on delete set null,
  name             text not null,
  category         text,
  yield            text,
  prep_time        text,
  steps            text[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists recipes_org_idx on public.recipes (organization_id);

-- ================================ customers =================================
create table if not exists public.customers (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  name             text not null,
  email            text,
  phone            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists customers_org_idx on public.customers (organization_id);

-- ================================== orders ==================================
create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  code             text not null,
  customer_id      uuid references public.customers (id) on delete set null,
  customer_name    text not null,
  items            text not null,
  total            numeric(12, 2) not null default 0,
  deposit          numeric(12, 2) not null default 0,
  status           text not null default 'Nuevo',
  fulfillment      text not null default 'Recogida',
  delivery_date    date,
  delivery_time    text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists orders_org_idx on public.orders (organization_id);
create index if not exists orders_delivery_idx on public.orders (organization_id, delivery_date);

-- ============================ triggers updated_at ===========================
-- Reutiliza public.set_updated_at() creada en 0001_bakery_settings.sql.
do $$
declare t text;
begin
  foreach t in array array['inventory_items','products','recipes','customers','orders']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format(
      'create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;
