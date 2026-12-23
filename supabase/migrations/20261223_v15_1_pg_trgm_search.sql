-- ============================================================================
-- EQUIPMALL V15.1 — MOTEUR DE RECHERCHE POSTGRESQL (pg_trgm + Full-Text GIN)
-- 100% idempotent · 3 provenances strictes · 7 statuts de disponibilite
-- A executer dans Supabase SQL Editor (projet EQUIPMALL-CORE)
-- ============================================================================

create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- Normalisation immutable (minuscules + sans accents) pour index GIN
create or replace function public.eqm_norm_text(input text)
returns text
language sql
immutable
strict
as $$
  select lower(unaccent(coalesce(input, '')));
$$;

-- Table d'index unifie du catalogue multi-marketplaces (3 provenances strictes)
create table if not exists public.catalog_search_index (
  id text primary key,
  title text not null,
  description text default '',
  category text default '',
  sector text default '',
  marketplace_slug text not null default 'products',
  country_code text not null default 'TG',
  currency text not null default 'XOF',
  price numeric,
  availability_status text not null default 'stock_equipmall'
    check (availability_status in (
      'stock_equipmall', 'stock_partner', 'on_order', 'sourcing', 'import', 'quote_only', 'unavailable'
    )),
  provenance_type text not null default 'direct_owned'
    check (provenance_type in ('direct_owned', 'admin_seed', 'third_party')),
  nomenclature_code text default '',
  multilingual_tags text default '',
  is_active boolean not null default true,
  search_text text generated always as (
    trim(
      coalesce(title, '') || ' ' ||
      coalesce(category, '') || ' ' ||
      coalesce(sector, '') || ' ' ||
      coalesce(nomenclature_code, '') || ' ' ||
      coalesce(multilingual_tags, '') || ' ' ||
      coalesce(description, '')
    )
  ) stored,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Index GIN trigramme (fautes de frappe + correspondance partielle rapide)
create index if not exists idx_catalog_search_trgm
  on public.catalog_search_index
  using gin (public.eqm_norm_text(search_text) gin_trgm_ops);

-- Index GIN Full-Text (pertinence lexicale multi-mots)
create index if not exists idx_catalog_search_fts
  on public.catalog_search_index
  using gin (to_tsvector('simple', public.eqm_norm_text(search_text)));

-- Index B-Tree composes pour filtres structures (pays, marketplace, disponibilite, provenance)
create index if not exists idx_catalog_search_filters
  on public.catalog_search_index (country_code, marketplace_slug, availability_status, provenance_type)
  where is_active = true;

-- RLS : lecture publique uniquement sur les fiches actives, ecriture reservee au service_role / admin
alter table public.catalog_search_index enable row level security;

drop policy if exists "catalog_search_public_read" on public.catalog_search_index;
create policy "catalog_search_public_read"
  on public.catalog_search_index
  for select
  to anon, authenticated
  using (is_active = true);

-- Fonction RPC de recherche hybride (Full-Text + pg_trgm + filtres structures)
create or replace function public.search_equipmall_catalog(
  p_query text default '',
  p_country text default null,
  p_marketplace text default null,
  p_availability text default null,
  p_provenance text default null,
  p_limit int default 40
)
returns table (
  id text,
  title text,
  category text,
  sector text,
  marketplace_slug text,
  country_code text,
  currency text,
  price numeric,
  availability_status text,
  provenance_type text,
  relevance_score real
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_q text := public.eqm_norm_text(trim(coalesce(p_query, '')));
  v_lim int := greatest(1, least(coalesce(p_limit, 40), 100));
begin
  return query
  select
    c.id,
    c.title,
    c.category,
    c.sector,
    c.marketplace_slug,
    c.country_code,
    c.currency,
    c.price,
    c.availability_status,
    c.provenance_type,
    (
      case when v_q = '' then 1.0::real
      else (
        (case when public.eqm_norm_text(c.title) like '%' || v_q || '%' then 4.0 else 0.0 end) +
        (ts_rank(to_tsvector('simple', public.eqm_norm_text(c.search_text)), plainto_tsquery('simple', v_q)) * 3.0) +
        (similarity(public.eqm_norm_text(c.title), v_q) * 2.5) +
        (similarity(public.eqm_norm_text(c.search_text), v_q) * 1.0)
      )::real
      end
    ) as relevance_score
  from public.catalog_search_index c
  where c.is_active = true
    and (p_country is null or p_country = '' or c.country_code = upper(p_country))
    and (p_marketplace is null or p_marketplace = '' or p_marketplace = 'all' or c.marketplace_slug = p_marketplace)
    and (p_availability is null or p_availability = '' or p_availability = 'all' or c.availability_status = p_availability)
    and (p_provenance is null or p_provenance = '' or p_provenance = 'all' or c.provenance_type = p_provenance)
    and (
      v_q = ''
      or public.eqm_norm_text(c.search_text) like '%' || v_q || '%'
      or to_tsvector('simple', public.eqm_norm_text(c.search_text)) @@ plainto_tsquery('simple', v_q)
      or similarity(public.eqm_norm_text(c.title), v_q) >= 0.22
    )
  order by relevance_score desc, c.updated_at desc
  limit v_lim;
end;
$$;

grant execute on function public.search_equipmall_catalog(text, text, text, text, text, int) to anon, authenticated;

-- Verification rapide
select
  'V15.1_PG_TRGM_READY' as status,
  (select count(*) from pg_extension where extname in ('pg_trgm', 'unaccent')) as extensions_active;
