-- ============================================================================
-- Plataforma SaaS: suscripciones, referidos, recetas de la chef y comunidad
-- ============================================================================

-- ============================== Suscripciones ================================
-- Una fila por pastelería. Stripe es la fuente de verdad del cobro y el webhook
-- copia aquí el estado. La prueba gratis la gestiona la app (sin tarjeta).
create table if not exists public.subscriptions (
  organization_id         uuid primary key references neon_auth.organization (id) on delete cascade,
  complimentary           boolean not null default false,
  trial_ends_at           timestamptz,
  trial_user_id           uuid references neon_auth."user" (id) on delete set null,
  stripe_customer_id      text unique,
  stripe_subscription_id  text unique,
  status                  text,
  billing_interval        text,
  current_period_end      timestamptz,
  cancel_at_period_end    boolean not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- Una sola prueba gratis por persona, aunque cree varias pastelerías.
create unique index if not exists subscriptions_trial_user_unique
  on public.subscriptions (trial_user_id) where trial_user_id is not null;

-- Las pastelerías anteriores a la suscripción conservan el acceso sin pagar.
insert into public.subscriptions (organization_id, complimentary)
select id, true from neon_auth.organization
on conflict do nothing;

-- ================================ Referidos ==================================
create table if not exists public.referral_codes (
  organization_id  uuid primary key references neon_auth.organization (id) on delete cascade,
  code             text not null unique,
  created_at       timestamptz not null default now()
);

-- pending   → se registró con el enlace
-- qualified → hizo su primer pago, falta abonar el crédito
-- rewarded  → crédito abonado en Stripe
-- void      → el pago se reembolsó o se disputó
create table if not exists public.referrals (
  id                        uuid primary key default gen_random_uuid(),
  referrer_organization_id  uuid not null references neon_auth.organization (id) on delete cascade,
  referred_organization_id  uuid not null unique references neon_auth.organization (id) on delete cascade,
  status                    text not null default 'pending'
                            check (status in ('pending', 'qualified', 'rewarded', 'void')),
  reward_amount             integer,
  reward_currency           text,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  check (referrer_organization_id <> referred_organization_id)
);
create index if not exists referrals_referrer_idx
  on public.referrals (referrer_organization_id);

-- ================================= Perfiles ==================================
create table if not exists public.profiles (
  user_id     uuid primary key references neon_auth."user" (id) on delete cascade,
  bio         text not null default '',
  city        text not null default '',
  specialty   text not null default '',
  instagram   text not null default '',
  listed      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- =============== Publicaciones (recetas de la chef y comunidad) ==============
-- `recipe` guarda el contenido por idioma:
--   { minutes, servings, es: { title, summary, ingredients[], steps[] }, en: {…} | null }
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('recipe', 'community')),
  author_id   uuid not null references neon_auth."user" (id) on delete cascade,
  body        text not null default '',
  image_url   text,
  recipe      jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  check ((kind = 'recipe') = (recipe is not null))
);
create index if not exists posts_feed_idx
  on public.posts (kind, created_at desc) where deleted_at is null;

create table if not exists public.post_likes (
  post_id     uuid not null references public.posts (id) on delete cascade,
  user_id     uuid not null references neon_auth."user" (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_saves (
  post_id     uuid not null references public.posts (id) on delete cascade,
  user_id     uuid not null references neon_auth."user" (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts (id) on delete cascade,
  author_id   uuid not null references neon_auth."user" (id) on delete cascade,
  body        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists post_comments_post_idx
  on public.post_comments (post_id, created_at);

-- ============================ triggers updated_at ============================
do $$
declare t text;
begin
  foreach t in array array['subscriptions','referrals','profiles','posts']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format(
      'create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;
