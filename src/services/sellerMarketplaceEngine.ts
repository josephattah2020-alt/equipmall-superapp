import { isSellerBlockedByAntiFraud } from './v6ToV11LiveBridge';
/**
 * EQUIPMALL V11.0 — Moteur Espace Vendeur Self-Service, Nomenclature Officielle & Sync Catalogue/SEO
 * Permet aux utilisateurs inscrits et abonnés de publier leurs propres annonces dans les 10 Marketplaces,
 * classées obligatoirement par Nomenclature Officielle EQUIPMALL (15 Divisions × 10 Marketplaces),
 * synchronisées automatiquement avec catalogV8, la barre de recherche et l'indexation moteurs de recherche.
 */

import { getPlanSpec, loadActiveSubscription, SubscriptionPlanId } from './subscriptionBillingEngine';
import { pushTableRowToCloud } from './equipmallCloudSync';

export const SELLER_LISTINGS_KEY = 'eqm_v11_seller_listings';
export const SELLER_RFQS_KEY = 'eqm_v11_seller_rfqs';
export const SELLER_LISTINGS_EVENT = 'eqm-seller-listings-updated';

export const OFFICIAL_DIVISIONS_15 = [
  'Électricité, énergie & solutions solaires',
  'Machines, équipements & industrie',
  'Électroménager & équipement domestique',
  'Froid commercial, climatisation & HVAC',
  'Agriculture, élevage & agro-industrie',
  'BTP, construction & matériaux de chantier',
  'Transport, véhicules, fret & logistique',
  'Pièces de rechange, outillage & SAV',
  'Informatique, télécoms & solutions numériques',
  'Équipements médicaux, laboratoire & santé',
  'Hôtellerie, restauration & équipements commerciaux',
  'Sécurité, surveillance & contrôle d’accès',
  'Eau, forage, pompage & hydraulique',
  'Équipements éducatifs, scientifiques & bureaux',
  'Services professionnels, études & ingénierie',
];

export const OFFICIAL_MARKETPLACES_10 = [
  { id: 'products', label: '1. Produits' },
  { id: 'industrial', label: '2. Industrie & Machines' },
  { id: 'materials', label: '3. Matériaux & Intrants' },
  { id: 'parts', label: '4. Pièces & SAV' },
  { id: 'services', label: '5. Services & Installation' },
  { id: 'rental', label: '6. Location & Leasing' },
  { id: 'logistics', label: '7. Fret & Logistique' },
  { id: 'projects', label: '8. Projets & Appels d’offres' },
  { id: 'jobs', label: '9. Emplois & Talents' },
  { id: 'digital', label: '10. Numérique & SaaS' },
];

export interface SellerListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerCompany: string;
  sellerPhone: string;
  sellerPlanId: SubscriptionPlanId;
  marketplace: string;
  division: string;
  sector: string;
  title: string;
  priceXof: number;
  stock: number;
  country: string;
  city: string;
  image: string;
  description: string;
  terms: string;
  status: 'published' | 'paused' | 'pending_review' | 'rejected';
  seoIndexed: boolean;
  visibilityBoost: number;
  createdAt: string;
  updatedAt: string;
}

export interface SellerRfqItem {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerName: string;
  buyerPhone: string;
  quantity: number;
  message: string;
  status: 'NEW' | 'QUOTED' | 'WON';
  quoteAmountXof?: number;
  createdAt: string;
}

export function loadSellerListings(): SellerListing[] {
  try {
    const raw = localStorage.getItem(SELLER_LISTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveSellerListings(list: SellerListing[]): void {
  try {
    localStorage.setItem(SELLER_LISTINGS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(SELLER_LISTINGS_EVENT, { detail: list }));
  } catch {}
}

export function createSellerListing(input: {
  sellerId: string;
  sellerName: string;
  sellerCompany: string;
  sellerPhone: string;
  marketplace: string;
  division: string;
  sector: string;
  title: string;
  priceXof: number;
  stock: number;
  country: string;
  city: string;
  image: string;
  description: string;
  terms?: string;
}): { ok: boolean; error?: string; needUpgrade?: boolean; listing?: SellerListing } {
  const blocked = isSellerBlockedByAntiFraud([input.sellerCompany, input.sellerPhone, input.sellerName]);
  if (blocked) {
    return {
      ok: false,
      error: `Compte suspendu par le contrôle Anti-Fraude EQUIPMALL (${blocked.reason}). Contactez l’Administration.`,
    };
  }
  const sub = loadActiveSubscription();
  const plan = getPlanSpec(sub.planId);
  const existing = loadSellerListings();
  const mine = existing.filter((x) => x.sellerId === input.sellerId && x.status !== 'rejected');

  if (plan.maxListings !== -1 && mine.length >= plan.maxListings) {
    return {
      ok: false,
      needUpgrade: true,
      error: `Votre forfait ${plan.name} autorise au maximum ${plan.maxListings} annonces actives. Passez au forfait supérieur pour publier davantage.`,
    };
  }

  const now = new Date().toISOString();
  const listing: SellerListing = {
    id: `SLR-${Date.now().toString(36).toUpperCase()}`,
    sellerId: input.sellerId,
    sellerName: input.sellerName,
    sellerCompany: input.sellerCompany,
    sellerPhone: input.sellerPhone,
    sellerPlanId: sub.planId,
    marketplace: input.marketplace || 'products',
    division: input.division || OFFICIAL_DIVISIONS_15[0],
    sector: input.sector || input.division || 'Général',
    title: input.title.trim(),
    priceXof: Math.max(0, Number(input.priceXof) || 0),
    stock: Math.max(0, Number(input.stock) || 1),
    country: input.country || 'TG',
    city: input.city || 'Lomé',
    image: input.image || '/assets/marketplaces/items/preset-ind-01.jpg',
    description: input.description.trim(),
    terms: input.terms?.trim() || 'Garantie vendeur vérifié EQUIPMALL · Paiement sécurisé séquestre MTCN.',
    status: 'published',
    seoIndexed: true,
    visibilityBoost: plan.searchBoostMultiplier || 1,
    createdAt: now,
    updatedAt: now,
  };

  const next = [listing, ...existing];
  saveSellerListings(next);

  // Sync asynchrone vers Supabase si configuré
  pushTableRowToCloud('seller_listings', {
    id: listing.id,
    seller_id: listing.sellerId,
    seller_company: listing.sellerCompany,
    marketplace: listing.marketplace,
    division: listing.division,
    sector: listing.sector,
    title: listing.title,
    price_xof: listing.priceXof,
    stock: listing.stock,
    country: listing.country,
    city: listing.city,
    image_url: listing.image,
    description: listing.description,
    terms: listing.terms,
    status: listing.status,
    plan_id: listing.sellerPlanId,
    visibility_boost: listing.visibilityBoost,
  }).catch(() => {});

  return { ok: true, listing };
}

export function updateSellerListing(id: string, patch: Partial<SellerListing>): SellerListing[] {
  const list = loadSellerListings();
  const next = list.map((item) =>
    item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
  );
  saveSellerListings(next);
  return next;
}

export function deleteSellerListing(id: string): SellerListing[] {
  const next = loadSellerListings().filter((item) => item.id !== id);
  saveSellerListings(next);
  return next;
}

/**
 * Convertit les annonces vendeurs publiées au format rawCatalog compatible avec EquipmallV8Shell / catalogV8
 * afin qu'elles soient automatiquement synchronisées dans les 10 Marketplaces, la recherche et le SEO.
 */
export function loadSyncedSellerListingsAsRawCatalog(): any[] {
  const list = loadSellerListings().filter((item) => item.status === 'published');
  return list.map((item) => {
    const plan = getPlanSpec(item.sellerPlanId);
    return {
      id: item.id,
      title: item.title,
      name: item.title,
      category: item.division,
      division: item.division,
      sector: item.sector,
      marketplace: item.marketplace,
      targetMarketplace: item.marketplace,
      price: item.priceXof > 0 ? item.priceXof : null,
      price_xof: item.priceXof > 0 ? item.priceXof : null,
      currency: 'XOF',
      country: item.country,
      city: item.city,
      stock: item.stock,
      image: item.image,
      img: item.image,
      description: item.description,
      termsAndConditions: item.terms,
      vendor: `${item.sellerCompany} (${plan.badge})`,
      vendorPhone: item.sellerPhone,
      sellerId: item.sellerId,
      sellerPlanId: item.sellerPlanId,
      visibilityBoost: item.visibilityBoost || plan.searchBoostMultiplier || 1,
      isSellerSynced: true,
      isLocalOffer: true,
      offerType: item.priceXof > 0 ? 'DIRECT' : 'QUOTE',
    };
  });
}

export function loadSellerRfqs(): SellerRfqItem[] {
  try {
    const raw = localStorage.getItem(SELLER_RFQS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return [
    {
      id: 'RFQ-V11-01',
      listingId: 'demo',
      listingTitle: 'Demande de devis — Lot équipements solaires & froid',
      buyerName: 'Coopérative Agro Kloto',
      buyerPhone: '+228 90 12 34 56',
      quantity: 3,
      message: 'Besoin proforma OHADA + délai de livraison à Kpalimé avec paiement séquestre.',
      status: 'NEW',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function saveSellerRfqs(list: SellerRfqItem[]): void {
  try {
    localStorage.setItem(SELLER_RFQS_KEY, JSON.stringify(list));
  } catch {}
}
