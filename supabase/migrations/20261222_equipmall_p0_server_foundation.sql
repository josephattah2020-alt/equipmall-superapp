-- ============================================================================
-- EQUIPMALL P0 — Socle Serveur, RBAC/RLS & Paiements Vérifiés (PayGate/PSP)
-- Référence : EQUIPMALL_MASTER_ECOSYSTEM_SPECIFICATION_V1.0 (Ch. 6, 7, 8, 9, 12)
-- Cible : Supabase EQUIPMALL-CORE (PostgreSQL 15+)
-- Idempotent : exécutable sans casser les tables existantes.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Helper rôles plateforme & appartenance organisation (ABAC / RBAC)
-- ----------------------------------------------------------------------------
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'compliance', 'finance', 'support')),
  created_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;

drop policy if exists "platform_admins_self_read" on public.platform_admins;
create policy "platform_admins_self_read"
  on public.platform_admins for select
  using (auth.uid() = user_id);

-- Aucune insertion/modification/suppression client autorisée sur platform_admins (service_role uniquement).

create or replace function public.is_platform_admin(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.platform_admins where user_id = uid
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Organisations & niveaux de vérification KYB (Arbitrage A05 — 5 niveaux)
--    0 = Non vérifié | 1 = Contact vérifié | 2 = Organisation contrôlée
--    3 = Capacité vérifiée | 4 = Partenaire contractuel
--    RÈGLE P0 : la simple saisie d'un NIF/RCCM ne passe JAMAIS kyb_level > 0.
-- ----------------------------------------------------------------------------
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  trade_name text,
  country_code text not null default 'TG',
  city text,
  rccm text,
  nif text,
  phone text,
  email text,
  website text,
  content_origin text not null default 'third_party' check (content_origin in ('direct_owned', 'admin_seed', 'third_party')),
  kyb_level smallint not null default 0 check (kyb_level between 0 and 4),
  kyb_verified_at timestamptz,
  kyb_verified_by uuid references auth.users(id),
  kyb_notes text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.organizations enable row level security;

-- ----------------------------------------------------------------------------
-- 3. Appartenances (Modèle canonique Person → Membership → Organization)
-- ----------------------------------------------------------------------------
create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'sales', 'logistics', 'buyer', 'viewer')),
  status text not null default 'active' check (status in ('invited', 'active', 'suspended')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

alter table public.organization_memberships enable row level security;

create or replace function public.is_org_member(org_id uuid, uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = org_id
      and user_id = uid
      and status = 'active'
  );
$$;

create or replace function public.is_org_admin(org_id uuid, uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = org_id
      and user_id = uid
      and status = 'active'
      and role in ('owner', 'admin')
  );
$$;

-- Trigger empêchant un client de s'auto-attribuer kyb_level > 0 ou direct_owned
create or replace function public.guard_organization_kyb()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('role', true) = 'service_role' or public.is_platform_admin(auth.uid()) then
    new.updated_at = now();
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.kyb_level := 0;
    new.kyb_verified_at := null;
    new.kyb_verified_by := null;
    new.content_origin := 'third_party';
  elsif tg_op = 'UPDATE' then
    new.kyb_level := old.kyb_level;
    new.kyb_verified_at := old.kyb_verified_at;
    new.kyb_verified_by := old.kyb_verified_by;
    new.content_origin := old.content_origin;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_guard_organization_kyb on public.organizations;
create trigger trg_guard_organization_kyb
  before insert or update on public.organizations
  for each row execute function public.guard_organization_kyb();

-- RLS organizations
drop policy if exists "organizations_member_read" on public.organizations;
create policy "organizations_member_read"
  on public.organizations for select
  using (public.is_org_member(id) or public.is_platform_admin());

drop policy if exists "organizations_auth_insert" on public.organizations;
create policy "organizations_auth_insert"
  on public.organizations for insert
  with check (auth.uid() is not null);

drop policy if exists "organizations_admin_update" on public.organizations;
create policy "organizations_admin_update"
  on public.organizations for update
  using (public.is_org_admin(id) or public.is_platform_admin())
  with check (public.is_org_admin(id) or public.is_platform_admin());

-- RLS memberships
drop policy if exists "memberships_member_read" on public.organization_memberships;
create policy "memberships_member_read"
  on public.organization_memberships for select
  using (user_id = auth.uid() or public.is_org_admin(organization_id) or public.is_platform_admin());

drop policy if exists "memberships_admin_manage" on public.organization_memberships;
create policy "memberships_admin_manage"
  on public.organization_memberships for all
  using (public.is_org_admin(organization_id) or public.is_platform_admin())
  with check (public.is_org_admin(organization_id) or public.is_platform_admin());

-- ----------------------------------------------------------------------------
-- 4. Journal d'audit immuable (append-only)
-- ----------------------------------------------------------------------------
create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  actor_role text not null default 'user',
  organization_id uuid references public.organizations(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_events enable row level security;

drop policy if exists "audit_events_admin_read" on public.audit_events;
create policy "audit_events_admin_read"
  on public.audit_events for select
  using (public.is_platform_admin());

-- Aucune policy INSERT/UPDATE/DELETE côté client : écriture réservée aux Edge Functions / triggers SECURITY DEFINER.

-- ----------------------------------------------------------------------------
-- 5. Abonnements & Transactions PSP (PayGate Global / FedaPay)
--    RÈGLE P0 : aucune ligne ne passe à 'active' / 'paid' depuis le navigateur.
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id text not null check (plan_id in ('free', 'starter_pro', 'business_plus', 'enterprise')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  amount_xof integer not null check (amount_xof >= 0),
  status text not null default 'pending_payment' check (status in ('pending_payment', 'active', 'expired', 'cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  last_payment_identifier text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions_read_own" on public.subscriptions;
create policy "subscriptions_read_own"
  on public.subscriptions for select
  using (user_id = auth.uid() or public.is_org_admin(organization_id) or public.is_platform_admin());

-- Pas de policy INSERT/UPDATE/DELETE client sur subscriptions pour les plans payants (via Edge Function service_role).

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  identifier text not null unique,
  provider text not null check (provider in ('paygate_global', 'fedapay', 'manual_bank')),
  tx_reference text,
  payment_reference text,
  network text not null check (network in ('FLOOZ', 'TMONEY', 'CARD', 'OTHER')),
  phone_number text,
  amount_xof integer not null check (amount_xof > 0),
  purpose text not null check (purpose in ('subscription', 'order', 'ad_campaign', 'sourcing_deposit')),
  subscription_id uuid references public.subscriptions(id) on delete set null,
  order_ref text,
  user_id uuid references auth.users(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'cancelled', 'failed', 'refunded')),
  provider_status_code integer,
  raw_init_response jsonb,
  raw_webhook_payload jsonb,
  raw_status_check jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_tx_identifier on public.payment_transactions(identifier);
create index if not exists idx_payment_tx_status on public.payment_transactions(status);
create index if not exists idx_payment_tx_org on public.payment_transactions(organization_id);

alter table public.payment_transactions enable row level security;

drop policy if exists "payment_tx_read_own" on public.payment_transactions;
create policy "payment_tx_read_own"
  on public.payment_transactions for select
  using (user_id = auth.uid() or public.is_org_admin(organization_id) or public.is_platform_admin());

-- Aucune policy INSERT/UPDATE/DELETE client sur payment_transactions (Edge Functions service_role uniquement).
