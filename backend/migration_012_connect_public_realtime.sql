-- ============================================================================
-- EQUIPMALL V9.1 — Ouverture Lecture/Écriture Visiteurs + Realtime sur eqm_connect_messages
-- Optionnel : à exécuter dans Supabase SQL Editor si vous souhaitez que même les
-- visiteurs non connectés (rôle anon) persistent leurs messages chat en temps réel.
-- ============================================================================
DROP POLICY IF EXISTS "connect_anon_read" ON public.eqm_connect_messages;
CREATE POLICY "connect_anon_read"
  ON public.eqm_connect_messages FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "connect_anon_insert" ON public.eqm_connect_messages;
CREATE POLICY "connect_anon_insert"
  ON public.eqm_connect_messages FOR INSERT TO anon WITH CHECK (true);
