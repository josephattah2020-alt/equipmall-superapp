/**
 * EQUIPMALL V8.0 -> V8.2 — Types stricts du domaine Global Business Ecosystem
 */

export type OfferChannel = 'equipmall_direct' | 'marketplace';

export type PricingMode = 'public' | 'rfq_loi' | 'contract';

export type MarketplaceSlug =
  | 'products'
  | 'industrial'
  | 'materials'
  | 'parts'
  | 'services'
  | 'rental'
  | 'logistics'
  | 'projects'
  | 'jobs'
  | 'digital';

export type OrgCapability =
  | 'buyer'
  | 'seller'
  | 'manufacturer'
  | 'wholesaler'
  | 'retailer'
  | 'service_provider'
  | 'transporter'
  | 'financier'
  | 'insurer'
  | 'recruiter'
  | 'candidate'
  | 'rental_operator'
  | 'maintenance_partner';

export type LifecycleServiceType =
  | 'financing'
  | 'leasing'
  | 'insurance'
  | 'logistics'
  | 'installation'
  | 'maintenance'
  | 'trade_in';

export interface MarketplaceDefinition {
  slug: MarketplaceSlug;
  path: string;
  label: string;
  shortLabel: string;
  icon: string;
  pillar: 'Commerce' | 'Services' | 'Croissance';
  defaultPricingMode: PricingMode;
  requiresLoiByDefault: boolean;
  description: string;
  divisionHints: string[];
  phase: 1 | 2 | 3;
}

export interface MarketOfferV8 {
  id: string;
  productId: string;
  channel: OfferChannel;
  marketplaceSlug: MarketplaceSlug;
  sellerName: string;
  sellerCountry: string;
  sellerCity?: string;
  sellerVerified: boolean;
  sellerRating: number;
  pricingMode: PricingMode;
  priceXof: number;
  currency: string;
  stockStatus: 'in_stock' | 'on_order' | 'import' | 'out_of_stock';
  leadTimeDays: number;
  warrantyMonths: number;
  incoterm: 'EXW' | 'FOB' | 'CIF' | 'DAP' | 'DDP';
  condition: 'new' | 'refurbished' | 'used' | 'rental';
}

export interface CatalogProductV8 {
  id: string;
  taxCode: string;
  division: string;
  sector: string;
  category: string;
  subcategory: string;
  name: string;
  brand: string;
  image: string;
  description: string;
  marketplaceSlug: MarketplaceSlug;
  offers: MarketOfferV8[];
}

export interface RfqQuoteV8 {
  id: string;
  rfqId: string;
  sellerName: string;
  channel: OfferChannel;
  unitPriceXof: number;
  incoterm: 'EXW' | 'FOB' | 'CIF' | 'DAP' | 'DDP';
  leadTimeDays: number;
  warrantyMonths: number;
  notes: string;
  createdAt: string;
}

export interface RfqRequestV8 {
  id: string;
  title: string;
  description: string;
  marketplaceSlug: MarketplaceSlug;
  division: string;
  quantity: number;
  destinationCountry: string;
  destinationCity: string;
  buyerName: string;
  buyerContact: string;
  requiresLoi: boolean;
  loiReference: string;
  targetBudgetXof?: number;
  status: 'open' | 'quoted' | 'awarded' | 'closed';
  createdAt: string;
  quotes: RfqQuoteV8[];
}

export interface CrossBorderEstimate {
  originCountry: string;
  destinationCountry: string;
  incoterm: 'EXW' | 'FOB' | 'CIF' | 'DAP' | 'DDP';
  machinePriceXof: number;
  freightXof: number;
  transitXof: number;
  customsDutyXof: number;
  vatXof: number;
  insuranceXof: number;
  totalLandedXof: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  corridorLabel: string;
  vatRatePct: number;
  dutyRatePct: number;
  regulatoryNote: string;
}

export interface LifecycleServiceRequest {
  id: string;
  serviceType: LifecycleServiceType;
  requesterName: string;
  requesterContact: string;
  countryCode: string;
  equipmentSummary: string;
  estimatedValueXof: number;
  partnerDisclaimerAccepted: boolean;
  notes: string;
  createdAt: string;
  status: 'pending' | 'matched_partner';
}
