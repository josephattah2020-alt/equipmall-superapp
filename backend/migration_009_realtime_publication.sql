-- ============================================================================
-- EQUIPMALL V7.7 — Activation Supabase Realtime pour CONNECT & EULE
-- Exécutable de manière idempotente dans Supabase SQL Editor (EQUIPMALL-CORE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.eqm_connect_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT 'Message CONNECT',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Ouvert',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.eqm_connect_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "connect_authenticated_read" ON public.eqm_connect_messages;
CREATE POLICY "connect_authenticated_read"
  ON public.eqm_connect_messages FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "connect_authenticated_insert" ON public.eqm_connect_messages;
CREATE POLICY "connect_authenticated_insert"
  ON public.eqm_connect_messages FOR INSERT TO authenticated WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'eqm_connect_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.eqm_connect_messages;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'entity_translations'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'entity_translations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.entity_translations;
  END IF;
END $$;
