import { getSupabaseEnv } from './equipmallCloudSync';

export const GROWTH_EVENT = 'equipmall-growth-v12-5-updated';
const CFG_KEY = 'equipmall_v12_5_growth_config';
const PROFILE_KEY = 'equipmall_v12_5_visitor_profile';
const LEADS_KEY = 'equipmall_v12_5_marketing_leads';
const CONSENT_KEY = 'equipmall_v12_5_cookie_consent';

export const INTEREST_CATEGORIES = [
  { id: 'machines', label: 'Machines & BTP', icon: '🚜' },
  { id: 'products', label: 'Équipements & Produits', icon: '📦' },
  { id: 'materials', label: 'Matériaux & Construction', icon: '🧱' },
  { id: 'parts', label: 'Pièces détachées & SAV', icon: '⚙️' },
  { id: 'solar', label: 'Solaire & Énergie', icon: '☀️' },
  { id: 'logistics', label: 'Fret & Transit Lomé', icon: '🚢' },
  { id: 'rental', label: 'Location Engins', icon: '🏗️' },
  { id: 'services', label: 'Services & Maintenance', icon: '🛠️' },
];

export interface GrowthConfig {
  metaPixelId: string;
  tiktokPixelId: string;
  ga4MeasurementId: string;
  enableWelcomePopup: boolean;
  welcomeDelaySeconds: number;
  enableCartRecoveryPopup: boolean;
  enablePushPrompt: boolean;
  automationWebhookUrl: string;
  whatsappSenderNumber: string;
  emailFromName: string;
}

export interface VisitorProfile {
  visitorId: string;
  interests: Record<string, number>;
  recentSearches: string[];
  recentItems: Array<{ id: string; title: string; category: string; ts: string }>;
  visitsCount: number;
  lastVisitAt: string;
}

export interface MarketingLead {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  interests: string[];
  source: string;
  pushEnabled: boolean;
  createdAt: string;
}

const DEFAULT_CFG: GrowthConfig = {
  metaPixelId: '',
  tiktokPixelId: '',
  ga4MeasurementId: '',
  enableWelcomePopup: true,
  welcomeDelaySeconds: 16,
  enableCartRecoveryPopup: true,
  enablePushPrompt: true,
  automationWebhookUrl: '',
  whatsappSenderNumber: '22892366789',
  emailFromName: 'EQUIPMALL HorizonXpert',
};

function emitGrowthUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GROWTH_EVENT));
  }
}

export function loadGrowthConfig(): GrowthConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (!raw) return { ...DEFAULT_CFG };
    return { ...DEFAULT_CFG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CFG };
  }
}

export function saveGrowthConfig(patch: Partial<GrowthConfig>): GrowthConfig {
  const next = { ...loadGrowthConfig(), ...patch };
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota
  }
  initSocialPixels(next);
  emitGrowthUpdate();
  return next;
}

export function getCookieConsent(): 'accepted' | 'declined' | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'accepted' || v === 'declined' ? v : null;
  } catch {
    return null;
  }
}

export function setCookieConsent(choice: 'accepted' | 'declined') {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // ignore
  }
  if (choice === 'accepted') {
    initSocialPixels(loadGrowthConfig());
  }
  emitGrowthUpdate();
}

export function loadVisitorProfile(): VisitorProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const fresh: VisitorProfile = {
    visitorId: `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    interests: { machines: 2, products: 1 },
    recentSearches: [],
    recentItems: [],
    visitsCount: 1,
    lastVisitAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return fresh;
}

function saveVisitorProfile(p: VisitorProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
  emitGrowthUpdate();
}

export function getTopInterestCategories(limit = 3): string[] {
  const prof = loadVisitorProfile();
  return Object.entries(prof.interests || {})
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
    .slice(0, limit)
    .map(([k]) => k);
}

// Injection dynamique officielle Meta Pixel, TikTok Pixel & GA4
export function initSocialPixels(cfg: GrowthConfig = loadGrowthConfig()) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (getCookieConsent() === 'declined') return;

  const w = window as any;

  // 1. Meta Pixel (Facebook / Instagram)
  if (cfg.metaPixelId && !w.__eqmMetaLoaded) {
    w.__eqmMetaLoaded = true;
    const f = w;
    if (!f.fbq) {
      const n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    }
    w.fbq('init', cfg.metaPixelId.trim());
    w.fbq('track', 'PageView');
  }

  // 2. TikTok Pixel
  if (cfg.tiktokPixelId && !w.__eqmTiktokLoaded) {
    w.__eqmTiktokLoaded = true;
    w.TiktokAnalyticsObject = 'ttq';
    const ttq = (w.ttq = w.ttq || []);
    ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group'];
    ttq.setAndDefer = function (t: any, e: string) {
      t[e] = function () {
        t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
      };
    };
    for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
    ttq.load = function (e: string) {
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(e)}&lib=ttq`;
      document.head.appendChild(s);
    };
    ttq.load(cfg.tiktokPixelId.trim());
    ttq.page();
  }

  // 3. Google Analytics 4 (GA4 / Google Ads Remarketing)
  if (cfg.ga4MeasurementId && !w.__eqmGa4Loaded) {
    w.__eqmGa4Loaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId.trim())}`;
    document.head.appendChild(s);
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () {
      w.dataLayer.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', cfg.ga4MeasurementId.trim());
  }
}

export async function trackVisitorEvent(
  eventType: 'page_view' | 'view_item' | 'search' | 'add_to_cart' | 'lead' | 'checkout_start',
  payload: { category?: string; title?: string; itemId?: string; query?: string; value?: number } = {}
) {
  const prof = loadVisitorProfile();
  prof.lastVisitAt = new Date().toISOString();

  if (payload.category) {
    const weight = eventType === 'add_to_cart' ? 5 : eventType === 'view_item' ? 3 : 2;
    prof.interests[payload.category] = (prof.interests[payload.category] || 0) + weight;
  }
  if (payload.query && payload.query.trim().length >= 2) {
    const q = payload.query.trim();
    prof.recentSearches = [q, ...prof.recentSearches.filter((x) => x !== q)].slice(0, 8);
  }
  if (payload.itemId && payload.title) {
    prof.recentItems = [
      { id: payload.itemId, title: payload.title, category: payload.category || 'products', ts: prof.lastVisitAt },
      ...prof.recentItems.filter((x) => x.id !== payload.itemId),
    ].slice(0, 12);
  }
  saveVisitorProfile(prof);

  // Relais vers les Pixels Réseaux Sociaux (Meta, TikTok, GA4)
  if (typeof window !== 'undefined' && getCookieConsent() !== 'declined') {
    const w = window as any;
    const fbMap: Record<string, string> = {
      page_view: 'PageView',
      view_item: 'ViewContent',
      search: 'Search',
      add_to_cart: 'AddToCart',
      lead: 'Lead',
      checkout_start: 'InitiateCheckout',
    };
    try {
      if (typeof w.fbq === 'function') {
        w.fbq('track', fbMap[eventType] || 'ViewContent', {
          content_name: payload.title || payload.query || payload.category || 'EQUIPMALL',
          content_category: payload.category || 'ecosystem',
          value: payload.value || 0,
          currency: 'XOF',
        });
      }
      if (w.ttq && typeof w.ttq.track === 'function') {
        w.ttq.track(fbMap[eventType] || 'ViewContent', {
          content_name: payload.title || payload.category || 'EQUIPMALL',
        });
      }
      if (typeof w.gtag === 'function') {
        w.gtag('event', eventType, {
          category: payload.category,
          label: payload.title || payload.query,
          value: payload.value || 0,
        });
      }
    } catch {
      // ignore adblockers
    }
  }

  // Synchronisation silencieuse vers Supabase visitor_events
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      const headers: Record<string, string> = {
        apikey: env.anonKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      };
      if (!env.anonKey.startsWith('sb_publishable_')) {
        headers.Authorization = `Bearer ${env.anonKey}`;
      }
      await fetch(`${env.url}/rest/v1/visitor_events`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          visitor_id: prof.visitorId,
          event_type: eventType,
          category: payload.category || null,
          item_title: payload.title || payload.query || null,
          payload_json: payload,
        }),
      });
    } catch {
      // offline-first: silent fallback
    }
  }
}

export function loadLocalLeads(): MarketingLead[] {
  try {
    const raw = localStorage.getItem(LEADS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function fetchCloudLeads(): Promise<MarketingLead[]> {
  const local = loadLocalLeads();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const headers: Record<string, string> = { apikey: env.anonKey };
    if (!env.anonKey.startsWith('sb_publishable_')) {
      headers.Authorization = `Bearer ${env.anonKey}`;
    }
    const res = await fetch(`${env.url}/rest/v1/marketing_leads?select=*&order=created_at.desc&limit=100`, { headers });
    if (!res.ok) return local;
    const rows = await res.json();
    if (!Array.isArray(rows)) return local;
    const mapped: MarketingLead[] = rows.map((r: any) => ({
      id: String(r.id || ''),
      name: String(r.name || 'Visiteur'),
      email: String(r.email || ''),
      whatsapp: String(r.whatsapp || ''),
      interests: Array.isArray(r.interests) ? r.interests : [],
      source: String(r.source || 'popup'),
      pushEnabled: Boolean(r.push_enabled),
      createdAt: String(r.created_at || new Date().toISOString()),
    }));
    const seen = new Set(mapped.map((m) => m.email || m.whatsapp || m.id));
    const merged = [...mapped, ...local.filter((l) => !seen.has(l.email || l.whatsapp || l.id))];
    try {
      localStorage.setItem(LEADS_KEY, JSON.stringify(merged.slice(0, 150)));
    } catch {
      // ignore
    }
    return merged;
  } catch {
    return local;
  }
}

export async function saveMarketingLead(input: {
  name: string;
  email: string;
  whatsapp: string;
  interests: string[];
  source: string;
  pushEnabled?: boolean;
}): Promise<{ ok: boolean; lead: MarketingLead }> {
  const lead: MarketingLead = {
    id: `lead_${Date.now().toString(36)}`,
    name: (input.name || 'Client EQUIPMALL').trim(),
    email: (input.email || '').trim(),
    whatsapp: (input.whatsapp || '').trim(),
    interests: input.interests.length ? input.interests : getTopInterestCategories(2),
    source: input.source || 'welcome_popup',
    pushEnabled: Boolean(input.pushEnabled),
    createdAt: new Date().toISOString(),
  };

  // 1. Local storage + intérêts visiteur
  const existing = loadLocalLeads();
  try {
    localStorage.setItem(LEADS_KEY, JSON.stringify([lead, ...existing].slice(0, 150)));
  } catch {
    // ignore
  }
  const prof = loadVisitorProfile();
  lead.interests.forEach((cat) => {
    prof.interests[cat] = (prof.interests[cat] || 0) + 6;
  });
  saveVisitorProfile(prof);

  // 2. Pixels Lead event
  trackVisitorEvent('lead', { category: lead.interests[0] || 'products', title: lead.source });

  // 3. Supabase Cloud sync
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      const headers: Record<string, string> = {
        apikey: env.anonKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      };
      if (!env.anonKey.startsWith('sb_publishable_')) {
        headers.Authorization = `Bearer ${env.anonKey}`;
      }
      await fetch(`${env.url}/rest/v1/marketing_leads`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: lead.name,
          email: lead.email || null,
          whatsapp: lead.whatsapp || null,
          interests: lead.interests,
          source: lead.source,
          push_enabled: lead.pushEnabled,
        }),
      });
    } catch {
      // silent offline fallback
    }
  }

  // 4. Webhook automatique (Brevo / Resend / Make / n8n / WhatsApp Cloud API)
  const cfg = loadGrowthConfig();
  if (cfg.automationWebhookUrl && cfg.automationWebhookUrl.startsWith('http')) {
    try {
      await fetch(cfg.automationWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'equipmall_new_lead',
          lead,
          siteUrl: 'https://equipmall-horizonxpert.netlify.app',
        }),
      });
    } catch {
      // non-blocking
    }
  }

  emitGrowthUpdate();
  return { ok: true, lead };
}

export async function requestMobilePushPermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    const res = await Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function sendLocalPushNotification(title: string, body: string, url = '/') {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192.png',
          badge: '/favicon.png',
          data: { url },
        });
        return true;
      }
    }
    new Notification(title, { body, icon: '/icons/icon-192.png' });
    return true;
  } catch {
    return false;
  }
}

export function buildWhatsAppFollowUpUrl(lead: MarketingLead): string {
  const digits = (lead.whatsapp || '').replace(/\D+/g, '');
  const cats = (lead.interests || []).join(', ') || 'nos équipements industriels';
  const msg = `Bonjour ${lead.name || ''}, ici l'équipe EQUIPMALL (HorizonXpert). Suite à votre intérêt pour : ${cats}, nous avons sélectionné nos meilleures offres disponibles avec garantie Escrow MTCN : https://equipmall-horizonxpert.netlify.app`;
  return `https://wa.me/${digits || '22892366789'}?text=${encodeURIComponent(msg)}`;
}

export function buildMailtoFollowUpUrl(lead: MarketingLead): string {
  const cats = (lead.interests || []).join(', ') || 'Équipements Industriels';
  const subject = `EQUIPMALL — Vos offres personnalisées (${cats})`;
  const body = `Bonjour ${lead.name || ''},\n\nVoici une sélection personnalisée sur EQUIPMALL correspondant à vos centres d'intérêt (${cats}) :\nhttps://equipmall-horizonxpert.netlify.app\n\nNotre équipe commerciale reste disponible sur WhatsApp (+228 92 36 67 89) pour toute proforma OHADA ou financement e-Livret.\n\nCordialement,\nÉquipe EQUIPMALL — HorizonXpert`;
  return `mailto:${encodeURIComponent(lead.email || 'horizonxpert1@gmail.com')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
