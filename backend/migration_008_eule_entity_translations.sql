-- ============================================================================
-- EQUIPMALL Universal Language Engine (EULE) — Migration 008
-- Architecture centrale multilingue (BCP 47, CLDR, 150+ langues, sans dépendance Google)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.eule_language_registry (
  locale TEXT PRIMARY KEY,                     -- BCP 47 ex: fr-FR, en-GB, pt-BR, ar-SA, sw-KE, ee-TG
  base_lang TEXT NOT NULL,                     -- ex: fr, en, pt, ar, sw, ee
  name_fr TEXT NOT NULL,
  native_name TEXT NOT NULL,
  region TEXT NOT NULL,                        -- Afrique, Europe, Asie & Moyen-Orient, Amériques
  direction TEXT NOT NULL DEFAULT 'ltr' CHECK (direction IN ('ltr', 'rtl')),
  phase SMALLINT NOT NULL DEFAULT 1 CHECK (phase IN (1, 2, 3)),
  coverage_status TEXT NOT NULL DEFAULT 'planned' CHECK (coverage_status IN ('complete', 'partial', 'planned')),
  fallback_locale TEXT NOT NULL DEFAULT 'fr-FR',
  is_enabled BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.entity_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,                   -- product, division, sector, category, ad, service, document, message
  entity_id TEXT NOT NULL,
  field_name TEXT NOT NULL,                    -- name, title, description, specs, body
  locale TEXT NOT NULL,                        -- BCP 47 ex: en, en-GB, ar, pt-BR
  translated_value TEXT NOT NULL,
  source_language TEXT NOT NULL DEFAULT 'fr',
  translation_method TEXT NOT NULL DEFAULT 'native' CHECK (translation_method IN ('native', 'memory', 'glossary', 'libretranslate', 'argos', 'nllb', 'ai_draft', 'human')),
  translation_status TEXT NOT NULL DEFAULT 'draft' CHECK (translation_status IN ('draft', 'pending_review', 'approved', 'rejected')),
  reviewed_by UUID NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (entity_type, entity_id, field_name, locale)
);

CREATE INDEX IF NOT EXISTS idx_entity_translations_lookup
  ON public.entity_translations (entity_type, entity_id, locale);

CREATE INDEX IF NOT EXISTS idx_entity_translations_status
  ON public.entity_translations (translation_status, locale);

CREATE TABLE IF NOT EXISTS public.eule_glossary_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_lang TEXT NOT NULL DEFAULT 'fr',
  source_term TEXT NOT NULL,
  target_locale TEXT NOT NULL,
  target_term TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT 'industrial',
  do_not_translate BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source_lang, source_term, target_locale)
);

CREATE TABLE IF NOT EXISTS public.eule_translation_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_hash TEXT NOT NULL,
  source_lang TEXT NOT NULL DEFAULT 'fr',
  source_text TEXT NOT NULL,
  target_locale TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('draft', 'pending_review', 'approved')),
  usage_count INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source_hash, target_locale)
);

ALTER TABLE public.eule_language_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entity_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eule_glossary_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eule_translation_memory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "eule_public_read_registry" ON public.eule_language_registry;
CREATE POLICY "eule_public_read_registry" ON public.eule_language_registry FOR SELECT USING (true);

DROP POLICY IF EXISTS "eule_public_read_approved_translations" ON public.entity_translations;
CREATE POLICY "eule_public_read_approved_translations" ON public.entity_translations FOR SELECT USING (translation_status IN ('approved', 'pending_review'));

DROP POLICY IF EXISTS "eule_public_read_glossary" ON public.eule_glossary_terms;
CREATE POLICY "eule_public_read_glossary" ON public.eule_glossary_terms FOR SELECT USING (true);
