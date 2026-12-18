import React, { useMemo, useState } from 'react';
import { EQM_SYNC_EVENT } from '../../services/transversalEngine.ts';

export const NATIVE_MODULES_50 = [
  {
    "num": 1,
    "code": "M01",
    "name": "Socle central EQUIPMALL",
    "name_en": "EQUIPMALL CORE",
    "group": "Socle commun",
    "description": "Partage des identités, organisations, marchés, catalogue maître, notifications, fichiers, événements et audit.",
    "readiness": "Actif · Production",
    "targetSec": "v9_core_ops",
    "route": ""
  },
  {
    "num": 2,
    "code": "M02",
    "name": "Marchés et géolocalisation",
    "name_en": "Market Engine / Geo",
    "group": "International",
    "description": "Registre des pays, régions, devises, langues, statuts de marché, paiements, fiscalité et zones de livraison.",
    "readiness": "Actif · Production",
    "targetSec": "markets",
    "route": ""
  },
  {
    "num": 3,
    "code": "M03",
    "name": "Identité et organisations",
    "name_en": "Identity & Organization",
    "group": "Identité",
    "description": "Comptes, profils, organisations, filiales, équipes, boutiques, invitations et MFA.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "admins",
    "route": ""
  },
  {
    "num": 4,
    "code": "M04",
    "name": "Administration et autorisations",
    "name_en": "Administration & Permissions",
    "group": "Gouvernance",
    "description": "RBAC/ABAC, périmètres globaux, continentaux, régionaux, pays, divisions et organisations.",
    "readiness": "Actif · Production",
    "targetSec": "v9_cybersec",
    "route": ""
  },
  {
    "num": 5,
    "code": "M05",
    "name": "Catalogue produits et PIM",
    "name_en": "Catalog & PIM",
    "group": "Commerce",
    "description": "Produit maître, SKU, variantes, attributs, compatibilités, documents, médias et validation.",
    "readiness": "Actif · Production",
    "targetSec": "products",
    "route": ""
  },
  {
    "num": 6,
    "code": "M06",
    "name": "Place de marché et parcours acheteur",
    "name_en": "Marketplace & Buyer Journey",
    "group": "Commerce",
    "description": "Recherche, filtres, comparaison, favoris, panier, commande, retours et avis transactionnels.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_core_ops",
    "route": ""
  },
  {
    "num": 7,
    "code": "M07",
    "name": "Espace vendeur",
    "name_en": "Seller Center",
    "group": "Commerce",
    "description": "Onboarding vendeur, KYB, boutique, offres, stocks, commandes, commissions et règlements.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v6_publish",
    "route": ""
  },
  {
    "num": 8,
    "code": "M08",
    "name": "Achats et demandes de devis (RFQ)",
    "name_en": "Procurement Hub / RFQ",
    "group": "Commerce",
    "description": "Demandes de cotation, appels d'offres, spécifications, offres comparées et achats groupés.",
    "readiness": "Actif · Production",
    "targetSec": "orders",
    "route": ""
  },
  {
    "num": 9,
    "code": "M09",
    "name": "CRM et pipeline commercial",
    "name_en": "CRM & Sales Pipeline",
    "group": "Ventes",
    "description": "Prospects, opportunités, responsables, tâches, devis, relances et conversion.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v6_crm_fraud",
    "route": ""
  },
  {
    "num": 10,
    "code": "M10",
    "name": "Documents, lettres d’intention et QR",
    "name_en": "Document Intelligence / LOI / QR",
    "group": "Documents",
    "description": "LOI, RFQ, pro forma, factures, signatures, versions, hash et vérification QR.",
    "readiness": "Actif · Production",
    "targetSec": "kyc",
    "route": ""
  },
  {
    "num": 11,
    "code": "M11",
    "name": "Commandes et paiement",
    "name_en": "Orders & Checkout",
    "group": "Commerce",
    "description": "Panier multi-vendeurs, commandes, sous-commandes, taxes, livraison, paiement et retours.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_disputes_escrow",
    "route": ""
  },
  {
    "num": 12,
    "code": "M12",
    "name": "Finance et gestion des revenus",
    "name_en": "Financial Core / Revenue Engine",
    "group": "Finance",
    "description": "GMV, ventes propres, commissions, honoraires, taxes, remboursements, payouts et rapprochement.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "finance_v6",
    "route": ""
  },
  {
    "num": 13,
    "code": "M13",
    "name": "Orchestration des paiements",
    "name_en": "Payment Orchestration",
    "group": "Finance",
    "description": "Adaptateurs PSP, Mobile Money, cartes, virements, idempotence, webhooks et remboursements.",
    "readiness": "Actif · Production",
    "targetSec": "finance_v6",
    "route": ""
  },
  {
    "num": 14,
    "code": "M14",
    "name": "Portefeuille, épargne, tontines et paiement échelonné",
    "name_en": "Wallet / E-Livret / Tontines / Layaway",
    "group": "Finance",
    "description": "Comptes partenaires, objectifs d'épargne, échéanciers, contributions et relevés.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "finance_v6",
    "route": ""
  },
  {
    "num": 15,
    "code": "M15",
    "name": "Financement et dons",
    "name_en": "Funding & Donations",
    "group": "Financement",
    "description": "Campagnes, bénéficiaires, dons, subventions, sponsoring, jalons et justificatifs.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "finance_v6",
    "route": ""
  },
  {
    "num": 16,
    "code": "M16",
    "name": "Commerce international et import-export",
    "name_en": "Global Trade & Import/Export",
    "group": "Commerce international",
    "description": "Sourcing, Incoterms, inspection, groupage, fret, douane et coût rendu versionné.",
    "readiness": "Actif · Production",
    "targetSec": "pricing",
    "route": ""
  },
  {
    "num": 17,
    "code": "M17",
    "name": "Matériaux et lots de matières premières",
    "name_en": "MATERIALS & Commodity Lots",
    "group": "Matériaux",
    "description": "Lots, origines, grades, quantités, unités, certificats, humidité et traçabilité.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_core_ops",
    "route": ""
  },
  {
    "num": 18,
    "code": "M18",
    "name": "Stocks et gestion d’entrepôt (WMS)",
    "name_en": "Inventory / WMS",
    "group": "Opérations",
    "description": "Entrepôts, emplacements, stocks propres/vendeurs/consignés, lots, séries et mouvements.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "products",
    "route": ""
  },
  {
    "num": 19,
    "code": "M19",
    "name": "Logistique et exécution des commandes",
    "name_en": "Logistics / Fulfillment",
    "group": "Logistique",
    "description": "Transporteurs, tournées, colis, poids/volume, tracking, OTP, preuve et incidents.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "orders",
    "route": ""
  },
  {
    "num": 20,
    "code": "M20",
    "name": "Services, location, maintenance et SAV",
    "name_en": "Services / Rental / Equipment Passport / SAV",
    "group": "Services",
    "description": "Installation, location, maintenance, garanties, interventions, QR et historique d'actif.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "ecosystem",
    "route": ""
  },
  {
    "num": 21,
    "code": "M21",
    "name": "Marché de l’occasion et économie circulaire",
    "name_en": "Circular Market",
    "group": "Économie circulaire",
    "description": "Occasion, reconditionné, inspection, grade, défauts, réparations et recyclage.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "ecosystem",
    "route": ""
  },
  {
    "num": 22,
    "code": "M22",
    "name": "Réseau professionnel et messagerie",
    "name_en": "CONNECT & Messaging",
    "group": "Réseau professionnel",
    "description": "Profils, pages entreprises, publications, groupes, messages, signalements et modération.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "connect",
    "route": ""
  },
  {
    "num": 23,
    "code": "M23",
    "name": "Centre média",
    "name_en": "Media Center",
    "group": "Médias",
    "description": "Bibliothèque, droits, formats, variantes, stockage, CDN et confidentialité.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_ai_media",
    "route": ""
  },
  {
    "num": 24,
    "code": "M24",
    "name": "Publicité et annonces",
    "name_en": "ADS / Advertising",
    "group": "Croissance",
    "description": "Campagnes, objectifs, budgets, audiences, créations, impressions, clics et conversions.",
    "readiness": "Actif · Production",
    "targetSec": "v9_publications_ads",
    "route": ""
  },
  {
    "num": 25,
    "code": "M25",
    "name": "Référencement et croissance (SEO)",
    "name_en": "SEO / Growth / Google",
    "group": "Croissance",
    "description": "Sitemaps, pages, indexation, Merchant Center, Analytics, Tag Manager et conversions.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "seo",
    "route": ""
  },
  {
    "num": 26,
    "code": "M26",
    "name": "Affiliation et réseau de revendeurs",
    "name_en": "EARN / Affiliate / E-vendors",
    "group": "Croissance",
    "description": "Liens, QR, attribution, leads, ventes, commissions, retours et reversements.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v6_partners_subs",
    "route": ""
  },
  {
    "num": 27,
    "code": "M27",
    "name": "Solutions SaaS EQUIPMALL Business",
    "name_en": "EQUIPMALL BUSINESS SaaS",
    "group": "SaaS",
    "description": "Tenants, plans, utilisateurs, quotas, achats, ventes, stocks, factures et renouvellements.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v6_partners_subs",
    "route": ""
  },
  {
    "num": 28,
    "code": "M28",
    "name": "Intelligence artificielle et assistants",
    "name_en": "AI Gateway & Copilots",
    "group": "Intelligence artificielle",
    "description": "Modèles, tâches, sources, permissions, crédits, coûts, validation humaine et journal.",
    "readiness": "Actif · Production",
    "targetSec": "v9_ai_media",
    "route": ""
  },
  {
    "num": 29,
    "code": "M29",
    "name": "Intelligence documentaire",
    "name_en": "Document Intelligence",
    "group": "Documents",
    "description": "OCR, extraction de PDF/images, champs incertains, validation humaine et archivage.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "kyc",
    "route": ""
  },
  {
    "num": 30,
    "code": "M30",
    "name": "Intelligence de marché, enquêtes et conseil",
    "name_en": "Market Intelligence / Survey / Consulting",
    "group": "Intelligence",
    "description": "Sources, échantillons, questionnaires, méthodes, études, conseil et livrables.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "bi",
    "route": ""
  },
  {
    "num": 31,
    "code": "M31",
    "name": "Laboratoire 3D et réalité augmentée",
    "name_en": "3D & AR Lab",
    "group": "Innovation",
    "description": "Modèles 3D, variantes, dimensions, compatibilité mobile et aperçu AR.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_ai_media",
    "route": ""
  },
  {
    "num": 32,
    "code": "M32",
    "name": "Académie EQUIPMALL",
    "name_en": "EQUIPMALL Academy",
    "group": "Formation",
    "description": "Cours, modules, formateurs, sessions, prérequis, évaluations et attestations.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "ecosystem",
    "route": ""
  },
  {
    "num": 33,
    "code": "M33",
    "name": "Espace partenaires et développeurs",
    "name_en": "Partner Center / Developer Center",
    "group": "Partenaires",
    "description": "Onboarding, contrats, sandbox, API, scopes, quotas, webhooks, incidents et SLA.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v9_devops",
    "route": ""
  },
  {
    "num": 34,
    "code": "M34",
    "name": "Gestion de contenu, assistance et modération",
    "name_en": "CMS / Support / Moderation",
    "group": "Contenus & support",
    "description": "Pages, menus, FAQ, tickets, SLA, affectations, modération et recours.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "v6_cms_theme",
    "route": ""
  },
  {
    "num": 35,
    "code": "M35",
    "name": "Intelligence décisionnelle et gestion des revenus",
    "name_en": "BI / Revenue Management",
    "group": "Pilotage financier",
    "description": "KPI, formules, sources, périodes, devises, budgets, commissions et exports.",
    "readiness": "Actif · Opérationnel",
    "targetSec": "bi",
    "route": ""
  },
  {
    "num": 36,
    "code": "M36",
    "name": "Escrow Multi-Paliers & Protection Acheteur",
    "name_en": "Escrow Multi-Paliers & Protection Acheteur",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M36) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "v9_disputes_escrow",
    "route": "#/module/M36"
  },
  {
    "num": 37,
    "code": "M37",
    "name": "Groupage & Consolidation Conteneur",
    "name_en": "Groupage & Consolidation Conteneur",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M37) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "pricing",
    "route": "#/module/M37"
  },
  {
    "num": 38,
    "code": "M38",
    "name": "B2G & Marchés Publics / Appels d’Offres",
    "name_en": "B2G & Marchés Publics / Appels d’Offres",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M38) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "orders",
    "route": "#/module/M38"
  },
  {
    "num": 39,
    "code": "M39",
    "name": "Inspection Qualité Terrain & KYC Usine",
    "name_en": "Inspection Qualité Terrain & KYC Usine",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M39) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "kyc",
    "route": "#/module/M39"
  },
  {
    "num": 40,
    "code": "M40",
    "name": "Copilote IA Hors-Ligne & Devis Proforma",
    "name_en": "Copilote IA Hors-Ligne & Devis Proforma",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M40) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "v9_ai_media",
    "route": "#/module/M40"
  },
  {
    "num": 41,
    "code": "M41",
    "name": "Social Commerce & Sync Meta / Google",
    "name_en": "Social Commerce & Sync Meta / Google",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M41) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "seo",
    "route": "#/module/M41"
  },
  {
    "num": 42,
    "code": "M42",
    "name": "Recommandation IA par Centres d’Intérêt",
    "name_en": "Recommandation IA par Centres d’Intérêt",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M42) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "v9_ai_media",
    "route": "#/module/M42"
  },
  {
    "num": 43,
    "code": "M43",
    "name": "Comptabilité SYSCOHADA & Revenus Divers",
    "name_en": "Comptabilité SYSCOHADA & Revenus Divers",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M43) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "finance_v6",
    "route": "#/module/M43"
  },
  {
    "num": 44,
    "code": "M44",
    "name": "Mode PWA Hors-Ligne & Passerelle WhatsApp/USSD",
    "name_en": "Mode PWA Hors-Ligne & Passerelle WhatsApp/USSD",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M44) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "v9_integrations_pro",
    "route": "#/module/M44"
  },
  {
    "num": 45,
    "code": "M45",
    "name": "Trust Score & Passeport Anti-Contrefaçon QR",
    "name_en": "Trust Score & Passeport Anti-Contrefaçon QR",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M45) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "v9_cybersec",
    "route": "#/module/M45"
  },
  {
    "num": 46,
    "code": "M46",
    "name": "Enchères Inversées B2B/B2G & Achats Groupés",
    "name_en": "Enchères Inversées B2B/B2G & Achats Groupés",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M46) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "orders",
    "route": "#/module/M46"
  },
  {
    "num": 47,
    "code": "M47",
    "name": "Micro-Crédit Équipement, BNPL & Assurance Cargo",
    "name_en": "Micro-Crédit Équipement, BNPL & Assurance Cargo",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M47) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "finance_v6",
    "route": "#/module/M47"
  },
  {
    "num": 48,
    "code": "M48",
    "name": "Douanes, Codes SH (HS) & Conformité Export",
    "name_en": "Douanes, Codes SH (HS) & Conformité Export",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M48) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "pricing",
    "route": "#/module/M48"
  },
  {
    "num": 49,
    "code": "M49",
    "name": "Signature Électronique & Coffre-Fort Contrats",
    "name_en": "Signature Électronique & Coffre-Fort Contrats",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M49) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "kyc",
    "route": "#/module/M49"
  },
  {
    "num": 50,
    "code": "M50",
    "name": "Centre d’Expansion Mondiale & Hubs Régionaux",
    "name_en": "Centre d’Expansion Mondiale & Hubs Régionaux",
    "group": "Modules Avancés V6/V8",
    "description": "Module natif EQUIPMALL (#/module/M50) — pilotable en direct.",
    "readiness": 100,
    "targetSec": "markets",
    "route": "#/module/M50"
  }
];

const STORAGE_KEY = 'eqm_v9_native_50_modules_state';

export function loadNative50State() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  const defaults = {};
  NATIVE_MODULES_50.forEach((m) => {
    defaults[m.code] = true;
  });
  return defaults;
}

export function saveNative50State(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(EQM_SYNC_EVENT, { detail: { type: 'native50' } }));
  } catch {}
}

export default function AdminEcosystem50Modules({ onNavigateSec, addLog, moduleState, setModuleState }) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const groups = useMemo(() => {
    const set = new Set(NATIVE_MODULES_50.map((m) => m.group));
    return ['ALL', ...Array.from(set)];
  }, []);

  const activeCount = useMemo(
    () => NATIVE_MODULES_50.filter((m) => moduleState[m.code] !== false).length,
    [moduleState]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NATIVE_MODULES_50.filter((m) => {
      const isOn = moduleState[m.code] !== false;
      if (statusFilter === 'ON' && !isOn) return false;
      if (statusFilter === 'OFF' && isOn) return false;
      if (groupFilter !== 'ALL' && m.group !== groupFilter) return false;
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        (m.name_en || '').toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    });
  }, [search, groupFilter, statusFilter, moduleState]);

  const toggleOne = (m) => {
    const isOn = moduleState[m.code] !== false;
    const next = { ...moduleState, [m.code]: !isOn };
    setModuleState(next);
    saveNative50State(next);
    addLog?.(`Module natif ${m.code} (${m.name}) -> ${!isOn ? 'ACTIF' : 'EN VEILLE'}`);
  };

  const setAll = (val) => {
    const next = {};
    NATIVE_MODULES_50.forEach((m) => {
      next[m.code] = val;
    });
    setModuleState(next);
    saveNative50State(next);
    addLog?.(`Tous les 50 modules natifs basculés sur ${val ? 'ACTIF (50/50)' : 'EN VEILLE (0/50)'}`);
  };

  return (
    <div style={{ color: '#0f172a' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #130d2e 0%, #3b0764 55%, #5b21b6 100%)',
          color: '#fff',
          borderRadius: 16,
          padding: 16,
          marginBottom: 14,
        }}
      >
        <div style={{ fontSize: 10.5, fontWeight: 800, color: '#fdba74', letterSpacing: 0.8, textTransform: 'uppercase' }}>
          ARCHITECTURE NATIVE EQUIPMALL V5 · V6 · V8 · V9
        </div>
        <h2 style={{ margin: '4px 0 6px', fontSize: 19, fontWeight: 900, color: '#fff' }}>
          🧩 Registre Complet des 50 Modules Natifs ({activeCount}/50 actifs)
        </h2>
        <div style={{ fontSize: 12.5, color: '#e2e8f0', lineHeight: 1.45 }}>
          Tous les 50 modules historiques de l’écosystème EQUIPMALL (M01 à M50) sont restaurés, pilotables en 1 clic et reliés directement à leurs consoles opérationnelles.
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          <button
            type="button"
            onClick={() => setAll(true)}
            style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
          >
            ✅ Activer les 50/50
          </button>
          <button
            type="button"
            onClick={() => { setSearch(''); setGroupFilter('ALL'); setStatusFilter('ALL'); }}
            style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid rgba(255,255,255,.28)', background: 'rgba(255,255,255,.12)', color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
          >
            🔄 Tout afficher (50)
          </button>
        </div>
      </div>

      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: 12,
          marginBottom: 12,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 8,
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un module (M01..M50, Escrow, KYC, IA...)"
          style={{
            padding: '8px 10px',
            borderRadius: 9,
            border: '1px solid #cbd5e1',
            fontSize: 13,
            color: '#0f172a',
            background: '#fff',
            width: '100%',
            boxSizing: 'border-box',
          }}
        />
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          style={{
            padding: '8px 10px',
            borderRadius: 9,
            border: '1px solid #cbd5e1',
            fontSize: 13,
            color: '#0f172a',
            background: '#fff',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {groups.map((g) => (
            <option key={g} value={g}>
              {g === 'ALL' ? 'Tous les pôles (50 modules)' : g}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '8px 10px',
            borderRadius: 9,
            border: '1px solid #cbd5e1',
            fontSize: 13,
            color: '#0f172a',
            background: '#fff',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <option value="ALL">Statut : Tous ({NATIVE_MODULES_50.length})</option>
          <option value="ON">Actifs uniquement ({activeCount})</option>
          <option value="OFF">En veille uniquement ({NATIVE_MODULES_50.length - activeCount})</option>
        </select>
      </div>

      <div style={{ fontSize: 12, color: '#475569', fontWeight: 700, marginBottom: 8 }}>
        Affichage : {filtered.length} / 50 modules natifs
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 10 }}>
        {filtered.map((m) => {
          const isOn = moduleState[m.code] !== false;
          return (
            <div
              key={m.code}
              style={{
                background: isOn ? '#ffffff' : '#f8fafc',
                border: isOn ? '1px solid #ddd6fe' : '1px solid #e2e8f0',
                borderRadius: 13,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                color: '#0f172a',
                boxShadow: isOn ? '0 2px 8px rgba(91,33,182,0.06)' : 'none',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 10.5,
                      fontWeight: 900,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: isOn ? '#ede9fe' : '#e2e8f0',
                      color: isOn ? '#5b21b6' : '#475569',
                    }}
                  >
                    {m.code} · {m.group}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleOne(m)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: 'none',
                      background: isOn ? '#16a34a' : '#94a3b8',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {isOn ? 'ACTIF' : 'OFF'}
                  </button>
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 900, color: '#0f172a', lineHeight: 1.3 }}>
                  {m.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4, lineHeight: 1.4 }}>
                  {m.description}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#047857' }}>
                  ● {typeof m.readiness === 'number' ? `Prêt ${m.readiness}%` : m.readiness}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateSec?.(m.targetSec)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 8,
                    border: '1px solid #c4b5fd',
                    background: '#f5f3ff',
                    color: '#5b21b6',
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Ouvrir l’outil →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
