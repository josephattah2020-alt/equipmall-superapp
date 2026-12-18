/**
 * EQUIPMALL V12.2 — Open Graph Multi-Réseaux, Export Flux Catalogue Social & LOI Cloud (Supabase)
 */
import { getSupabaseEnv, loadAuthUser } from './equipmallCloudSync';

export const OG_MULTI_KEY = 'eqm_v12_og_multi_formats';
export const CLOUD_LOIS_KEY = 'eqm_v12_cloud_lois';
export const V12_2_EVENT = 'eqm-v12-2-updated';

export interface OgMultiFormats {
  landscape1200x630: string; // Facebook, LinkedIn, X/Twitter
  square1080x1080: string;   // WhatsApp, Instagram
  vertical1080x1920: string; // TikTok, Reels, Stories
}

export const DEFAULT_OG_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#130D2E"/><stop offset="60%" stop-color="#5B21B6"/><stop offset="100%" stop-color="#EA580C"/></linearGradient></defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <text x="72" y="250" fill="#FDBA74" font-family="Arial,sans-serif" font-size="34" font-weight="bold">HORIZONXPERT · 10 MARKETPLACES B2B</text>
      <text x="72" y="345" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="86" font-weight="900">EQUIPMALL</text>
      <text x="72" y="420" fill="#E2E8F0" font-family="Arial,sans-serif" font-size="32">Équipements Industriels · Séquestre MTCN · e-Livret · Port de Lomé</text>
    </svg>`
  );

export function loadOgMultiFormats(): OgMultiFormats {
  try {
    const raw = localStorage.getItem(OG_MULTI_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        landscape1200x630: parsed.landscape1200x630 || DEFAULT_OG_SVG,
        square1080x1080: parsed.square1080x1080 || DEFAULT_OG_SVG,
        vertical1080x1920: parsed.vertical1080x1920 || DEFAULT_OG_SVG,
      };
    }
  } catch {}
  return {
    landscape1200x630: DEFAULT_OG_SVG,
    square1080x1080: DEFAULT_OG_SVG,
    vertical1080x1920: DEFAULT_OG_SVG,
  };
}

export function saveOgMultiFormats(next: OgMultiFormats): OgMultiFormats {
  try {
    localStorage.setItem(OG_MULTI_KEY, JSON.stringify(next));
    applyOgMultiFormatsToHead(next);
    window.dispatchEvent(new CustomEvent(V12_2_EVENT));
  } catch {}
  return next;
}

export function applyOgMultiFormatsToHead(og: OgMultiFormats): void {
  if (typeof document === 'undefined') return;
  const setMeta = (attr: 'property' | 'name', key: string, content: string) => {
    if (!content) return;
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  // Paysage par défaut (Facebook, LinkedIn, X)
  setMeta('property', 'og:image', og.landscape1200x630);
  setMeta('property', 'og:image:width', '1200');
  setMeta('property', 'og:image:height', '630');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:image', og.landscape1200x630);
  // Carré secondaire (WhatsApp / Instagram)
  setMeta('property', 'og:image:square', og.square1080x1080);
  // Vertical (TikTok / Stories)
  setMeta('property', 'og:image:vertical', og.vertical1080x1920);
}

/* ============================================================================
 * EXPORT FLUX CATALOGUE RÉSEAUX SOCIAUX (Meta Shop / TikTok / Google / WhatsApp)
 * ============================================================================ */

function csvEscape(v: unknown): string {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
  if (s.includes(',') || s.includes('"') || s.includes(';')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSocialCatalogCsv(products: any[], siteBase = 'https://equipmall-horizonxpert.netlify.app'): number {
  const rows: string[] = [
    'id,title,description,availability,condition,price,link,image_link,brand,google_product_category',
  ];

  const seen = new Set<string>();
  const source = Array.isArray(products) && products.length > 0 ? products : [];

  for (const p of source) {
    const id = String(p?.id || p?.sku || '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const title = String(p?.name || p?.title || 'Équipement EQUIPMALL').slice(0, 140);
    const desc = String(p?.description || p?.shortDesc || `${title} — Disponible sur EQUIPMALL (Séquestre MTCN & livraison Afrique de l'Ouest)`).slice(0, 500);
    const priceNum = Number(p?.priceXof || p?.price || p?.offers?.[0]?.priceXof || 0);
    const price = `${Math.max(0, Math.round(priceNum))} XOF`;
    const link = `${siteBase}/?item=${encodeURIComponent(id)}#item-${encodeURIComponent(id)}`;
    const img = String(p?.image || p?.imageUrl || p?.img || `${siteBase}/icon-512.png`);
    const brand = String(p?.brand || p?.sellerCompany || 'EQUIPMALL').slice(0, 60);
    const cat = String(p?.marketplace || p?.division || 'Business & Industrial');

    rows.push(
      [id, title, desc, 'in stock', 'new', price, link, img, brand, cat].map(csvEscape).join(',')
    );
  }

  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `equipmall_social_catalog_feed_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return seen.size;
}

/* ============================================================================
 * SYNCHRONISATION CLOUD DES LOI (AVEC PHOTO) -> SUPABASE + ADMIN
 * ============================================================================ */

export interface CloudLoiSubmission {
  id: string;
  loi_ref: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  country: string;
  product_title: string;
  quantity: number;
  estimated_total_xof: number;
  notes: string;
  photo_data_url?: string;
  status: 'NOUVELLE' | 'EN_ÉTUDE' | 'VALIDÉE';
  created_at: string;
  synced_cloud?: boolean;
}

export function loadLocalCloudLois(): CloudLoiSubmission[] {
  try {
    const raw = localStorage.getItem(CLOUD_LOIS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveLocalCloudLois(list: CloudLoiSubmission[]): void {
  try {
    localStorage.setItem(CLOUD_LOIS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(V12_2_EVENT));
  } catch {}
}

export async function submitLoiToCloud(input: {
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  country: string;
  productTitle: string;
  quantity: number;
  estimatedTotalXof: number;
  notes: string;
  photoDataUrl?: string;
}): Promise<{ record: CloudLoiSubmission; cloudOk: boolean }> {
  const record: CloudLoiSubmission = {
    id: `loi_${Date.now()}`,
    loi_ref: `LOI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    buyer_name: input.buyerName.trim(),
    buyer_email: input.buyerEmail.trim(),
    buyer_phone: input.buyerPhone.trim(),
    country: input.country || 'Togo',
    product_title: input.productTitle.trim(),
    quantity: Math.max(1, Number(input.quantity || 1)),
    estimated_total_xof: Math.max(0, Math.round(Number(input.estimatedTotalXof || 0))),
    notes: input.notes.trim(),
    photo_data_url: input.photoDataUrl || '',
    status: 'NOUVELLE',
    created_at: new Date().toISOString(),
    synced_cloud: false,
  };

  let cloudOk = false;
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      const user = loadAuthUser();
      const headers: Record<string, string> = {
        apikey: env.anonKey,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      };
      if (user?.accessToken) headers.Authorization = `Bearer ${user.accessToken}`;
      else if (env.anonKey.startsWith('eyJ')) headers.Authorization = `Bearer ${env.anonKey}`;

      const res = await fetch(`${env.url}/rest/v1/loi_submissions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          id: record.id,
          loi_ref: record.loi_ref,
          buyer_name: record.buyer_name,
          buyer_email: record.buyer_email,
          buyer_phone: record.buyer_phone,
          country: record.country,
          product_title: record.product_title,
          quantity: record.quantity,
          estimated_total_xof: record.estimated_total_xof,
          notes: record.notes,
          photo_data_url: record.photo_data_url,
          status: record.status,
        }),
      });
      cloudOk = res.ok;
      record.synced_cloud = cloudOk;
    } catch {}
  }

  saveLocalCloudLois([record, ...loadLocalCloudLois()].slice(0, 100));
  return { record, cloudOk };
}

export async function fetchCloudLois(): Promise<{ items: CloudLoiSubmission[]; fromCloud: boolean }> {
  const local = loadLocalCloudLois();
  const env = getSupabaseEnv();
  if (!env.configured) return { items: local, fromCloud: false };

  try {
    const headers: Record<string, string> = { apikey: env.anonKey };
    if (env.anonKey.startsWith('eyJ')) headers.Authorization = `Bearer ${env.anonKey}`;
    const res = await fetch(`${env.url}/rest/v1/loi_submissions?select=*&order=created_at.desc&limit=50`, { headers });
    if (!res.ok) return { items: local, fromCloud: false };
    const cloudRows: CloudLoiSubmission[] = await res.json();
    if (!Array.isArray(cloudRows)) return { items: local, fromCloud: false };

    const byId = new Map<string, CloudLoiSubmission>();
    local.forEach((l) => byId.set(l.id, l));
    cloudRows.forEach((c) => byId.set(c.id, { ...c, synced_cloud: true }));
    const merged = Array.from(byId.values()).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    saveLocalCloudLois(merged);
    return { items: merged, fromCloud: true };
  } catch {
    return { items: local, fromCloud: false };
  }
}
