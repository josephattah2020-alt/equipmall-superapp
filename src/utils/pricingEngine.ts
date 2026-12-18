/**
 * EQUIPMALL V8.9 — Moteur Unifié de Tarification & Conversion Mondiale (85+ devises)
 * Source unique de vérité pour le formatage des prix, la détection "Sur devis",
 * l'anti-double-conversion XOF et la conversion vers toutes les devises mondiales.
 */

export type PriceAnomalyKind =
  | 'ok'
  | 'quote'
  | 'overflow_x1000'
  | 'rounding_drift'
  | 'label_mismatch';

export interface PriceAuditResult {
  kind: PriceAnomalyKind;
  isQuote: boolean;
  rawPrice: number;
  sanitizedXof: number;
  hasAnomaly: boolean;
  reason: string;
}

export interface FormattedPriceResult {
  isQuote: boolean;
  amountXof: number;
  amount: number;
  currency: string;
  formatted: string;
  canAddToCart: boolean;
  audit: PriceAuditResult;
}

export interface FormatPriceOptions {
  lang?: string;
  currency?: string;
  /** Taux de conversion depuis 1 XOF vers la devise cible (optionnel) */
  ratesFromXof?: Record<string, number>;
}

/**
 * Taux indicatifs de référence depuis 1 XOF (base 1 EUR = 655.957 XOF, 1 USD ≈ 605 XOF).
 * Couvre les devises officielles des 10 pays pilotes + Afrique + Europe + Amériques + Asie + Océanie.
 */
export const DEFAULT_RATES_FROM_XOF: Record<string, number> = {
  // Zone Franc CFA
  XOF: 1,
  FCFA: 1,
  XAF: 1,
  KMF: 0.75,
  // Devises mondiales majeures
  EUR: 1 / 655.957,
  USD: 1 / 605,
  GBP: 1 / 765,
  CHF: 1 / 690,
  CAD: 1 / 435,
  AUD: 1 / 395,
  NZD: 1 / 360,
  JPY: 152 / 605,
  CNY: 7.25 / 605,
  HKD: 7.78 / 605,
  SGD: 1.34 / 605,
  KRW: 1380 / 605,
  INR: 84 / 605,
  TRY: 34.5 / 605,
  RUB: 96 / 605,
  BRL: 5.75 / 605,
  MXN: 20.1 / 605,
  // Afrique de l'Ouest & Pilotes
  GHS: 15.5 / 605,
  NGN: 1620 / 605,
  GMD: 70 / 605,
  GNF: 8600 / 605,
  SLE: 22.6 / 605,
  SLL: 22600 / 605,
  LRD: 192 / 605,
  CVE: 102 / 605,
  MRU: 39.8 / 605,
  // Afrique du Nord
  MAD: 9.9 / 605,
  DZD: 134 / 605,
  TND: 3.1 / 605,
  EGP: 49 / 605,
  LYD: 4.85 / 605,
  // Afrique de l'Est, Centrale & Australe
  ZAR: 18.1 / 605,
  KES: 129 / 605,
  TZS: 2680 / 605,
  UGX: 3680 / 605,
  RWF: 1360 / 605,
  ZMW: 27.2 / 605,
  BWP: 13.5 / 605,
  NAD: 18.1 / 605,
  MGA: 4650 / 605,
  CDF: 2850 / 605,
  ETB: 122 / 605,
  SDG: 601 / 605,
  MUR: 46.5 / 605,
  SCR: 13.8 / 605,
  AOA: 912 / 605,
  MZN: 63.9 / 605,
  MWK: 1735 / 605,
  BIF: 2900 / 605,
  DJF: 177.7 / 605,
  SOS: 571 / 605,
  SZL: 18.1 / 605,
  LSL: 18.1 / 605,
  STN: 22.8 / 605,
  // Moyen-Orient & Asie
  AED: 3.67 / 605,
  SAR: 3.75 / 605,
  QAR: 3.64 / 605,
  KWD: 0.307 / 605,
  BHD: 0.377 / 605,
  OMR: 0.385 / 605,
  JOD: 0.709 / 605,
  ILS: 3.72 / 605,
  PKR: 278 / 605,
  BDT: 119.5 / 605,
  IDR: 15800 / 605,
  MYR: 4.42 / 605,
  THB: 34.2 / 605,
  VND: 25300 / 605,
  PHP: 58.5 / 605,
  TWD: 32.3 / 605,
  // Europe hors zone Euro & Amérique latine
  SEK: 10.8 / 605,
  NOK: 11.0 / 605,
  DKK: 6.95 / 605,
  PLN: 4.05 / 605,
  CZK: 23.6 / 605,
  HUF: 382 / 605,
  RON: 4.63 / 605,
  BGN: 1.82 / 605,
  RSD: 109 / 605,
  UAH: 41.3 / 605,
  ARS: 1000 / 605,
  CLP: 970 / 605,
  COP: 4400 / 605,
  PEN: 3.78 / 605,
};

const QUOTE_LABELS: Record<string, string> = {
  fr: 'Sur devis',
  en: 'On quote',
  es: 'Bajo presupuesto',
  pt: 'Sob orçamento',
  ar: 'حسب العرض',
  de: 'Auf Anfrage',
  it: 'Su preventivo',
  tr: 'Teklif üzerine',
  'zh-CN': '询价',
  zh: '询价',
  hi: 'कोटेशन पर',
  ru: 'По запросу',
  ja: '見積もり',
  he: 'לפי הצעת מחיר',
};

const QUOTE_LABEL_REGEX = /\b(sur\s*devis|on\s*quote|devis\s*b2b|b2b\s*quote|upon\s*request|request\s*quote|ask\s*price|prix\s*sur\s*demande|bajo\s*presupuesto|sob\s*orçamento)\b/i;

/** Équipements lourds pouvant légitimement dépasser 250M FCFA sans être une erreur ×1000 */
const HIGH_VALUE_KEYWORDS = /\b(usine\s*compl[eè]te|ligne\s*de\s*production|centrale\s*(?:solaire|[eé]lectrique|b[eé]ton)|grue\s*[aà]\s*tour|excavatrice\s*min[iè]re|bulldozer\s*d[89]|navire|cargo|hélicopt[eè]re|avion|b[aâ]timent\s*industriel)\b/i;

export function getQuoteLabel(lang = 'fr'): string {
  const base = String(lang || 'fr').trim().toLowerCase();
  return QUOTE_LABELS[base] || QUOTE_LABELS[base.split('-')[0]] || QUOTE_LABELS.fr;
}

/**
 * Arrondi commercial propre en FCFA pour éliminer les dérives flottantes
 */
export function roundCommercialXof(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const rounded = Math.round(amount);

  if (rounded >= 100_000) {
    const nearest1000 = Math.round(rounded / 1000) * 1000;
    if (Math.abs(rounded - nearest1000) <= 50) return nearest1000;
    const nearest500 = Math.round(rounded / 500) * 500;
    if (Math.abs(rounded - nearest500) <= 25) return nearest500;
  } else if (rounded >= 5_000) {
    const nearest100 = Math.round(rounded / 100) * 100;
    if (Math.abs(rounded - nearest100) <= 10) return nearest100;
  }
  return rounded;
}

/**
 * Détecte si un prix en FCFA a subi une multiplication accidentelle (×1000 ou double conversion)
 */
export function detectOverflowX1000(rawPrice: number, productName = '', verifiedHighValue = false): number | null {
  if (verifiedHighValue || !Number.isFinite(rawPrice) || rawPrice < 250_000_000) return null;
  if (HIGH_VALUE_KEYWORDS.test(productName)) return null;

  if (rawPrice >= 250_000_000 && rawPrice % 1000 === 0) {
    const scaled = roundCommercialXof(rawPrice / 1000);
    if (scaled >= 50_000 && scaled <= 150_000_000) {
      return scaled;
    }
  }
  if (rawPrice >= 500_000_000) {
    const div600 = roundCommercialXof(rawPrice / 600);
    if (div600 >= 50_000 && div600 <= 150_000_000) {
      return div600;
    }
  }
  return null;
}

/**
 * Détermine de façon stricte si un produit est "Sur devis"
 */
export function isQuoteProduct(product: Record<string, any> | null | undefined): boolean {
  if (!product) return true;
  if (product.priceOnQuote === true || product.onQuote === true || product.isQuote === true) {
    return true;
  }
  const rawPrice = Number(product.price_xof ?? product.price ?? 0);
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
    return true;
  }
  if (typeof product.priceLabel === 'string' && QUOTE_LABEL_REGEX.test(product.priceLabel)) {
    return true;
  }
  return false;
}

/**
 * Audite le prix d'un produit et retourne la valeur assainie + diagnostic
 */
export function auditProductPrice(product: Record<string, any> | null | undefined): PriceAuditResult {
  if (!product) {
    return {
      kind: 'quote',
      isQuote: true,
      rawPrice: 0,
      sanitizedXof: 0,
      hasAnomaly: false,
      reason: 'Produit vide',
    };
  }

  const rawPrice = Number(product.price_xof ?? product.price ?? 0);
  const name = String(product.name || product.title || '');
  const label = String(product.priceLabel || '');

  if (isQuoteProduct(product)) {
    const hasMismatch = rawPrice > 0 || (label && label !== 'Sur devis' && QUOTE_LABEL_REGEX.test(label));
    return {
      kind: hasMismatch ? 'label_mismatch' : 'quote',
      isQuote: true,
      rawPrice: Number.isFinite(rawPrice) ? rawPrice : 0,
      sanitizedXof: 0,
      hasAnomaly: Boolean(hasMismatch),
      reason: hasMismatch
        ? `Libellé devis non standard ("${label || 'Sur devis'}")`
        : 'Produit sur devis',
    };
  }

  const fixedOverflow = detectOverflowX1000(rawPrice, name, Boolean(product.verifiedHighValue));
  if (fixedOverflow !== null) {
    return {
      kind: 'overflow_x1000',
      isQuote: false,
      rawPrice,
      sanitizedXof: fixedOverflow,
      hasAnomaly: true,
      reason: `Prix aberrant (${rawPrice.toLocaleString('fr-FR')} FCFA) → corrigé à ${fixedOverflow.toLocaleString('fr-FR')} FCFA`,
    };
  }

  const cleanXof = roundCommercialXof(rawPrice);
  if (cleanXof !== Math.round(rawPrice)) {
    return {
      kind: 'rounding_drift',
      isQuote: false,
      rawPrice,
      sanitizedXof: cleanXof,
      hasAnomaly: true,
      reason: `Dérive d'arrondi (${Math.round(rawPrice).toLocaleString('fr-FR')} → ${cleanXof.toLocaleString('fr-FR')} FCFA)`,
    };
  }

  return {
    kind: 'ok',
    isQuote: false,
    rawPrice: cleanXof,
    sanitizedXof: cleanXof,
    hasAnomaly: false,
    reason: 'Prix conforme',
  };
}

function resolveNumberLocale(lang: string): string {
  const base = String(lang || 'fr').toLowerCase().split('-')[0];
  switch (base) {
    case 'en': return 'en-US';
    case 'es': return 'es-ES';
    case 'pt': return 'pt-PT';
    case 'ar': return 'ar-SA';
    case 'zh': return 'zh-CN';
    case 'de': return 'de-DE';
    case 'it': return 'it-IT';
    case 'tr': return 'tr-TR';
    case 'ru': return 'ru-RU';
    case 'hi': return 'hi-IN';
    case 'ja': return 'ja-JP';
    default: return 'fr-FR';
  }
}

/**
 * Formateur universel EQUIPMALL (Cartes, Carrousel, Modale, Panier, Admin)
 * Garantit 0 double conversion XOF et une conversion propre pour toutes les devises mondiales.
 */
export function formatProductPrice(
  product: Record<string, any> | null | undefined,
  options: FormatPriceOptions = {}
): FormattedPriceResult {
  const lang = options.lang || 'fr';
  const requestedCurrency = String(options.currency || 'XOF').toUpperCase();
  const audit = auditProductPrice(product);

  if (audit.isQuote || audit.sanitizedXof <= 0) {
    return {
      isQuote: true,
      amountXof: 0,
      amount: 0,
      currency: requestedCurrency,
      formatted: getQuoteLabel(lang),
      canAddToCart: false,
      audit,
    };
  }

  const amountXof = audit.sanitizedXof;
  const isXofTarget = requestedCurrency === 'XOF' || requestedCurrency === 'FCFA';
  const isXafTarget = requestedCurrency === 'XAF';
  const locale = resolveNumberLocale(lang);

  if (isXofTarget || isXafTarget) {
    const formattedNum = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amountXof);
    return {
      isQuote: false,
      amountXof,
      amount: amountXof,
      currency: isXafTarget ? 'XAF' : 'XOF',
      formatted: `${formattedNum} ${isXafTarget ? 'FCFA (XAF)' : 'FCFA'}`,
      canAddToCart: true,
      audit,
    };
  }

  const rates = { ...DEFAULT_RATES_FROM_XOF, ...(options.ratesFromXof || {}) };
  let targetCurrency = requestedCurrency;
  let rate = rates[targetCurrency];

  // Fallback propre en USD si une devise exotique n'a pas de taux local défini
  if (!rate || !Number.isFinite(rate)) {
    targetCurrency = 'USD';
    rate = rates.USD;
  }

  const converted = amountXof * rate;
  const displayAmount = converted >= 100 ? Math.round(converted) : Math.round(converted * 100) / 100;
  try {
    const formatted = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: targetCurrency,
      maximumFractionDigits: displayAmount >= 100 ? 0 : 2,
    }).format(displayAmount);
    return {
      isQuote: false,
      amountXof,
      amount: displayAmount,
      currency: targetCurrency,
      formatted,
      canAddToCart: true,
      audit,
    };
  } catch {
    return {
      isQuote: false,
      amountXof,
      amount: displayAmount,
      currency: targetCurrency,
      formatted: `${displayAmount.toLocaleString(locale)} ${targetCurrency}`,
      canAddToCart: true,
      audit,
    };
  }
}
