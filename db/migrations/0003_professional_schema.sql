-- ============================================================================
-- Dolce Oliv · Esquema profesional (tipos, catálogos, líneas de pedido, pasos)
-- ============================================================================

-- ============================== Tipos enumerados =============================
do $$ begin
  create type public.component_kind as enum ('ingredient', 'packaging');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.order_status as enum (
    'Nuevo', 'En preparación', 'Listo', 'Entregado', 'Cancelado'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.fulfillment_type as enum ('Recogida', 'Entrega');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.category_kind as enum ('product', 'recipe');
exception when duplicate_object then null;
end $$;

-- ========================== bakery_settings ampliado =======================
alter table public.bakery_settings
  add column if not exists business_email    text,
  add column if not exists business_phone    text,
  add column if not exists business_address  text,
  add column if not exists open_time         text default '07:00',
  add column if not exists close_time        text default '20:00';

-- ================================ Catálogos ==================================
create table if not exists public.categories (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  name             text not null,
  kind             public.category_kind not null default 'product',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create unique index if not exists categories_org_name_kind_unique
  on public.categories (organization_id, lower(name), kind);
create index if not exists categories_org_idx on public.categories (organization_id);

create table if not exists public.suppliers (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  name             text not null,
  email            text,
  phone            text,
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create unique index if not exists suppliers_org_name_unique
  on public.suppliers (organization_id, lower(name));
create index if not exists suppliers_org_idx on public.suppliers (organization_id);

-- ============================ Borrado lógico ================================
alter table public.inventory_items add column if not exists deleted_at timestamptz;
alter table public.products         add column if not exists deleted_at timestamptz;
alter table public.recipes          add column if not exists deleted_at timestamptz;
alter table public.customers        add column if not exists deleted_at timestamptz;
alter table public.orders           add column if not exists deleted_at timestamptz;

-- ===================== FK opcionales a catálogos ===========================
alter table public.inventory_items
  add column if not exists supplier_id uuid references public.suppliers (id) on delete set null;

alter table public.products
  add column if not exists category_id uuid references public.categories (id) on delete set null;

alter table public.recipes
  add column if not exists category_id uuid references public.categories (id) on delete set null;

-- ===================== Pasos de receta normalizados ==========================
create table if not exists public.recipe_steps (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  recipe_id        uuid not null references public.recipes (id) on delete cascade,
  position         integer not null default 1,
  instruction      text not null,
  created_at       timestamptz not null default now()
);
create index if not exists recipe_steps_recipe_idx
  on public.recipe_steps (recipe_id, position);
create index if not exists recipe_steps_org_idx
  on public.recipe_steps (organization_id);

insert into public.recipe_steps (organization_id, recipe_id, position, instruction)
select r.organization_id, r.id, step.ordinality::int, step.step
from public.recipes r
cross join lateral unnest(r.steps) with ordinality as step(step, ordinality)
where coalesce(array_length(r.steps, 1), 0) > 0
  and not exists (
    select 1 from public.recipe_steps rs where rs.recipe_id = r.id
  );

-- ========================= Líneas de pedido ==================================
create table if not exists public.order_lines (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  order_id         uuid not null references public.orders (id) on delete cascade,
  product_id       uuid references public.products (id) on delete set null,
  description      text not null,
  quantity         numeric(12, 3) not null default 1,
  unit_price       numeric(12, 2) not null default 0,
  line_total       numeric(12, 2) not null default 0,
  position         integer not null default 1,
  created_at       timestamptz not null default now()
);
create index if not exists order_lines_order_idx
  on public.order_lines (order_id, position);
create index if not exists order_lines_org_idx
  on public.order_lines (organization_id);

insert into public.order_lines (
  organization_id, order_id, description, quantity, unit_price, line_total, position
)
select
  o.organization_id,
  o.id,
  o.items,
  1,
  o.total,
  o.total,
  1
from public.orders o
where o.items is not null
  and trim(o.items) <> ''
  and not exists (
    select 1 from public.order_lines ol where ol.order_id = o.id
  );

-- ================== Migrar proveedores desde inventario ======================
insert into public.suppliers (organization_id, name)
select distinct ii.organization_id, trim(ii.supplier)
from public.inventory_items ii
where ii.supplier is not null
  and trim(ii.supplier) <> ''
  and not exists (
    select 1 from public.suppliers s
    where s.organization_id = ii.organization_id
      and lower(s.name) = lower(trim(ii.supplier))
  );

update public.inventory_items ii
set supplier_id = s.id
from public.suppliers s
where ii.supplier_id is null
  and ii.supplier is not null
  and trim(ii.supplier) <> ''
  and s.organization_id = ii.organization_id
  and lower(s.name) = lower(trim(ii.supplier));

-- ================== Migrar categorías desde productos/recetas ================
insert into public.categories (organization_id, name, kind)
select distinct p.organization_id, trim(p.category), 'product'::public.category_kind
from public.products p
where p.category is not null
  and trim(p.category) <> ''
  and not exists (
    select 1 from public.categories c
    where c.organization_id = p.organization_id
      and c.kind = 'product'
      and lower(c.name) = lower(trim(p.category))
  );

insert into public.categories (organization_id, name, kind)
select distinct r.organization_id, trim(r.category), 'recipe'::public.category_kind
from public.recipes r
where r.category is not null
  and trim(r.category) <> ''
  and not exists (
    select 1 from public.categories c
    where c.organization_id = r.organization_id
      and c.kind = 'recipe'
      and lower(c.name) = lower(trim(r.category))
  );

update public.products p
set category_id = c.id
from public.categories c
where p.category_id is null
  and p.category is not null
  and trim(p.category) <> ''
  and c.organization_id = p.organization_id
  and c.kind = 'product'
  and lower(c.name) = lower(trim(p.category));

update public.recipes r
set category_id = c.id
from public.categories c
where r.category_id is null
  and r.category is not null
  and trim(r.category) <> ''
  and c.organization_id = r.organization_id
  and c.kind = 'recipe'
  and lower(c.name) = lower(trim(r.category));

-- ===================== Columnas a tipos enumerados ===========================
alter table public.inventory_items
  alter column kind drop default;
alter table public.inventory_items
  alter column kind type public.component_kind
  using (case when kind::text = 'packaging' then 'packaging'::public.component_kind
              else 'ingredient'::public.component_kind end);
alter table public.inventory_items
  alter column kind set default 'ingredient';

alter table public.product_components
  alter column kind drop default;
alter table public.product_components
  alter column kind type public.component_kind
  using (case when kind::text = 'packaging' then 'packaging'::public.component_kind
              else 'ingredient'::public.component_kind end);
alter table public.product_components
  alter column kind set default 'ingredient';

alter table public.orders
  alter column status drop default;
alter table public.orders
  alter column status type public.order_status
  using (status::text::public.order_status);
alter table public.orders
  alter column status set default 'Nuevo';

alter table public.orders
  alter column fulfillment drop default;
alter table public.orders
  alter column fulfillment type public.fulfillment_type
  using (fulfillment::text::public.fulfillment_type);
alter table public.orders
  alter column fulfillment set default 'Recogida';

-- =========================== Restricciones únicas ============================
create unique index if not exists orders_org_code_unique
  on public.orders (organization_id, code);

create unique index if not exists inventory_items_org_name_unique
  on public.inventory_items (organization_id, lower(name))
  where deleted_at is null;

create unique index if not exists product_components_unique_line
  on public.product_components (product_id, inventory_item_id, kind);

-- ========================= Índices compuestos ==================================
create index if not exists orders_org_status_delivery_idx
  on public.orders (organization_id, status, delivery_date)
  where deleted_at is null;

create index if not exists inventory_items_org_kind_idx
  on public.inventory_items (organization_id, kind)
  where deleted_at is null;

-- ============================ Triggers nuevos ================================
drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists suppliers_set_updated_at on public.suppliers;
create trigger suppliers_set_updated_at
  before update on public.suppliers
  for each row execute function public.set_updated_at();

comment on table public.order_lines is 'Líneas estructuradas de cada pedido (reemplaza el texto libre en orders.items).';
comment on table public.recipe_steps is 'Pasos ordenados de cada receta.';
comment on table public.categories is 'Catálogo de categorías por pastelería.';
comment on table public.suppliers is 'Proveedores por pastelería.';
