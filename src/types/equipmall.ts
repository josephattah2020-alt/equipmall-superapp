// Contrats de types stricts EQUIPMALL V7.7 (15 Divisions, EULE BCP 47, CONNECT Realtime)

export type DivisionCode =
  | '01' | '02' | '03' | '04' | '05'
  | '06' | '07' | '08' | '09' | '10'
  | '11' | '12' | '13' | '14' | '15';

export type TaxCode8 = `${string}.${string}.${string}.${string}`;

export type ProductCondition = 'Neuf' | 'Occasion' | 'Reconditionné';
export type SaleMode = 'Achat' | 'Location' | 'Leasing';
export type AvailabilityType =
  | 'Disponible localement'
  | 'Sur commande / Import'
  | 'Précommande B2B';

export type ImageStatus = 'verified_real' | 'pending' | 'generic';

export interface EquipmallProduct {
  id: string;
  name: string;
  price: number;
  priceLabel?: string;
  currency?: string;
  brand?: string;
  divisionCode?: DivisionCode;
  division: string;
  sectorCode?: string;
  sector: string;
  cat: string;
  subcat: string;
  taxCode?: TaxCode8 | string;
  condition?: ProductCondition;
  saleMode?: SaleMode;
  availabilityType?: AvailabilityType;
  country?: string;
  origin?: string;
  usageTags?: string[];
  moq?: string;
  leadTime?: string;
  desc?: string;
  imageUrl?: string;
  originalImageUrl?: string;
  imageStatus?: ImageStatus;
  imageSource?: string;
  channel?: 'equipmall' | 'marketplace';
  isMarketplace?: boolean;
  seller?: string;
}

export type TranslationMethod =
  | 'native'
  | 'memory'
  | 'glossary'
  | 'libretranslate'
  | 'argos'
  | 'nllb'
  | 'ai_draft'
  | 'human';

export type TranslationStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';

export interface EntityTranslation {
  id?: string;
  entity_type: string;
  entity_id: string;
  field_name: string;
  locale: string;
  translated_value: string;
  source_language: string;
  translation_method: TranslationMethod;
  translation_status: TranslationStatus;
  reviewed_by?: string | null;
  updated_at?: string;
}

export interface ConnectMessage {
  id: string;
  sender?: string;
  sender_id?: string;
  recipient?: string;
  recipient_id?: string;
  subject?: string;
  body?: string;
  content?: string;
  status?: string;
  created_at?: string;
}

export type RealtimeStatus = 'SUBSCRIBED' | 'CONNECTING' | 'OFFLINE' | 'ERROR';
