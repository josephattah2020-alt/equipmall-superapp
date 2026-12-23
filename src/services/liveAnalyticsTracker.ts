/**
 * EQUIPMALL V15.6 — Suivi Visiteurs Live (Supabase EQUIPMALL-CORE)
 * Fix critique : lecture littérale de import.meta.env.VITE_SUPABASE_URL / ANON_KEY
 * afin que Vite/Rolldown injecte bien les clés en production Cloudflare Workers.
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
  const win = typeof window !== 'undefined' ? (window as unknown as Record<string, string | undefined>) : {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || win.__EQUIPMALL_SUPABASE_URL__ || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || win.__EQUIPMALL_SUPABASE_ANON_KEY__ || '').trim();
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

function detectDevice(): { device_type: string; os_name: string } {
  if (typeof navigator === 'undefined') return { device_type: 'desktop', os_name: 'Unknown' };
  const ua = navigator.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const device_type = /iPad|Tablet/i.test(ua) ? 'tablet' : isMobile ? 'mobile' : 'desktop';
  const os_name = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Windows/i.test(ua)
    ? 'Windows'
    : /Mac/i.test(ua)
    ? 'macOS'
    : /Linux/i.test(ua)
    ? 'Linux'
    : 'Autre';
  return { device_type, os_name };
}

function detectSource(): { source: string; referrer: string } {
  if (typeof window === 'undefined') return { source: 'direct', referrer: '' };
  const params = new URLSearchParams(window.location.search);
  const utm = params.get('utm_source');
  const ref = document.referrer || '';
  if (utm) return { source: utm.toLowerCase(), referrer: ref };
  if (/whatsapp|wa\.me/i.test(ref)) return { source: 'whatsapp', referrer: ref };
  if (/facebook|fb\.com|fb\.me/i.test(ref)) return { source: 'facebook', referrer: ref };
  if (/google\./i.test(ref)) return { source: 'google', referrer: ref };
  if (/linkedin\./i.test(ref)) return { source: 'linkedin', referrer: ref };
  if (/tiktok\./i.test(ref)) return { source: 'tiktok', referrer: ref };
  if (ref && !ref.includes(window.location.hostname)) return { source: 'referral', referrer: ref };
  return { source: 'direct', referrer: ref };
}

export async function trackLiveEvent(input: LiveAnalyticsEventInput): Promise<void> {
  try {
    const cfg = getSupabaseConfig();
    if (!cfg) return;
    const sig = `${input.event_type}|${input.product_id || ''}|${input.search_query || ''}|${input.country_code || ''}`;
    const now = Date.now();
    if (sig === lastEventSig && now - lastEventTs < 2500) return;
    lastEventSig = sig;
    lastEventTs = now;

    const { device_type, os_name } = detectDevice();
    const { source, referrer } = detectSource();
    const country_code = (
      input.country_code ||
      (typeof localStorage !== 'undefined' ? localStorage.getItem('eqm_v89_country') : '') ||
      'TG'
    ).toUpperCase();

    const payload = {
      event_type: input.event_type,
      visitor_id: getVisitorId(),
      session_id: getSessionId(),
      country_code,
      city: input.city || (country_code === 'TG' ? 'Lomé' : ''),
      product_id: input.product_id || null,
      product_name: input.product_name || null,
      brand_name: input.brand_name || null,
      marketplace_slug: input.marketplace_slug || null,
      search_query: input.search_query || null,
      lang_code: input.lang_code || (typeof localStorage !== 'undefined' ? localStorage.getItem('eqm_v89_lang') : 'fr') || 'fr',
      source,
      referrer: referrer.slice(0, 240),
      device_type,
      os_name,
      page_path: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/',
      metadata: input.metadata || {},
    };

    await fetch(`${cfg.url}/rest/v1/site_analytics_events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // silencieux pour ne jamais gêner l'utilisateur
  }
}

export async function fetchLiveAnalyticsSummary(days = 30): Promise<{
  ok: boolean;
  data?: Record<string, unknown>;
  error?: string;
}> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquants.' };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/get_equipmall_live_analytics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
      },
      body: JSON.stringify({ p_days: days }),
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Erreur réseau' };
  }
}

export const trackAnalyticsEvent = trackLiveEvent;
