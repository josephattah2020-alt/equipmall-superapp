// Supabase Edge Function (Deno / TypeScript) — EULE Open-Source Translation Gateway
// Déploiement : supabase functions deploy eule-translate
// Secrets optionnels : LIBRETRANSLATE_URL, LIBRETRANSLATE_API_KEY, NLLB_ENDPOINT

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Protection stricte des valeurs techniques (kVA, kW, V, Ah, mm, codes modèles PDR100-G...)
const TECH_TOKEN_RE =
  /\b(\d+(?:[.,]\d+)?\s*(?:kVA|kW|MW|W|V|Ah|mAh|Hz|bar|L|mL|kg|g|t|mm|cm|m|%|CV|HP)|[A-Z]{2,6}[-]?\d{2,5}[A-Z0-9-]*)\b/g;

function protectTokens(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  const masked = text.replace(TECH_TOKEN_RE, (m) => {
    const idx = tokens.length;
    tokens.push(m);
    return `__EQM_TOK_${idx}__`;
  });
  return { masked, tokens };
}

function restoreTokens(text: string, tokens: string[]): string {
  return tokens.reduce(
    (acc, tok, idx) => acc.replace(new RegExp(`__EQM_TOK_${idx}__`, 'g'), tok),
    text
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const body = await req.json();
    const {
      entity_type = 'ui',
      entity_id = 'global',
      field_name = 'label',
      source_text = '',
      source_language = 'fr',
      target_locale = 'en',
    } = body ?? {};

    if (!String(source_text).trim()) {
      return new Response(JSON.stringify({ error: 'source_text requis' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const sb = supabaseUrl && serviceKey ? createClient(supabaseUrl, serviceKey) : null;

    // 1. Vérifier d'abord la table centrale entity_translations (zéro appel redondant)
    if (sb) {
      const { data: existing } = await sb
        .from('entity_translations')
        .select('translated_value, translation_method, translation_status')
        .eq('entity_type', entity_type)
        .eq('entity_id', entity_id)
        .eq('field_name', field_name)
        .eq('locale', target_locale)
        .maybeSingle();

      if (existing?.translated_value) {
        return new Response(
          JSON.stringify({ ...existing, cached: true }),
          { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 2. Appeler le moteur open-source configuré (LibreTranslate / Argos / NLLB) — zéro Google Translate
    const providerUrl =
      Deno.env.get('LIBRETRANSLATE_URL') ||
      Deno.env.get('ARGOS_URL') ||
      Deno.env.get('NLLB_ENDPOINT') ||
      '';
    const providerKey = Deno.env.get('LIBRETRANSLATE_API_KEY') || '';

    if (!providerUrl) {
      return new Response(
        JSON.stringify({
          translated_value: source_text,
          translation_method: 'native',
          translation_status: 'draft',
          cached: false,
          note: 'Configurez le secret LIBRETRANSLATE_URL ou NLLB_ENDPOINT dans Supabase pour la traduction serveur.',
        }),
        { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const { masked, tokens } = protectTokens(String(source_text));
    const targetBase = target_locale === 'zh-CN' ? 'zh' : String(target_locale).split('-')[0];

    const res = await fetch(providerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: masked,
        source: String(source_language).split('-')[0] || 'fr',
        target: targetBase,
        format: 'text',
        api_key: providerKey || undefined,
      }),
    });

    if (!res.ok) {
      throw new Error(`Provider HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawOut = String(data?.translatedText || data?.translation || source_text);
    const translated_value = restoreTokens(rawOut, tokens);
    const translation_method = Deno.env.get('NLLB_ENDPOINT') ? 'nllb' : 'libretranslate';

    // 3. Persister en base entity_translations pour réutilisation instantanée
    if (sb) {
      await sb.from('entity_translations').upsert(
        {
          entity_type,
          entity_id,
          field_name,
          locale: target_locale,
          translated_value,
          source_language,
          translation_method,
          translation_status: 'pending_review',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'entity_type,entity_id,field_name,locale' }
      );
    }

    return new Response(
      JSON.stringify({
        translated_value,
        translation_method,
        translation_status: 'pending_review',
        cached: false,
      }),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String((err as Error)?.message || err) }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
