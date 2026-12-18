create table if not exists public.earn_shops (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  ref_code text not null,
  shop_name text not null,
  owner_name text not null,
  owner_phone text,
  owner_email text,
  bio text,
  sponsor_ref_code text,
  payout_channel text not null default 'Mixx by Yas (TMoney)',
  payout_account text,
  product_ids text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.earn_commissions (
  id uuid primary key default gen_random_uuid(),
  shop_slug text not null,
  ref_code text not null,
  order_ref text not null,
  product_title text not null,
  buyer_phone text,
  sale_amount_xof numeric not null default 0,
  commission_pct numeric not null default 8,
  commission_xof numeric not null default 0,
  status text not null default 'PENDING',
  created_at timestamptz not null default now()
);

create table if not exists public.earn_payouts (
  id uuid primary key default gen_random_uuid(),
  shop_slug text not null,
  owner_name text not null,
  owner_phone text,
  amount_xof numeric not null default 0,
  channel text not null,
  account text not null,
  status text not null default 'PENDING',
  tx_ref text,
  created_at timestamptz not null default now()
);

alter table public.earn_shops enable row level security;
alter table public.earn_commissions enable row level security;
alter table public.earn_payouts enable row level security;

drop policy if exists "eqm_earn_shops_all" on public.earn_shops;
create policy "eqm_earn_shops_all" on public.earn_shops for all to anon, authenticated using (true) with check (true);
drop policy if exists "eqm_earn_commissions_all" on public.earn_commissions;
create policy "eqm_earn_commissions_all" on public.earn_commissions for all to anon, authenticated using (true) with check (true);
drop policy if exists "eqm_earn_payouts_all" on public.earn_payouts;
create policy "eqm_earn_payouts_all" on public.earn_payouts for all to anon, authenticated using (true) with check (true);
