/**
 * EQUIPMALL V12.25 — Suivi Visiteurs Live (Supabase EQUIPMALL-CORE)
 * - Zéro cookie publicitaire, zéro IP stockée (identifiant anonyme aléatoire)
 * - Enregistre : visites, pays, ville, produits vus, marques, recherches, clics WhatsApp, sources (WhatsApp/Facebook/Google/Direct/UTM), appareil & OS.
 */

export interface LiveAnalyticsEventInput {
  event_type:
    | 'page_view'
    | 'product_view'
    | 'search'
    | 'brand_click'
    | 'country_switch'
    | 'marketplace_open'
    | 'whatsapp_click'
    | 'rfq_open'
    | 'cart_add';
  country_code?: string;
  city?: string;
  product_id?: string;
  product_name?: string;
  brand_name?: string;
  marketplace_slug?: string;
  search_query?: string;
  lang_code?: string;
  metadata?: Record<string, unknown>;
}

const VISITOR_KEY = 'eqm_v12_anon_visitor_id';
const SESSION_KEY = 'eqm_v12_anon_session_id';

let lastEventSig = '';
let lastEventTs = 0;

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

function randomId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getVisitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v) {
      v = randomId('v');
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    return randomId('v');
  }
}

function getSessionId(): string {
  try {
    let s = sessionStorage.getItem(SESSION_KEY);
    if (!s) {
      s = randomId('s');
      sessionStorage.setItem(SESSION_KEY, s);
    }
    return s;
  } catch {
    return randomId('s');
  }
}

function detectDeviceAndOs(): { device_type: string; os_name: string } {
  if (typeof navigator === 'undefined') return { device_type: 'Inconnu', os_name: 'Autre' };
  const ua = navigator.userAgent || '';
  let device_type = 'Ordinateur';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) device_type = 'Tablette';
  else if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) device_type = 'Mobile';

  let os_name = 'Autre';
  if (/Android/i.test(ua)) os_name = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os_name = 'iOS';
  else if (/Windows/i.test(ua)) os_name = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os_name = 'macOS';
  else if (/Linux/i.test(ua)) os_name = 'Linux';
  return { device_type, os_name };
}

function detectSourceAndUtm(): {
  referrer_source: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
} {
  if (typeof window === 'undefined') {
    return { referrer_source: 'Direct', utm_source: null, utm_medium: null, utm_campaign: null };
  }
  const sp = new URLSearchParams(window.location.search);
  const utm_source = sp.get('utm_source');
  const utm_medium = sp.get('utm_medium');
  const utm_campaign = sp.get('utm_campaign');

  const ref = (document.referrer || '').toLowerCase();
  let referrer_source = 'Direct';
  if (utm_source) {
    referrer_source = utm_source;
  } else if (ref.includes('whatsapp') || ref.includes('wa.me')) {
    referrer_source = 'WhatsApp';
  } else if (ref.includes('facebook.com') || ref.includes('fb.com') || ref.includes('m.facebook')) {
    referrer_source = 'Facebook';
  } else if (ref.includes('instagram.com')) {
    referrer_source = 'Instagram';
  } else if (ref.includes('google.')) {
    referrer_source = 'Google';
  } else if (ref.includes('linkedin.com') || ref.includes('lnkd.in')) {
    referrer_source = 'LinkedIn';
  } else if (ref.includes('tiktok.com')) {
    referrer_source = 'TikTok';
  } else if (ref.includes('t.co') || ref.includes('twitter.com') || ref.includes('x.com')) {
    referrer_source = 'X / Twitter';
  } else if (ref.includes('t.me') || ref.includes('telegram')) {
    referrer_source = 'Telegram';
  } else if (ref) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== window.location.hostname) referrer_source = host;
    } catch {}
  }

  return { referrer_source, utm_source, utm_medium, utm_campaign };
}

export function trackAnalyticsEvent(input: LiveAnalyticsEventInput): void {
  if (typeof window === 'undefined') return;
  const cfg = getSupabaseConfig();
  if (!cfg) return;

  const sig = `${input.event_type}|${input.product_id || ''}|${input.search_query || ''}|${input.country_code || ''}|${input.marketplace_slug || ''}`;
  const now = Date.now();
  if (sig === lastEventSig && now - lastEventTs < 2500) return;
  lastEventSig = sig;
  lastEventTs = now;

  const { device_type, os_name } = detectDeviceAndOs();
  const { referrer_source, utm_source, utm_medium, utm_campaign } = detectSourceAndUtm();
  const page_path = `${window.location.pathname || '/'}${window.location.search || ''}`.slice(0, 240);

  const payload = {
    session_id: getSessionId(),
    visitor_id: getVisitorId(),
    event_type: input.event_type,
    page_path,
    country_code: (input.country_code || 'TG').toUpperCase().slice(0, 8),
    city: input.city ? String(input.city).slice(0, 80) : null,
    product_id: input.product_id ? String(input.product_id).slice(0, 120) : null,
    product_name: input.product_name ? String(input.product_name).slice(0, 180) : null,
    brand_name: input.brand_name ? String(input.brand_name).slice(0, 80) : null,
    marketplace_slug: input.marketplace_slug ? String(input.marketplace_slug).slice(0, 80) : null,
    search_query: input.search_query ? String(input.search_query).slice(0, 140) : null,
    referrer_source,
    utm_source,
    utm_medium,
    utm_campaign,
    device_type,
    os_name,
    lang_code: (input.lang_code || document.documentElement.lang || 'fr').slice(0, 12),
    metadata: input.metadata || {},
  };

  fetch(`${cfg.url}/rest/v1/site_analytics_events`, {
    method: 'POST',
    keepalive: true,
    headers: {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${cfg.anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export async function fetchLiveAnalyticsSummary(days = 30): Promise<{
  ok: boolean;
  data?: Record<string, any>;
  error?: string;
}> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, error: 'Variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY absentes.' };
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/get_equipmall_live_analytics`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_days: days }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return {
        ok: false,
        error:
          res.status === 404
            ? 'Fonction SQL get_equipmall_live_analytics introuvable : exécutez EQUIPMALL_V12_25_LIVE_ANALYTICS.sql dans Supabase.'
            : `Erreur Supabase HTTP ${res.status}: ${txt.slice(0, 160)}`,
      };
    }
    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau Supabase' };
  }
}
