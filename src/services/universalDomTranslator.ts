/**
 * EQUIPMALL V11.1 — Moteur de Traduction Universelle Live DOM (12+ Langues & EULE)
 * Traduit 100 % du contenu visible de tout l'écosystème (Abonnements, e-Livret & Wallet,
 * Annuaire Pages Jaunes, Espace Vendeur, Portail Livreur POD, IA Photo/Voix, 10 Marketplaces,
 * Partenaires, Modales & Administration) sans modifier la structure React.
 *
 * Architecture 2 couches :
 *  1. Dictionnaire instantané hors-ligne (0 ms) pour toute l'interface EQUIPMALL V7–V11.
 *  2. Traduction dynamique batchée + cache persistant localStorage pour toutes les annonces,
 *     descriptions longues et contenus ajoutés par les vendeurs ou l'Admin.
 */

const CACHE_STORAGE_KEY = 'eqm_v11_universal_i18n_cache';
const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur']);

// Mémorise le texte source exact de chaque nœud DOM pour restaurer FR proprement
const originalTextMap = new WeakMap<Node, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
const lastTranslatedTextMap = new WeakMap<Node, string>();
const lastTranslatedAttrMap = new WeakMap<Element, Record<string, string>>();
let hasTranslatedAwayFromFr = false;

// Dictionnaire instantané hors-ligne EN (et expressions clés multi-langues)
const INSTANT_EN: Record<string, string> = {
  // Navigation & Barre haute / basse
  'Accueil': 'Home',
  'Marchés': 'Markets',
  'Annuaire': 'Directory',
  'e-Livret': 'e-Savings',
  'Compte': 'Account',
  'Chat Live': 'Live Chat',
  'Ouvrir Admin': 'Open Admin',
  'Administration EQUIPMALL': 'EQUIPMALL Administration',
  'Retour': 'Back',
  '← Retour': '← Back',
  '← Retour à l’Annuaire': '← Back to Directory',
  'Fermer': 'Close',
  'Annuler': 'Cancel',
  'Enregistrer': 'Save',
  'Modifier': 'Edit',
  'Supprimer': 'Delete',
  'Rechercher': 'Search',
  'Détails →': 'Details →',
  'Copier le lien': 'Copy link',
  '🔗 Copier le lien': '🔗 Copy link',
  '🔗 Copier le lien de la fiche': '🔗 Copy listing link',
  '✅ Lien copié !': '✅ Link copied!',
  '✅ Lien fiche copié !': '✅ Listing link copied!',

  // Abonnements & Facturation SaaS
  'EQUIPMALL PRO & FACTURATION SAAS · CONTRÔLE AUTOMATIQUE D’ACCÈS': 'EQUIPMALL PRO & SAAS BILLING · AUTOMATIC ACCESS CONTROL',
  'EQUIPMALL PRO & FACTURATION SAAS · CONTRÔLE AUTOMATIQUE D\'ACCÈS': 'EQUIPMALL PRO & SAAS BILLING · AUTOMATIC ACCESS CONTROL',
  'Formule active :': 'Active Plan:',
  'Gratuit Découverte': 'Free Starter',
  'Gratuit': 'Free',
  'Starter Pro': 'Starter Pro',
  'Business Gold': 'Business Gold',
  'Enterprise': 'Enterprise',
  'Mensuel': 'Monthly',
  'Annuel (-17 %)': 'Annual (-17%)',
  '✓ ACTIF': '✓ ACTIVE',
  'ACTIF': 'ACTIVE',
  'STANDARD ×1': 'STANDARD ×1',
  'Boost Recherche :': 'Search Boost:',
  'Indexation standard': 'Standard indexing',
  'Non inclus (verrouillé)': 'Not included (locked)',
  'Réseaux Sociaux :': 'Social Media:',
  'Souscrire maintenant': 'Subscribe now',
  'Passer à ce forfait': 'Upgrade to this plan',
  'Forfait actuel': 'Current plan',
  'Factures OHADA': 'OHADA Invoices',
  'Imprimer la facture': 'Print invoice',
  'Explorer les 10 marketplaces et tester vos premières annonces': 'Explore the 10 marketplaces and test your first listings',

  // Compte, Espace Vendeur & Portail Livreur POD
  '🏪 Mon Espace Vendeur': '🏪 My Seller Space',
  '💳 Abonnements & Facturation': '💳 Subscriptions & Billing',
  '🚚 Portail Livreur POD': '🚚 Driver POD Portal',
  '⚙️ Centre Compte & Audit': '⚙️ Account & Audit Center',
  'Créez votre Espace Pro pour publier sur les 10 Marketplaces': 'Create your Pro Space to publish on all 10 Marketplaces',
  '🔐 Inscription / Connexion Espace Pro': '🔐 Pro Space Sign Up / Sign In',
  '🚀 Ouvrir mon Espace Vendeur': '🚀 Open My Seller Space',
  'Déconnexion': 'Sign Out',
  'Annonces actives': 'Active Listings',
  'Boost SEO & Recherche': 'SEO & Search Boost',
  'Devis RFQ reçus': 'Received RFQ Quotes',
  '➕ Publier dans une Marketplace': '➕ Publish in a Marketplace',
  'Nouvelle Publication synchronisée (Nomenclature Officielle)': 'New Synced Listing (Official Nomenclature)',
  'Marketplace cible *': 'Target Marketplace *',
  'Division Nomenclature Officielle *': 'Official Nomenclature Division *',
  'Sous-secteur / Famille': 'Sub-sector / Family',
  'Titre exact de l’annonce *': 'Exact listing title *',
  'Prix unitaire (FCFA · 0 = Sur devis)': 'Unit price (XOF · 0 = On quote)',
  'Stock disponible': 'Available stock',
  'Ville de disponibilité': 'Availability city',
  'Photo réelle du produit / prestation': 'Real product / service photo',
  '✅ Publier & Synchroniser avec EQUIPMALL + Moteurs de recherche': '✅ Publish & Sync with EQUIPMALL + Search Engines',
  '🔒 S’abonner pour publier & synchroniser SEO': '🔒 Subscribe to publish & sync SEO',
  'Portail Livreur & Transitaire EQUIPMALL': 'EQUIPMALL Driver & Freight Forwarder Portal',
  '✅ Valider une remise physique (POD)': '✅ Confirm Physical Delivery (POD)',
  '📦 Confirmer Remise POD & Débloquer Séquestre MTCN': '📦 Confirm POD Delivery & Release MTCN Escrow',
  '📍 Capturer GPS': '📍 Capture GPS',
  'Effacer': 'Clear',

  // Annuaire Pro Pages Jaunes
  'Annuaire Pro Pages Jaunes · SEO Google LocalBusiness': 'Pro Yellow Pages Directory · Google LocalBusiness SEO',
  'Entreprises, Fournisseurs & Prestataires Vérifiés': 'Verified Businesses, Suppliers & Service Providers',
  '+ Publier ma fiche Pro': '+ Publish my Pro Listing',
  '🔒 Publier ma fiche (Abonnés Pro)': '🔒 Publish my Listing (Pro Subscribers)',
  'Tous les pays': 'All countries',
  'Ouvrir la fiche →': 'Open profile →',
  '✓ Entreprise Vérifiée KYB': '✓ KYB Verified Business',
  '📋 Coordonnées & Informations Professionnelles': '📋 Contact & Business Information',
  '🗺️ Géolocalisation GPS & Itinéraire': '🗺️ GPS Geolocation & Directions',
  '🧭 Ouvrir Itinéraire Google Maps': '🧭 Open Google Maps Directions',
  '💬 Contacter sur WhatsApp': '💬 Contact on WhatsApp',
  '📞 Appeler': '📞 Call',
  '🌐 Site Web Officiel': '🌐 Official Website',
  'Forfait Gratuit · Aperçu limité': 'Free Plan · Limited preview',
  '🔒 Photo & GPS': '🔒 Photo & GPS',
  '✓ WhatsApp · Tél · Fiche Pro': '✓ WhatsApp · Phone · Pro Profile',
  '🔒 Contact réservé Pro+': '🔒 Contact reserved for Pro+',
  '⭐ Activer un abonnement Pro pour débloquer cette fiche': '⭐ Activate a Pro subscription to unlock this profile',

  // e-Livret & Wallet Séquestré
  'Wallet Client Séquestré & e-Livret / Tontine': 'Escrow Client Wallet & e-Savings / Tontine',
  'Solde disponible': 'Available balance',
  'Fonds séquestrés': 'Escrowed funds',
  'Alimenter mon Wallet': 'Top up my Wallet',
  '🖨️ Imprimer e-Livret': '🖨️ Print e-Savings Book',
  'Confirmer Livraison & Débloquer Séquestre': 'Confirm Delivery & Release Escrow',
  'Score Crédit PME': 'SME Credit Score',

  // Partenaires
  'Constructeurs & Marques Industrielles de Référence': 'Leading Industrial Manufacturers & Brands',
  'Institutions, Bailleurs, Investisseurs & Appui PME': 'Institutions, Donors, Investors & SME Support',

  // 10 Marketplaces
  '1. Produits': '1. Products',
  '2. Industrie & Machines': '2. Industry & Machinery',
  '3. Matériaux & Intrants': '3. Materials & Inputs',
  '4. Pièces & SAV': '4. Spare Parts & After-Sales',
  '5. Services & Installation': '5. Services & Installation',
  '6. Location & Leasing': '6. Rental & Leasing',
  '7. Fret & Logistique': '7. Freight & Logistics',
  '8. Projets & Appels d’offres': '8. Projects & Tenders',
  '9. Emplois & Talents': '9. Jobs & Talent',
  '10. Numérique & SaaS': '10. Digital & SaaS',
  'Sur devis': 'On quote',
  '+ Panier': '+ Cart',

  // Tour de Contrôle Admin V11.0
  '🚀 Tour de Contrôle Totale V11.0': '🚀 V11.0 Total Control Tower',
  '💳 Abonnements, Tarifs & Feature Gating': '💳 Subscriptions, Pricing & Feature Gating',
  '🔐 Wallet Séquestré, e-Livret & MTCN': '🔐 Escrow Wallet, e-Savings & MTCN',
  '📒 Annuaire Pro Pages Jaunes (GPS & KYB)': '📒 Pro Yellow Pages Directory (GPS & KYB)',
  '🏪 Espace Vendeurs & Sync Nomenclature': '🏪 Seller Space & Nomenclature Sync',
  '📦 Publications 10 Marketplaces (EQUIPMALL)': '📦 10 Marketplaces Listings (EQUIPMALL)',
  '🌐 SEO, Réseaux Sociaux & Logos Partenaires': '🌐 SEO, Social Media & Partner Logos',
  '🚚 Logistique Terrain & Preuves POD': '🚚 Field Logistics & POD Proofs',
  '☁️ Cloud Supabase, PSP, WhatsApp, IA & PWA': '☁️ Cloud Supabase, PSP, WhatsApp, AI & PWA',
};

// Phrases partielles fréquentes (remplacement rapide hors-ligne EN)
const PARTIAL_EN: Array<[string, string]> = [
  ['Formule active :', 'Active plan:'],
  ['DIVISION OFFICIELLE', 'OFFICIAL DIVISION'],
  ['offres', 'offers'],
  ['Glisser', 'Swipe'],
  ['Formule e-Livret :', 'e-Savings Plan:'],
  ['Formule Sourcing / Fret CIF :', 'Sourcing / CIF Freight:'],
  ['disponible tous pays', 'available worldwide'],
  ['Réfrigérateur', 'Refrigerator'],
  ['Congélateur', 'Freezer'],
  ['Climatiseur', 'Air Conditioner'],
  ['Groupe électrogène', 'Generator'],
  ['Centrale solaire', 'Solar Power Plant'],
  ['Panneau solaire', 'Solar Panel'],
  ['Pièce de rechange', 'Spare Part'],
  ['Chariot élévateur', 'Forklift'],
  ['Bétonnière', 'Concrete Mixer'],
  ['Tracteur', 'Tractor'],
  ['Pompe à eau', 'Water Pump'],
  ['Installation & Mise en Service', 'Installation & Commissioning'],
  ['Contrat Maintenance Préventive', 'Preventive Maintenance Contract'],
  ['Audit Énergétique', 'Energy Audit'],
  ['Formule :', 'Plan:'],
  ['Gratuit Découverte', 'Free Starter'],
  ['Boost Recherche :', 'Search Boost:'],
  ['Indexation standard', 'Standard indexing'],
  ['Indexation prioritaire', 'Priority indexing'],
  ['Réseaux Sociaux :', 'Social Media:'],
  ['Non inclus (verrouillé)', 'Not included (locked)'],
  ['Votre forfait actuel :', 'Your current plan:'],
  ['Cliquez sur un nom pour ouvrir la fiche complète', 'Click a name to open the full profile'],
  ['Les infos affichées (photo, GPS, WhatsApp, RCCM) dépendent de l’abonnement.', 'Displayed details (photo, GPS, WhatsApp, RCCM) depend on the subscription tier.'],
  ['Équipements sourcés auprès des leaders mondiaux', 'Equipment sourced from global leaders'],
  ['Écosystème institutionnel, financement PME', 'Institutional ecosystem, SME financing'],
  ['Forfait :', 'Plan:'],
  ['Stock :', 'Stock:'],
  ['Statut :', 'Status:'],
  ['Adresse :', 'Address:'],
  ['Horaires :', 'Hours:'],
  ['Téléphone :', 'Phone:'],
  ['Pays :', 'Country:'],
  ['Ville :', 'City:'],
  ['Livreur :', 'Driver:'],
  ['Client :', 'Customer:'],
  ['Acheteur :', 'Buyer:'],
  ['Vendeur :', 'Seller:'],
  ['Frais de livraison', 'Delivery fee'],
  ['Mois', 'Months'],
  ['mois', 'month'],
  ['jours', 'days'],
];

let currentTargetLang = 'fr';
let observer: MutationObserver | null = null;
let debounceTimer: number | null = null;
let isMutating = false;
const pendingNodes = new Map<string, Set<Node>>();
let batchTimer: number | null = null;

function normalizeLangCode(lang: string): string {
  const clean = String(lang || 'fr').trim().toLowerCase();
  if (!clean) return 'fr';
  if (clean.startsWith('zh')) return 'zh-CN';
  return clean.split(/[-_]/)[0];
}

function loadTranslationCache(): Record<string, Record<string, string>> {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

let memCache: Record<string, Record<string, string>> = loadTranslationCache();

function saveTranslationCache(): void {
  try {
    // Limiter la taille du cache à 600 entrées par langue
    const trimmed: Record<string, Record<string, string>> = {};
    for (const [lg, dict] of Object.entries(memCache)) {
      const entries = Object.entries(dict);
      trimmed[lg] = Object.fromEntries(entries.slice(-600));
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {}
}

function shouldSkipText(text: string): boolean {
  const t = text.trim();
  if (t.length < 2) return true;
  if (/^[\d\s.,:/+%€$£¥×—–\-()•·|]+$/.test(t)) return true;
  if (/^(FCFA|XOF|GHS|NGN|USD|EUR|MTCN|GPS|SEO|POD|KYB|NIF|RCCM|EQUIPMALL|HorizonXpert|WhatsApp|Facebook|TikTok|LinkedIn)$/i.test(t)) return true;
  if (/^https?:\/\//i.test(t)) return true;
  return false;
}

function lookupLocalTranslation(sourceText: string, lang: string): string | null {
  const trimmed = sourceText.trim();
  // 1. Cache persistant
  const cached = memCache[lang]?.[trimmed];
  if (cached) return sourceText.replace(trimmed, cached);

  // 2. Dictionnaire instantané EN
  if (lang === 'en') {
    if (INSTANT_EN[trimmed]) {
      return sourceText.replace(trimmed, INSTANT_EN[trimmed]);
    }
    let replaced = trimmed;
    let changed = false;
    for (const [frPart, enPart] of PARTIAL_EN) {
      if (replaced.includes(frPart)) {
        replaced = replaced.split(frPart).join(enPart);
        changed = true;
      }
    }
    if (changed) {
      // Si tout le texte semble traduit, retourner directement
      return sourceText.replace(trimmed, replaced);
    }
  }
  return null;
}

async function translateBatchOnline(texts: string[], targetLang: string): Promise<Record<string, string>> {
  const results: Record<string, string> = {};
  if (!texts.length || targetLang === 'fr') return results;

  // Regrouper par paquets de 18 chaînes max séparées par un délimiteur unique
  const SEP = '\n[[[EQM_SEP]]]\n';
  const chunks: string[][] = [];
  let cur: string[] = [];
  let curLen = 0;
  for (const t of texts) {
    if (cur.length >= 15 || curLen + t.length > 1400) {
      if (cur.length) chunks.push(cur);
      cur = [t];
      curLen = t.length;
    } else {
      cur.push(t);
      curLen += t.length;
    }
  }
  if (cur.length) chunks.push(cur);

  for (const chunk of chunks) {
    try {
      const joined = chunk.join(SEP);
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
        targetLang
      )}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const translatedJoined = Array.isArray(data?.[0])
        ? data[0].map((seg: any) => seg?.[0] || '').join('')
        : '';
      const parts = translatedJoined.split(/\s*\[\[\[EQM_SEP\]\]\]\s*/);
      if (parts.length === chunk.length) {
        for (let i = 0; i < chunk.length; i++) {
          const tr = (parts[i] || '').trim();
          if (tr) results[chunk[i]] = tr;
        }
      } else {
        // Fallback 1 par 1 pour le chunk si le séparateur a été altéré
        for (const item of chunk.slice(0, 8)) {
          try {
            const r1 = await fetch(
              `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
                targetLang
              )}&dt=t&q=${encodeURIComponent(item)}`
            );
            if (!r1.ok) continue;
            const d1 = await r1.json();
            const tr1 = Array.isArray(d1?.[0]) ? d1[0].map((s: any) => s?.[0] || '').join('').trim() : '';
            if (tr1) results[item] = tr1;
          } catch {}
        }
      }
    } catch {
      // Hors-ligne ou réseau bloqué : on garde le dictionnaire local
      break;
    }
  }
  return results;
}

function scheduleOnlineBatch(targetLang: string): void {
  if (batchTimer) window.clearTimeout(batchTimer);
  batchTimer = window.setTimeout(async () => {
    if (currentTargetLang !== targetLang || targetLang === 'fr') {
      pendingNodes.clear();
      return;
    }
    const keys = Array.from(pendingNodes.keys()).slice(0, 60);
    if (!keys.length) return;
    const translated = await translateBatchOnline(keys, targetLang);
    if (!memCache[targetLang]) memCache[targetLang] = {};

    isMutating = true;
    try {
      for (const [origTrimmed, tr] of Object.entries(translated)) {
        memCache[targetLang][origTrimmed] = tr;
        const nodes = pendingNodes.get(origTrimmed);
        if (nodes) {
          nodes.forEach((node) => {
            const origFull = originalTextMap.get(node);
            if (origFull && node.nodeType === Node.TEXT_NODE && currentTargetLang === targetLang) {
              const nextVal = origFull.replace(origTrimmed, tr);
              node.nodeValue = nextVal;
              lastTranslatedTextMap.set(node, nextVal);
            }
          });
        }
      }
      keys.forEach((k) => pendingNodes.delete(k));
      saveTranslationCache();
    } finally {
      isMutating = false;
    }

    if (pendingNodes.size > 0 && currentTargetLang === targetLang) {
      scheduleOnlineBatch(targetLang);
    }
  }, 140);
}

function isExcludedElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE' || tag === 'TEXTAREA') {
    return true;
  }
  if (el.getAttribute('data-no-translate') === '1' || el.classList.contains('notranslate')) {
    return true;
  }
  return false;
}

function translateSubtree(root: Node, targetLang: string): void {
  if (!root || typeof document === 'undefined') return;
  // Si on reste en français sans traduction active, ne jamais écraser les mises à jour dynamiques React (ex: changement de pays)
  if (targetLang === 'fr' && !hasTranslatedAwayFromFr) return;

  isMutating = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || isExcludedElement(parent)) continue;

      const curVal = node.nodeValue || '';
      const prevTr = lastTranslatedTextMap.get(node);

      if (targetLang === 'fr') {
        if (prevTr !== undefined && curVal === prevTr) {
          const orig = originalTextMap.get(node);
          if (orig !== undefined && curVal !== orig) node.nodeValue = orig;
        } else {
          originalTextMap.set(node, curVal);
        }
        lastTranslatedTextMap.delete(node);
        continue;
      }

      let orig = originalTextMap.get(node);
      if (orig === undefined || (prevTr !== undefined ? curVal !== prevTr : curVal !== orig)) {
        orig = curVal;
        if (shouldSkipText(orig)) continue;
        originalTextMap.set(node, orig);
      }

      const trimmed = orig.trim();
      if (shouldSkipText(trimmed)) continue;

      const localHit = lookupLocalTranslation(orig, targetLang);
      if (localHit) {
        if (node.nodeValue !== localHit) node.nodeValue = localHit;
        lastTranslatedTextMap.set(node, localHit);
      } else {
        if (!pendingNodes.has(trimmed)) pendingNodes.set(trimmed, new Set());
        pendingNodes.get(trimmed)!.add(node);
      }
    }

    // Traduction des attributs placeholder & title sur les éléments interactifs
    if (root instanceof Element || root === document.body) {
      const container = root === document.body ? document.body : (root as Element);
      const els = container.querySelectorAll('input[placeholder], textarea[placeholder], [title]');
      els.forEach((el) => {
        if (isExcludedElement(el)) return;
        let saved = originalAttrMap.get(el) || {};
        let prevTrAttrs = lastTranslatedAttrMap.get(el) || {};

        for (const attr of ['placeholder', 'title'] as const) {
          const curAttr = el.getAttribute(attr);
          if (!curAttr) continue;
          if (targetLang === 'fr') {
            if (prevTrAttrs[attr] && curAttr === prevTrAttrs[attr] && saved[attr]) {
              el.setAttribute(attr, saved[attr]);
            } else {
              saved[attr] = curAttr;
            }
            delete prevTrAttrs[attr];
          } else {
            if (!saved[attr] || (prevTrAttrs[attr] ? curAttr !== prevTrAttrs[attr] : curAttr !== saved[attr])) {
              saved[attr] = curAttr;
            }
            const origAttr = saved[attr];
            if (!origAttr || shouldSkipText(origAttr)) continue;
            const hit = lookupLocalTranslation(origAttr, targetLang);
            if (hit) {
              if (el.getAttribute(attr) !== hit) el.setAttribute(attr, hit);
              prevTrAttrs[attr] = hit;
            }
          }
        }
        originalAttrMap.set(el, saved);
        if (Object.keys(prevTrAttrs).length > 0) lastTranslatedAttrMap.set(el, prevTrAttrs);
        else lastTranslatedAttrMap.delete(el);
      });
    }
  } finally {
    isMutating = false;
  }

  if (targetLang !== 'fr' && pendingNodes.size > 0) {
    scheduleOnlineBatch(targetLang);
  }
}

export function applyUniversalDomTranslation(langCode: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const norm = normalizeLangCode(langCode);
  currentTargetLang = norm;

  // Direction RTL automatique pour l'Arabe, etc.
  document.documentElement.lang = norm;
  document.documentElement.dir = RTL_LANGS.has(norm) ? 'rtl' : 'ltr';

  pendingNodes.clear();
  if (norm !== 'fr') hasTranslatedAwayFromFr = true;
  translateSubtree(document.body, norm);
  if (norm === 'fr') hasTranslatedAwayFromFr = false;

  if (!observer) {
    observer = new MutationObserver(() => {
      if (isMutating || currentTargetLang === 'fr') return;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        if (currentTargetLang !== 'fr') {
          translateSubtree(document.body, currentTargetLang);
        }
      }, 90);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

// Dictionnaire croisé multilingue pour retrouver des produits français depuis des mots-clés EN/ES/PT/AR/DE
const MULTILINGUAL_SYNONYMS: Record<string, string[]> = {
  fridge: ['réfrigérateur', 'frigo', 'froid'],
  refrigerator: ['réfrigérateur', 'frigo', 'froid'],
  freezer: ['congélateur', 'froid'],
  ac: ['climatiseur', 'climatisation', 'hvac'],
  'air conditioner': ['climatiseur', 'climatisation'],
  generator: ['groupe électrogène', 'générateur', 'perkins', 'cummins'],
  solar: ['solaire', 'panneau', 'onduleur', 'batterie', 'énergie'],
  inverter: ['onduleur', 'solaire'],
  battery: ['batterie', 'solaire', 'énergie'],
  tractor: ['tracteur', 'agricole', 'massey', 'john deere'],
  pump: ['pompe', 'forage', 'hydraulique', 'eau'],
  truck: ['camion', 'poids lourd', 'sinotruk', 'transport', 'fret'],
  excavator: ['pelle', 'engin', 'btp', 'chantier', 'caterpillar', 'jcb'],
  forklift: ['chariot élévateur', 'manutention'],
  mixer: ['bétonnière', 'mixeur', 'batteur'],
  cement: ['ciment', 'matériaux', 'btp'],
  steel: ['acier', 'fer', 'métal', 'matériaux'],
  oven: ['four', 'boulangerie', 'cuisine'],
  stove: ['cuisinière', 'réchaud', 'gaz'],
  welding: ['soudure', 'poste à souder'],
  'spare part': ['pièce', 'rechange', 'sav', 'filtre', 'courroie'],
  parts: ['pièce', 'rechange', 'sav'],
  filter: ['filtre', 'pièce'],
  rental: ['location', 'leasing', 'louer'],
  leasing: ['location', 'leasing'],
  freight: ['fret', 'logistique', 'transit', 'conteneur', 'transport'],
  shipping: ['fret', 'logistique', 'livraison', 'transit'],
  service: ['service', 'installation', 'maintenance', 'dépannage', 'audit'],
  maintenance: ['maintenance', 'sav', 'dépannage', 'réparation'],
  job: ['emploi', 'recrutement', 'technicien', 'ingénieur', 'talent'],
  software: ['numérique', 'saas', 'logiciel', 'erp'],
  cold: ['froid', 'chambre froide', 'frigoriste', 'congélateur'],
  kitchen: ['cuisine', 'restauration', 'hôtellerie'],
  medical: ['médical', 'laboratoire', 'santé'],
  nevera: ['réfrigérateur', 'frigo'],
  congelador: ['congélateur'],
  generador: ['groupe électrogène'],
  bomba: ['pompe'],
  camion: ['camion', 'poids lourd', 'fret'],
  ثلاجة: ['réfrigérateur', 'congélateur'],
  مولد: ['groupe électrogène'],
  شمسية: ['solaire', 'panneau'],
};

export function matchesMultilingualSearch(haystack: string, rawQuery: string): boolean {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return true;
  const hay = String(haystack || '').toLowerCase();
  if (hay.includes(q)) return true;

  // 1. Correspondance par synonymes multilingues (phrase complète ou mot par mot)
  const directSyns = MULTILINGUAL_SYNONYMS[q];
  if (directSyns && directSyns.some((s) => hay.includes(s))) return true;

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length > 0) {
    const allTokensMatch = tokens.every((tok) => {
      if (hay.includes(tok)) return true;
      const syns = MULTILINGUAL_SYNONYMS[tok];
      if (syns && syns.some((s) => hay.includes(s))) return true;
      // 2. Recherche inversée dans le cache de traductions (ex: titre traduit en EN contient tok)
      for (const dict of Object.values(memCache)) {
        for (const [origFr, trText] of Object.entries(dict)) {
          if (trText.toLowerCase().includes(tok) && hay.includes(origFr.toLowerCase().slice(0, 18))) {
            return true;
          }
        }
      }
      return false;
    });
    if (allTokensMatch) return true;
  }
  return false;
}
