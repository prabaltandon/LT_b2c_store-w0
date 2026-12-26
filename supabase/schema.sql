-- =============================================================================
-- Lagorithreads Supabase PostgreSQL Schema
-- Clerk remains the authentication/credentialing provider (clerk_id).
-- All database records (products, collections, reviews, orders, users,
-- brand settings, and policies) live in Supabase.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Users (synced from Clerk by clerk_id)
-- -----------------------------------------------------------------------------
create table if not exists public.users (
  id text primary key default gen_random_uuid()::text,
  clerk_id text not null unique,
  email text not null,
  first_name text,
  last_name text,
  full_name text,
  image_url text,
  phone text,
  saved_cart jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users add column if not exists clerk_id text;
alter table public.users add column if not exists email text;
alter table public.users add column if not exists first_name text;
alter table public.users add column if not exists last_name text;
alter table public.users add column if not exists full_name text;
alter table public.users add column if not exists image_url text;
alter table public.users add column if not exists phone text;
alter table public.users add column if not exists saved_cart jsonb not null default '[]'::jsonb;
alter table public.users add column if not exists created_at timestamptz not null default now();
alter table public.users add column if not exists updated_at timestamptz not null default now();
do $$ begin
  if not exists (
    select 1 from pg_constraint where conname = 'users_clerk_id_key'
  ) then
    alter table public.users add constraint users_clerk_id_key unique (clerk_id);
  end if;
exception when duplicate_table or duplicate_object then null;
end $$;

create index if not exists idx_users_clerk_id on public.users (clerk_id);
create index if not exists idx_users_email on public.users (email);

-- -----------------------------------------------------------------------------
-- 2. User Addresses
-- -----------------------------------------------------------------------------
create table if not exists public.user_addresses (
  id uuid primary key default gen_random_uuid(),
  clerk_id text not null references public.users (clerk_id) on delete cascade,
  address_key text not null,
  label text not null default 'Other',
  street text not null,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (clerk_id, address_key)
);

alter table public.user_addresses add column if not exists clerk_id text;
create index if not exists idx_user_addresses_clerk_id on public.user_addresses (clerk_id);

-- -----------------------------------------------------------------------------
-- 3. Products Catalogue
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  external_id text,
  name text not null,
  slug text not null unique,
  price numeric(10, 2) not null check (price >= 0),
  color text not null default '',
  category text not null default '',
  gender text,
  featured boolean not null default false,
  image_url text,
  images jsonb not null default '[]'::jsonb,
  fallback_image text,
  product_description jsonb,
  design_description jsonb,
  fabric_quality jsonb,
  why_you_will_love_it jsonb,
  styling_suggestions jsonb,
  size_guide jsonb,
  wash_care jsonb,
  perfect_for jsonb,
  materials text[] not null default '{}',
  size_inventory jsonb not null default '[]'::jsonb,
  amazon_link text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists is_active boolean not null default true;

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_gender on public.products (gender);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_featured on public.products (featured) where featured = true;

-- -----------------------------------------------------------------------------
-- 4. Product Reviews
-- -----------------------------------------------------------------------------
create table if not exists public.product_reviews (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references public.products (id) on delete cascade,
  clerk_id text,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment jsonb not null,
  customer_name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_reviews_product_id on public.product_reviews (product_id);

-- -----------------------------------------------------------------------------
-- 5. Collections & Collection Products
-- -----------------------------------------------------------------------------
create table if not exists public.collections (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  title text,
  slug text not null unique,
  description text,
  image_url text,
  fallback_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_collections_slug on public.collections (slug);

create table if not exists public.collection_products (
  collection_id text not null references public.collections (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  position integer not null default 0,
  primary key (collection_id, product_id)
);

create index if not exists idx_collection_products_collection on public.collection_products (collection_id, position);

-- -----------------------------------------------------------------------------
-- 6. User Wishlist
-- -----------------------------------------------------------------------------
create table if not exists public.user_wishlist (
  clerk_id text not null references public.users (clerk_id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  primary key (clerk_id, product_id)
);

alter table public.user_wishlist add column if not exists clerk_id text;
create index if not exists idx_user_wishlist_clerk_id on public.user_wishlist (clerk_id);

-- -----------------------------------------------------------------------------
-- 7. Orders & Order Items (amounts stored in paise)
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key default gen_random_uuid()::text,
  order_number text not null unique,
  clerk_id text not null,
  status text not null default 'pending',
  customer_name text not null default '',
  customer_email text not null default '',
  phone text not null default '',
  shipping_address jsonb not null,
  billing_address jsonb,
  total_amount integer not null check (total_amount >= 0),
  tax_amount integer,
  shipping_charge integer,
  subtotal integer,
  payment jsonb not null default '{}'::jsonb,
  shipping jsonb,
  notes text,
  zoho_invoice_id text,
  zoho_invoice_number text,
  zoho_invoice_url text,
  invoice_share_link text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists clerk_id text;
create index if not exists idx_orders_clerk_id on public.orders (clerk_id, created_at desc);
create index if not exists idx_orders_order_number on public.orders (order_number);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders (id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_sku text,
  quantity integer not null check (quantity > 0),
  size text not null,
  color text not null default '',
  price integer not null check (price >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- -----------------------------------------------------------------------------
-- 8. Brand Settings & Legal Policies
-- -----------------------------------------------------------------------------
create table if not exists public.brand_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key text not null unique default 'default' check (singleton_key = 'default'),
  brand_name text not null default 'LagoRithreads',
  brand_logo_url text,
  brand_description text,
  philosophy_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.policies (
  id text primary key default 'policies',
  title text not null default 'Policies',
  slug text not null unique default 'policies',
  refund_policy jsonb,
  shipping_policy jsonb,
  privacy_policy jsonb,
  terms_of_service jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hero_sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  image_url text,
  fallback_image text,
  cta_text text,
  cta_link text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hero_sections_active_sort on public.hero_sections (sort_order) where is_active = true;

-- -----------------------------------------------------------------------------
-- 9. Row Level Security (RLS)
-- Server routes use SUPABASE_SERVICE_ROLE_KEY (bypasses RLS) and enforce
-- Clerk authentication via auth(). Enabling RLS blocks unauthenticated anon
-- key access to user/order tables while allowing public catalog reads.
-- -----------------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.user_addresses enable row level security;
alter table public.user_wishlist enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.products enable row level security;
alter table public.product_reviews enable row level security;
alter table public.collections enable row level security;
alter table public.collection_products enable row level security;
alter table public.brand_settings enable row level security;
alter table public.policies enable row level security;
alter table public.hero_sections enable row level security;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  using (is_active = true);

drop policy if exists "Public can read product reviews" on public.product_reviews;
create policy "Public can read product reviews"
  on public.product_reviews for select
  using (true);

drop policy if exists "Public can read collections" on public.collections;
create policy "Public can read collections"
  on public.collections for select
  using (true);

drop policy if exists "Public can read collection products" on public.collection_products;
create policy "Public can read collection products"
  on public.collection_products for select
  using (true);

drop policy if exists "Public can read brand settings" on public.brand_settings;
create policy "Public can read brand settings"
  on public.brand_settings for select
  using (true);

drop policy if exists "Public can read policies" on public.policies;
create policy "Public can read policies"
  on public.policies for select
  using (true);

drop policy if exists "Public can read hero sections" on public.hero_sections;
create policy "Public can read hero sections"
  on public.hero_sections for select
  using (true);

-- -----------------------------------------------------------------------------
-- 10. PostgREST Role Grants
-- Required on Supabase projects where new tables do not inherit default grants.
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant select on public.products, public.product_reviews, public.collections, public.collection_products, public.brand_settings, public.policies, public.hero_sections to anon, authenticated;

-- Reload PostgREST schema cache so newly added columns are immediately visible
notify pgrst, 'reload schema';
