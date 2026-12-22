export interface CountryUrlResolution {
  code: string;
  source: 'cctld' | 'subdomain' | 'path' | 'hash' | 'query';
}

export interface CountryHubProfile {
  code: string;
  hubCity: string;
  whatsapp: string;
  whatsappDisplay: string;
  domainPreview: string;
  tagline: string;
}

const GENERIC_TLDS = new Set([
  'com', 'net', 'org', 'dev', 'app', 'io', 'co', 'ai', 'xyz', 'info', 'biz',
  'africa', 'cloud', 'site', 'store', 'shop', 'online', 'tech', 'local', 'localhost',
]);

const RESERVED_SUBDOMAINS = new Set([
  'www', 'api', 'app', 'cdn', 'img', 'dev', 'staging', 'beta', 'admin', 'mail', 'm',
]);

const KNOWN_ISO2 = new Set([
  'TG', 'ML', 'BJ', 'CI', 'SN', 'GH', 'BF', 'NE', 'NG', 'CM', 'GA', 'CG', 'CD', 'GN',
  'GW', 'SL', 'LR', 'GM', 'CV', 'MR', 'TD', 'CF', 'GQ', 'MA', 'DZ', 'TN', 'EG', 'KE',
  'TZ', 'UG', 'RW', 'ET', 'ZA', 'AO', 'MZ', 'MG', 'MU', 'FR', 'BE', 'CH', 'CA', 'US',
  'GB', 'DE', 'ES', 'PT', 'IT', 'NL', 'TR', 'CN', 'AE', 'SA', 'IN', 'BR', 'JP', 'KR',
]);

const COUNTRY_HUB_PROFILES: Record<string, CountryHubProfile> = {
  TG: {
    code: 'TG',
    hubCity: 'Lomé & Togo',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.tg',
    tagline: 'Stock local Lomé, livraison nationale & sourcing import sécurisé',
  },
  ML: {
    code: 'ML',
    hubCity: 'Bamako & Mali',
    whatsapp: '22370077581',
    whatsappDisplay: '+223 70 07 75 81',
    domainPreview: 'equipmall.ml',
    tagline: 'Offres locales Bamako, corridor Lomé-Bamako & sourcing pro',
  },
  BJ: {
    code: 'BJ',
    hubCity: 'Cotonou & Bénin',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.bj',
    tagline: 'Produits & équipements livrables Cotonou, Parakou & sur commande',
  },
  CI: {
    code: 'CI',
    hubCity: 'Abidjan & Côte d’Ivoire',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.ci',
    tagline: 'Équipements, matériaux & services pro pour Abidjan et régions',
  },
  SN: {
    code: 'SN',
    hubCity: 'Dakar & Sénégal',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.sn',
    tagline: 'Approvisionnement B2B/B2C, stock régional & import direct',
  },
  BF: {
    code: 'BF',
    hubCity: 'Ouagadougou & Burkina Faso',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.bf',
    tagline: 'Corridor Lomé-Ouaga, équipements pro, solaire & agro-industrie',
  },
  GH: {
    code: 'GH',
    hubCity: 'Accra & Ghana',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.gh',
    tagline: 'Cross-border trade Togo–Ghana, local stock & B2B sourcing',
  },
  NE: {
    code: 'NE',
    hubCity: 'Niamey & Niger',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.ne',
    tagline: 'Équipements industriels, solaire & livraison corridor Lomé-Niamey',
  },
  NG: {
    code: 'NG',
    hubCity: 'Lagos & Nigeria',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.ng',
    tagline: 'Industrial machinery, wholesale supplies & West Africa sourcing',
  },
  CM: {
    code: 'CM',
    hubCity: 'Douala & Cameroun',
    whatsapp: '22892366789',
    whatsappDisplay: '+228 92 36 67 89',
    domainPreview: 'equipmall.cm',
    tagline: 'Équipements pros, pièces détachées & sourcing international',
  },
};

export function getCountryHubProfile(countryCode: string, countryName?: string): CountryHubProfile {
  const code = String(countryCode || 'TG').toUpperCase();
  if (COUNTRY_HUB_PROFILES[code]) return COUNTRY_HUB_PROFILES[code];
  const lower = code.toLowerCase();
  const label = countryName || code;
  return {
    code,
    hubCity: label,
    whatsapp: code === 'ML' ? '22370077581' : '22892366789',
    whatsappDisplay: code === 'ML' ? '+223 70 07 75 81' : '+228 92 36 67 89',
    domainPreview: `equipmall.${lower}`,
    tagline: `Offres locales, sur commande & sourcing international livrable vers ${label}`,
  };
}

export function resolveCountryFromUrl(loc?: {
  hostname: string;
  pathname: string;
  search: string;
  hash?: string;
}): CountryUrlResolution | null {
  if (typeof window === 'undefined' && !loc) return null;
  const target = loc || window.location;
  const hostname = String(target.hostname || '').toLowerCase().trim();
  const pathname = String(target.pathname || '').trim();
  const search = String(target.search || '').trim();
  const hash = String(target.hash || '').trim();

  // 1. Explicit query parameter (?country=TG or ?pays=ML)
  try {
    const sp = new URLSearchParams(search);
    const q = (sp.get('country') || sp.get('pays') || '').trim().toUpperCase();
    if (q.length === 2 && KNOWN_ISO2.has(q)) {
      return { code: q, source: 'query' };
    }
  } catch {}

  // 2. Hash country prefix (#/tg, #/ml, #tg)
  const hashClean = hash.replace(/^#\/?/, '').split(/[/?#]/)[0]?.trim().toUpperCase();
  if (hashClean && hashClean.length === 2 && KNOWN_ISO2.has(hashClean)) {
    return { code: hashClean, source: 'hash' };
  }

  // 3. Country-code TLD (equipmall.tg, equipmall.ml, equipmall.bj...)
  const hostParts = hostname.split('.').filter(Boolean);
  if (hostParts.length >= 2) {
    const tld = hostParts[hostParts.length - 1];
    if (tld.length === 2 && !GENERIC_TLDS.has(tld) && KNOWN_ISO2.has(tld.toUpperCase())) {
      return { code: tld.toUpperCase(), source: 'cctld' };
    }
    // 4. Country subdomain (tg.equipmall.com, ml.equipmall.com...)
    const sub = hostParts[0];
    if (hostParts.length >= 3 && sub.length === 2 && !RESERVED_SUBDOMAINS.has(sub) && KNOWN_ISO2.has(sub.toUpperCase())) {
      return { code: sub.toUpperCase(), source: 'subdomain' };
    }
  }

  // 5. Clean path prefix (/tg, /ml, /bj, /tg/...)
  const firstSeg = pathname.replace(/^\/+/, '').split('/')[0]?.trim().toUpperCase();
  if (firstSeg && firstSeg.length === 2 && KNOWN_ISO2.has(firstSeg)) {
    return { code: firstSeg, source: 'path' };
  }

  return null;
}

/**
 * V12.19 — Lecture du filtre marque dans l'URL (?brand=Samsung ou ?marque=RAF)
 */
export function resolveBrandFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const sp = new URLSearchParams(window.location.search);
    return (sp.get('brand') || sp.get('marque') || '').trim();
  } catch {
    return '';
  }
}

/**
 * V12.19 — Lecture du filtre de disponibilité / mode dans l'URL (?mode=local|on_order|international)
 */
export function resolveOfferModeFromUrl(): string {
  if (typeof window === 'undefined') return 'all';
  try {
    const sp = new URLSearchParams(window.location.search);
    const m = (sp.get('mode') || '').trim().toLowerCase();
    if (m === 'local' || m === 'on_order' || m === 'international') return m;
    return 'all';
  } catch {
    return 'all';
  }
}

/**
 * V12.19 — URL directe partageable regroupant toutes les offres d'un même pays
 */
export function buildCountryShareUrl(countryCode: string, mode?: string): string {
  const code = String(countryCode || 'TG').toUpperCase();
  const modeQs = mode && mode !== 'all' ? `&mode=${encodeURIComponent(mode)}` : '';
  if (typeof window === 'undefined') {
    return `https://equipmall-superapp.phattah6.workers.dev/?country=${code}${modeQs}`;
  }
  const { protocol, host, hostname } = window.location;
  const hostParts = hostname.toLowerCase().split('.').filter(Boolean);
  if (hostParts.length >= 2 && hostParts[hostParts.length - 1] === code.toLowerCase()) {
    return mode && mode !== 'all'
      ? `${protocol}//${host}/?mode=${encodeURIComponent(mode)}`
      : `${protocol}//${host}/`;
  }
  // Toujours utiliser ?country=CODE sur workers.dev pour garantir 0 erreur 404
  if (hostname.endsWith('.workers.dev')) {
    return `${protocol}//${host}/?country=${code}${modeQs}`;
  }
  const q = mode && mode !== 'all' ? `?mode=${encodeURIComponent(mode)}` : '';
  return `${protocol}//${host}/${code.toLowerCase()}${q}`;
}

/**
 * V12.19 — URL directe partageable regroupant toutes les offres d'une même marque
 */
export function buildBrandShareUrl(brandName: string, countryCode?: string): string {
  const cleanBrand = String(brandName || '').trim();
  const sp = new URLSearchParams();
  if (countryCode) sp.set('country', String(countryCode).toUpperCase());
  if (cleanBrand) sp.set('brand', cleanBrand);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  if (typeof window === 'undefined') {
    return `https://equipmall-superapp.phattah6.workers.dev/${qs}`;
  }
  return `${window.location.protocol}//${window.location.host}/${qs}`;
}

/**
 * V12.19 — Synchronise ?brand=... dans la barre d'adresse sans effacer ?country=...
 */
export function syncBrandUrl(brandName: string): void {
  if (typeof window === 'undefined') return;
  try {
    const sp = new URLSearchParams(window.location.search);
    const clean = String(brandName || '').trim();
    if (clean) {
      sp.set('brand', clean);
      sp.delete('marque');
    } else {
      sp.delete('brand');
      sp.delete('marque');
    }
    const qs = sp.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  } catch {}
}

export function buildCountryWhatsAppShareLink(country: { code: string; nameFr?: string; flag?: string }): string {
  const code = String(country?.code || 'TG').toUpperCase();
  const name = country?.nameFr || code;
  const flag = country?.flag || '🌍';
  const url = buildCountryShareUrl(code);
  const text = `${flag} Découvrez EQUIPMALL ${name} (.${code.toLowerCase()}) — Tous les produits, équipements, matériaux & services disponibles localement et sur commande :\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function syncCountryUrlAndSeo(country: { code: string; nameFr?: string; flag?: string; currency?: string }): void {
  if (typeof window === 'undefined' || !country?.code) return;
  const codeUpper = country.code.toUpperCase();
  const codeLower = codeUpper.toLowerCase();
  const name = country.nameFr || codeUpper;

  try {
    const hostname = window.location.hostname.toLowerCase();
    const currentPath = window.location.pathname || '/';
    const segs = currentPath.replace(/^\/+/, '').split('/').filter(Boolean);
    const isRootOrCountry = segs.length === 0 || (segs.length === 1 && segs[0].length === 2 && KNOWN_ISO2.has(segs[0].toUpperCase()));

    // Préserve tous les autres paramètres (?brand=..., ?mode=..., etc.)
    const sp = new URLSearchParams(window.location.search);

    if (hostname.endsWith('.workers.dev')) {
      if (sp.get('country')?.toUpperCase() !== codeUpper || !isRootOrCountry) {
        sp.set('country', codeUpper);
        const nextUrl = `/?${sp.toString()}`;
        window.history.replaceState(window.history.state, '', nextUrl);
      }
    } else if (isRootOrCountry) {
      sp.delete('country');
      sp.delete('pays');
      const qs = sp.toString() ? `?${sp.toString()}` : '';
      const nextUrl = `/${codeLower}${qs}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState(window.history.state, '', nextUrl);
      }
    }
  } catch {}

  try {
    document.title = `EQUIPMALL ${name} (.${codeLower}) — Équipements, Matériaux & Services en stock local et sur commande`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        `Découvrez tous les équipements, machines, matériaux et services disponibles en ${name} (.${codeLower}) en stock local, sur commande ou sourcing international sur EQUIPMALL par HORIZONXPERT.`
      );
    }
  } catch {}
}

export function getCountryWhatsAppNumber(countryCode: string): string {
  return getCountryHubProfile(countryCode).whatsapp;
}
