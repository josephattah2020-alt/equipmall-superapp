/**
 * EQUIPMALL V9.17 — Moteur SEO Naturel, Taxonomie 4 Niveaux, Open Graph, Schema.org JSON-LD
 * & Diffusion Automatique Réseaux Sociaux (Facebook, X, TikTok, LinkedIn, WhatsApp Channels).
 */

export type SocialPlatformId = 'facebook' | 'x' | 'tiktok' | 'linkedin' | 'whatsapp';

export interface SocialPostJob {
  id: string;
  platform: SocialPlatformId;
  title: string;
  caption: string;
  url: string;
  imageUrl: string;
  scheduledAt: string;
  status: 'PUBLIÉ' | 'PROGRAMMÉ';
}

const SOCIAL_QUEUE_KEY = 'eqm_v9_17_social_queue';
const SOCIAL_CHANNELS_KEY = 'eqm_v9_17_social_channels';
const SITE_ORIGIN = 'https://equipmall-horizonxpert.netlify.app';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, payload: Record<string, any>) {
  if (typeof document === 'undefined') return;
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applyFullEcosystemSeo(params: {
  tab?: string;
  activeMarket?: string;
  marketLabel?: string;
  product?: any;
  lang?: string;
}) {
  if (typeof document === 'undefined') return;
  const { tab = 'home', activeMarket = 'all', marketLabel = '', product = null, lang = 'fr' } = params;

  const isProduct = tab === 'comparator' && product;
  const title = isProduct
    ? `${product.name} | EQUIPMALL ${marketLabel || 'B2B Afrique & Import'}`
    : activeMarket !== 'all' && marketLabel
      ? `${marketLabel} — Marketplace Spécialisée EQUIPMALL Afrique & UEMOA`
      : 'EQUIPMALL — Écosystème B2B 10 Marketplaces : Produits, Machines, Matériaux, Pièces, Services, Location & Fret';

  const description = isProduct
    ? String(product.longDescription || product.desc || product.name).replace(/\s+/g, ' ').slice(0, 158)
    : activeMarket !== 'all'
      ? `Découvrez les offres vérifiées ${marketLabel} sur EQUIPMALL : fournisseurs certifiés, cotations RFQ, séquestre MTCN et expédition UEMOA / Import.`
      : 'Plateforme B2B & B2C africaine de référence (HorizonXpert) : 10 marketplaces spécialisées, 15 divisions normatives, financement e-Livret, fret CIF et séquestre MTCN.';

  const rawImg = isProduct && product.image ? product.image : '/assets/logo.svg';
  const ogImage = rawImg.startsWith('http') ? rawImg : `${SITE_ORIGIN}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
  const canonical = isProduct
    ? `${SITE_ORIGIN}/#item-${encodeURIComponent(product.id)}`
    : activeMarket !== 'all'
      ? `${SITE_ORIGIN}/#market-${activeMarket}`
      : `${SITE_ORIGIN}/`;

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', 'index, follow, max-image-preview:large');
  upsertMeta(
    'name',
    'keywords',
    [
      'EQUIPMALL',
      'HorizonXpert',
      'Marketplace B2B Afrique',
      'Togo',
      'UEMOA',
      marketLabel,
      product?.division,
      product?.category,
      product?.name,
    ]
      .filter(Boolean)
      .join(', ')
  );
  upsertLink('canonical', canonical);

  // Open Graph (Facebook, LinkedIn, WhatsApp)
  upsertMeta('property', 'og:site_name', 'EQUIPMALL — HorizonXpert Ecosystem');
  upsertMeta('property', 'og:type', isProduct ? 'product' : 'website');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', ogImage);
  upsertMeta('property', 'og:url', canonical);
  upsertMeta('property', 'og:locale', lang === 'en' ? 'en_US' : 'fr_FR');

  // Twitter / X Cards
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', ogImage);

  // JSON-LD Organization + WebSite SearchAction
  upsertJsonLd('eqm-ld-org', {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'EQUIPMALL — HorizonXpert Ecosystem',
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}/assets/logo.svg`,
    email: 'horizonxpert1@gmail.com',
    telephone: '+22892366789',
    address: { '@type': 'PostalAddress', addressLocality: 'Lomé', addressCountry: 'TG' },
    sameAs: [
      'https://www.facebook.com/equipmall',
      'https://x.com/equipmall',
      'https://www.tiktok.com/@equipmall',
      'https://www.linkedin.com/company/equipmall',
    ],
  });

  upsertJsonLd('eqm-ld-website', {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'EQUIPMALL',
    url: SITE_ORIGIN,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_ORIGIN}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  });

  // Dynamic BreadcrumbList (Taxonomie 4 niveaux) & Product/Service/JobPosting JSON-LD
  if (isProduct) {
    const crumbs = [
      { name: 'EQUIPMALL', url: SITE_ORIGIN },
      ...(marketLabel ? [{ name: marketLabel, url: `${SITE_ORIGIN}/#market-${product.marketplaceSlug || activeMarket}` }] : []),
      ...(product.division ? [{ name: product.division, url: canonical }] : []),
      { name: product.name, url: canonical },
    ];
    upsertJsonLd('eqm-ld-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.name,
        item: c.url,
      })),
    });

    const priceVal = Number(product.offers?.[0]?.priceXof || product.price || 0);
    const schemaType =
      product.marketplaceSlug === 'jobs'
        ? 'JobPosting'
        : product.marketplaceSlug === 'services'
          ? 'Service'
          : 'Product';

    upsertJsonLd('eqm-ld-entity', {
      '@context': 'https://schema.org',
      '@type': schemaType,
      name: product.name,
      description,
      image: ogImage,
      brand: { '@type': 'Brand', name: product.offers?.[0]?.sellerName || 'EQUIPMALL' },
      ...(priceVal > 0
        ? {
            offers: {
              '@type': 'Offer',
              priceCurrency: 'XOF',
              price: priceVal,
              availability: 'https://schema.org/InStock',
              url: canonical,
            },
          }
        : {}),
    });
  }
}

export function generateSocialPostPayload(item: any, platform: SocialPlatformId) {
  const title = item?.name || 'Écosystème EQUIPMALL — 10 Marketplaces B2B';
  const price = Number(item?.offers?.[0]?.priceXof || item?.price || 0);
  const priceTxt = price > 0 ? `${price.toLocaleString('fr-FR')} FCFA` : 'Sur devis / Cotation B2B';
  const url = `${SITE_ORIGIN}/?utm_source=${platform}&utm_medium=social_auto&utm_campaign=equipmall_gold${item?.id ? `#item-${encodeURIComponent(item.id)}` : ''}`;
  const tags = ['#EQUIPMALL', '#HorizonXpert', '#B2BAfrique', '#Togo', '#UEMOA', '#ImportExport'];
  const caption =
    platform === 'x'
      ? `🚀 ${title} — ${priceTxt} | Vérifié sur EQUIPMALL (Séquestre MTCN). ${tags.slice(0, 4).join(' ')} ${url}`
      : platform === 'tiktok'
        ? `🔥 ${title} disponible sur EQUIPMALL ! 💰 ${priceTxt} · Fournisseur vérifié & expédition Afrique de l'Ouest. Lien en bio 👉 ${url} ${tags.join(' ')}`
        : `🚀 NOUVELLE OFFRE VÉRIFIÉE SUR EQUIPMALL\n\n📦 ${title}\n💰 Tarif : ${priceTxt}\n🛡️ Protection Séquestre MTCN & Livraison Locale / Import CIF\n\n👉 Consulter la fiche complète : ${url}\n\n${tags.join(' ')}`;
  return { title, caption, url, imageUrl: item?.image || '/assets/logo.svg' };
}

export function buildSocialShareUrl(platform: SocialPlatformId, caption: string, url: string): string {
  const encUrl = encodeURIComponent(url);
  const encText = encodeURIComponent(caption);
  switch (platform) {
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encUrl}&quote=${encText}`;
    case 'x':
      return `https://twitter.com/intent/tweet?text=${encText}`;
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
    case 'whatsapp':
      return `https://wa.me/?text=${encText}`;
    case 'tiktok':
      return `https://www.tiktok.com/upload?lang=fr`;
  }
}

export function loadSocialQueue(): SocialPostJob[] {
  try {
    const raw = localStorage.getItem(SOCIAL_QUEUE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function enqueueSocialDistribution(job: Omit<SocialPostJob, 'id'>): SocialPostJob[] {
  const next: SocialPostJob[] = [
    { ...job, id: `soc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ...loadSocialQueue(),
  ].slice(0, 40);
  try {
    localStorage.setItem(SOCIAL_QUEUE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function loadSocialChannelsConfig(): Record<SocialPlatformId, { enabled: boolean; handle: string }> {
  try {
    const raw = localStorage.getItem(SOCIAL_CHANNELS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    facebook: { enabled: true, handle: '@EQUIPMALL.Officiel' },
    x: { enabled: true, handle: '@equipmall' },
    tiktok: { enabled: true, handle: '@equipmall.officiel' },
    linkedin: { enabled: true, handle: 'EQUIPMALL HorizonXpert' },
    whatsapp: { enabled: true, handle: 'Chaîne EQUIPMALL B2B' },
  };
}

export function saveSocialChannelsConfig(cfg: Record<SocialPlatformId, { enabled: boolean; handle: string }>) {
  try {
    localStorage.setItem(SOCIAL_CHANNELS_KEY, JSON.stringify(cfg));
  } catch {}
}
