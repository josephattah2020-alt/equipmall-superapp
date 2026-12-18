-- ============================================================================
-- EQUIPMALL V8.0 -> V8.2 — Socle Écosystème Global (PostgreSQL / Supabase)
-- Séparation stricte Produits (référentiel) vs Offres (Direct & Marketplace),
-- Comptes multi-rôles, Demandes inversées (RFQ/LOI) et Cycle de vie équipement.
-- ============================================================================

-- 1. Organisations (entreprises, fabricants, distributeurs, prestataires, transporteurs, financeurs, assureurs)
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL,
  legal_name TEXT NOT NULL,
  trade_name TEXT,
  country_code TEXT NOT NULL DEFAULT 'TG',
  city TEXT,
  rccm TEXT,
  tax_id TEXT,
  phone TEXT,
  email TEXT,
  kyb_status TEXT NOT NULL DEFAULT 'pending' CHECK (kyb_status IN ('pending', 'verified', 'rejected', 'suspended')),
  is_equipmall_direct BOOLEAN NOT NULL DEFAULT FALSE,
  rating NUMERIC(3,2) DEFAULT 5.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Capacités multi-rôles (1 compte / 1 entreprise = plusieurs activités sans recréer de compte)
CREATE TABLE IF NOT EXISTS public.organization_capabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  capability TEXT NOT NULL CHECK (
    capability IN (
      'buyer', 'seller', 'manufacturer', 'wholesaler', 'retailer',
      'service_provider', 'transporter', 'financier', 'insurer',
      'recruiter', 'candidate', 'rental_operator', 'maintenance_partner'
    )
  ),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, capability)
);

-- 3. Membres & permissions d'entreprise
CREATE TABLE IF NOT EXISTS public.organization_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  member_role TEXT NOT NULL DEFAULT 'member' CHECK (member_role IN ('owner', 'admin', 'sales', 'ops', 'finance', 'member')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

-- 4. Référentiel canonique Produits (indépendant des vendeurs)
CREATE TABLE IF NOT EXISTS public.catalog_products (
  id TEXT PRIMARY KEY,
  tax_code TEXT,
  division TEXT NOT NULL,
  sector TEXT,
  category TEXT,
  subcategory TEXT,
  name TEXT NOT NULL,
  brand TEXT,
  model_ref TEXT,
  description TEXT,
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_real_image BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Offres commerciales (séparation stricte Univers A: EQUIPMALL Direct vs Univers B: Marketplace)
CREATE TABLE IF NOT EXISTS public.market_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL REFERENCES public.catalog_products(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('equipmall_direct', 'marketplace')),
  marketplace_slug TEXT NOT NULL DEFAULT 'products' CHECK (
    marketplace_slug IN (
      'products', 'industrial', 'materials', 'parts', 'services',
      'jobs', 'digital', 'rental', 'projects', 'logistics'
    )
  ),
  pricing_mode TEXT NOT NULL DEFAULT 'public' CHECK (pricing_mode IN ('public', 'rfq_loi', 'contract')),
  price_xof BIGINT NOT NULL DEFAULT 0 CHECK (price_xof >= 0),
  currency TEXT NOT NULL DEFAULT 'XOF',
  country_code TEXT NOT NULL DEFAULT 'TG',
  city TEXT,
  stock_status TEXT NOT NULL DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'on_order', 'import', 'out_of_stock')),
  stock_qty INTEGER NOT NULL DEFAULT 0,
  lead_time_days INTEGER DEFAULT 3,
  warranty_months INTEGER DEFAULT 12,
  condition TEXT NOT NULL DEFAULT 'new' CHECK (condition IN ('new', 'refurbished', 'used', 'rental')),
  incoterm TEXT DEFAULT 'EXW',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_offers_product ON public.market_offers(product_id);
CREATE INDEX IF NOT EXISTS idx_market_offers_channel ON public.market_offers(channel, marketplace_slug, country_code);

-- 6. Demandes inversées (RFQ / Appels d'offres / Lettre d'Intention LOI)
CREATE TABLE IF NOT EXISTS public.rfq_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_user_id UUID,
  buyer_org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_contact TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  marketplace_slug TEXT NOT NULL DEFAULT 'industrial',
  division TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  destination_country TEXT NOT NULL DEFAULT 'TG',
  destination_city TEXT,
  requires_loi BOOLEAN NOT NULL DEFAULT TRUE,
  loi_reference TEXT,
  target_budget_xof BIGINT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'quoted', 'awarded', 'closed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rfq_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id UUID NOT NULL REFERENCES public.rfq_requests(id) ON DELETE CASCADE,
  seller_org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  seller_name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'marketplace' CHECK (channel IN ('equipmall_direct', 'marketplace')),
  unit_price_xof BIGINT NOT NULL CHECK (unit_price_xof >= 0),
  incoterm TEXT NOT NULL DEFAULT 'CIF',
  lead_time_days INTEGER NOT NULL DEFAULT 14,
  warranty_months INTEGER DEFAULT 12,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'shortlisted', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Cycle de vie équipement (Financement, Assurance, Transport, Installation, Maintenance, Reprise)
CREATE TABLE IF NOT EXISTS public.equipment_lifecycle_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  product_id TEXT REFERENCES public.catalog_products(id) ON DELETE SET NULL,
  service_type TEXT NOT NULL CHECK (
    service_type IN ('financing', 'leasing', 'insurance', 'logistics', 'installation', 'maintenance', 'trade_in')
  ),
  requester_name TEXT NOT NULL,
  requester_contact TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT 'TG',
  equipment_summary TEXT NOT NULL,
  estimated_value_xof BIGINT DEFAULT 0,
  partner_intermediation_acknowledged BOOLEAN NOT NULL DEFAULT TRUE,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'matched_partner', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Activation RLS & Politiques de base
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalog_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_lifecycle_requests ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_public_read_products') THEN
    CREATE POLICY v8_public_read_products ON public.catalog_products FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_public_read_offers') THEN
    CREATE POLICY v8_public_read_offers ON public.market_offers FOR SELECT USING (is_active = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_public_read_orgs') THEN
    CREATE POLICY v8_public_read_orgs ON public.organizations FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_public_read_rfq') THEN
    CREATE POLICY v8_public_read_rfq ON public.rfq_requests FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_auth_insert_rfq') THEN
    CREATE POLICY v8_auth_insert_rfq ON public.rfq_requests FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_public_read_quotes') THEN
    CREATE POLICY v8_public_read_quotes ON public.rfq_quotes FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_auth_insert_quotes') THEN
    CREATE POLICY v8_auth_insert_quotes ON public.rfq_quotes FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v8_auth_insert_lifecycle') THEN
    CREATE POLICY v8_auth_insert_lifecycle ON public.equipment_lifecycle_requests FOR INSERT WITH CHECK (true);
  END IF;
END $$;
