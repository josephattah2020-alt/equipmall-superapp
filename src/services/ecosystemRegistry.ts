/**
 * EQUIPMALL V8.0 -> V8.2 — Registre des 10 Marketplaces Autonomes,
 * Normalisation Produit/Offre (Direct vs Marketplace) & Persistance RFQ/Cycle de vie.
 */
import { auditProductPrice } from '../utils/pricingEngine.ts';
import type {
  CatalogProductV8,
  LifecycleServiceRequest,
  MarketplaceDefinition,
  MarketplaceSlug,
  MarketOfferV8,
  OrgCapability,
  PricingMode,
  RfqQuoteV8,
  RfqRequestV8,
} from '../types/ecosystemV8.ts';

export const MARKETPLACES_V8: MarketplaceDefinition[] = [
  {
    slug: 'products',
    path: '/products',
    label: 'Products Marketplace',
    shortLabel: 'Produits',
    icon: '🛒',
    pillar: 'Commerce',
    defaultPricingMode: 'public',
    requiresLoiByDefault: false,
    description: 'Équipements domestiques, électroménager, mobilier, bureautique et outillage.',
    divisionHints: ['01', '02', '03', '04', '14'],
    phase: 1,
  },
  {
    slug: 'industrial',
    path: '/industrial',
    label: 'Industrial & Machinery',
    shortLabel: 'Industrie & Machines',
    icon: '🏭',
    pillar: 'Commerce',
    defaultPricingMode: 'rfq_loi',
    requiresLoiByDefault: true,
    description: 'Machines, lignes de transformation, groupes électrogènes, BTP et installations industrielles.',
    divisionHints: ['05', '06', '07', '08', '10', '12', '13'],
    phase: 1,
  },
  {
    slug: 'materials',
    path: '/materials',
    label: 'Materials & Commodities',
    shortLabel: 'Matériaux & Intrants',
    icon: '🧱',
    pillar: 'Commerce',
    defaultPricingMode: 'contract',
    requiresLoiByDefault: false,
    description: 'Acier, ciment, matériaux BTP, matières premières et intrants agricoles/industriels.',
    divisionHints: ['05', '07'],
    phase: 2,
  },
  {
    slug: 'parts',
    path: '/parts',
    label: 'Parts & Accessories',
    shortLabel: 'Pièces & SAV',
    icon: '⚙️',
    pillar: 'Services',
    defaultPricingMode: 'public',
    requiresLoiByDefault: false,
    description: 'Pièces détachées d’origine, consommables, moteurs et accessoires techniques.',
    divisionHints: ['11'],
    phase: 2,
  },
  {
    slug: 'services',
    path: '/services',
    label: 'Services Marketplace',
    shortLabel: 'Services & Installation',
    icon: '🛠️',
    pillar: 'Services',
    defaultPricingMode: 'rfq_loi',
    requiresLoiByDefault: false,
    description: 'Installation, mise en service, maintenance industrielle, études techniques et formation.',
    divisionHints: ['15'],
    phase: 2,
  },
  {
    slug: 'rental',
    path: '/rental',
    label: 'Rental & Leasing',
    shortLabel: 'Location & Leasing',
    icon: '🔑',
    pillar: 'Services',
    defaultPricingMode: 'contract',
    requiresLoiByDefault: true,
    description: 'Location courte/longue durée d’engins, crédit-bail et location avec option d’achat.',
    divisionHints: ['05', '06', '09'],
    phase: 2,
  },
  {
    slug: 'logistics',
    path: '/logistics',
    label: 'Transport & Logistics',
    shortLabel: 'Fret & Logistique',
    icon: '🚚',
    pillar: 'Services',
    defaultPricingMode: 'rfq_loi',
    requiresLoiByDefault: false,
    description: 'Transport national et transfrontalier, groupage Chine/Turquie, transit et entreposage.',
    divisionHints: ['09', '15'],
    phase: 2,
  },
  {
    slug: 'projects',
    path: '/projects',
    label: 'Projects & Procurement',
    shortLabel: 'Projets & Appels d’offres',
    icon: '📑',
    pillar: 'Croissance',
    defaultPricingMode: 'rfq_loi',
    requiresLoiByDefault: true,
    description: 'Demandes inversées, appels d’offres B2B/institutionnels et projets d’investissement.',
    divisionHints: ['06', '07', '15'],
    phase: 3,
  },
  {
    slug: 'jobs',
    path: '/jobs',
    label: 'Jobs & Talent',
    shortLabel: 'Emplois & Talents',
    icon: '👷',
    pillar: 'Croissance',
    defaultPricingMode: 'contract',
    requiresLoiByDefault: false,
    description: 'Recrutement de techniciens, ingénieurs, opérateurs machines et missions terrain.',
    divisionHints: ['15'],
    phase: 3,
  },
  {
    slug: 'digital',
    path: '/digital',
    label: 'Digital & SaaS',
    shortLabel: 'Numérique & SaaS',
    icon: '💻',
    pillar: 'Croissance',
    defaultPricingMode: 'public',
    requiresLoiByDefault: false,
    description: 'Logiciels de gestion, ERP, licences professionnelles et solutions IoT/télémétrie.',
    divisionHints: ['03', '15'],
    phase: 3,
  },
];

export const ORG_CAPABILITY_LABELS: Record<OrgCapability, { label: string; icon: string }> = {
  buyer: { label: 'Acheteur B2B / Particulier', icon: '🛍️' },
  seller: { label: 'Vendeur Marketplace', icon: '🏪' },
  manufacturer: { label: 'Fabricant / Usine', icon: '🏭' },
  wholesaler: { label: 'Grossiste / Importateur', icon: '📦' },
  retailer: { label: 'Détaillant / Magasin', icon: '🏬' },
  service_provider: { label: 'Prestataire / Installateur', icon: '🛠️' },
  transporter: { label: 'Transporteur / Transitaire', icon: '🚚' },
  financier: { label: 'Établissement Financier (agréé)', icon: '🏦' },
  insurer: { label: 'Assureur (agréé)', icon: '🛡️' },
  recruiter: { label: 'Recruteur', icon: '📋' },
  candidate: { label: 'Candidat / Technicien', icon: '👷' },
  rental_operator: { label: 'Loueur d’engins / Leasing', icon: '🔑' },
  maintenance_partner: { label: 'Centre Maintenance & SAV', icon: '🔧' },
};

const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  togo: 'TG', tg: 'TG',
  benin: 'BJ', 'bénin': 'BJ', bj: 'BJ',
  ghana: 'GH', gh: 'GH',
  "cote d'ivoire": 'CI', "côte d'ivoire": 'CI', "cote divoire": 'CI', ci: 'CI',
  senegal: 'SN', 'sénégal': 'SN', sn: 'SN',
  mali: 'ML', ml: 'ML',
  burkina: 'BF', 'burkina faso': 'BF', bf: 'BF',
  niger: 'NE', ne: 'NE',
  nigeria: 'NG', ng: 'NG',
  cameroun: 'CM', cameroon: 'CM', cm: 'CM',
  gabon: 'GA', ga: 'GA',
  congo: 'CG', cg: 'CG', rdc: 'CD', cd: 'CD',
  maroc: 'MA', morocco: 'MA', ma: 'MA',
  chine: 'CN', china: 'CN', cn: 'CN',
  turquie: 'TR', turkey: 'TR', tr: 'TR',
  france: 'FR', fr: 'FR',
  allemagne: 'DE', germany: 'DE', de: 'DE',
  dubai: 'AE', 'dubaï': 'AE', uae: 'AE', emirats: 'AE', ae: 'AE',
  inde: 'IN', india: 'IN', in: 'IN',
  usa: 'US', 'etats-unis': 'US', us: 'US',
};

export function normalizeCountryCode(input: unknown, fallback = 'INTL'): string {
  const raw = String(input || '').trim();
  if (!raw) return fallback;
  const low = raw.toLowerCase().replace(/['’]/g, "'");
  if (low === 'intl' || low.includes('import') || low.includes('sourcing')) return 'INTL';
  if (COUNTRY_NAME_TO_ISO[low]) return COUNTRY_NAME_TO_ISO[low];
  if (/^[a-zA-Z]{2}$/.test(raw)) return raw.toUpperCase();
  for (const [k, iso] of Object.entries(COUNTRY_NAME_TO_ISO)) {
    if (k.length > 2 && low.includes(k)) return iso;
  }
  return fallback;
}

const CONSUMER_ELECTRONICS_RE = /\b(t[eé]l[eé]viseur|tv|frigo|r[eé]frig[eé]rateur|cong[eé]lateur|climatiseur|ventilateur|micro-ondes|lave-linge|cuisini[eè]re|smartphone|ordinateur|laptop|imprimante|audio)\b/i;

export function inferMarketplaceSlug(raw: Record<string, any>): MarketplaceSlug {
  if (raw && typeof raw.marketplaceSlug === 'string' && MARKETPLACES_V8.some((m) => m.slug === raw.marketplaceSlug)) return raw.marketplaceSlug as MarketplaceSlug;
  const code = String(raw.divisionCode || raw.taxCode || '').slice(0, 2);
  const name = String(raw.name || raw.title || '').toLowerCase();
  if (raw.saleMode === 'Location' || /location|leasing|cr[eé]dit-bail/.test(name)) return 'rental';
  if (code === '11') return 'parts';
  if (code === '10') return 'materials';
  if (/logiciel|saas|licence|erp/.test(name)) return 'digital';
  if (/fret maritime|fret a[eé]rien|transit douanier|groupage conteneur/.test(name)) return 'logistics';
  if (/prestation de service|contrat de maintenance|formation professionnelle|audit technique/.test(name)) return 'services';
  if (['05', '06', '07', '08', '09', '12', '13'].includes(code)) return 'industrial';
  return 'products';
}

/**
 * Transforme le catalogue V7 existant (893 items) en architecture V8 Produit ≠ Offres
 * tout en préservant strictement la séparation EQUIPMALL Direct vs Marketplace.
 */
export function normalizeCatalogToProductsAndOffers(rawList: Record<string, any>[]): CatalogProductV8[] {
  if (!Array.isArray(rawList)) return [];

  return rawList.map((raw, idx) => {
    const id = String(raw.id || `eqm-${idx + 1}`);
    const audit = auditProductPrice(raw);
    const marketplaceSlug = inferMarketplaceSlug(raw);
    const name = String(raw.name || raw.title || 'Équipement EQUIPMALL');
    const isConsumer = CONSUMER_ELECTRONICS_RE.test(name) || marketplaceSlug === 'products';

    let pricingMode: PricingMode = 'public';
    if (audit.isQuote) {
      pricingMode = isConsumer ? 'contract' : 'rfq_loi';
    }

    const sellerRaw = String(raw.seller || raw.vendor || '').trim();
    const manufRaw = String(raw.manufacturer || '').trim();
    const brandRaw = String(raw.brand || '').trim();
    const countryCode = normalizeCountryCode(raw.countryCode || raw.country || raw.origin, 'INTL');
    const isLocalStock =
      raw.availableLocally === true ||
      (countryCode !== 'INTL' &&
        !/request_quote|sur commande|usine/i.test(String(raw.availabilityType || '') + ' ' + String(raw.stockStatus || '')));

    // Règle de propriété stricte : Catalogue Principal EQUIPMALL (Direct) regroupe toutes les offres officielles
    // (EQUIPMALL, ÉQUIPEMENTS EXPERT TOGO, EQUIPEMENTAFRIQUE, 10 pays pilotes + sourcing officiel).
    // Marketplace Vendeurs est strictement réservée aux vendeurs tiers indépendants.
    const isDirect =
      raw.channel === 'equipmall_direct' ||
      raw.channel === 'equipmall' ||
      raw.isMarketplace === false ||
      (raw.channel !== 'marketplace' &&
        (!sellerRaw || /equipmall|horizonxpert|equipements?\s*expert|equipementafrique/i.test(sellerRaw)));

    const isPreset = Boolean(raw.isAdminPreset || raw.contentOrigin === 'admin_seed' || raw.origin === 'admin_seed');
    const contentOrigin = isPreset ? 'admin_seed' : isDirect ? 'direct_owned' : 'third_party';

    const supplierDisplay = manufRaw && !/^equipmall\s*\(/i.test(manufRaw)
      ? manufRaw
      : isDirect
      ? (countryCode === 'INTL' ? 'EQUIPMALL Sourcing International' : `EQUIPMALL Direct (${countryCode})`)
      : isPreset
      ? `Offre préconfigurée (${countryCode})`
      : sellerRaw || (brandRaw ? `Distributeur ${brandRaw} (${countryCode})` : `Opérateur indépendant (${countryCode})`);

    // V12.16 P0 : Aucune vérification, note, garantie ni délai inventé sans justificatif réel
    const realVerified = Boolean(raw.sellerVerified === true || raw.kybVerified === true || raw.verifiedAt);
    const realRating = typeof raw.sellerRating === 'number' && Number.isFinite(raw.sellerRating) && raw.sellerRating > 0
      ? raw.sellerRating
      : undefined;
    const realLeadTime = typeof raw.leadTimeDays === 'number' && Number.isFinite(raw.leadTimeDays) && raw.leadTimeDays > 0
      ? raw.leadTimeDays
      : undefined;
    const realWarranty = typeof raw.warrantyMonths === 'number' && Number.isFinite(raw.warrantyMonths) && raw.warrantyMonths > 0
      ? raw.warrantyMonths
      : undefined;

    // V12.16 P0 : 7 statuts commerciaux honnêtes alignés avec MASTER ECOSYSTEM SPECIFICATION V1.0
    const rawAvailText = String(raw.availabilityStatus || raw.availabilityType || raw.stockStatus || '').toLowerCase();
    const availabilityStatus =
      raw.unavailable === true || /indisponible|suspendu|unavailable/.test(rawAvailText)
        ? 'unavailable'
        : audit.isQuote && !isLocalStock
        ? 'quote_only'
        : isLocalStock && isDirect
        ? 'stock_equipmall'
        : isLocalStock
        ? 'stock_partner'
        : /sourcing/.test(rawAvailText)
        ? 'sourcing'
        : /sur commande|on_order/.test(rawAvailText)
        ? 'on_order'
        : 'import';

    const primaryOffer: MarketOfferV8 = {
      id: `off-${id}-main`,
      productId: id,
      channel: isDirect ? 'equipmall_direct' : 'marketplace',
      marketplaceSlug,
      sellerName: supplierDisplay,
      sellerCountry: countryCode,
      sellerCity: String(raw.city || (countryCode === 'TG' ? 'Lomé' : countryCode === 'INTL' ? 'Sourcing International' : '')),
      sellerVerified: realVerified,
      sellerRating: realRating as any,
      pricingMode,
      priceXof: audit.isQuote ? 0 : audit.sanitizedXof,
      currency: 'XOF',
      stockStatus: availabilityStatus === 'stock_equipmall' || availabilityStatus === 'stock_partner' ? 'in_stock' : 'import',
      leadTimeDays: realLeadTime as any,
      warrantyMonths: realWarranty as any,
      incoterm: isLocalStock ? 'EXW' : 'CIF',
      condition: raw.condition === 'Occasion' ? 'used' : raw.condition === 'Reconditionné' ? 'refurbished' : 'new',
      ...( { contentOrigin, availabilityStatus } as Record<string, any> ),
    };

    const extraOffers: MarketOfferV8[] = Array.isArray(raw.offers) ? raw.offers : [];

    return {
      id,
      taxCode: String(raw.taxCode || '00.00.00.00'),
      division: String(raw.division || 'Équipements'),
      sector: String(raw.sector || ''),
      category: String(raw.cat || raw.category || ''),
      subcategory: String(raw.subcat || raw.subcategory || ''),
      name,
      brand: String(raw.brand || 'EQUIPMALL'),
      image: String(raw.image || raw.img || raw.imageUrl || ''),
      images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : (raw.image || raw.img || raw.imageUrl ? [String(raw.image || raw.img || raw.imageUrl)] : []),
      videos: Array.isArray(raw.videos) ? raw.videos.filter(Boolean) : (raw.videoUrl ? [String(raw.videoUrl)] : []),
      videoUrl: String(raw.videoUrl || (Array.isArray(raw.videos) && raw.videos[0]) || ''),
      description: String(raw.desc || raw.description || ''),
      longDescription: String(raw.longDescription || raw.extendedDescription || raw.desc || raw.description || ''),
      marketplaceSlug,
      ...( { contentOrigin, isAdminPreset: isPreset } as Record<string, any> ),
      offers: [primaryOffer, ...extraOffers],
    };
  });
}

// --- Persistance locale + synchronisation Supabase légère pour RFQ / LOI / Capacités / Cycle de vie ---

const RFQ_KEY = 'eqm_v8_rfq_requests';
const LIFECYCLE_KEY = 'eqm_v8_lifecycle_requests';
const CAPS_KEY = 'eqm_v8_org_capabilities';
const CUSTOM_OFFERS_KEY = 'eqm_v8_custom_offers';

const DEFAULT_RFQS: RfqRequestV8[] = [
  {
    id: 'rfq-demo-01',
    title: '20 broyeurs de manioc 500 kg/h avec installation',
    description: 'Besoin de 20 unités motorisées diesel ou triphasé, avec mise en service et formation opérateurs à Lomé.',
    marketplaceSlug: 'industrial',
    division: 'Division 07 — Agriculture, élevage & agro-industrie',
    quantity: 20,
    destinationCountry: 'TG',
    destinationCity: 'Lomé',
    buyerName: 'Coopérative Agro-Kloto',
    buyerContact: '+228 92 36 67 89',
    requiresLoi: true,
    loiReference: 'LOI-EQM-2026-001',
    targetBudgetXof: 28000000,
    status: 'open',
    createdAt: new Date().toISOString(),
    quotes: [],
  },
];

export function loadRfqRequests(): RfqRequestV8[] {
  try {
    const raw = localStorage.getItem(RFQ_KEY);
    if (!raw) return DEFAULT_RFQS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_RFQS;
  } catch {
    return DEFAULT_RFQS;
  }
}

export function saveRfqRequest(req: Omit<RfqRequestV8, 'id' | 'createdAt' | 'quotes' | 'loiReference'>): RfqRequestV8 {
  const list = loadRfqRequests();
  const next: RfqRequestV8 = {
    ...req,
    id: `rfq-${Date.now()}`,
    loiReference: req.requiresLoi ? `LOI-EQM-${new Date().getFullYear()}-${String(list.length + 1).padStart(3, '0')}` : '',
    createdAt: new Date().toISOString(),
    quotes: [],
  };
  const updated = [next, ...list];
  try {
    localStorage.setItem(RFQ_KEY, JSON.stringify(updated));
  } catch {}
  return next;
}

export function addQuoteToRfq(rfqId: string, quote: Omit<RfqQuoteV8, 'id' | 'rfqId' | 'createdAt'>): RfqRequestV8[] {
  const list = loadRfqRequests();
  const updated = list.map((r) => {
    if (r.id !== rfqId) return r;
    const nextQuote: RfqQuoteV8 = {
      ...quote,
      id: `qt-${Date.now()}`,
      rfqId,
      createdAt: new Date().toISOString(),
    };
    return { ...r, status: 'quoted' as const, quotes: [nextQuote, ...r.quotes] };
  });
  try {
    localStorage.setItem(RFQ_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function loadLifecycleRequests(): LifecycleServiceRequest[] {
  try {
    const raw = localStorage.getItem(LIFECYCLE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLifecycleRequest(
  req: Omit<LifecycleServiceRequest, 'id' | 'createdAt' | 'status'>
): LifecycleServiceRequest {
  const list = loadLifecycleRequests();
  const next: LifecycleServiceRequest = {
    ...req,
    id: `lc-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  try {
    localStorage.setItem(LIFECYCLE_KEY, JSON.stringify([next, ...list]));
  } catch {}
  return next;
}

export function loadOrgCapabilities(): OrgCapability[] {
  try {
    const raw = localStorage.getItem(CAPS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return ['buyer', 'seller'];
}

export function saveOrgCapabilities(caps: OrgCapability[]): OrgCapability[] {
  const unique = Array.from(new Set(caps));
  try {
    localStorage.setItem(CAPS_KEY, JSON.stringify(unique));
  } catch {}
  return unique;
}

export function loadCustomOffers(): MarketOfferV8[] {
  try {
    const raw = localStorage.getItem(CUSTOM_OFFERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomOffer(offer: Omit<MarketOfferV8, 'id'>): MarketOfferV8 {
  const list = loadCustomOffers();
  const next: MarketOfferV8 = { ...offer, id: `off-custom-${Date.now()}` };
  try {
    localStorage.setItem(CUSTOM_OFFERS_KEY, JSON.stringify([next, ...list]));
  } catch {}
  return next;
}
