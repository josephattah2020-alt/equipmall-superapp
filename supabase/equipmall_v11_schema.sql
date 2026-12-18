-- ============================================================================
-- EQUIPMALL V11.0 — Schéma PostgreSQL Production + Row Level Security (RLS)
-- Projet cible : EQUIPMALL-CORE (yutawfvcbolsgnhjimsr)
-- Exécuter dans Supabase SQL Editor pour activer la persistance Cloud 100 %.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILS UTILISATEURS (Clients, Vendeurs, Livreurs, Admins)
create table if not exists public.profiles (
  id text primary key,
  full_name text not null,
  company_name text,
  email text unique,
  phone text,
  country text default 'TG',
  city text default 'Lomé',
  role text default 'client' check (role in ('client','seller','driver','admin')),
  kyb_status text default 'pending' check (kyb_status in ('unverified','pending','verified')),
  nif text,
  rccm text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. ABONNEMENTS & FACTURES OHADA
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(id) on delete cascade,
  plan_id text not null check (plan_id in ('free','starter_pro','business_gold','enterprise')),
  billing_cycle text default 'monthly' check (billing_cycle in ('monthly','annual')),
  status text default 'active' check (status in ('active','cancelled','past_due')),
  payment_method text,
  started_at timestamptz default now(),
  renews_at timestamptz
);

create table if not exists public.subscription_invoices (
  invoice_number text primary key,
  user_id text references public.profiles(id) on delete set null,
  plan_id text not null,
  amount_xof bigint not null,
  payment_method text,
  company_name text,
  nif text,
  status text default 'PAYÉE',
  issued_at timestamptz default now()
);

-- 3. PUBLICATIONS VENDEURS (Classées Nomenclature Officielle & Synchronisées SEO)
create table if not exists public.seller_listings (
  id text primary key,
  seller_id text references public.profiles(id) on delete cascade,
  seller_company text,
  marketplace text not null,
  division text not null,
  sector text,
  title text not null,
  price_xof bigint default 0,
  stock int default 1,
  country text default 'TG',
  city text,
  image_url text,
  description text,
  terms text,
  plan_id text default 'starter_pro',
  visibility_boost int default 1,
  status text default 'published' check (status in ('published','paused','pending_review','rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. WALLET CLIENT SÉQUESTRÉ, E-LIVRET, TONTINE & JOURNAL COMPTABLE APPEND-ONLY
create table if not exists public.escrow_wallets (
  user_id text primary key references public.profiles(id) on delete cascade,
  available_xof bigint default 0 check (available_xof >= 0),
  escrowed_xof bigint default 0 check (escrowed_xof >= 0),
  credit_score int default 500 check (credit_score between 0 and 1000),
  updated_at timestamptz default now()
);

create table if not exists public.elivret_goals (
  id text primary key,
  user_id text references public.profiles(id) on delete cascade,
  product_id text,
  product_title text not null,
  seller_id text,
  country text default 'TG',
  total_target_xof bigint not null check (total_target_xof > 0),
  paid_xof bigint default 0 check (paid_xof >= 0),
  mtcn_code text not null,
  status text default 'SAVING' check (status in ('SAVING','PAID_READY_DELIVERY','DELIVERED_RELEASED','REFUNDED')),
  created_at timestamptz default now(),
  delivered_at timestamptz
);

create table if not exists public.escrow_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(id) on delete set null,
  goal_id text references public.elivret_goals(id) on delete set null,
  tx_type text not null,
  amount_xof bigint not null,
  psp_provider text,
  psp_reference text unique,
  label text,
  created_at timestamptz default now()
);

-- 5. ANNUAIRE PRO PAGES JAUNES (Indexation LocalBusiness + Gating Abonnement)
create table if not exists public.directory_listings (
  id text primary key,
  owner_id text references public.profiles(id) on delete set null,
  name text not null,
  role text,
  country text,
  city text,
  address text,
  gps_lat double precision,
  gps_lng double precision,
  hours text,
  phone text,
  whatsapp text,
  website text,
  photo_url text,
  rccm text,
  nif text,
  tier text default 'free',
  verified boolean default false,
  specialties text[],
  description text,
  created_at timestamptz default now()
);

-- 6. PREUVES DE LIVRAISON TERRAIN (POD + MTCN)
create table if not exists public.delivery_pods (
  id text primary key,
  order_ref text not null,
  customer_name text,
  driver_name text,
  mtcn_code text not null,
  gps_coords text,
  photo_url text,
  signature_url text,
  escrow_released boolean default false,
  validated_at timestamptz default now()
);

-- 7. CONFIGURATION GLOBALE ADMIN & NOTIFICATIONS WHATSAPP/SMS
create table if not exists public.platform_admin_config (
  id text primary key default 'global',
  config_json jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.notification_logs (
  id text primary key,
  channel text not null,
  category text not null,
  recipient_phone text,
  message text not null,
  status text default 'QUEUED',
  created_at timestamptz default now()
);

-- ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.seller_listings enable row level security;
alter table public.escrow_wallets enable row level security;
alter table public.elivret_goals enable row level security;
alter table public.escrow_ledger enable row level security;
alter table public.directory_listings enable row level security;
alter table public.delivery_pods enable row level security;

-- Politiques lecture publique (annonces publiées & annuaire)
drop policy if exists "public_read_seller_listings" on public.seller_listings;
create policy "public_read_seller_listings" on public.seller_listings
  for select using (status = 'published');

drop policy if exists "public_read_directory" on public.directory_listings;
create policy "public_read_directory" on public.directory_listings
  for select using (true);

-- Politiques propriétaires (utilisateur connecté voit & modifie ses données)
drop policy if exists "owner_manage_listings" on public.seller_listings;
create policy "owner_manage_listings" on public.seller_listings
  for all using (auth.uid()::text = seller_id);

drop policy if exists "owner_read_wallet" on public.escrow_wallets;
create policy "owner_read_wallet" on public.escrow_wallets
  for select using (auth.uid()::text = user_id);

drop policy if exists "owner_read_goals" on public.elivret_goals;
create policy "owner_read_goals" on public.elivret_goals
  for select using (auth.uid()::text = user_id);
