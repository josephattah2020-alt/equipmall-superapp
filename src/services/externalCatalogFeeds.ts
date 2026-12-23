/**
 * EQUIPMALL V15.7 — Flux E-Commerce Standards (Google Shopping XML, Meta/WhatsApp CSV, Sitemap XML)
 * + Pont REST WordPress / WooCommerce (sans jamais stocker de secret dans le navigateur).
 */

export interface FeedProductInput {
  id?: string | number;
  name?: string;
  title?: string;
  description?: string;
  desc?: string;
  price?: number | string;
  currency?: string;
  brand?: string;
  category?: string;
  image?: string;
  img?: string;
  country?: string;
  country_code?: string;
  availability_status?: string;
  stock_local?: boolean;
  provenance_type?: string;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCsv(str: string): string {
  const s = String(str || '').replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function mapAvailabilityGoogle(p: FeedProductInput): string {
  const st = String(p.availability_status || '').toLowerCase();
  if (st === 'stock_equipmall' || st === 'stock_partner' || p.stock_local) return 'in_stock';
  if (st === 'on_order' || st === 'sourcing' || st === 'import') return 'preorder';
  return 'out_of_stock';
}

function resolveProductUrl(baseOrigin: string, p: FeedProductInput, idx: number): string {
  const id = encodeURIComponent(String(p.id || `item-${idx}`));
  return `${baseOrigin.replace(/\/+$/, '')}/?product=${id}`;
}

function resolveImageUrl(baseOrigin: string, p: FeedProductInput): string {
  const raw = String(p.image || p.img || '').trim();
  if (!raw) return `${baseOrigin.replace(/\/+$/, '')}/icons/icon-512.png`;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${baseOrigin.replace(/\/+$/, '')}/${raw.replace(/^\/+/, '')}`;
}

export function buildGoogleShoppingXml(products: FeedProductInput[], baseOrigin = 'https://equipmall-superapp.phattah6.workers.dev'): string {
  const items = products
    .filter((p) => Number(p.price || 0) > 0 && String(p.availability_status || '') !== 'unavailable')
    .slice(0, 1000)
    .map((p, idx) => {
      const id = escapeXml(String(p.id || `eqm_${idx}`));
      const title = escapeXml(String(p.name || p.title || 'Équipement EQUIPMALL').slice(0, 150));
      const desc = escapeXml(String(p.description || p.desc || p.category || title).slice(0, 500));
      const link = escapeXml(resolveProductUrl(baseOrigin, p, idx));
      const img = escapeXml(resolveImageUrl(baseOrigin, p));
      const priceNum = Number(p.price || 0);
      const currency = escapeXml(String(p.currency || 'XOF').toUpperCase());
      const availability = mapAvailabilityGoogle(p);
      const brand = escapeXml(String(p.brand || 'EQUIPMALL'));
      return [
        '    <item>',
        `      <g:id>${id}</g:id>`,
        `      <g:title>${title}</g:title>`,
        `      <g:description>${desc}</g:description>`,
        `      <g:link>${link}</g:link>`,
        `      <g:image_link>${img}</g:image_link>`,
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${priceNum} ${currency}</g:price>`,
        `      <g:condition>new</g:condition>`,
        `      <g:brand>${brand}</g:brand>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">',
    '  <channel>',
    '    <title>EQUIPMALL — Flux Catalogue Google Merchant Center</title>',
    `    <link>${escapeXml(baseOrigin)}</link>`,
    '    <description>Catalogue officiel EQUIPMALL (offres chiffrées et disponibles)</description>',
    items,
    '  </channel>',
    '</rss>',
  ].join('\n');
}

export function buildMetaCatalogCsv(products: FeedProductInput[], baseOrigin = 'https://equipmall-superapp.phattah6.workers.dev'): string {
  const header = 'id,title,description,availability,condition,price,link,image_link,brand';
  const rows = products
    .filter((p) => Number(p.price || 0) > 0 && String(p.availability_status || '') !== 'unavailable')
    .slice(0, 1000)
    .map((p, idx) => {
      const avail = mapAvailabilityGoogle(p) === 'in_stock' ? 'in stock' : 'available for order';
      const price = `${Number(p.price || 0)} ${String(p.currency || 'XOF').toUpperCase()}`;
      return [
        escapeCsv(String(p.id || `eqm_${idx}`)),
        escapeCsv(String(p.name || p.title || 'Équipement EQUIPMALL').slice(0, 150)),
        escapeCsv(String(p.description || p.desc || p.category || 'Offre EQUIPMALL').slice(0, 400)),
        escapeCsv(avail),
        'new',
        escapeCsv(price),
        escapeCsv(resolveProductUrl(baseOrigin, p, idx)),
        escapeCsv(resolveImageUrl(baseOrigin, p)),
        escapeCsv(String(p.brand || 'EQUIPMALL')),
      ].join(',');
    });
  return [header, ...rows].join('\n');
}

export function buildSitemapXml(products: FeedProductInput[], baseOrigin = 'https://equipmall-superapp.phattah6.workers.dev'): string {
  const today = new Date().toISOString().slice(0, 10);
  const coreUrls = [
    `${baseOrigin}/`,
    `${baseOrigin}/tg`,
    `${baseOrigin}/bj`,
    `${baseOrigin}/ml`,
    `${baseOrigin}/ci`,
    `${baseOrigin}/sn`,
  ];
  const prodUrls = products.slice(0, 500).map((p, idx) => resolveProductUrl(baseOrigin, p, idx));
  const all = [...coreUrls, ...prodUrls]
    .map((u) => `  <url><loc>${escapeXml(u)}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq></url>`)
    .join('\n');
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    all,
    '</urlset>',
  ].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function testWordPressPublicRest(siteUrl: string): Promise<{
  ok: boolean;
  postsCount?: number;
  sampleTitles?: string[];
  message: string;
}> {
  const clean = String(siteUrl || '').trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(clean)) {
    return { ok: false, message: 'Entrez une URL valide commençant par https://' };
  }
  try {
    const res = await fetch(`${clean}/wp-json/wp/v2/posts?per_page=5`);
    if (!res.ok) return { ok: false, message: `Endpoint WordPress REST HTTP ${res.status} (vérifiez /wp-json/wp/v2/posts et CORS).` };
    const data = await res.json();
    if (!Array.isArray(data)) return { ok: false, message: 'Réponse inattendue de WordPress REST API.' };
    const sampleTitles = data.map((d: { title?: { rendered?: string } }) => d?.title?.rendered || 'Article sans titre');
    return {
      ok: true,
      postsCount: data.length,
      sampleTitles,
      message: `Connexion WordPress réussie : ${data.length} articles récents détectés.`,
    };
  } catch (e) {
    return {
      ok: false,
      message: `Accès direct bloqué par CORS ou réseau (${e instanceof Error ? e.message : 'erreur'}). Utilisez la Edge Function serveur woocommerce-sync.`,
    };
  }
}
