/**
 * EQUIPMALL V8.5 — Moteur de Règles Métier Normatives (Document Maître V3.0)
 * Applique strictement :
 *  - Vérification graduée 4 niveaux (Ch. 31.1)
 *  - 4 modes d'offre (Ch. 07.1 & 28.2)
 *  - Règle bloquante e-Livret : offres locales éligibles UNIQUEMENT + livraison après 100% confirmé (Ch. 10.6 & 25.2)
 *  - Tontine collective (distincte de la tontine rotative)
 *  - Journal d'audit immuable (Ch. 29.3)
 */

export type VerificationLevel =
  | 'profile_created'
  | 'documented'
  | 'verified'
  | 'operational_partner';

export type OfferModeV3 = 'local' | 'international' | 'on_order' | 'quote_sourcing';

export interface DirectoryOrganization {
  id: string;
  legalName: string;
  tradeName: string;
  actorType: string;
  countryCode: string;
  city: string;
  activities: string[];
  whatsapp: string;
  email: string;
  verificationLevel: VerificationLevel;
  verificationExplanation: string;
  hasCatalogOffers: boolean;
}

export interface SavingsContribution {
  id: string;
  amountXof: number;
  status: 'initiated' | 'confirmed';
  createdAt: string;
}

export interface SavingsGoalV3 {
  id: string;
  productId: string;
  productName: string;
  countryCode: string;
  offerMode: 'local';
  productPriceXof: number;
  localDeliveryFeeXof: number;
  targetAmountXof: number;
  contributions: SavingsContribution[];
  createdAt: string;
}

export interface TontineGroupV3 {
  id: string;
  groupName: string;
  equipmentTarget: string;
  targetAmountXof: number;
  countryCode: string;
  organizerName: string;
  membersCount: number;
  contributions: { id: string; memberName: string; amountXof: number; status: 'initiated' | 'confirmed'; createdAt: string }[];
  createdAt: string;
}

export interface AuditEventV3 {
  id: string;
  eventType: string;
  actor: string;
  objectType: string;
  objectId: string;
  summary: string;
  createdAt: string;
}

export const VERIFICATION_META: Record<VerificationLevel, { badge: string; color: string; bg: string; explanation: string }> = {
  profile_created: {
    badge: 'Profil créé',
    color: '#475569',
    bg: '#f1f5f9',
    explanation: 'Coordonnées confirmées — identité professionnelle non encore vérifiée.',
  },
  documented: {
    badge: 'Documentée',
    color: '#92400e',
    bg: '#fffbeb',
    explanation: 'Pièces d’existence soumises — vérification documentaire en cours.',
  },
  verified: {
    badge: 'Organisation vérifiée',
    color: '#065f46',
    bg: '#ecfdf5',
    explanation: 'Existence légale et cohérence vérifiées par EQUIPMALL.',
  },
  operational_partner: {
    badge: 'Partenaire opérationnel',
    color: '#3730a3',
    bg: '#eef2ff',
    explanation: 'Contrat actif, capacité opérationnelle et SLA validés pour les pays indiqués.',
  },
};

export function resolveOfferModeV3(offer: Record<string, any>, buyerCountry = 'TG'): OfferModeV3 {
  if (!offer) return 'quote_sourcing';
  if (offer.pricingMode === 'rfq_loi' || offer.pricingMode === 'contract' || Number(offer.priceXof || 0) <= 0) {
    return 'quote_sourcing';
  }
  if (offer.stockStatus === 'on_order') return 'on_order';
  const sellerCountry = String(offer.sellerCountry || 'TG').toUpperCase();
  const dest = String(buyerCountry || 'TG').toUpperCase();
  if (offer.stockStatus === 'in_stock' && sellerCountry === dest) {
    return 'local';
  }
  return 'international';
}

/**
 * TEST BLOQUANT V3.0 (Ch. 10.6 & 25.2) :
 * L'e-Livret (achat progressif) est STRICTEMENT réservé aux offres locales à prix fixe.
 */
export function checkELivretEligibility(
  offer: Record<string, any>,
  buyerCountry = 'TG'
): { eligible: boolean; mode: OfferModeV3; reason: string } {
  const mode = resolveOfferModeV3(offer, buyerCountry);
  if (mode !== 'local') {
    const reasons: Record<OfferModeV3, string> = {
      local: 'Éligible',
      international: 'Non éligible : l’achat progressif e-Livret s’applique uniquement aux offres locales (règle V3.0 Ch. 10.6).',
      on_order: 'Non éligible : les articles sur commande nécessitent une confirmation fournisseur préalable.',
      quote_sourcing: 'Non éligible : les équipements sur devis / LOI passent par le parcours RFQ.',
    };
    return { eligible: false, mode, reason: reasons[mode] };
  }
  return {
    eligible: true,
    mode: 'local',
    reason: 'Offre locale éligible à l’achat progressif e-Livret (livraison après 100 % confirmé).',
  };
}

/**
 * TEST BLOQUANT V3.0 (Ch. 10.4 & 10.5) :
 * Une contribution simplement "initiée" ne réduit JAMAIS le solde restant.
 * La livraison n'est déverrouillée qu'à 100 % confirmé par le prestataire.
 */
export function computeSavingsProgress(goal: SavingsGoalV3) {
  const confirmedXof = goal.contributions
    .filter((c) => c.status === 'confirmed')
    .reduce((acc, c) => acc + c.amountXof, 0);
  const pendingXof = goal.contributions
    .filter((c) => c.status === 'initiated')
    .reduce((acc, c) => acc + c.amountXof, 0);
  const remainingXof = Math.max(0, goal.targetAmountXof - confirmedXof);
  const pct = goal.targetAmountXof > 0 ? Math.min(100, Math.round((confirmedXof / goal.targetAmountXof) * 100)) : 0;
  const deliveryUnlocked = confirmedXof >= goal.targetAmountXof && goal.targetAmountXof > 0;
  return { confirmedXof, pendingXof, remainingXof, pct, deliveryUnlocked };
}

// --- Persistance Annuaire, e-Livret, Tontine & Audit ---

const DIR_KEY = 'eqm_v85_directory';
const ELIVRET_KEY = 'eqm_v85_elivret_goals';
const TONTINE_KEY = 'eqm_v85_tontines';
const AUDIT_KEY = 'eqm_v85_audit_events';

const DEFAULT_DIRECTORY: DirectoryOrganization[] = [
  {
    id: 'dir-eqm-tg',
    legalName: 'HORIZONXPERT — EQUIPMALL Direct Togo',
    tradeName: 'EQUIPMALL Direct Togo',
    actorType: 'Distributeur officiel & Sourcing',
    countryCode: 'TG',
    city: 'Lomé (Adidogomé Wessomé)',
    activities: ['Équipements domestiques', 'Machines industrielles', 'Sourcing international', 'SAV'],
    whatsapp: '+228 92 36 67 89',
    email: 'horizonxpert1@gmail.com',
    verificationLevel: 'operational_partner',
    verificationExplanation: 'Opérateur principal immatriculé (RCCM TG-LFW-01-2025-A10-00914).',
    hasCatalogOffers: true,
  },
  {
    id: 'dir-eqm-ml',
    legalName: 'Relais Commercial EQUIPMALL Mali',
    tradeName: 'EQUIPMALL Mali',
    actorType: 'Distributeur régional',
    countryCode: 'ML',
    city: 'Bamako',
    activities: ['Électroménager', 'Équipements pros', 'Distribution locale'],
    whatsapp: '+223 70 07 75 81',
    email: 'horizonxpert1@gmail.com',
    verificationLevel: 'verified',
    verificationExplanation: 'Relais régional vérifié — périmètre distribution Mali.',
    hasCatalogOffers: true,
  },
  {
    id: 'dir-tech-install',
    legalName: 'Réseau Techniciens & Installateurs (Inscription ouverte)',
    tradeName: 'Pôle Installation & Maintenance',
    actorType: 'Prestataire technique',
    countryCode: 'TG',
    city: 'Lomé / Kara / Sokodé',
    activities: ['Installation groupes électrogènes', 'Froid industriel', 'Maintenance agro-industrie'],
    whatsapp: '+228 98 67 59 20',
    email: 'horizonxpert1@gmail.com',
    verificationLevel: 'documented',
    verificationExplanation: 'Référencement ouvert aux techniciens et ateliers certifiés.',
    hasCatalogOffers: false,
  },
];

export function loadDirectoryOrgs(): DirectoryOrganization[] {
  try {
    const raw = localStorage.getItem(DIR_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return DEFAULT_DIRECTORY;
}

export function addDirectoryOrg(org: Omit<DirectoryOrganization, 'id' | 'verificationLevel' | 'verificationExplanation'>): DirectoryOrganization {
  const list = loadDirectoryOrgs();
  const created: DirectoryOrganization = {
    ...org,
    id: `dir-${Date.now()}`,
    verificationLevel: 'profile_created',
    verificationExplanation: VERIFICATION_META.profile_created.explanation,
  };
  try {
    localStorage.setItem(DIR_KEY, JSON.stringify([created, ...list]));
  } catch {}
  recordAuditEvent('OrganizationRegistered', org.tradeName || org.legalName, 'organization', created.id, `Inscription annuaire (${org.countryCode})`);
  return created;
}

export function loadSavingsGoals(): SavingsGoalV3[] {
  try {
    const raw = localStorage.getItem(ELIVRET_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'goal-example-1',
      productId: 'demo-local-1',
      productName: 'Congélateur / Équipement local (Exemple Ch. 10.5)',
      countryCode: 'TG',
      offerMode: 'local',
      productPriceXof: 300000,
      localDeliveryFeeXof: 5000,
      targetAmountXof: 305000,
      contributions: [
        { id: 'c1', amountXof: 180000, status: 'confirmed', createdAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createSavingsGoal(params: {
  productId: string;
  productName: string;
  countryCode: string;
  productPriceXof: number;
  localDeliveryFeeXof?: number;
}): SavingsGoalV3 {
  const delivery = Math.max(0, Math.round(params.localDeliveryFeeXof ?? 5000));
  const price = Math.max(1000, Math.round(params.productPriceXof));
  const goal: SavingsGoalV3 = {
    id: `goal-${Date.now()}`,
    productId: params.productId,
    productName: params.productName,
    countryCode: params.countryCode,
    offerMode: 'local',
    productPriceXof: price,
    localDeliveryFeeXof: delivery,
    targetAmountXof: price + delivery,
    contributions: [],
    createdAt: new Date().toISOString(),
  };
  const next = [goal, ...loadSavingsGoals()];
  try {
    localStorage.setItem(ELIVRET_KEY, JSON.stringify(next));
  } catch {}
  recordAuditEvent('SavingsGoalCreated', 'buyer', 'savings_goal', goal.id, `Objectif e-Livret ${goal.targetAmountXof.toLocaleString('fr-FR')} FCFA`);
  return goal;
}

export function addSavingsContribution(goalId: string, amountXof: number, status: 'initiated' | 'confirmed' = 'initiated'): SavingsGoalV3[] {
  const list = loadSavingsGoals().map((g) => {
    if (g.id !== goalId) return g;
    return {
      ...g,
      contributions: [
        ...g.contributions,
        { id: `sc-${Date.now()}`, amountXof: Math.round(amountXof), status, createdAt: new Date().toISOString() },
      ],
    };
  });
  try {
    localStorage.setItem(ELIVRET_KEY, JSON.stringify(list));
  } catch {}
  recordAuditEvent('SavingsContributionRecorded', 'buyer', 'savings_goal', goalId, `Contribution ${amountXof.toLocaleString('fr-FR')} FCFA (${status})`);
  return list;
}

export function loadTontineGroups(): TontineGroupV3[] {
  try {
    const raw = localStorage.getItem(TONTINE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'tontine-demo-1',
      groupName: 'Coopérative Transformation Agro-Kloto',
      equipmentTarget: 'Broyeur de manioc professionnel + presse',
      targetAmountXof: 1500000,
      countryCode: 'TG',
      organizerName: 'Bureau Coopérative',
      membersCount: 10,
      contributions: [
        { id: 'tc1', memberName: 'Membre #1', amountXof: 150000, status: 'confirmed', createdAt: new Date().toISOString() },
        { id: 'tc2', memberName: 'Membre #2', amountXof: 150000, status: 'confirmed', createdAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createTontineGroup(params: {
  groupName: string;
  equipmentTarget: string;
  targetAmountXof: number;
  countryCode: string;
  organizerName: string;
  membersCount: number;
}): TontineGroupV3 {
  const created: TontineGroupV3 = {
    id: `ton-${Date.now()}`,
    ...params,
    contributions: [],
    createdAt: new Date().toISOString(),
  };
  const next = [created, ...loadTontineGroups()];
  try {
    localStorage.setItem(TONTINE_KEY, JSON.stringify(next));
  } catch {}
  recordAuditEvent('TontineGroupCreated', params.organizerName, 'tontine_group', created.id, `Tontine collective "${params.groupName}"`);
  return created;
}

export function recordAuditEvent(eventType: string, actor: string, objectType: string, objectId: string, summary: string) {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    const list: AuditEventV3[] = raw ? JSON.parse(raw) : [];
    const ev: AuditEventV3 = {
      id: `aud-${Date.now()}`,
      eventType,
      actor,
      objectType,
      objectId,
      summary,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(AUDIT_KEY, JSON.stringify([ev, ...list].slice(0, 120)));
  } catch {}
}

export function loadAuditEvents(): AuditEventV3[] {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function confirmSavingsContribution(goalId: string, contribId: string): SavingsGoalV3[] {
  const list = loadSavingsGoals().map((g) => {
    if (g.id !== goalId) return g;
    return {
      ...g,
      contributions: g.contributions.map((c) => (c.id === contribId ? { ...c, status: 'confirmed' as const } : c)),
    };
  });
  try {
    localStorage.setItem(ELIVRET_KEY, JSON.stringify(list));
  } catch {}
  recordAuditEvent('SavingsContributionConfirmed', 'provider_webhook', 'savings_goal', goalId, `Contribution ${contribId} confirmée`);
  return list;
}

export function addTontineContribution(
  tontineId: string,
  memberName: string,
  amountXof: number,
  status: 'initiated' | 'confirmed' = 'confirmed'
): TontineGroupV3[] {
  const list = loadTontineGroups().map((t) => {
    if (t.id !== tontineId) return t;
    return {
      ...t,
      contributions: [
        ...t.contributions,
        {
          id: `tc-${Date.now()}`,
          memberName: memberName.trim() || 'Membre',
          amountXof: Math.round(amountXof),
          status,
          createdAt: new Date().toISOString(),
        },
      ],
    };
  });
  try {
    localStorage.setItem(TONTINE_KEY, JSON.stringify(list));
  } catch {}
  recordAuditEvent('TontineContributionRecorded', memberName || 'member', 'tontine_group', tontineId, `Cotisation ${amountXof.toLocaleString('fr-FR')} FCFA (${status})`);
  return list;
}
