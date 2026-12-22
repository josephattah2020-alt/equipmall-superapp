import { loadPlatformConfig } from './platformConfigEngine';
/**
 * EQUIPMALL V9.17 — Moteur d'Abonnements SaaS, Facturation OHADA & Contrôle Automatique d'Accès (Feature Gating)
 * Gère les 4 niveaux (Gratuit, Starter Pro, Business Gold, Enterprise), le boost de visibilité recherche/SEO/social,
 * la facturation Mobile Money / Carte / Virement et le verrouillage automatique des fonctions avancées.
 */

export type SubscriptionPlanId = 'free' | 'starter_pro' | 'business_gold' | 'enterprise';

export type GatedFeatureKey =
  | 'verifiedBadge'
  | 'proformaInvoicing'
  | 'rfqPriorityAlerts'
  | 'seoPriorityIndex'
  | 'socialAutoSyndication'
  | 'daoPriorityAccess'
  | 'advancedAnalytics'
  | 'apiErpSync'
  | 'unlimitedListings';

export interface SubscriptionPlanSpec {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  badge: string;
  accentColor: string;
  monthlyXof: number;
  annualXof: number;
  maxListings: number; // -1 = illimité
  maxDailyChats: number; // -1 = illimité
  searchBoostMultiplier: number; // 1, 2, 5, 10
  seoIndexPriority: string;
  socialDiffusionLabel: string;
  recommended?: boolean;
  features: Record<GatedFeatureKey, boolean>;
  highlights: string[];
}

export interface ActiveSubscriptionState {
  planId: SubscriptionPlanId;
  billingCycle: 'monthly' | 'annual';
  status: 'active' | 'pending_payment' | 'cancelled';
  startedAt: string;
  renewsAt: string;
  paymentMethod: string;
  companyName?: string;
  nif?: string;
}

export interface SubscriptionInvoice {
  invoiceNumber: string;
  planId: SubscriptionPlanId;
  planName: string;
  billingCycle: 'monthly' | 'annual';
  amountXof: number;
  paymentMethod: string;
  companyName: string;
  nif: string;
  issuedAt: string;
  status: 'PAYÉE' | 'EN ATTENTE';
}

export const SUBSCRIPTION_STATE_KEY = 'eqm_v9_17_subscription_state';
export const SUBSCRIPTION_INVOICES_KEY = 'eqm_v9_17_subscription_invoices';

export const SUBSCRIPTION_PLANS: SubscriptionPlanSpec[] = [
  {
    id: 'free',
    name: 'Gratuit Découverte',
    tagline: 'Explorer les 10 marketplaces et tester vos premières annonces',
    badge: 'STANDARD ×1',
    accentColor: '#64748b',
    monthlyXof: 0,
    annualXof: 0,
    maxListings: 3,
    maxDailyChats: 5,
    searchBoostMultiplier: 1,
    seoIndexPriority: 'Indexation standard',
    socialDiffusionLabel: 'Non inclus (verrouillé)',
    features: {
      verifiedBadge: false,
      proformaInvoicing: false,
      rfqPriorityAlerts: false,
      seoPriorityIndex: false,
      socialAutoSyndication: false,
      daoPriorityAccess: false,
      advancedAnalytics: false,
      apiErpSync: false,
      unlimitedListings: false,
    },
    highlights: [
      'Accès consultation aux 10 marketplaces',
      'Jusqu’à 3 publications actives',
      '5 discussions fournisseur / jour',
      'Positionnement recherche standard (×1)',
    ],
  },
  {
    id: 'starter_pro',
    name: 'Starter Pro',
    tagline: 'Pour commerçants, prestataires et PME en croissance',
    badge: 'BOOST ×2',
    accentColor: '#4f46e5',
    monthlyXof: 15000,
    annualXof: 150000,
    maxListings: 30,
    maxDailyChats: -1,
    searchBoostMultiplier: 2,
    seoIndexPriority: 'SEO enrichi + Sitemap',
    socialDiffusionLabel: 'Partage manuel uniquement',
    features: {
      verifiedBadge: true,
      proformaInvoicing: true,
      rfqPriorityAlerts: true,
      seoPriorityIndex: false,
      socialAutoSyndication: false,
      daoPriorityAccess: false,
      advancedAnalytics: false,
      apiErpSync: false,
      unlimitedListings: false,
    },
    highlights: [
      'Jusqu’à 30 publications multi-marketplaces',
      'Badge Vendeur / Prestataire Vérifié',
      'Messagerie multi-fournisseurs illimitée',
      'Positionnement recherche ×2 + Factures Proforma',
    ],
  },
  {
    id: 'business_gold',
    name: 'Business Gold',
    tagline: 'Visibilité maximale, SEO prioritaire & diffusion automatique réseaux sociaux',
    badge: 'GOLD ×5 · RECOMMANDÉ',
    accentColor: '#ea580c',
    monthlyXof: 45000,
    annualXof: 450000,
    maxListings: -1,
    maxDailyChats: -1,
    searchBoostMultiplier: 5,
    seoIndexPriority: 'Top Google Schema.org + Open Graph',
    socialDiffusionLabel: 'Auto-diffusion FB, X, TikTok, LinkedIn',
    recommended: true,
    features: {
      verifiedBadge: true,
      proformaInvoicing: true,
      rfqPriorityAlerts: true,
      seoPriorityIndex: true,
      socialAutoSyndication: true,
      daoPriorityAccess: true,
      advancedAnalytics: true,
      apiErpSync: false,
      unlimitedListings: true,
    },
    highlights: [
      'Publications illimitées sur les 10 marketplaces',
      'Boost Barre de Recherche & SEO Google ×5',
      'Diffusion auto Facebook, X, TikTok, LinkedIn & WhatsApp',
      'Accès prioritaire Projets & Appels d’offres (DAO) + Analytics',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise & Institution',
    tagline: 'Grandes entreprises, industriels, importateurs & institutions',
    badge: 'VEDETTE ×10 · VIP',
    accentColor: '#5b21b6',
    monthlyXof: 120000,
    annualXof: 1200000,
    maxListings: -1,
    maxDailyChats: -1,
    searchBoostMultiplier: 10,
    seoIndexPriority: 'Vedette Google + Campagnes Sponsorisées',
    socialDiffusionLabel: 'Diffusion illimitée + Campagnes VIP',
    features: {
      verifiedBadge: true,
      proformaInvoicing: true,
      rfqPriorityAlerts: true,
      seoPriorityIndex: true,
      socialAutoSyndication: true,
      daoPriorityAccess: true,
      advancedAnalytics: true,
      apiErpSync: true,
      unlimitedListings: true,
    },
    highlights: [
      'Boost Recherche & Sponsoring Vedette ×10 (Top 1)',
      'Certification Fournisseur Gold / Institutionnel',
      'Synchronisation API / ERP OHADA + Multi-comptes équipe',
      'Diffusion sociale illimitée + Account Manager dédié',
    ],
  },
];

export const FEATURE_LABELS: Record<GatedFeatureKey, { title: string; desc: string; minPlan: SubscriptionPlanId }> = {
  verifiedBadge: {
    title: 'Badge Vérifié & Crédibilité B2B',
    desc: 'Affichez le badge officiel Vérifié sur toutes vos publications pour augmenter vos conversions.',
    minPlan: 'starter_pro',
  },
  proformaInvoicing: {
    title: 'Facturation Proforma & OHADA Automatisée',
    desc: 'Générez des factures proforma et certificats de commande prêts à imprimer en 1 clic.',
    minPlan: 'starter_pro',
  },
  rfqPriorityAlerts: {
    title: 'Alertes Devis & Demandes RFQ en Temps Réel',
    desc: 'Recevez instantanément les demandes de cotation des acheteurs professionnels.',
    minPlan: 'starter_pro',
  },
  seoPriorityIndex: {
    title: 'Boost Recherche Interne & SEO Google ×5 / ×10',
    desc: 'Remontez en tête de la barre de recherche EQUIPMALL et des moteurs de recherche (Google/Bing).',
    minPlan: 'business_gold',
  },
  socialAutoSyndication: {
    title: 'Diffusion Automatique Réseaux Sociaux (Facebook, X, TikTok, LinkedIn)',
    desc: 'Publiez automatiquement vos annonces et offres avec cartes Open Graph et hashtags optimisés comme Alibaba.',
    minPlan: 'business_gold',
  },
  daoPriorityAccess: {
    title: 'Accès Prioritaire Projets & Appels d’Offres (DAO)',
    desc: 'Soumissionnez en priorité aux marchés B2B/B2G, projets clé en main et consultations privées.',
    minPlan: 'business_gold',
  },
  advancedAnalytics: {
    title: 'Statistiques Avancées & Tableau de Bord ROI',
    desc: 'Suivez les impressions, clics, prospects qualifiés et performances par marketplace.',
    minPlan: 'business_gold',
  },
  apiErpSync: {
    title: 'API Catalogue, Synchronisation ERP & Multi-comptes',
    desc: 'Connectez votre stock ERP en temps réel et gérez plusieurs collaborateurs commerciaux.',
    minPlan: 'enterprise',
  },
  unlimitedListings: {
    title: 'Publications Illimitées sur les 10 Marketplaces',
    desc: 'Publiez sans plafond dans Produits, Machines, Matériaux, Pièces, Services, Location, Fret, Projets, Emplois et SaaS.',
    minPlan: 'business_gold',
  },
};

export function getEffectiveSubscriptionPlans(): SubscriptionPlanSpec[] {
  const cfg = loadPlatformConfig();
  const overrides = cfg.planOverrides || {};
  return SUBSCRIPTION_PLANS.map((plan) => {
    const ov = overrides[plan.id];
    if (!ov) return plan;
    return {
      ...plan,
      monthlyXof: typeof ov.monthlyXof === 'number' ? ov.monthlyXof : plan.monthlyXof,
      annualXof: typeof ov.annualXof === 'number' ? ov.annualXof : plan.annualXof,
      maxListings: typeof ov.maxListings === 'number' ? ov.maxListings : plan.maxListings,
      maxDailyChats: typeof ov.maxDailyChats === 'number' ? ov.maxDailyChats : plan.maxDailyChats,
      searchBoostMultiplier: typeof ov.searchBoostMultiplier === 'number' ? ov.searchBoostMultiplier : plan.searchBoostMultiplier,
      features: { ...plan.features, ...(ov.features || {}) },
    };
  });
}

export function getPlanSpec(planId: SubscriptionPlanId): SubscriptionPlanSpec {
  const effective = getEffectiveSubscriptionPlans();
  return effective.find((p) => p.id === planId) || effective[0];
}

export function loadActiveSubscription(): ActiveSubscriptionState {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.planId) return parsed;
    }
  } catch {}
  return {
    planId: 'free',
    billingCycle: 'monthly',
    status: 'active',
    startedAt: new Date().toISOString(),
    renewsAt: '',
    paymentMethod: 'Gratuit',
  };
}

export function canAccessFeature(featureKey: GatedFeatureKey): {
  allowed: boolean;
  currentPlan: SubscriptionPlanSpec;
  requiredPlan: SubscriptionPlanSpec;
  featureInfo: { title: string; desc: string; minPlan: SubscriptionPlanId };
} {
  const active = loadActiveSubscription();
  const currentPlan = getPlanSpec(active.status === 'active' ? active.planId : 'free');
  const featureInfo = FEATURE_LABELS[featureKey];
  const requiredPlan = getPlanSpec(featureInfo.minPlan);
  const allowed = Boolean(currentPlan.features[featureKey]);
  return { allowed, currentPlan, requiredPlan, featureInfo };
}

export function loadSubscriptionInvoices(): SubscriptionInvoice[] {
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_INVOICES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function activateSubscriptionPlan(params: {
  planId: SubscriptionPlanId;
  billingCycle: 'monthly' | 'annual';
  paymentMethod: string;
  companyName?: string;
  nif?: string;
}): { subscription: ActiveSubscriptionState; invoice: SubscriptionInvoice | null } {
  const spec = getPlanSpec(params.planId);
  const now = new Date();
  const renews = new Date(now);
  renews.setDate(renews.getDate() + (params.billingCycle === 'annual' ? 365 : 30));

  // V12.16 P0 (Spec Ch. 9.5 & 10) : Aucun abonnement payant n'est activé ni marqué PAYÉ côté navigateur.
  // Seule la confirmation serveur d'un prestataire de paiement (PayGate / FedaPay) autorise le passage à 'active' / 'PAYÉE'.
  const amount = params.billingCycle === 'annual' ? spec.annualXof : spec.monthlyXof;
  const isPaidPlan = amount > 0 && spec.id !== 'free';

  const subscription: ActiveSubscriptionState = {
    planId: spec.id,
    billingCycle: params.billingCycle,
    status: isPaidPlan ? 'pending_payment' : 'active',
    startedAt: now.toISOString(),
    renewsAt: spec.id === 'free' ? '' : renews.toISOString(),
    paymentMethod: params.paymentMethod || 'Mobile Money',
    companyName: params.companyName || 'Compte EQUIPMALL Pro',
    nif: params.nif || 'Non renseigné',
  };

  try {
    localStorage.setItem(SUBSCRIPTION_STATE_KEY, JSON.stringify(subscription));
  } catch {}

  let invoice: SubscriptionInvoice | null = null;
  if (isPaidPlan) {
    const existing = loadSubscriptionInvoices();
    const seq = String(existing.length + 1).padStart(4, '0');
    invoice = {
      invoiceNumber: `EQM-SUB-${now.getFullYear()}-${seq}`,
      planId: spec.id,
      planName: spec.name,
      billingCycle: params.billingCycle,
      amountXof: amount,
      paymentMethod: params.paymentMethod,
      companyName: params.companyName || 'Client EQUIPMALL',
      nif: params.nif || 'Non renseigné',
      issuedAt: now.toISOString(),
      status: 'EN ATTENTE',
    };
    try {
      localStorage.setItem(SUBSCRIPTION_INVOICES_KEY, JSON.stringify([invoice, ...existing]));
    } catch {}
  }

  try {
    window.dispatchEvent(new Event('eqm-v9-sync'));
  } catch {}

  return { subscription, invoice };
}

export function computeListingVisibilityScore(prod: any, activePlanId?: SubscriptionPlanId): {
  score: number;
  tierBadge: string | null;
  tierColor: string | null;
} {
  const explicitTier = (prod?.sellerPlanId || prod?.subscriptionTier) as SubscriptionPlanId | undefined;
  const seller = String(prod?.offers?.[0]?.sellerName || prod?.seller || '').toLowerCase();
  let tier: SubscriptionPlanId = explicitTier || 'free';
  if (!explicitTier) {
    if (seller.includes('equipmall') || seller.includes('horizonxpert')) {
      tier = activePlanId === 'enterprise' ? 'enterprise' : 'business_gold';
    } else if (prod?.isAdminPreset || prod?.contentOrigin === 'admin_seed') {
      tier = 'free';
    }
  }
  const spec = getPlanSpec(tier);
  const boost = spec.searchBoostMultiplier;
  if (tier === 'enterprise') return { score: boost * 100, tierBadge: '👑 Vedette ×10', tierColor: '#5b21b6' };
  if (tier === 'business_gold') return { score: boost * 100, tierBadge: '⭐ Gold ×5', tierColor: '#ea580c' };
  if (tier === 'starter_pro') return { score: boost * 100, tierBadge: '⚡ Pro ×2', tierColor: '#4f46e5' };
  return { score: 100, tierBadge: null, tierColor: null };
}

export function printSubscriptionInvoice(inv: SubscriptionInvoice): void {
  const w = window.open('', '_blank', 'width=760,height=900');
  if (!w) return;
  const dateStr = new Date(inv.issuedAt).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${inv.invoiceNumber}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;padding:32px;max-width:720px;margin:0 auto;}
    .top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #5b21b6;padding-bottom:16px;margin-bottom:20px;}
    .brand{font-size:22px;font-weight:900;color:#130d2e;} .sub{font-size:12px;color:#475569;margin-top:4px;}
    .badge{background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-weight:800;font-size:12px;display:inline-block;}
    table{width:100%;border-collapse:collapse;margin-top:18px;} th,td{border:1px solid #e2e8f0;padding:10px;text-align:left;font-size:13px;}
    th{background:#f8fafc;} .total{font-size:18px;font-weight:900;color:#5b21b6;text-align:right;margin-top:16px;}
    .foot{margin-top:32px;font-size:11px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:12px;}
  </style></head><body>
  <div class="top">
    <div>
      <div class="brand">EQUIPMALL — HORIZONXPERT ECOSYSTEM</div>
      <div class="sub">RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014</div>
      <div class="sub">Lomé, Togo · +228 92 36 67 89 / +223 70 07 75 81 · horizonxpert1@gmail.com</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:16px;font-weight:900;">FACTURE ${inv.invoiceNumber}</div>
      <div class="sub">Date : ${dateStr}</div>
      <div style="margin-top:6px;"><span class="badge">${inv.status}</span></div>
    </div>
  </div>
  <div style="font-size:13px;line-height:1.6;">
    <strong>Client :</strong> ${inv.companyName}<br/>
    <strong>NIF / ID Fiscal :</strong> ${inv.nif}<br/>
    <strong>Mode de règlement :</strong> ${inv.paymentMethod}
  </div>
  <table>
    <thead><tr><th>Désignation Abonnement SaaS</th><th>Période</th><th>Montant TTC</th></tr></thead>
    <tbody><tr>
      <td><strong>Abonnement EQUIPMALL ${inv.planName}</strong><br/><span style="font-size:11px;color:#475569;">Accès fonctionnalités Pro, Boost visibilité SEO & outils marketplaces</span></td>
      <td>${inv.billingCycle === 'annual' ? 'Annuel (12 mois)' : 'Mensuel (30 jours)'}</td>
      <td><strong>${inv.amountXof.toLocaleString('fr-FR')} FCFA</strong></td>
    </tr></tbody>
  </table>
  <div class="total">TOTAL PAYÉ : ${inv.amountXof.toLocaleString('fr-FR')} FCFA</div>
  <div class="foot">Document comptable généré automatiquement par la plateforme EQUIPMALL (HorizonXpert). Valable pour comptabilité OHADA.</div>
  <script>window.onload=function(){window.print();}</script></body></html>`);
  w.document.close();
}

export const activateSubscription = activateSubscriptionPlan;
