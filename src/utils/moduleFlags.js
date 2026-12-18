/* EQUIPMALL V7.2 — Real Modular Feature-Flags Engine */
const STORAGE_KEY = 'eqm_v7_module_flags';

export const MODULE_CATALOG = [
  { key: 'catalog_core', name: 'Catalogue Officiel EQUIPMALL', group: 'Commerce', desc: 'Boutique officielle 4 Divisions · 20 Secteurs · 502 sous-catégories', essential: true, defaultOn: true },
  { key: 'discovery_search', name: 'Recherche unifiée & Filtres cascade', group: 'Commerce', desc: 'Moteur multi-mots produits + nomenclature + local/import', essential: true, defaultOn: true },
  { key: 'marketplace_third_party', name: 'Marketplace Vendeurs Tiers', group: 'Commerce', desc: 'Offres vendeurs vérifiés & Seller Center', essential: false, defaultOn: true },
  { key: 'import_landed_cost', name: 'Import-Export & Coût Rendu UEMOA', group: 'Commerce', desc: 'Devis FOB/CAF, douanes, transit et commandes internationales', essential: false, defaultOn: true },
  { key: 'escrow_mtcn', name: 'Escrow & Contrôle MTCN', group: 'Finance', desc: 'Séquestre paiements et déblocage sur preuve de livraison', essential: false, defaultOn: true },
  { key: 'finance_v6_wallet', name: 'Wallet, Payouts FedaPay & Échéanciers', group: 'Finance', desc: 'Portefeuille vendeur, destinations vérifiées et paiement échelonné', essential: false, defaultOn: true },
  { key: 'kyc_loi_b2b', name: 'Validations KYC / KYB & LOI B2B', group: 'Finance', desc: 'Vérification documentaire fournisseurs et lettres d’intention', essential: false, defaultOn: true },
  { key: 'eco_services', name: 'Marketplace Services Pro', group: 'Écosystème', desc: 'Prestataires techniques, installation, maintenance et transit', essential: false, defaultOn: true },
  { key: 'eco_jobs', name: 'Portail Emplois & Talents', group: 'Écosystème', desc: 'Offres d’emploi techniques, industrielles et commerciales', essential: false, defaultOn: true },
  { key: 'eco_digital', name: 'Digital, Logiciels & SaaS', group: 'Écosystème', desc: 'Produits numériques, licences, formations et outils pro', essential: false, defaultOn: true },
  { key: 'eco_directory', name: 'Annuaire Entreprises & Institutions', group: 'Écosystème', desc: 'Annuaire B2B et 35 institutions de financement (ADTPME, BOAD, BAD…)', essential: false, defaultOn: true },
  { key: 'ads_iab', name: 'Publicités IAB & Campagnes Partenaires', group: 'Croissance', desc: 'Bannières Billboard, Pavés, Native Ads et suivi des impressions', essential: false, defaultOn: true },
  { key: 'social_seo_studio', name: 'Social & SEO Control Center', group: 'Croissance', desc: 'Programmation multi-réseaux et indexation moteurs de recherche', essential: false, defaultOn: true },
  { key: 'connect_r162', name: 'Messagerie & Réseau CONNECT R162', group: 'Social & Réseau', desc: 'Fils de discussion, profils, abonnements et modération', essential: false, defaultOn: true },
  { key: 'ai_assistant', name: 'Assistant & Chat Devis IA', group: 'Intelligence', desc: 'Aide au sourcing, comparaison et pré-remplissage RFQ', essential: false, defaultOn: true },
  { key: 'i18n_12langs', name: 'Moteur 12 Langues & RTL', group: 'International', desc: 'Traduction offline 12 langues dont Arabe et Hébreu (RTL)', essential: true, defaultOn: true },
];

export const ADOPTION_PRESETS = {
  essential: {
    label: 'Mode Essentiel (Léger)',
    desc: 'Idéal pour démarrer vite : Catalogue, Recherche, Devis, 12 Langues.',
    enabled: ['catalog_core', 'discovery_search', 'i18n_12langs'],
  },
  commerce_b2b: {
    label: 'Mode Commerce B2B Pro',
    desc: 'Catalogue + Import UEMOA + Escrow + Finance V6/FedaPay + KYC/LOI.',
    enabled: ['catalog_core', 'discovery_search', 'import_landed_cost', 'escrow_mtcn', 'finance_v6_wallet', 'kyc_loi_b2b', 'i18n_12langs'],
  },
  full_ecosystem: {
    label: 'Mode Écosystème Complet',
    desc: 'Tous les 16 piliers activés (Marketplaces, Services, Emplois, SaaS, Pubs IAB, CONNECT, IA).',
    enabled: MODULE_CATALOG.map((m) => m.key),
  },
};

export function getDefaultFlags() {
  return Object.fromEntries(MODULE_CATALOG.map((m) => [m.key, Boolean(m.defaultOn)]));
}

export function loadModuleFlags() {
  const defaults = getDefaultFlags();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object') return { ...defaults, ...raw };
  } catch (_) {}
  return defaults;
}

export function saveModuleFlags(nextFlags) {
  const clean = { ...getDefaultFlags(), ...nextFlags };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  window.dispatchEvent(new CustomEvent('eqm:flags-changed', { detail: clean }));
  return clean;
}

export function applyPreset(presetKey) {
  const preset = ADOPTION_PRESETS[presetKey];
  if (!preset) return loadModuleFlags();
  const next = Object.fromEntries(
    MODULE_CATALOG.map((m) => [m.key, m.essential || preset.enabled.includes(m.key)])
  );
  return saveModuleFlags(next);
}
