// EULE — Moteur de traduction interchangeable & Mémoire linguistique (sans dépendance Google Translate)
// Supporte : Native/Memory/Glossary -> LibreTranslate (auto-hébergé) / Argos / NLLB

const TM_STORAGE_KEY = 'eqm_eule_translation_memory_v1';
const GLOSSARY_STORAGE_KEY = 'eqm_eule_glossary_v1';
const PROVIDER_STORAGE_KEY = 'eqm_eule_provider_v1';

// Protection stricte des valeurs techniques (kVA, kW, V, Ah, mm, cm, références modèles PDR100-G...)
const TECH_TOKEN_RE = /\b(\d+(?:[.,]\d+)?\s*(?:kVA|kW|MW|W|V|Ah|mAh|Hz|bar|L|mL|kg|g|t|mm|cm|m|pouces|inch|%|CV|HP)|[A-Z]{2,6}[-]?\d{2,5}[A-Z0-9-]*)\b/g;

export const DEFAULT_GLOSSARY = [
  { source: 'groupe électrogène', en: 'generator', es: 'generador eléctrico', pt: 'gerador elétrico', ar: 'مولد كهربائي', domain: 'Énergie' },
  { source: 'robot à döner à gaz', en: 'gas doner kebab robot', es: 'robot de döner a gas', pt: 'robô de döner a gás', ar: 'روبوت شاورما بالغاز', domain: 'CHR' },
  { source: 'robot à döner électrique', en: 'electric doner kebab robot', es: 'robot de döner eléctrico', pt: 'robô de döner elétrico', ar: 'روبوت شاورما كهربائي', domain: 'CHR' },
  { source: 'démarrage automatique', en: 'automatic start', es: 'arranque automático', pt: 'partida automática', ar: 'تشغيل تلقائي', domain: 'Énergie' },
  { source: 'triphasé', en: 'three-phase', es: 'trifásico', pt: 'trifásico', ar: 'ثلاثي الطور', domain: 'Électricité' },
  { source: 'monophasé', en: 'single-phase', es: 'monofásico', pt: 'monofásico', ar: 'أحادي الطور', domain: 'Électricité' },
  { source: 'batterie lithium', en: 'lithium battery', es: 'batería de litio', pt: 'bateria de lítio', ar: 'بطارية ليثيوم', domain: 'Solaire' },
  { source: 'panneau solaire', en: 'solar panel', es: 'panel solar', pt: 'painel solar', ar: 'لوح شمسي', domain: 'Solaire' },
  { source: 'chambre froide', en: 'cold room', es: 'cámara frigorífica', pt: 'câmara fria', ar: 'غرفة تبريد', domain: 'Froid' },
];

export function loadTranslationMemory() {
  try {
    const raw = localStorage.getItem(TM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTranslationMemory(list) {
  try {
    localStorage.setItem(TM_STORAGE_KEY, JSON.stringify(list.slice(0, 2000)));
  } catch {}
}

export function upsertTranslationEntry(entry) {
  const list = loadTranslationMemory();
  const idx = list.findIndex(
    (x) =>
      x.entity_type === entry.entity_type &&
      x.entity_id === entry.entity_id &&
      x.field_name === entry.field_name &&
      x.locale === entry.locale
  );
  const record = {
    id: entry.id || `tm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    entity_type: entry.entity_type || 'ui',
    entity_id: entry.entity_id || 'global',
    field_name: entry.field_name || 'label',
    locale: entry.locale || 'en',
    source_language: entry.source_language || 'fr',
    source_text: entry.source_text || '',
    translated_value: entry.translated_value || '',
    translation_method: entry.translation_method || 'human',
    translation_status: entry.translation_status || 'approved',
    updated_at: new Date().toISOString(),
  };
  if (idx >= 0) list[idx] = { ...list[idx], ...record };
  else list.unshift(record);
  saveTranslationMemory(list);
  return list;
}

export function loadGlossary() {
  try {
    const raw = localStorage.getItem(GLOSSARY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_GLOSSARY;
  } catch {
    return DEFAULT_GLOSSARY;
  }
}

export function saveGlossary(list) {
  try {
    localStorage.setItem(GLOSSARY_STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

export function loadProviderConfig() {
  try {
    const raw = localStorage.getItem(PROVIDER_STORAGE_KEY);
    return raw
      ? JSON.parse(raw)
      : { provider: 'offline_native', endpoint: '', apiKey: '', autoQueueMissing: true };
  } catch {
    return { provider: 'offline_native', endpoint: '', apiKey: '', autoQueueMissing: true };
  }
}

export function saveProviderConfig(cfg) {
  try {
    localStorage.setItem(PROVIDER_STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}

export function protectTechnicalTokens(text) {
  const tokens = [];
  const masked = String(text || '').replace(TECH_TOKEN_RE, (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `__EQM_TECH_${idx}__`;
  });
  return { masked, tokens };
}

export function restoreTechnicalTokens(text, tokens = []) {
  let out = String(text || '');
  tokens.forEach((tok, idx) => {
    out = out.replace(new RegExp(`__EQM_TECH_${idx}__`, 'g'), tok);
  });
  return out;
}

// Traduction via glossaire technique (sans altérer les codes modèles / puissances)
export function applyTechnicalGlossary(text, targetLang) {
  const glossary = loadGlossary();
  const { masked, tokens } = protectTechnicalTokens(text);
  let out = masked;
  let changed = false;
  for (const term of glossary) {
    const targetVal = term[targetLang];
    if (!term.source || !targetVal) continue;
    const re = new RegExp(term.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    if (re.test(out)) {
      out = out.replace(re, targetVal);
      changed = true;
    }
  }
  return { text: restoreTechnicalTokens(out, tokens), changed };
}

// Adaptateur open-source interchangeable (LibreTranslate / Argos / NLLB) — zéro dépendance Google
export async function translateViaConfiguredProvider(text, sourceLang, targetLang) {
  const cfg = loadProviderConfig();
  if (!cfg.endpoint || cfg.provider === 'offline_native') return null;
  const { masked, tokens } = protectTechnicalTokens(text);
  try {
    const res = await fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: masked,
        source: sourceLang || 'fr',
        target: targetLang,
        format: 'text',
        api_key: cfg.apiKey || undefined,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const rawTranslated = data?.translatedText || data?.translation || '';
    if (!rawTranslated) return null;
    return restoreTechnicalTokens(rawTranslated, tokens);
  } catch {
    return null;
  }
}
