/**
 * EQUIPMALL V12.20 — Outils Gratuits de Campagnes, UTM, Google Shopping & Meta/WhatsApp Catalog
 * Remplace les plugins payants/lourds WooCommerce & WordPress directement côté React + Cloudflare Workers.
 *
 * Règle d'intégrité P0 :
 * - Aucune donnée inventée (pas de prix, stock, GTIN ou garantie fictifs).
 * - Les produits sans prix public > 0 sont exclus du flux Google Shopping (exigence Merchant Center).
 */

export interface CampaignUrlOptions {
  baseUrl?: string;
  countryCode?: string;
  brand?: string;
  mode?: 'all' | 'local' | 'on_order' | 'international';
  source: 'whatsapp' | 'facebook' | 'tiktok' | 'linkedin' | 'google' | 'email' | 'qr';
  medium?: 'social' | 'cpc' | 'email' | 'referral' | 'organic' | 'offline';
  campaign: string;
  content?: string;
}

export interface FeedProductInput {
  id: string | number;
  name: string;
  description?: string;
  brand?: string;
  category?: string;
  image?: string;
  priceXof?: number | null;
  currency?: string;
  countryCode?: string;
  inStock?: boolean;
  condition?: 'new' | 'used' | 'refurbished';
  url?: string;
}

const DEFAULT_BASE_URL = 'https://equipmall-superapp.phattah6.workers.dev/';

function escapeXml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCsv(raw: string): string {
  const s = String(raw ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Génère une URL de campagne promotionnelle prête à partager avec suivi UTM propre.
 */
export function buildCampaignUrl(opts: CampaignUrlOptions): string {
  const base = (opts.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '') + '/';
  const sp = new URLSearchParams();
  if (opts.countryCode) sp.set('country', opts.countryCode.toUpperCase());
  if (opts.brand && opts.brand.trim()) sp.set('brand', opts.brand.trim());
  if (opts.mode && opts.mode !== 'all') sp.set('mode', opts.mode);

  sp.set('utm_source', opts.source);
  sp.set('utm_medium', opts.medium || (opts.source === 'email' ? 'email' : opts.source === 'qr' ? 'offline' : 'social'));
  sp.set('utm_campaign', opts.campaign.trim().toLowerCase().replace(/\s+/g, '-'));
  if (opts.content && opts.content.trim()) {
    sp.set('utm_content', opts.content.trim().toLowerCase().replace(/\s+/g, '-'));
  }

  return `${base}?${sp.toString()}`;
}

/**
 * Génère un message WhatsApp prêt à envoyer pour une campagne (pays ou marque).
 */
export function buildWhatsAppPromoMessage(params: {
  headline: string;
  body: string;
  campaignUrl: string;
}): string {
  const text = `${params.headline}\n\n${params.body}\n\nVoir les offres : ${params.campaignUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Génère un flux XML officiel compatible **Google Merchant Center (Fiches gratuites / Google Shopping)**.
 * Exclut automatiquement tout produit sans prix numérique positif vérifié.
 */
export function generateGoogleShoppingXml(
  products: FeedProductInput[],
  options: { storeTitle?: string; storeUrl?: string; defaultCurrency?: string } = {},
): { xml: string; includedCount: number; skippedCount: number } {
  const storeTitle = options.storeTitle || 'EQUIPMALL';
  const storeUrl = (options.storeUrl || DEFAULT_BASE_URL).replace(/\/+$/, '') + '/';
  const defaultCurrency = options.defaultCurrency || 'XOF';

  const items: string[] = [];
  let skippedCount = 0;

  for (const p of products) {
    const price = Number(p.priceXof);
    if (!p.id || !p.name || !Number.isFinite(price) || price <= 0) {
      skippedCount += 1;
      continue;
    }

    const currency = (p.currency || defaultCurrency).toUpperCase();
    const availability = p.inStock ? 'in_stock' : 'preorder';
    const condition = p.condition || 'new';
    const link =
      p.url ||
      `${storeUrl}?country=${encodeURIComponent((p.countryCode || 'TG').toUpperCase())}&product=${encodeURIComponent(String(p.id))}`;
    const desc = p.description || `${p.name}${p.brand ? ` — ${p.brand}` : ''}`;

    items.push(
      [
        '    <item>',
        `      <g:id>${escapeXml(String(p.id))}</g:id>`,
        `      <g:title>${escapeXml(p.name.slice(0, 150))}</g:title>`,
        `      <g:description>${escapeXml(desc.slice(0, 5000))}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        p.image ? `      <g:image_link>${escapeXml(p.image)}</g:image_link>` : '',
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${Math.round(price)} ${currency}</g:price>`,
        `      <g:condition>${condition}</g:condition>`,
        p.brand ? `      <g:brand>${escapeXml(p.brand)}</g:brand>` : '',
        p.category ? `      <g:product_type>${escapeXml(p.category)}</g:product_type>` : '',
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    `    <title>${escapeXml(storeTitle)}</title>`,
    `    <link>${escapeXml(storeUrl)}</link>`,
    '    <description>Flux catalogue EQUIPMALL pour fiches gratuites Google Shopping / Merchant Center</description>',
    ...items,
    '  </channel>',
    '</rss>',
  ].join('\n');

  return { xml, includedCount: items.length, skippedCount };
}

/**
 * Génère un flux CSV compatible **Meta Commerce Manager (Facebook / Instagram / WhatsApp Business Catalog)**.
 */
export function generateMetaCatalogCsv(
  products: FeedProductInput[],
  storeUrl = DEFAULT_BASE_URL,
): { csv: string; includedCount: number; skippedCount: number } {
  const base = storeUrl.replace(/\/+$/, '') + '/';
  const rows: string[] = [
    'id,title,description,availability,condition,price,link,image_link,brand',
  ];
  let skippedCount = 0;

  for (const p of products) {
    const price = Number(p.priceXof);
    if (!p.id || !p.name || !Number.isFinite(price) || price <= 0) {
      skippedCount += 1;
      continue;
    }
    const currency = (p.currency || 'XOF').toUpperCase();
    const link =
      p.url ||
      `${base}?country=${encodeURIComponent((p.countryCode || 'TG').toUpperCase())}&product=${encodeURIComponent(String(p.id))}`;
    rows.push(
      [
        escapeCsv(String(p.id)),
        escapeCsv(p.name.slice(0, 150)),
        escapeCsv((p.description || p.name).slice(0, 1000)),
        p.inStock ? 'in stock' : 'available for order',
        p.condition || 'new',
        escapeCsv(`${Math.round(price)} ${currency}`),
        escapeCsv(link),
        escapeCsv(p.image || ''),
        escapeCsv(p.brand || ''),
      ].join(','),
    );
  }

  return { csv: rows.join('\n'), includedCount: rows.length - 1, skippedCount };
}

/**
 * Télécharge un flux généré (XML ou CSV) directement depuis l'interface Admin.
 */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
