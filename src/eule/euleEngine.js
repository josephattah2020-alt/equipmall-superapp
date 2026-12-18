// EQUIPMALL Universal Language Engine (EULE) — Service transversal 5 moteurs
// 01. Interface | 02. Catalogue | 03. Contenus | 04. Documents | 05. Mémoire & Glossaire

import { getBaseLang, getDirection, resolveBcp47 } from './localeManager.js';
import { applyTechnicalGlossary, loadTranslationMemory } from './translationProvider.js';

export const SUPPORTED_LANGS = ['fr', 'en', 'es', 'pt', 'ar', 'de', 'tr', 'zh-CN', 'hi', 'ru', 'ja', 'he', 'it', 'sw'];
const SKIP_SELECTOR = 'script,style,noscript,code,pre,svg,textarea,[contenteditable="true"],[data-no-translate],.eqm-no-translate';
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

let mergedDb = null;
let loadPromise = null;
let currentLang = 'fr';
let currentLocale = 'fr-FR';
let isApplying = false;
let rafPending = false;
let observer = null;
const origTextMap = new WeakMap();
const origAttrMap = new WeakMap();

const normKey = (v) =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .toLowerCase();

function validLang(lang) {
  const raw = String(lang || 'fr').trim();
  const lower = raw.toLowerCase();
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh-CN';
  const base = getBaseLang(lower);
  if (SUPPORTED_LANGS.includes(raw)) return raw;
  if (SUPPORTED_LANGS.includes(lower)) return lower;
  if (SUPPORTED_LANGS.includes(base)) return base;
  return 'fr';
}

const V9_BUILT_IN_OVERLAY = {
  en: {
    'produits': 'Products',
    'industrie & machines': 'Industry & Machinery',
    'pièces & sav': 'Parts & After-Sales',
    'services & installation': 'Services & Installation',
    'location & leasing': 'Rental & Leasing',
    'fret & logistique': 'Freight & Logistics',
    'matériaux & intrants': 'Materials & Supplies',
    'projets & appels d\'offres': 'Projects & Tenders',
    'emplois & talents': 'Jobs & Talent',
    'numérique & saas': 'Digital & SaaS',
    'annuaire pro': 'Pro Directory',
    'acteurs vérifiés & inscription': 'Verified actors & registration',
    'achat progressif local & collectif': 'Progressive local & group purchase',
    'devis & loi': 'Quotes & LOI',
    'appels d\'offres & sourcing': 'Tenders & global sourcing',
    'import & sav': 'Import & After-Sales',
    'coût rendu, crédit & cycle': 'Landed cost, credit & lifecycle',
    'catalogue & offres': 'Catalog & Offers',
    'tous pays': 'All countries',
    'toutes divisions': 'All divisions',
    'tous secteurs': 'All sectors',
    'toutes catégories': 'All categories',
    'sous-catégories': 'Subcategories',
    'tous fournisseurs': 'All suppliers',
    'toutes marques': 'All brands',
    'tri : pertinence': 'Sort: Relevance',
    'prix croissant': 'Price: Low to High',
    'prix décroissant': 'Price: High to Low',
    'nom (a → z)': 'Name (A → Z)',
    'toutes': 'All',
    'top ventes • stock local': 'BEST SELLERS • LOCAL STOCK',
    'division officielle': 'OFFICIAL DIVISION',
    'sélection commerciale & stock local immédiat': 'Featured Selection & Immediate Local Stock',
    'sur devis': 'On quote',
    'formule sourcing / fret cif : disponible tous pays': 'Sourcing / CIF Freight: available worldwide',
    'marques vérifiées': 'VERIFIED BRANDS',
    'marques & fabricants officiels': 'OFFICIAL BRANDS & MANUFACTURERS',
    'marques & fabricants officiels de l\'écosystème equipmall': 'Official Brands & Manufacturers of the EQUIPMALL Ecosystem',
    'touchez une marque officielle pour explorer ses équipements': 'Tap an official brand to explore its available equipment',
    'institutions · investisseurs · accompagnement': 'INSTITUTIONS · INVESTORS · BUSINESS SUPPORT',
    'institutions, organisations, investisseurs & accompagnement d\'entreprises': 'Institutions, Organizations, Investors & Business Support',
    'écosystème institutionnel, financement pme, fonds d\'investissement & incubateurs': 'Institutional ecosystem, SME financing, investment funds & incubators',
    'paiements sécurisés & séquestre': 'SECURE PAYMENTS & ESCROW',
    'partenaires bancaires, mobile money & transferts internationaux': 'Banking, Mobile Money & International Transfer Partners',
    'encaissements locaux, cartes internationales & protection séquestre': 'Local payments, international cards & Escrow protection',
    'spot vidéo • sponsorisé': 'VIDEO SPOT • SPONSORED',
    'équipez votre maison, commerce ou usine — stock local & import clé en main': 'Equip your home, business or factory — Local stock & turnkey import',
    'livraison rapide dans les 10 pays pilotes + sourcing direct usines (asie, europe, turquie, amérique) avec protection séquestre.': 'Fast delivery in 10 pilot countries + direct factory sourcing (Asia, Europe, Turkey, Americas) with Escrow protection.',
    'lancer un devis / rfq': 'Request a Quote / RFQ',
    'chat commercial': 'Sales Chat',
    'espace pub • partenaire officiel': 'AD SPACE • OFFICIAL PARTNER',
    'commandes groupées & importation directe usine (conteneur 20\' / 40\' & groupage)': 'Group Orders & Direct Factory Import (20ft/40ft Container & Consolidation)',
    'économisez jusqu\'à 32 % sur vos machines industrielles, panneaux solaires, btp et lots commerciaux. devis sous 24h.': 'Save up to 32% on industrial machinery, solar panels, construction & commercial lots. Quote within 24h.',
    'négocier sur chat live': 'Negotiate on Live Chat',
    'pub • financement': 'AD • FINANCING',
    'achetez vos équipements progressivement sans pression': 'Buy your equipment progressively without pressure',
    'ouvrir e-livret': 'Open e-Livret',
    'pub • marketplace b2b': 'AD • B2B MARKETPLACE',
    'exposez vos produits dans 10 pays pilotes & 239 marchés import': 'Showcase your products in 10 pilot countries & 239 import markets',
    'ouvrir l\'espace pro': 'Open Pro Space',
    'offres': 'offers',
    'offre': 'offer',
    'direct': 'Direct',
    'vendeur': 'Seller',
    'import': 'Import',
    'sur cmd': 'On order',
    'devis': 'Quote',
    'chat live': 'Live Chat',
    'particulier': 'Individual',
    'acheteur pro': 'Pro Buyer',
    'entreprise': 'Business',
    'institution / org.': 'Institution / Org.',
    'bénin': 'Benin',
    'togo': 'Togo',
    'burkina faso': 'Burkina Faso',
    'côte d\'ivoire': 'Ivory Coast',
    'mali': 'Mali',
    'niger': 'Niger',
    'sénégal': 'Senegal',
    'ghana': 'Ghana',
    'nigeria': 'Nigeria',
    'gambie': 'Gambia',
    'marchés': 'Markets',
    'annuaire': 'Directory',
    'e-livret': 'e-Savings',
    'compte': 'Account',
    'accueil': 'Home',
    'blocs 2d': '2D Shelves',
    'grille': 'Grid',
    'rail': 'Rail',
    'tous modes': 'All modes',
    'offre locale': 'Local offer',
    'offre internationale': 'International offer',
    'international': 'International',
    'sur commande': 'On order',
    'glisser': 'Swipe',
    'voir tout': 'View all',
    'détails': 'Details',
    'devis / loi': 'Quote / LOI',
    'fret/cif': 'Freight/CIF',
    'formule': 'Plan',
    'hd • spot vidéo': 'HD • VIDEO SPOT',
    'retour au catalogue': 'Back to catalog',
    'tous': 'All',
    'tri : prix': 'Sort: Price',
    'tri : délai': 'Sort: Lead time',
    'tri : note': 'Sort: Rating',
    'vérifié': 'Verified',
    'fournisseur vérifié': 'Verified Supplier',
    'vendeur / facturation': 'Seller / Billing',
    'garantie & sav': 'Warranty & After-Sales',
    '+ ajouter au panier': '+ Add to cart',
    'ajouter au panier': 'Add to cart',
    'e-livret (local uniquement)': 'e-Savings (local only)',
    'coût rendu': 'Landed cost',
    'discuter ici': 'Chat now',
    'discuter avec ce fournisseur': 'Chat with this supplier',
    'envoyer demande': 'Send inquiry',
    'commander': 'Order now',
    'magasin': 'Store',
    'voir le magasin': 'Visit store',
    'photos': 'Photos',
    'vidéo': 'Video',
    'vidéos': 'Videos',
    'description détaillée & caractéristiques techniques': 'Detailed Description & Technical Specifications',
    'protection des commandes equipmall': 'EQUIPMALL Order Protection',
    'seules les commandes passées et payées via equipmall sont protégées gratuitement par le séquestre mtcn.': 'Orders placed and paid via EQUIPMALL are protected free of charge by MTCN Escrow.',
    'commande minimale': 'Min. order',
    'messagerie': 'Messages',
    'non lus': 'Unread',
    'fournisseurs': 'Suppliers',
    'service clients': 'Customer Service',
    'rechercher des messages ou des fournisseurs': 'Search messages or suppliers',
    'traduire le chat': 'Translate chat',
    'envoyer': 'Send',
    'écrire un message au fournisseur...': 'Write a message to the supplier...',
    'offres disponibles': 'Offers available',
    'offre disponible': 'Offer available',
    'code taxonomie': 'Taxonomy Code',
    'lire la description complète ▼': 'Read full description ▼',
    'réduire la description ▲': 'Collapse description ▲',
    'réponse moyenne < 15 min · expédition locale & export': 'Avg. response < 15 min · Local & export shipping',
    'fournisseur principal': 'Main Supplier',
    'origine & stock': 'Origin & Stock',
    'délai estimé': 'Estimated Lead Time',
    'protection paiement': 'Payment Protection',
    'marque / fabricant': 'Brand / Manufacturer',
    'séquestre mtcn · trade assurance equipmall': 'MTCN Escrow · EQUIPMALL Trade Assurance',
    'entreprise': 'Business',
    'institution / org.': 'Institution / Org.',
    'afficher tous les profils': 'Show all profiles',
  },
  es: {
    'produits': 'Productos',
    'industrie & machines': 'Industria y Maquinaria',
    'pièces & sav': 'Repuestos y Posventa',
    'services & installation': 'Servicios e Instalación',
    'location & leasing': 'Alquiler y Leasing',
    'fret & logistique': 'Flete y Logística',
    'matériaux & intrants': 'Materiales e Insumos',
    'projets & appels d\'offres': 'Proyectos y Licitaciones',
    'emplois & talents': 'Empleos y Talento',
    'numérique & saas': 'Digital y SaaS',
    'sélection commerciale & stock local immédiat': 'Selección Comercial y Stock Local Inmediato',
    'sur devis': 'Bajo presupuesto',
    'offres': 'ofertas',
    'toutes divisions': 'Todas las divisiones',
    'tous pays': 'Todos los países',
  },
  pt: {
    'produits': 'Produtos',
    'industrie & machines': 'Indústria e Máquinas',
    'pièces & sav': 'Peças e Assistência',
    'services & installation': 'Serviços e Instalação',
    'location & leasing': 'Aluguel e Leasing',
    'fret & logistique': 'Frete e Logística',
    'matériaux & intrants': 'Materiais e Insumos',
    'projets & appels d\'offres': 'Projetos e Licitações',
    'emplois & talents': 'Empregos e Talentos',
    'numérique & saas': 'Digital e SaaS',
    'sélection commerciale & stock local immédiat': 'Seleção Comercial e Estoque Local Imediato',
    'sur devis': 'Sob orçamento',
    'offres': 'ofertas',
    'toutes divisions': 'Todas as divisões',
    'tous pays': 'Todos os países',
  },
  ar: {
    'produits': 'المنتجات',
    'industrie & machines': 'الصناعة والآلات',
    'pièces & sav': 'قطع الغيار والصيانة',
    'services & installation': 'الخدمات والتركيب',
    'location & leasing': 'التأجير والتمويل',
    'fret & logistique': 'الشحن واللوجستيات',
    'matériaux & intrants': 'المواد والمدخلات',
    'projets & appels d\'offres': 'المشاريع والمناقصات',
    'emplois & talents': 'الوظائف والمواهب',
    'numérique & saas': 'الرقمنة والبرمجيات',
    'sélection commerciale & stock local immédiat': 'اختيارات مميزة ومخزون محلي فوري',
    'sur devis': 'عند الطلب',
    'offres': 'عروض',
    'toutes divisions': 'جميع الأقسام',
    'tous pays': 'جميع البلدان',
  },
  'zh-CN': {
    'produits': '产品市场',
    'industrie & machines': '工业与机械',
    'pièces & sav': '配件与售后',
    'services & installation': '服务与安装',
    'location & leasing': '租赁与融资',
    'fret & logistique': '货运与物流',
    'matériaux & intrants': '材料与原料',
    'projets & appels d\'offres': '项目与招标',
    'emplois & talents': '招聘与人才',
    'numérique & saas': '数字化与SaaS',
    'sélection commerciale & stock local immédiat': '精选推荐与本地现货',
    'sur devis': '询价',
    'offres': '项报价',
    'toutes divisions': '所有分类',
    'tous pays': '所有国家',
  },
};

function mergeDicts(base, overlay) {
  const out = {};
  for (const l of SUPPORTED_LANGS) {
    out[l] = {};
    const b = base?.[l] || {};
    for (const [k, v] of Object.entries(b)) out[l][normKey(k)] = v;
    const o = overlay?.[l] || {};
    const v9 = V9_BUILT_IN_OVERLAY?.[l] || {};
    for (const [k, v] of Object.entries(v9)) out[l][normKey(k)] = v;
    for (const [k, v] of Object.entries(o)) out[l][normKey(k)] = v;
  }
  // Injecter les traductions approuvées de la Mémoire de Traduction (entity_translations)
  const tm = loadTranslationMemory();
  for (const row of tm) {
    if (row.translation_status !== 'approved' || !row.source_text || !row.translated_value) continue;
    const l = validLang(row.locale);
    if (!out[l]) out[l] = {};
    out[l][normKey(row.source_text)] = row.translated_value;
  }
  return out;
}

export function invalidateEuleCache() {
  mergedDb = null;
  loadPromise = null;
}

async function ensureDictionaries() {
  if (mergedDb) return mergedDb;
  if (loadPromise) return loadPromise;
  loadPromise = Promise.all([
    fetch('/data/i18n_12langs.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch('/data/i18n_v7_5_overlay.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
  ]).then(([base, overlay]) => {
    mergedDb = mergeDicts(base, overlay);
    return mergedDb;
  });
  return loadPromise;
}


const CATALOG_PHRASES_EN = [
  [/\bcongélateur\s+debout\b/gi, 'Upright Freezer'],
  [/\bcongélateur\s+bahut\b/gi, 'Chest Freezer'],
  [/\bcongélateur\b/gi, 'Freezer'],
  [/\bréfrigérateurs?\b/gi, 'Refrigerator'],
  [/\bmulti-?tiroirs?\b/gi, 'Multi-Drawer'],
  [/\bmulti-?modèles?\b/gi, 'Multi-Model'],
  [/\bportemanteau\b/gi, 'Coat Rack'],
  [/\bgroupe\s+électrogène\b/gi, 'Power Generator'],
  [/\bgroupes\s+électrogènes\b/gi, 'Power Generators'],
  [/\bmachine\s+à\s+laver\b/gi, 'Washing Machine'],
  [/\bmachine\s+à\b/gi, 'Machine for'],
  [/\bligne\s+de\s+production\b/gi, 'Production Line'],
  [/\bchambre\s+froide\b/gi, 'Cold Room'],
  [/\bpanneau\s+solaire\b/gi, 'Solar Panel'],
  [/\bpanneaux\s+solaires\b/gi, 'Solar Panels'],
  [/\bpompe\s+à\s+eau\b/gi, 'Water Pump'],
  [/\bcuisinière\s+à\s+gaz\b/gi, 'Gas Cooker'],
  [/\bcuisinière\b/gi, 'Cooker'],
  [/\bréchaud\s+à\s+gaz\b/gi, 'Gas Stove'],
  [/\bréchaud\b/gi, 'Stove'],
  [/\bplaque\s+de\s+cuisson\b/gi, 'Cooktop'],
  [/\bclimatiseur\s+split\b/gi, 'Split Air Conditioner'],
  [/\bclimatiseur\b/gi, 'Air Conditioner'],
  [/\bventilateur\s+sur\s+pied\b/gi, 'Standing Fan'],
  [/\bventilateur\b/gi, 'Fan'],
  [/\bordinateur\s+portable\b/gi, 'Laptop Computer'],
  [/\bordinateur\b/gi, 'Computer'],
  [/\blampe\s+rechargeable\b/gi, 'Rechargeable Lamp'],
  [/\blampe\b/gi, 'Lamp'],
  [/\bmoustiquaire\b/gi, 'Mosquito Net'],
  [/\banti-?moustiques?\b/gi, 'Anti-Mosquito'],
  [/\btracteur\s+agricole\b/gi, 'Agricultural Tractor'],
  [/\btracteur\b/gi, 'Tractor'],
  [/\bsemoir\b/gi, 'Seeder'],
  [/\bmixeur\b/gi, 'Blender'],
  [/\bfour\s+électrique\b/gi, 'Electric Oven'],
  [/\bfour\b/gi, 'Oven'],
  [/\bmicro-?ondes?\b/gi, 'Microwave'],
  [/\bbarrette\b/gi, 'Power Strip'],
  [/\bécran\b/gi, 'Screen'],
  [/\bnéon\b/gi, 'Neon'],
  [/\bélectrique\b/gi, 'Electric'],
  [/\bautomatique\b/gi, 'Automatic'],
  [/\bportable\b/gi, 'Portable'],
  [/\bsolaire\b/gi, 'Solar'],
  [/\bagricole\b/gi, 'Agricultural'],
  [/\bindustriel(le)?\b/gi, 'Industrial'],
  [/\bprofessionnel(le)?\b/gi, 'Professional'],
  [/\bdomestique\b/gi, 'Domestic'],
  [/\bcommercial(e)?\b/gi, 'Commercial'],
  [/\binox\b/gi, 'Stainless Steel'],
  [/\bdouble\s+portes?\b/gi, 'Double Door'],
  [/\bportes?\b/gi, 'Door'],
  [/\bfeux\b/gi, 'Burners'],
  [/\bpouces\b/gi, 'Inch'],
  [/\blitres?\b/gi, 'Liters'],
  [/\bpièces\b/gi, 'Pieces'],
  [/\bgarantie\b/gi, 'Warranty'],
  [/\bmois\b/gi, 'months'],
  [/\bnoir(e)?\b/gi, 'Black'],
  [/\bblanc(he)?\b/gi, 'White'],
  [/\bgris(e)?\b/gi, 'Grey'],
  [/\bbleu(e)?\b/gi, 'Blue'],
  [/\brouge\b/gi, 'Red'],
  [/\bavec\b/gi, 'with'],
  [/\bsans\b/gi, 'without'],
  [/\bpour\b/gi, 'for'],
  [/\bévolutif\b/gi, 'Expandable'],
  [/\bbébé\b/gi, 'Baby'],
  [/\btable\b/gi, 'Table'],
  [/\bchaise\b/gi, 'Chair'],
  [/\bbureau\b/gi, 'Desk'],
  [/\bmatelas\b/gi, 'Mattress'],
  [/\blocation\b/gi, 'Rental'],
  [/\binstallation\b/gi, 'Installation'],
  [/\bmaintenance\b/gi, 'Maintenance'],
  [/\btransport\b/gi, 'Transport'],
  [/\bciment\b/gi, 'Cement'],
  [/\bacier\b/gi, 'Steel'],
  [/\bfer\s+à\s+béton\b/gi, 'Rebar Steel'],
  [/\bpièce\s+détachée\b/gi, 'Spare Part'],
  [/\bpièces\s+détachées\b/gi, 'Spare Parts'],
  [/\bmoteur\b/gi, 'Engine'],
  [/\bbatterie\b/gi, 'Battery'],
  [/\bonduleur\b/gi, 'Inverter'],
];

function translateCatalogFallback(text, targetLang) {
  if (targetLang !== 'en') return text;
  let out = text;
  let changed = false;
  for (const [rx, rep] of CATALOG_PHRASES_EN) {
    const next = out.replace(rx, rep);
    if (next !== out) {
      out = next;
      changed = true;
    }
  }
  return changed ? out : text;
}

const DYNAMIC_RULES = [
  // "725 offres" / "18 offres"
  {
    rx: /^(\d[\d\s.,]*)\s+offres?$/i,
    fn: (m, d) => `${m[1]} ${d['offres'] || 'offers'}`,
  },
  // "Formule e-Livret : dès 25 000 FCFA/mois"
  {
    rx: /^Formule e-Livret\s*:\s*dès\s+(.+)\/mois$/i,
    fn: (m, d) => `e-Livret Plan: from ${m[1]}/mo`,
  },
  // "10 locaux & 249 import"
  {
    rx: /^(\d[\d\s.,]*)\s+locaux\s*&\s*(\d[\d\s.,]*)\s+import$/i,
    fn: (m, d) => `${m[1]} ${d['locaux'] || 'local'} & ${m[2]} ${d['import'] || 'import'}`,
  },
  // "TVA 18% · Gambia"
  {
    rx: /^TVA\s+(\d+(?:[.,]\d+)?%)\s*·\s*(.+)$/i,
    fn: (m, d) => `${d['tva'] || 'VAT'} ${m[1]} · ${m[2]}`,
  },
  // "Stock Local (TG)" / "Stock Local (ML)"
  {
    rx: /^Stock Local\s*\(([^)]+)\)$/i,
    fn: (m, d) => `${d['stock local'] || 'Local Stock'} (${m[1]})`,
  },
  // "Stock Local Togo & Import 249 Pays"
  {
    rx: /^Stock Local\s+(.+?)\s*&\s*Import\s+(\d+)\s+Pays$/i,
    fn: (m, d) => `${d['stock local'] || 'Local Stock'} ${m[1]} & ${d['import'] || 'Import'} ${m[2]} ${d['pays'] || 'Countries'}`,
  },
  // "Groupage Chine/Turquie → 10 Pays"
  {
    rx: /^Groupage\s+(.+?)\s*→\s*(\d+)\s+Pays$/i,
    fn: (m, d) => `${d['groupage'] || 'Consolidation'} ${m[1]} → ${m[2]} ${d['pays'] || 'Countries'}`,
  },
  // "893 offres · Tous les pays"
  {
    rx: /^(🟢\s*)?(\d[\d\s.,]*)\s+offres?\s*·\s*(.+)$/i,
    fn: (m, d) => `${m[1] || ''}${m[2]} ${d['offres'] || 'offers'} · ${d[normKey(m[3])] || m[3]}`,
  },
  // "4 sec. · 52 offres"
  {
    rx: /^(\d[\d\s.,]*)\s+sec\.\s*·\s*(\d[\d\s.,]*)\s+offres?$/i,
    fn: (m, d) => `${m[1]} ${d['sec.'] || 'sec.'} · ${m[2]} ${d['offres'] || 'offers'}`,
  },
  // "4 secteurs · 52 offres"
  {
    rx: /^(\d[\d\s.,]*)\s+secteurs?\s*·\s*(\d[\d\s.,]*)\s+offres?$/i,
    fn: (m, d) => `${m[1]} ${d['secteurs'] || 'sectors'} · ${m[2]} ${d['offres'] || 'offers'}`,
  },
  // "2 SECTEURS ACTIFS"
  {
    rx: /^(\d[\d\s.,]*)\s+secteurs?\s+actifs?$/i,
    fn: (m, d) => `${m[1]} ${d['secteurs actifs'] || 'ACTIVE SECTORS'}`,
  },
  // "SECTEURS · ..."
  {
    rx: /^SECTEURS\s*·\s*(.+)$/i,
    fn: (m, d) => `${d['secteurs'] ? d['secteurs'].toUpperCase() : 'SECTORS'} · ${d[normKey(m[1])] || m[1]}`,
  },
  // "Formule e-Livret : dès 30 834 FCFA/mois"
  {
    rx: /^Formule\s+e-Livret\s*:\s*dès\s+(.+)$/i,
    fn: (m, d) => `${d['formule e-livret : dès'] || 'e-Livret Plan: from'} ${m[1].replace(/\/mois/i, '/mo')}`,
  },
  // "Pays acheteur : ZA"
  {
    rx: /^Pays\s+acheteur\s*:\s*(.+)$/i,
    fn: (m) => `Buyer Country: ${m[1]}`,
  },
  // "Origine : Lomé, TG"
  {
    rx: /^Origine\s*:\s*(.+)$/i,
    fn: (m) => `Origin: ${m[1]}`,
  },
  // "Délai ~2j"
  {
    rx: /^Délai\s*~?(\d+)j$/i,
    fn: (m) => `Lead time ~${m[1]}d`,
  },
  // "Garantie 6 mois" / "Guarantee 6 mois"
  {
    rx: /^(?:Garantie|Guarantee)\s+(\d+)\s+mois$/i,
    fn: (m) => `${m[1]}-month Warranty`,
  },
  // "1 offre disponible" / "3 offres disponibles"
  {
    rx: /^(\d+)\s+offres?\s+disponibles?$/i,
    fn: (m) => `${m[1]} ${Number(m[1]) > 1 ? 'offers available' : 'offer available'}`,
  },
  // "Tri : Prix"
  {
    rx: /^Tri\s*:\s*(.+)$/i,
    fn: (m, d) => `Sort: ${d[normKey(m[1])] || m[1]}`,
  },
  // Suffixe flèche : "Voir tout →", "Détails →"
  {
    rx: /^(.+?)\s*([→←↗])$/,
    fn: (m, d, lang) => {
      const sub = lookup(m[1].trim(), d, lang);
      return sub !== m[1].trim() ? `${sub} ${m[2]}` : m[0];
    },
  },
  // "🌍 Tous pays (925)" / "🇧🇯 Bénin (84)" / "Toutes divisions (15)"
  {
    rx: /^(.+?)\s*\((\d[\d\s.,]*)\)$/,
    fn: (m, d, lang) => {
      const sub = lookup(m[1].trim(), d, lang);
      return sub !== m[1].trim() ? `${sub} (${m[2]})` : m[0];
    },
  },
  // Préfixe emoji / symbole universel : "🌍 Tous pays", "↔ Glisser", "📦 Fret/CIF", "💳 Formule", "🇧🇯 Bénin"
  {
    rx: /^([^\p{L}\p{N}]+)\s+(.+)$/u,
    fn: (m, d, lang) => {
      const sub = lookup(m[2].trim(), d, lang);
      return sub !== m[2].trim() ? `${m[1]} ${sub}` : m[0];
    },
  },
];


/* ============================================================================
 * EULE V10 — Moteur de Traduction Universelle Live (Contenus Présents & Futurs)
 * Tier 1 : Dictionnaire local + Overlay V9/V10 + Règles dynamiques (0 ms)
 * Tier 2 : Cache persistant localStorage (0 ms, survit aux rechargements)
 * Tier 3 : Traduction neuronale live par lots (Google Translate GTX + fallback MyMemory)
 *          pour 100 % des textes présents et futurs dans toutes les langues !
 * ============================================================================ */
const LIVE_CACHE_KEY = 'eqm_eule_live_cache_v10';
const LIVE_CACHE_MAX = 4500;
let liveCache = null;
const pendingLiveMap = new Map(); // lang -> Set<string>
const inflightLiveSet = new Set(); // `${lang}::${src}`
const failedLiveSet = new Set();   // `${lang}::${src}`
let liveFlushTimer = null;

function ensureLiveCache() {
  if (liveCache) return liveCache;
  liveCache = {};
  try {
    const raw = localStorage.getItem(LIVE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') liveCache = parsed;
    }
  } catch {}
  return liveCache;
}

function persistLiveCache() {
  try {
    const cache = ensureLiveCache();
    const keys = Object.keys(cache);
    if (keys.length > LIVE_CACHE_MAX) {
      const trimmed = {};
      for (const k of keys.slice(keys.length - LIVE_CACHE_MAX)) trimmed[k] = cache[k];
      liveCache = trimmed;
    }
    localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(liveCache));
  } catch {}
}

function getLiveCached(lang, src) {
  const cache = ensureLiveCache();
  return cache[`${lang}::${normKey(src)}`] || null;
}

function setLiveCached(lang, src, translated) {
  if (!translated || !src) return;
  const cache = ensureLiveCache();
  cache[`${lang}::${normKey(src)}`] = translated;
}

function shouldSkipLiveTranslate(text) {
  const s = String(text || '').trim();
  if (s.length < 2 || s.length > 900) return true;
  if (!/[\p{L}]/u.test(s)) return true;
  // Ignorer les prix purs, codes devises, codes taxonomie ou SKUs (ex: "ZAR 4,488", "495 372 NGN", "01.01.01.01", "RUF-260")
  if (/^(?:[A-Z]{2,4}\s*[\d\s.,/+-]+|[\d\s.,/+-]+\s*[A-Z]{2,5}|[A-Z0-9._-]{2,18})$/.test(s)) return true;
  // Ignorer les URLs et emails
  if (/^(https?:\/\/|mailto:|tel:|www\.)/i.test(s)) return true;
  return false;
}

function toApiLangCode(lang) {
  const l = validLang(lang);
  if (l === 'zh-CN') return 'zh-CN';
  return l.split('-')[0];
}

async function fetchBatchGoogleTranslate(texts, targetLang) {
  const tl = toApiLangCode(targetLang);
  const sep = '\n⟦EQM⟧\n';
  const joined = texts.join(sep);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(joined)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const full = Array.isArray(data?.[0]) ? data[0].map((seg) => seg?.[0] || '').join('') : '';
  if (!full) throw new Error('Empty translation');
  const parts = full.split(/\s*⟦\s*EQM\s*⟧\s*/i);
  if (parts.length === texts.length) {
    return parts.map((p) => p.trim());
  }
  // Si le séparateur a été altéré, traduire individuellement en parallèle (petit lot)
  return Promise.all(
    texts.map(async (t) => {
      try {
        const u2 = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(t)}`;
        const r2 = await fetch(u2);
        if (!r2.ok) return t;
        const d2 = await r2.json();
        return Array.isArray(d2?.[0]) ? d2[0].map((s) => s?.[0] || '').join('').trim() : t;
      } catch {
        return t;
      }
    })
  );
}

async function fetchFallbackMyMemory(text, targetLang) {
  const tl = toApiLangCode(targetLang);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=fr|${encodeURIComponent(tl)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const out = data?.responseData?.translatedText;
  return out && typeof out === 'string' ? out.trim() : null;
}

function enqueueLiveTranslation(src, targetLang) {
  if (targetLang === 'fr' || shouldSkipLiveTranslate(src)) return;
  const key = `${targetLang}::${normKey(src)}`;
  if (getLiveCached(targetLang, src) || inflightLiveSet.has(key) || failedLiveSet.has(key)) return;
  if (!pendingLiveMap.has(targetLang)) pendingLiveMap.set(targetLang, new Set());
  pendingLiveMap.get(targetLang).add(src.trim());

  if (liveFlushTimer) return;
  liveFlushTimer = setTimeout(() => {
    liveFlushTimer = null;
    flushLiveTranslations();
  }, 130);
}

async function flushLiveTranslations() {
  for (const [lang, set] of pendingLiveMap.entries()) {
    if (!set.size) continue;
    const batch = Array.from(set).slice(0, 18);
    batch.forEach((s) => {
      set.delete(s);
      inflightLiveSet.add(`${lang}::${normKey(s)}`);
    });

    try {
      const results = await fetchBatchGoogleTranslate(batch, lang);
      let updated = false;
      batch.forEach((src, i) => {
        const key = `${lang}::${normKey(src)}`;
        inflightLiveSet.delete(key);
        const tr = results[i];
        if (tr && tr !== src) {
          setLiveCached(lang, src, tr);
          updated = true;
        } else {
          failedLiveSet.add(key);
        }
      });
      if (updated) {
        persistLiveCache();
        if (currentLang === lang) scheduleApply();
      }
    } catch {
      // Fallback MyMemory sur les premiers éléments si Google Translate indisponible
      let updated = false;
      for (const src of batch.slice(0, 6)) {
        const key = `${lang}::${normKey(src)}`;
        inflightLiveSet.delete(key);
        try {
          const tr = await fetchFallbackMyMemory(src, lang);
          if (tr && tr !== src) {
            setLiveCached(lang, src, tr);
            updated = true;
          } else {
            failedLiveSet.add(key);
          }
        } catch {
          failedLiveSet.add(key);
        }
      }
      batch.slice(6).forEach((src) => inflightLiveSet.delete(`${lang}::${normKey(src)}`));
      if (updated) {
        persistLiveCache();
        if (currentLang === lang) scheduleApply();
      }
    }

    if (set.size > 0 && !liveFlushTimer) {
      liveFlushTimer = setTimeout(() => {
        liveFlushTimer = null;
        flushLiveTranslations();
      }, 220);
    }
  }
}

function lookup(trimmed, dict, targetLang) {
  const k = normKey(trimmed);
  if (dict[k]) return dict[k];
  const liveHit = getLiveCached(targetLang, trimmed);
  if (liveHit) return liveHit;

  for (const rule of DYNAMIC_RULES) {
    const m = trimmed.match(rule.rx);
    if (m) {
      const out = rule.fn(m, dict, targetLang);
      if (out && out !== trimmed) return out;
    }
  }

  // Traduction par segments autour de " · " ou " › "
  for (const sep of [' · ', ' › ']) {
    if (trimmed.includes(sep)) {
      let changed = false;
      const parts = trimmed.split(sep).map((part) => {
        const sub = lookup(part.trim(), dict, targetLang);
        if (sub !== part.trim()) changed = true;
        return sub;
      });
      if (changed) return parts.join(sep);
    }
  }

  // Glossaire technique protégé (préserve kVA, V, Ah, PDR100-G...)
  const gl = applyTechnicalGlossary(trimmed, targetLang);
  if (gl.changed) return gl.text;

  // Tier 3 : Traduction neuronale live automatique (tous contenus présents et futurs, 12+ langues)
  enqueueLiveTranslation(trimmed, targetLang);

  // Traducteur catalogue instantané de secours en attendant la réponse live (EN)
  const catTr = translateCatalogFallback(trimmed, targetLang);
  if (catTr !== trimmed) return catTr;

  return trimmed;
}

export function translateEuleText(raw, lang = currentLang) {
  const target = validLang(lang);
  if (raw == null || target === 'fr') return raw;
  const dict = mergedDb?.[target] || {};
  const str = String(raw);
  const trimmed = str.trim();
  if (trimmed.length < 2 || !/[\p{L}]/u.test(trimmed)) return str;
  const translated = lookup(trimmed, dict, target);
  if (translated === trimmed) return str;
  const lead = str.match(/^\s*/)[0];
  const trail = str.match(/\s*$/)[0];
  return lead + translated + trail;
}

function applyDirection(locale) {
  const dir = getDirection(locale);
  if (document.documentElement) {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.documentElement.classList.toggle('eqm-rtl', dir === 'rtl');
  }
}

function applyToRoot(root, lang, locale) {
  if (!root || !mergedDb || isApplying) return;
  isApplying = true;
  try {
    applyDirection(locale);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest(SKIP_SELECTOR)) continue;
      const val = n.nodeValue || '';
      if (val.trim().length < 2 || !/[\p{L}]/u.test(val)) continue;
      nodes.push(n);
    }
    for (const node of nodes) {
      if (!node.isConnected) continue;
      if (!origTextMap.has(node)) origTextMap.set(node, node.nodeValue);
      const src = origTextMap.get(node);
      const next = lang === 'fr' ? src : translateEuleText(src, lang);
      if (next !== node.nodeValue) node.nodeValue = next;
    }

    const els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title],[alt]') : [];
    for (const el of els) {
      if (el.closest(SKIP_SELECTOR)) continue;
      let saved = origAttrMap.get(el);
      if (!saved) {
        saved = {};
        origAttrMap.set(el, saved);
      }
      for (const attr of ATTRS) {
        const cur = el.getAttribute(attr);
        if (cur === null) continue;
        if (!(attr in saved)) saved[attr] = cur;
        const next = lang === 'fr' ? saved[attr] : translateEuleText(saved[attr], lang);
        if (next !== cur) el.setAttribute(attr, next);
      }
    }
  } finally {
    isApplying = false;
  }
}

function scheduleApply() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    applyToRoot(document.getElementById('root') || document.body, currentLang, currentLocale);
  });
}

function ensureObserver() {
  if (observer || typeof MutationObserver === 'undefined') return;
  const target = document.getElementById('root') || document.body;
  if (!target) return;
  let settleTimer = null;
  observer = new MutationObserver(() => {
    if (!isApplying && currentLang !== 'fr') {
      scheduleApply();
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        settleTimer = null;
        if (!isApplying && currentLang !== 'fr') scheduleApply();
      }, 160);
    }
  });
  observer.observe(target, { childList: true, subtree: true, characterData: true });
}

export async function setEuleLanguage(lang, countryCode = '') {
  currentLang = validLang(lang);
  currentLocale = resolveBcp47(lang, countryCode);
  try {
    localStorage.setItem('eqm_lang', currentLang);
    localStorage.setItem('eqm_locale', currentLocale);
  } catch {}
  applyDirection(currentLocale);
  await ensureDictionaries();
  ensureObserver();
  scheduleApply();
}
