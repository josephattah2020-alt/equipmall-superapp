-- ============================================================================
-- EQUIPMALL V8.5 — Migration SQL Document Maître V3.0
-- Annuaire Professionnel Autonome, Vérification Graduée, e-Livret (Local uniquement),
-- Tontine Collective & Journal d'Audit Immuable (Ch. 04, 10, 21, 25, 29, 31, 32)
-- ============================================================================

-- 1. Annuaire professionnel autonome (indépendant de la publication d'offres)
CREATE TABLE IF NOT EXISTS public.directory_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  legal_name TEXT NOT NULL,
  trade_name TEXT,
  actor_type TEXT NOT NULL CHECK (
    actor_type IN (
      'manufacturer', 'importer', 'distributor', 'retailer', 'service_provider',
      'artisan', 'transporter', 'customs_broker', 'warehouse', 'financier',
      'insurer', 'institution', 'training_center'
    )
  ),
  country_code TEXT NOT NULL DEFAULT 'TG',
  city TEXT,
  activities TEXT[] NOT NULL DEFAULT '{}',
  brands_represented TEXT[] NOT NULL DEFAULT '{}',
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,
  verification_level TEXT NOT NULL DEFAULT 'profile_created' CHECK (
    verification_level IN ('profile_created', 'documented', 'verified', 'operational_partner')
  ),
  verification_scope TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. e-Livret (Achat progressif — RÈGLE BLOQUANTE V3.0 Ch. 10.6 & 25.2 : offres locales UNIQUEMENT)
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  product_id TEXT NOT NULL,
  offer_mode TEXT NOT NULL CHECK (offer_mode = 'local'),
  country_code TEXT NOT NULL DEFAULT 'TG',
  product_price_xof BIGINT NOT NULL CHECK (product_price_xof > 0),
  local_delivery_fee_xof BIGINT NOT NULL DEFAULT 0 CHECK (local_delivery_fee_xof >= 0),
  target_amount_xof BIGINT GENERATED ALWAYS AS (product_price_xof + local_delivery_fee_xof) STORED,
  confirmed_amount_xof BIGINT NOT NULL DEFAULT 0 CHECK (confirmed_amount_xof >= 0),
  delivery_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled', 'refunded')),
  partner_provider TEXT NOT NULL DEFAULT 'pending_licensed_partner',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.savings_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.savings_goals(id) ON DELETE CASCADE,
  amount_xof BIGINT NOT NULL CHECK (amount_xof > 0),
  provider_reference TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'pending', 'confirmed', 'failed', 'refunded')),
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tontine collective d'équipement (distincte de la tontine rotative)
CREATE TABLE IF NOT EXISTS public.tontine_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_user_id UUID,
  group_name TEXT NOT NULL,
  tontine_kind TEXT NOT NULL DEFAULT 'collective_purchase' CHECK (tontine_kind IN ('collective_purchase', 'rotative')),
  equipment_target TEXT NOT NULL,
  target_amount_xof BIGINT NOT NULL CHECK (target_amount_xof > 0),
  country_code TEXT NOT NULL DEFAULT 'TG',
  rules_summary TEXT,
  legal_clearance_status TEXT NOT NULL DEFAULT 'requires_partner_validation',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'funded', 'ordered', 'closed', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tontine_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.tontine_groups(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  amount_xof BIGINT NOT NULL CHECK (amount_xof > 0),
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'confirmed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Journal d'audit immuable (Ch. 21.3 & 29.3)
CREATE TABLE IF NOT EXISTS public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  organization_id UUID,
  object_type TEXT NOT NULL,
  object_id TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_events_type ON public.audit_events(event_type, created_at DESC);

ALTER TABLE public.directory_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontine_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontine_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v85_read_directory') THEN
    CREATE POLICY v85_read_directory ON public.directory_organizations FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v85_insert_directory') THEN
    CREATE POLICY v85_insert_directory ON public.directory_organizations FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v85_read_tontine') THEN
    CREATE POLICY v85_read_tontine ON public.tontine_groups FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'v85_insert_audit') THEN
    CREATE POLICY v85_insert_audit ON public.audit_events FOR INSERT WITH CHECK (true);
  END IF;
END $$;
