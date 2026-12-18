import { getSupabaseClient } from './supabaseRealtime.ts';
import { translateViaConfiguredProvider, upsertTranslationEntry } from '../eule/translationProvider.js';
import type { EntityTranslation } from '../types/equipmall.ts';

export interface EuleTranslateRequest {
  entityType: string;
  entityId: string;
  fieldName: string;
  sourceText: string;
  sourceLanguage?: string;
  targetLocale: string;
}

export interface EuleTranslateResponse {
  translatedValue: string;
  method: string;
  status: string;
  cached: boolean;
}

/**
 * Pipeline EULE distant :
 * 1. Invoque l'Edge Function Supabase `eule-translate` (PostgreSQL cache + LibreTranslate/Argos/NLLB)
 * 2. En cas d'indisponibilité réseau, bascule automatiquement sur le provider local / mémoire EULE
 */
export async function requestEuleTranslation(
  req: EuleTranslateRequest
): Promise<EuleTranslateResponse | null> {
  const sb = getSupabaseClient();

  if (sb?.functions?.invoke) {
    try {
      const { data, error } = await sb.functions.invoke('eule-translate', {
        body: {
          entity_type: req.entityType,
          entity_id: req.entityId,
          field_name: req.fieldName,
          source_text: req.sourceText,
          source_language: req.sourceLanguage || 'fr',
          target_locale: req.targetLocale,
        },
      });
      if (!error && data?.translated_value) {
        upsertTranslationEntry({
          entity_type: req.entityType,
          entity_id: req.entityId,
          field_name: req.fieldName,
          locale: req.targetLocale,
          source_language: req.sourceLanguage || 'fr',
          source_text: req.sourceText,
          translated_value: data.translated_value,
          translation_method: data.translation_method || 'libretranslate',
          translation_status: data.translation_status || 'pending_review',
        });
        return {
          translatedValue: data.translated_value,
          method: data.translation_method || 'edge_function',
          status: data.translation_status || 'pending_review',
          cached: Boolean(data.cached),
        };
      }
    } catch {}
  }

  // Fallback local sur provider open-source configuré
  const fallback = await translateViaConfiguredProvider(
    req.sourceText,
    req.sourceLanguage || 'fr',
    req.targetLocale
  );
  if (!fallback) return null;

  upsertTranslationEntry({
    entity_type: req.entityType,
    entity_id: req.entityId,
    field_name: req.fieldName,
    locale: req.targetLocale,
    source_language: req.sourceLanguage || 'fr',
    source_text: req.sourceText,
    translated_value: fallback,
    translation_method: 'libretranslate',
    translation_status: 'draft',
  });

  return {
    translatedValue: fallback,
    method: 'client_provider',
    status: 'draft',
    cached: false,
  };
}

export async function fetchApprovedEntityTranslations(
  entityType: string,
  locale: string
): Promise<EntityTranslation[]> {
  const sb = getSupabaseClient();
  if (!sb) return [];
  try {
    const { data } = await sb
      .from('entity_translations')
      .select('*')
      .eq('entity_type', entityType)
      .eq('locale', locale)
      .eq('translation_status', 'approved')
      .limit(500);
    return (data || []) as EntityTranslation[];
  } catch {
    return [];
  }
}
