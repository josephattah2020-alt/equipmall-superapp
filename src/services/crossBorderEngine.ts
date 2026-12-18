/**
 * EQUIPMALL V8.2 — Moteur Commerce Transfrontalier (Cross-Border Commerce)
 * Calcule distinctement le prix machine, fret, transit, droits de douane, TVA et assurance
 * avant toute confirmation de commande (zéro frais caché).
 */
import type { CrossBorderEstimate } from '../types/ecosystemV8.ts';

export interface CountryTradeProfile {
  code: string;
  name: string;
  zone: 'UEMOA' | 'CEDEAO' | 'CEMAC' | 'INTL';
  vatRatePct: number;
  defaultDutyRatePct: number;
}

export const TRADE_COUNTRIES: CountryTradeProfile[] = [
  { code: 'TG', name: 'Togo', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'BJ', name: 'Bénin', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'CI', name: 'Côte d’Ivoire', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'ML', name: 'Mali', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'SN', name: 'Sénégal', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'BF', name: 'Burkina Faso', zone: 'UEMOA', vatRatePct: 18, defaultDutyRatePct: 10 },
  { code: 'GH', name: 'Ghana', zone: 'CEDEAO', vatRatePct: 15, defaultDutyRatePct: 10 },
  { code: 'NG', name: 'Nigeria', zone: 'CEDEAO', vatRatePct: 7.5, defaultDutyRatePct: 10 },
  { code: 'CM', name: 'Cameroun', zone: 'CEMAC', vatRatePct: 19.25, defaultDutyRatePct: 15 },
  { code: 'CN', name: 'Chine (Usine / Groupage)', zone: 'INTL', vatRatePct: 0, defaultDutyRatePct: 0 },
  { code: 'TR', name: 'Turquie (Usine / Groupage)', zone: 'INTL', vatRatePct: 0, defaultDutyRatePct: 0 },
  { code: 'FR', name: 'France / UE', zone: 'INTL', vatRatePct: 0, defaultDutyRatePct: 0 },
];

export function estimateCrossBorderOrder(params: {
  originCountry: string;
  destinationCountry: string;
  machinePriceXof: number;
  incoterm?: 'EXW' | 'FOB' | 'CIF' | 'DAP' | 'DDP';
  includeInsurance?: boolean;
  isIndustrialEquipment?: boolean;
}): CrossBorderEstimate {
  const originCode = String(params.originCountry || 'GH').toUpperCase();
  const destCode = String(params.destinationCountry || 'TG').toUpperCase();
  const incoterm = params.incoterm || 'CIF';
  const basePrice = Math.max(0, Math.round(Number(params.machinePriceXof) || 0));

  const origin = TRADE_COUNTRIES.find((c) => c.code === originCode) || TRADE_COUNTRIES[6];
  const dest = TRADE_COUNTRIES.find((c) => c.code === destCode) || TRADE_COUNTRIES[0];
  const sameCountry = origin.code === dest.code;
  const sameRegionalZone = origin.zone === dest.zone && origin.zone !== 'INTL';

  let freightPct = 0.02;
  let transitPct = 0;
  let dutyRatePct = 0;
  let daysMin = 1;
  let daysMax = 3;
  let corridorLabel = `Livraison nationale (${dest.name})`;
  let regulatoryNote = 'Transaction domestique — aucun dédouanement international requis.';

  if (!sameCountry) {
    if (sameRegionalZone) {
      freightPct = 0.055;
      transitPct = 0.015;
      dutyRatePct = params.isIndustrialEquipment ? 5 : 7.5;
      daysMin = 3;
      daysMax = 7;
      corridorLabel = `Corridor ${origin.zone} (${origin.name} → ${dest.name})`;
      regulatoryNote = `Estimation indicative ${origin.zone}. Les produits originaires agréés peuvent bénéficier d’exonérations tarifaires communautaires sur certificat d’origine.`;
    } else if (origin.zone !== 'INTL') {
      freightPct = 0.075;
      transitPct = 0.025;
      dutyRatePct = params.isIndustrialEquipment ? 5 : dest.defaultDutyRatePct;
      daysMin = 5;
      daysMax = 12;
      corridorLabel = `Corridor transfrontalier (${origin.name} → ${dest.name})`;
      regulatoryNote = 'Estimation indicative soumise à la position tarifaire SH, aux formalités de transit et au contrôle de conformité à la frontière.';
    } else {
      freightPct = 0.14;
      transitPct = 0.035;
      dutyRatePct = params.isIndustrialEquipment ? 5 : dest.defaultDutyRatePct;
      daysMin = 21;
      daysMax = 45;
      corridorLabel = `Import international (${origin.name} → ${dest.name})`;
      regulatoryNote = 'Estimation indicative import maritime/aérien. Les droits définitifs dépendent du code SH, du connaissement (B/L) et de la réglementation douanière locale.';
    }
  }

  const freightXof = Math.round((basePrice * freightPct) / 1000) * 1000;
  const transitXof = sameCountry ? 0 : Math.round((basePrice * transitPct) / 1000) * 1000;
  const insuranceXof = params.includeInsurance !== false ? Math.round((basePrice * (sameCountry ? 0.005 : 0.012)) / 500) * 500 : 0;

  const cifValue = basePrice + freightXof + insuranceXof;
  const customsDutyXof = sameCountry ? 0 : Math.round(((cifValue * dutyRatePct) / 100) / 500) * 500;
  const vatRatePct = dest.vatRatePct;
  const vatXof = sameCountry ? 0 : Math.round((((cifValue + customsDutyXof) * vatRatePct) / 100) / 500) * 500;

  const totalLandedXof = basePrice + freightXof + transitXof + insuranceXof + customsDutyXof + vatXof;

  return {
    originCountry: origin.code,
    destinationCountry: dest.code,
    incoterm,
    machinePriceXof: basePrice,
    freightXof,
    transitXof,
    customsDutyXof,
    vatXof,
    insuranceXof,
    totalLandedXof,
    estimatedDaysMin: daysMin,
    estimatedDaysMax: daysMax,
    corridorLabel,
    vatRatePct,
    dutyRatePct,
    regulatoryNote,
  };
}
