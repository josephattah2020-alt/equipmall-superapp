create table if not exists public.marketing_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Client EQUIPMALL',
  email text,
  whatsapp text,
  interests text[] not null default '{}',
  source text not null default 'welcome_popup',
  push_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  event_type text not null,
  category text,
  item_title text,
  payload_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.marketing_leads enable row level security;
alter table public.visitor_events enable row level security;

drop policy if exists "eqm_leads_public_insert" on public.marketing_leads;
create policy "eqm_leads_public_insert" on public.marketing_leads for insert to anon, authenticated with check (true);
drop policy if exists "eqm_leads_public_select" on public.marketing_leads;
create policy "eqm_leads_public_select" on public.marketing_leads for select to anon, authenticated using (true);

drop policy if exists "eqm_events_public_insert" on public.visitor_events;
create policy "eqm_events_public_insert" on public.visitor_events for insert to anon, authenticated with check (true);
drop policy if exists "eqm_events_public_select" on public.visitor_events;
create policy "eqm_events_public_select" on public.visitor_events for select to anon, authenticated using (true);
