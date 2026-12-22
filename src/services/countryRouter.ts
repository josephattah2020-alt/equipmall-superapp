export interface CountryUrlResolution {
  code: string;
  source: 'cctld' | 'subdomain' | 'path' | 'query';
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

export function resolveCountryFromUrl(loc?: { hostname: string; pathname: string; search: string }): CountryUrlResolution | null {
  if (typeof window === 'undefined' && !loc) return null;
  const hostname = String((loc || window.location).hostname || '').toLowerCase().trim();
  const pathname = String((loc || window.location).pathname || '').trim();
  const search = String((loc || window.location).search || '').trim();

  // 1. Explicit query parameter (?country=TG or ?pays=ML)
  try {
    const sp = new URLSearchParams(search);
    const q = (sp.get('country') || sp.get('pays') || '').trim().toUpperCase();
    if (q.length === 2 && KNOWN_ISO2.has(q)) {
      return { code: q, source: 'query' };
    }
  } catch {}

  // 2. Country-code TLD (equipmall.tg, equipmall.ml, equipmall.bj...)
  const hostParts = hostname.split('.').filter(Boolean);
  if (hostParts.length >= 2) {
    const tld = hostParts[hostParts.length - 1];
    if (tld.length === 2 && !GENERIC_TLDS.has(tld) && KNOWN_ISO2.has(tld.toUpperCase())) {
      return { code: tld.toUpperCase(), source: 'cctld' };
    }
    // 3. Country subdomain (tg.equipmall.com, ml.equipmall.com...)
    const sub = hostParts[0];
    if (hostParts.length >= 3 && sub.length === 2 && !RESERVED_SUBDOMAINS.has(sub) && KNOWN_ISO2.has(sub.toUpperCase())) {
      return { code: sub.toUpperCase(), source: 'subdomain' };
    }
  }

  // 4. Clean path prefix (/tg, /ml, /bj, /tg/...)
  const firstSeg = pathname.replace(/^\/+/, '').split('/')[0]?.trim().toUpperCase();
  if (firstSeg && firstSeg.length === 2 && KNOWN_ISO2.has(firstSeg)) {
    return { code: firstSeg, source: 'path' };
  }

  return null;
}

export function buildCountryShareUrl(countryCode: string): string {
  const code = String(countryCode || 'TG').toLowerCase();
  if (typeof window === 'undefined') {
    return `https://equipmall-superapp.phattah6.workers.dev/${code}`;
  }
  const { protocol, host, hostname } = window.location;
  const hostParts = hostname.toLowerCase().split('.').filter(Boolean);
  // If already on a country ccTLD matching the selected country, return root
  if (hostParts.length >= 2 && hostParts[hostParts.length - 1] === code) {
    return `${protocol}//${host}/`;
  }
  return `${protocol}//${host}/${code}`;
}

export function syncCountryUrlAndSeo(country: { code: string; nameFr?: string; flag?: string; currency?: string }): void {
  if (typeof window === 'undefined' || !country?.code) return;
  const codeLower = country.code.toLowerCase();
  const name = country.nameFr || country.code;

  try {
    const currentPath = window.location.pathname || '/';
    const segs = currentPath.replace(/^\/+/, '').split('/').filter(Boolean);
    const isRootOrCountry = segs.length === 0 || (segs.length === 1 && segs[0].length === 2 && KNOWN_ISO2.has(segs[0].toUpperCase()));
    if (isRootOrCountry) {
      const nextUrl = `/${codeLower}${window.location.search || ''}`;
      if (window.location.pathname !== `/${codeLower}`) {
        window.history.replaceState(window.history.state, '', nextUrl);
      }
    }
  } catch {}

  try {
    document.title = `EQUIPMALL ${name} (${country.code}) — Équipements, Matériaux & Services en stock local et sur commande`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        `Découvrez tous les équipements, machines, matériaux et services disponibles en ${name} (${country.code}) en stock local, sur commande ou sourcing international sur EQUIPMALL par HORIZONXPERT.`
      );
    }
  } catch {}
}

export function getCountryWhatsAppNumber(countryCode: string): string {
  const code = String(countryCode || 'TG').toUpperCase();
  if (code === 'ML') return '22370077581';
  return '22892366789';
}
