// EULE — Unicode CLDR / ICU Locale Manager (100% natif Intl.*, zéro dépendance externe)

export const BCP47_DEFAULT_MAP = {
  fr: 'fr-FR',
  en: 'en-GB',
  es: 'es-ES',
  pt: 'pt-PT',
  ar: 'ar-SA',
  de: 'de-DE',
  tr: 'tr-TR',
  'zh-CN': 'zh-CN',
  hi: 'hi-IN',
  ru: 'ru-RU',
  ja: 'ja-JP',
  he: 'he-IL',
};

export const RTL_BASE_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'yi']);

export function resolveBcp47(langOrLocale, countryCode = '') {
  const raw = String(langOrLocale || 'fr').trim();
  if (raw.includes('-')) return raw;
  const base = raw.toLowerCase();
  if (base === 'en' && /^(US|CA|LR)$/i.test(countryCode)) return 'en-US';
  if (base === 'pt' && /^BR$/i.test(countryCode)) return 'pt-BR';
  if (base === 'fr' && /^CA$/i.test(countryCode)) return 'fr-CA';
  return BCP47_DEFAULT_MAP[raw] || BCP47_DEFAULT_MAP[base] || 'fr-FR';
}

export function getBaseLang(locale) {
  const raw = String(locale || 'fr').trim();
  if (raw === 'zh-CN' || raw === 'zh-TW') return 'zh-CN';
  return raw.split('-')[0].toLowerCase() || 'fr';
}

export function getDirection(locale) {
  return RTL_BASE_LANGS.has(getBaseLang(locale)) ? 'rtl' : 'ltr';
}

export function formatCurrencyCLDR(amount, currency = 'XOF', locale = 'fr-FR') {
  try {
    return new Intl.NumberFormat(resolveBcp47(locale), {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'XOF' || currency === 'XAF' ? 0 : 2,
    }).format(Number(amount) || 0);
  } catch {
    return `${Number(amount || 0).toLocaleString()} ${currency}`;
  }
}

export function formatNumberCLDR(value, locale = 'fr-FR') {
  try {
    return new Intl.NumberFormat(resolveBcp47(locale)).format(Number(value) || 0);
  } catch {
    return String(value ?? '');
  }
}

export function formatDateCLDR(date, locale = 'fr-FR') {
  try {
    return new Intl.DateTimeFormat(resolveBcp47(locale), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date instanceof Date ? date : new Date(date));
  } catch {
    return String(date ?? '');
  }
}

export function compareLocaleCLDR(a, b, locale = 'fr-FR') {
  try {
    return new Intl.Collator(resolveBcp47(locale), { sensitivity: 'base' }).compare(
      String(a || ''),
      String(b || '')
    );
  } catch {
    return String(a || '').localeCompare(String(b || ''));
  }
}
