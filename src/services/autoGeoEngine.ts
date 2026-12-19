// EQUIPMALL V12.9 — Détection automatique du pays visiteur & Tri Prioritaire Local-First
// Respecte toujours un choix manuel sauvegardé par l'utilisateur et ne masque aucun produit des autres pays.

export interface DetectedVisitorGeo {
  countryCode: string;
  countryName: string;
  city: string;
  source: string;
}

const GEO_SESSION_KEY = 'eqm_v129_geo_session';
export const MANUAL_COUNTRY_KEY = 'eqm_v89_country_manual';

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<any> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export function hasManualCountryOverride(): boolean {
  try {
    return localStorage.getItem(MANUAL_COUNTRY_KEY) === '1';
  } catch {
    return false;
  }
}

export function markManualCountryOverride(): void {
  try {
    localStorage.setItem(MANUAL_COUNTRY_KEY, '1');
  } catch {}
}

export async function detectVisitorGeoAuto(): Promise<DetectedVisitorGeo | null> {
  if (typeof window === 'undefined') return null;

  try {
    const cached = sessionStorage.getItem(GEO_SESSION_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && typeof parsed.countryCode === 'string' && parsed.countryCode.length === 2) {
        return parsed;
      }
    }
  } catch {}

  // Source 1 : GeoJS (rapide, HTTPS, CORS ouvert, sans clé API)
  const g1 = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3500);
  if (g1 && typeof g1.country_code === 'string' && g1.country_code.length === 2) {
    const detected: DetectedVisitorGeo = {
      countryCode: g1.country_code.toUpperCase(),
      countryName: String(g1.country || ''),
      city: String(g1.city || ''),
      source: 'geojs',
    };
    try { sessionStorage.setItem(GEO_SESSION_KEY, JSON.stringify(detected)); } catch {}
    return detected;
  }

  // Source 2 : ipwho.is (fallback HTTPS, CORS ouvert)
  const g2 = await fetchWithTimeout('https://ipwho.is/', 3500);
  if (g2 && g2.success !== false && typeof g2.country_code === 'string' && g2.country_code.length === 2) {
    const detected: DetectedVisitorGeo = {
      countryCode: g2.country_code.toUpperCase(),
      countryName: String(g2.country || ''),
      city: String(g2.city || ''),
      source: 'ipwhois',
    };
    try { sessionStorage.setItem(GEO_SESSION_KEY, JSON.stringify(detected)); } catch {}
    return detected;
  }

  return null;
}

/**
 * Calcule le rang de priorité Local-First sans JAMAIS masquer les produits des autres pays :
 * - 0 : Disponible en stock local dans le pays du visiteur
 * - 1 : Sur devis / sur commande dans le pays du visiteur
 * - 2 : Sourcing international / sur devis ouvert à tous pays (INTL)
 * - 3 : Tous les autres produits publiés dans les autres pays de l'écosystème (en stock puis sur devis)
 */
export function computeLocalPriorityRank(prod: any, visitorCountryCode: string): number {
  const cc = String(visitorCountryCode || 'TG').toUpperCase();
  const offers = Array.isArray(prod?.offers) ? prod.offers : [];

  let hasLocalInStock = false;
  let hasLocalAny = false;
  let hasIntl = false;
  let hasOtherInStock = false;

  for (const o of offers) {
    const oc = String(o?.sellerCountry || '').toUpperCase();
    const isStock = String(o?.stockStatus || '').toLowerCase() === 'in_stock';
    if (oc === cc) {
      hasLocalAny = true;
      if (isStock) hasLocalInStock = true;
    } else if (oc === 'INTL' || !oc) {
      hasIntl = true;
    } else if (isStock) {
      hasOtherInStock = true;
    }
  }

  if (hasLocalInStock) return 0;
  if (hasLocalAny) return 1;
  if (hasIntl) return 2;
  return hasOtherInStock ? 3 : 4;
}

export function hasRealProductImage(prod: any): boolean {
  const img = String(prod?.image || prod?.imageUrl || '').trim().toLowerCase();
  return Boolean(img && !img.includes('photo-pending') && !img.includes('placeholder'));
}
