/**
 * EQUIPMALL V11.2 — Cerveau Transversal de Configuration Admin Live
 * Centralise Abonnements, Feature Gating, Wallet Séquestré/e-Livret, Suite SEO complète
 * (Keywords, Open Graph, Twitter Card, Indexation Robots, Canonical, Google/Bing Verification),
 * Réseaux Sociaux, Logos Partenaires, IA Photo/Voix et Cloud Supabase/PSP/WhatsApp.
 */

export const PLATFORM_CONFIG_KEY = 'eqm_v11_platform_admin_config';
export const ADMIN_CONFIG_EVENT = 'eqm-admin-config-updated';

export interface PartnerLogoItem {
  id: string;
  name: string;
  sector: string;
  domain: string;
  accent: string;
  abbr: string;
  group: 'industrial' | 'institutional';
  active: boolean;
}

export interface PlanAdminOverride {
  monthlyXof?: number;
  annualXof?: number;
  maxListings?: number;
  maxDailyChats?: number;
  searchBoostMultiplier?: number;
  features?: Record<string, boolean>;
}

export interface PlatformAdminConfig {
  planOverrides: Record<string, PlanAdminOverride>;
  escrow: {
    defaultDeliveryFeeXof: number;
    escrowCommissionPct: number;
    minContributionXof: number;
    mtcnRequiredForRelease: boolean;
    activePsp: 'paygate_global' | 'fedapay' | 'cinetpay' | 'flutterwave' | 'sandbox';
    pspMode: 'sandbox' | 'live';
    enabledChannels: string[];
  };
  seoSocial: {
    siteTitle: string;
    metaDescription: string;
    keywords: string;
    robotsDirective: string;
    canonicalUrl: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogType: string;
    twitterCard: string;
    twitterHandle: string;
    googleSiteVerification: string;
    bingSiteVerification: string;
    facebookUrl: string;
    xUrl: string;
    tiktokUrl: string;
    linkedinUrl: string;
    instagramUrl: string;
    youtubeUrl: string;
    whatsappOfficial: string;
    autoIndexSellers: boolean;
    autoIndexDirectory: boolean;
  };
  aiSourcing: {
    enabled: boolean;
    voiceEnabled: boolean;
    photoEnabled: boolean;
    minPlanRequired: 'free' | 'starter_pro' | 'business_gold' | 'enterprise';
  };
  cloud: {
    supabaseUrl: string;
    supabaseProjectRef: string;
    cloudSyncEnabled: boolean;
    whatsappApiEnabled: boolean;
    smsFallbackEnabled: boolean;
    pwaOfflineEnabled: boolean;
  };
  partners: PartnerLogoItem[];
  updatedAt: string;
}

export const DEFAULT_PARTNERS_V11: PartnerLogoItem[] = [
  { id: 'ind-1', name: 'Sinotruk', sector: 'Transport & Poids Lourds', domain: 'sinotruk.com', accent: '#0F766E', abbr: 'CNHTC', group: 'industrial', active: false },
  { id: 'ind-2', name: 'Massey Ferguson', sector: 'Agriculture', domain: 'masseyferguson.com', accent: '#DC2626', abbr: 'MF', group: 'industrial', active: false },
  { id: 'ind-3', name: 'Caterpillar', sector: 'BTP & Mines', domain: 'cat.com', accent: '#D97706', abbr: 'CAT', group: 'industrial', active: false },
  { id: 'ind-4', name: 'Schneider Electric', sector: 'Énergie & Solaire', domain: 'se.com', accent: '#16A34A', abbr: 'SE', group: 'industrial', active: false },
  { id: 'ind-5', name: 'Perkins', sector: 'Groupes Électrogènes', domain: 'perkins.com', accent: '#1D4ED8', abbr: 'PK', group: 'industrial', active: false },
  { id: 'ind-6', name: 'Cummins', sector: 'Moteurs & Énergie', domain: 'cummins.com', accent: '#B91C1C', abbr: 'CM', group: 'industrial', active: false },
  { id: 'ind-7', name: 'Bosch', sector: 'Outillage & Industrie', domain: 'bosch.com', accent: '#DC2626', abbr: 'BOSCH', group: 'industrial', active: false },
  { id: 'ind-8', name: 'John Deere', sector: 'Mécanisation Agricole', domain: 'deere.com', accent: '#15803D', abbr: 'JD', group: 'industrial', active: false },
  { id: 'ind-9', name: 'JCB', sector: 'Engins de Chantier', domain: 'jcb.com', accent: '#CA8A04', abbr: 'JCB', group: 'industrial', active: false },
  { id: 'ind-10', name: 'Toyota', sector: 'Utilitaires & Flottes', domain: 'toyota.com', accent: '#B91C1C', abbr: 'TYT', group: 'industrial', active: false },
  { id: 'inst-1', name: 'BOAD', sector: 'Financement UEMOA', domain: 'boad.org', accent: '#1E3A8A', abbr: 'BOAD', group: 'institutional', active: false },
  { id: 'inst-2', name: 'African Guarantee Fund', sector: 'Garantie PME Afrique', domain: 'africanguaranteefund.com', accent: '#047857', abbr: 'AGF', group: 'institutional', active: false },
  { id: 'inst-3', name: 'Investisseurs & Partenaires', sector: 'Capital Investissement', domain: 'ietp.com', accent: '#78350F', abbr: 'I&P', group: 'institutional', active: false },
  { id: 'inst-4', name: 'Banque Africaine de Dév.', sector: 'Développement', domain: 'afdb.org', accent: '#15803D', abbr: 'BAD', group: 'institutional', active: false },
  { id: 'inst-5', name: 'Ecobank', sector: 'Banque Panafricaine', domain: 'ecobank.com', accent: '#0369A1', abbr: 'ECO', group: 'institutional', active: false },
  { id: 'inst-6', name: 'Afreximbank', sector: 'Commerce & Import-Export', domain: 'afreximbank.com', accent: '#065F46', abbr: 'AFREX', group: 'institutional', active: false },
  { id: 'inst-7', name: 'IFC — World Bank Group', sector: 'Investissement Privé', domain: 'ifc.org', accent: '#1D4ED8', abbr: 'IFC', group: 'institutional', active: false },
  { id: 'inst-8', name: 'ONUDI / UNIDO', sector: 'Industrialisation', domain: 'unido.org', accent: '#0284C7', abbr: 'UNIDO', group: 'institutional', active: false },
];

export const DEFAULT_PLATFORM_CONFIG: PlatformAdminConfig = {
  planOverrides: {},
  escrow: {
    defaultDeliveryFeeXof: 5000,
    escrowCommissionPct: 2.5,
    minContributionXof: 1000,
    mtcnRequiredForRelease: true,
    activePsp: 'paygate_global',
    pspMode: 'sandbox',
    enabledChannels: [
      'TMoney / Mixx by Yas (Mobile Money)',
      'Moov Money / Flooz (Mobile Money)',
      'MTN MoMo / Orange Money / Wave',
      'Carte Bancaire Visa / Mastercard',
      'Virement Bancaire / Transfert Séquestre',
    ],
  },
  seoSocial: {
    siteTitle: 'EQUIPMALL — Écosystème B2B & 10 Marketplaces Industrielles en Afrique',
    metaDescription: 'Achetez, louez, financez par e-Livret séquestré et sourcez vos équipements industriels, machines, pièces détachées, matériaux, services et fret en Afrique de l’Ouest.',
    keywords: 'EQUIPMALL, HorizonXpert, marketplace B2B Afrique, machines industrielles Togo, Mali, UEMOA, pièces de rechange, location engins BTP, e-Livret tontine, paiement séquestre MTCN, annuaire entreprises Afrique',
    robotsDirective: 'index, follow, max-image-preview:large',
    canonicalUrl: 'https://equipmall-superapp.phattah6.workers.dev/',
    ogTitle: 'EQUIPMALL — 10 Marketplaces Professionnelles & e-Livret Séquestré',
    ogDescription: 'Produits, Machines, Matériaux, Pièces & SAV, Services, Location, Fret, Appels d’Offres, Emplois et SaaS sur un seul écosystème vérifié.',
    ogImage: 'https://equipmall-superapp.phattah6.workers.dev/assets/marketplaces/items/preset-prj-01.jpg',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    twitterHandle: '@equipmall',
    googleSiteVerification: '',
    bingSiteVerification: '',
    facebookUrl: 'https://facebook.com/equipmall',
    xUrl: 'https://x.com/equipmall',
    tiktokUrl: 'https://tiktok.com/@equipmall',
    linkedinUrl: 'https://linkedin.com/company/equipmall',
    instagramUrl: 'https://instagram.com/equipmall',
    youtubeUrl: 'https://youtube.com/@equipmall',
    whatsappOfficial: '22892366789',
    autoIndexSellers: true,
    autoIndexDirectory: true,
  },
  aiSourcing: {
    enabled: true,
    voiceEnabled: true,
    photoEnabled: true,
    minPlanRequired: 'free',
  },
  cloud: {
    supabaseUrl: 'https://yutawfvcbolsgnhjimsr.supabase.co',
    supabaseProjectRef: 'yutawfvcbolsgnhjimsr',
    cloudSyncEnabled: true,
    whatsappApiEnabled: true,
    smsFallbackEnabled: true,
    pwaOfflineEnabled: true,
  },
  partners: DEFAULT_PARTNERS_V11,
  updatedAt: new Date().toISOString(),
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoConfigToDocumentHead(seo: PlatformAdminConfig['seoSocial']): void {
  if (typeof document === 'undefined' || !seo) return;
  try {
    if (seo.siteTitle) document.title = seo.siteTitle;
    upsertMeta('name', 'description', seo.metaDescription);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', seo.robotsDirective || 'index, follow');
    upsertMeta('property', 'og:title', seo.ogTitle || seo.siteTitle);
    upsertMeta('property', 'og:description', seo.ogDescription || seo.metaDescription);
    upsertMeta('property', 'og:image', seo.ogImage);
    upsertMeta('property', 'og:type', seo.ogType || 'website');
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('name', 'twitter:card', seo.twitterCard || 'summary_large_image');
    upsertMeta('name', 'twitter:site', seo.twitterHandle);
    upsertMeta('name', 'twitter:title', seo.ogTitle || seo.siteTitle);
    upsertMeta('name', 'twitter:description', seo.ogDescription || seo.metaDescription);
    upsertMeta('name', 'twitter:image', seo.ogImage);
    if (seo.googleSiteVerification) upsertMeta('name', 'google-site-verification', seo.googleSiteVerification);
    if (seo.bingSiteVerification) upsertMeta('name', 'msvalidate.01', seo.bingSiteVerification);

    if (seo.canonicalUrl) {
      let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = seo.canonicalUrl;
    }
  } catch {}
}

export function loadPlatformConfig(): PlatformAdminConfig {
  try {
    const raw = localStorage.getItem(PLATFORM_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PLATFORM_CONFIG,
        ...parsed,
        escrow: { ...DEFAULT_PLATFORM_CONFIG.escrow, ...(parsed.escrow || {}) },
        seoSocial: { ...DEFAULT_PLATFORM_CONFIG.seoSocial, ...(parsed.seoSocial || {}) },
        aiSourcing: { ...DEFAULT_PLATFORM_CONFIG.aiSourcing, ...(parsed.aiSourcing || {}) },
        cloud: { ...DEFAULT_PLATFORM_CONFIG.cloud, ...(parsed.cloud || {}) },
        partners: Array.isArray(parsed.partners) && parsed.partners.length
          ? parsed.partners.map((p: any) => {
              const u = String(p?.logoUrl || '');
              const isStale = u && !u.startsWith('data:image/') && (u.includes('clearbit.com') || u.includes('google.com/s2/favicons') || u.includes('wikimedia.org'));
              return isStale ? { ...p, logoUrl: '' } : p;
            })
          : DEFAULT_PARTNERS_V11,
        planOverrides: parsed.planOverrides || {},
      };
    }
  } catch {}
  return DEFAULT_PLATFORM_CONFIG;
}

export function savePlatformConfig(next: PlatformAdminConfig): PlatformAdminConfig {
  const stamped: PlatformAdminConfig = { ...next, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(PLATFORM_CONFIG_KEY, JSON.stringify(stamped));
    applySeoConfigToDocumentHead(stamped.seoSocial);
    window.dispatchEvent(new CustomEvent(ADMIN_CONFIG_EVENT, { detail: stamped }));
  } catch {}
  return stamped;
}

export function resetPlatformConfig(): PlatformAdminConfig {
  return savePlatformConfig({ ...DEFAULT_PLATFORM_CONFIG, updatedAt: new Date().toISOString() });
}
