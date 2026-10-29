-- =============================================================================
-- Crunchy Snackzzz — core schema
-- Tables, constraints, indexes, triggers and helper functions.
-- Security (RLS, policies, grants) lives in 20261029000002_security.sql.
-- =============================================================================

-- gen_random_uuid() is built into Postgres 13+, so no extension is needed.

-- Slugs: lowercase letters, digits and single hyphens (e.g. "pani-puri-flavour-chivda").
create or replace function public.is_valid_slug(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select value ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(value) <= 80;
$$;

-- -----------------------------------------------------------------------------
-- categories
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 80),
  slug             text not null unique check (public.is_valid_slug(slug)),
  intro            text check (char_length(intro) <= 2000),
  image_url        text check (char_length(image_url) <= 1000),
  image_alt        text check (char_length(image_alt) <= 160),
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists categories_sort_idx on public.categories (sort_order, name);

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 1 and 100),
  slug             text not null unique check (public.is_valid_slug(slug)),
  category_id      uuid not null references public.categories (id) on delete restrict,
  tagline          text check (char_length(tagline) <= 140),
  description      text check (char_length(description) <= 5000),
  ingredients      text check (char_length(ingredients) <= 2000),
  shelf_life       text check (char_length(shelf_life) <= 200),
  storage_tips     text check (char_length(storage_tips) <= 1000),
  tags             text[] not null default '{}',
  is_veg           boolean not null default true,
  is_featured      boolean not null default false,
  in_stock         boolean not null default true,
  is_published     boolean not null default false,
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint products_tags_limit check (cardinality(tags) <= 20)
);

create index if not exists products_category_idx on public.products (category_id, sort_order);
create index if not exists products_published_idx on public.products (is_published, sort_order);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured;

-- -----------------------------------------------------------------------------
-- product_variants — price per weight. price is NULL until the owner sets it
-- (shown on the site as "Ask for price").
-- -----------------------------------------------------------------------------
create table if not exists public.product_variants (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  weight_label text not null check (char_length(weight_label) between 1 and 30),
  price        integer check (price is null or price between 0 and 1000000),
  sort_order   integer not null default 0
);

create index if not exists product_variants_product_idx on public.product_variants (product_id, sort_order);

-- -----------------------------------------------------------------------------
-- product_images
-- -----------------------------------------------------------------------------
create table if not exists public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  url          text not null check (char_length(url) <= 1000),
  storage_path text check (char_length(storage_path) <= 500),
  alt_text     text not null default '' check (char_length(alt_text) <= 160),
  width        integer check (width is null or width > 0),
  height       integer check (height is null or height > 0),
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

-- -----------------------------------------------------------------------------
-- faqs
-- -----------------------------------------------------------------------------
create table if not exists public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question     text not null check (char_length(question) between 1 and 300),
  answer       text not null check (char_length(answer) between 1 and 3000),
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists faqs_sort_idx on public.faqs (is_published, sort_order);

-- -----------------------------------------------------------------------------
-- site_settings — exactly one row (id = 1)
-- opening_hours: [{ "days": ["Mo","Tu",...], "opens": "09:00", "closes": "21:00" }]
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id                       smallint primary key default 1 check (id = 1),
  whatsapp_number          text not null default '919303845207' check (whatsapp_number ~ '^[0-9]{10,15}$'),
  instagram_url            text check (instagram_url is null or instagram_url ~ '^https://(www\.)?instagram\.com/[A-Za-z0-9._/-]+$'),
  phone                    text not null default '+91 93038 45207' check (char_length(phone) between 5 and 30),
  address                  text not null default 'Sant Nagar, Sidh Baba Colony' check (char_length(address) between 3 and 200),
  city                     text not null default 'Katni' check (char_length(city) between 2 and 80),
  region                   text not null default 'Madhya Pradesh' check (char_length(region) between 2 and 80),
  postal_code              text check (postal_code is null or postal_code ~ '^[0-9]{6}$'),
  latitude                 numeric(9, 6) check (latitude is null or latitude between -90 and 90),
  longitude                numeric(9, 6) check (longitude is null or longitude between -180 and 180),
  price_range              text default '₹' check (char_length(price_range) <= 20),
  opening_hours            jsonb not null default '[]'::jsonb check (jsonb_typeof(opening_hours) = 'array'),
  banner_text              text check (char_length(banner_text) <= 200),
  banner_enabled           boolean not null default false,
  festive_mode             boolean not null default false,
  google_site_verification text check (google_site_verification is null or google_site_verification ~ '^[A-Za-z0-9_-]{10,100}$'),
  default_meta_title       text check (char_length(default_meta_title) <= 70),
  default_meta_description text check (char_length(default_meta_description) <= 170),
  updated_at               timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- admins — only users listed here can manage content
-- -----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- redirects — filled automatically when a product/category slug changes,
-- so old URLs permanently redirect to the new ones.
-- -----------------------------------------------------------------------------
create table if not exists public.redirects (
  id         uuid primary key default gen_random_uuid(),
  from_path  text not null unique check (from_path ~ '^/[a-z0-9/-]+$'),
  to_path    text not null check (to_path ~ '^/[a-z0-9/-]+$'),
  created_at timestamptz not null default now(),
  constraint redirects_not_self check (from_path <> to_path)
);

-- -----------------------------------------------------------------------------
-- rate_limits — server-side login throttling (service role only)
-- -----------------------------------------------------------------------------
create table if not exists public.rate_limits (
  key          text primary key check (char_length(key) <= 200),
  window_start timestamptz not null default now(),
  count        integer not null default 0
);

-- =============================================================================
-- Triggers
-- =============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists faqs_updated_at on public.faqs;
create trigger faqs_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Changing a variant or an image bumps the product's updated_at,
-- which feeds <lastmod> in sitemap.xml.
create or replace function public.touch_parent_product()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products
     set updated_at = now()
   where id = coalesce(new.product_id, old.product_id);
  return null;
end;
$$;

drop trigger if exists product_variants_touch on public.product_variants;
create trigger product_variants_touch after insert or update or delete on public.product_variants
  for each row execute function public.touch_parent_product();

drop trigger if exists product_images_touch on public.product_images;
create trigger product_images_touch after insert or update or delete on public.product_images
  for each row execute function public.touch_parent_product();

-- Slug changes create 301-style redirects automatically and collapse chains
-- (A→B then B→C becomes A→C and B→C). Re-using an old slug removes its redirect.
create or replace function public.track_slug_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  prefix   text := case tg_table_name when 'products' then '/products/' else '/category/' end;
  new_path text := prefix || new.slug;
  old_path text;
begin
  delete from public.redirects where from_path = new_path;

  if tg_op = 'UPDATE' and new.slug is distinct from old.slug then
    old_path := prefix || old.slug;
    update public.redirects set to_path = new_path where to_path = old_path;
    insert into public.redirects (from_path, to_path)
    values (old_path, new_path)
    on conflict (from_path) do update set to_path = excluded.to_path;
  end if;

  return new;
end;
$$;

drop trigger if exists products_slug_redirect on public.products;
create trigger products_slug_redirect after insert or update of slug on public.products
  for each row execute function public.track_slug_change();

drop trigger if exists categories_slug_redirect on public.categories;
create trigger categories_slug_redirect after insert or update of slug on public.categories
  for each row execute function public.track_slug_change();

-- =============================================================================
-- Functions
-- =============================================================================

-- True when the signed-in user is listed in public.admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

-- Fixed-window rate limiter. Returns true when the attempt is allowed.
create or replace function public.check_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';

  insert into public.rate_limits as rl (key, window_start, count)
  values (p_key, now(), 1)
  on conflict (key) do update
    set count = case
                  when rl.window_start < now() - make_interval(secs => p_window_seconds) then 1
                  else rl.count + 1
                end,
        window_start = case
                  when rl.window_start < now() - make_interval(secs => p_window_seconds) then now()
                  else rl.window_start
                end
  returning count into v_count;

  return v_count <= p_max;
end;
$$;

create or replace function public.clear_rate_limit(p_key text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.rate_limits where key = p_key;
$$;

-- Reorder helpers. SECURITY INVOKER, so RLS still decides who may update.
create or replace function public.reorder_products(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.products p
     set sort_order = x.ord
    from unnest(p_ids) with ordinality as x (id, ord)
   where p.id = x.id;
$$;

create or replace function public.reorder_categories(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.categories c
     set sort_order = x.ord
    from unnest(p_ids) with ordinality as x (id, ord)
   where c.id = x.id;
$$;

create or replace function public.reorder_faqs(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.faqs f
     set sort_order = x.ord
    from unnest(p_ids) with ordinality as x (id, ord)
   where f.id = x.id;
$$;

create or replace function public.reorder_product_images(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.product_images i
     set sort_order = x.ord
    from unnest(p_ids) with ordinality as x (id, ord)
   where i.id = x.id;
$$;
