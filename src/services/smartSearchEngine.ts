/**
 * EQUIPMALL V14.1 — Moteur de Recherche Multilingue Intelligent & Ultra-Rapide (< 5 ms)
 * - Normalisation Unicode sans accents (congelateur == congélateur)
 * - Dictionnaire multilingue strict FR / EN / ES / PT / AR (sans faux positifs "froid" -> ventilateurs/clim)
 * - Séparation stricte Congélateur vs Réfrigérateur / Réfrigérateur mixte
 * - Tolérance aux fautes de frappe (Levenshtein <= 1 sur mots >= 5 caractères)
 * - Score de pertinence pondéré (Titre > Marque/SKU > Sous-catégorie > Catégorie)
 */

export function normalizeSearchText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

// Dictionnaire multilingue STRICT : aucun terme trop large comme "froid" ou "energie"
const STRICT_MULTILINGUAL_MAP: Record<string, string[]> = {
  // Congélateurs (strict)
  freezer: ['congelateur', 'freezer', 'surgelateur', 'bahut'],
  freezers: ['congelateur', 'freezer', 'surgelateur', 'bahut'],
  'chest freezer': ['congelateur bahut', 'congelateur', 'bahut'],
  'deep freezer': ['congelateur', 'surgelateur', 'bahut'],
  congelador: ['congelateur', 'freezer', 'bahut'],
  congelateur: ['congelateur', 'freezer', 'surgelateur', 'bahut'],
  congelateurs: ['congelateur', 'freezer', 'surgelateur', 'bahut'],
  bahut: ['bahut', 'congelateur'],
  فريزر: ['congelateur', 'freezer'],

  // Réfrigérateurs (strict)
  fridge: ['refrigerateur', 'frigo', 'fridge'],
  fridges: ['refrigerateur', 'frigo', 'fridge'],
  refrigerator: ['refrigerateur', 'frigo', 'fridge'],
  refrigerators: ['refrigerateur', 'frigo', 'fridge'],
  nevera: ['refrigerateur', 'frigo'],
  geladeira: ['refrigerateur', 'frigo'],
  frigo: ['frigo', 'refrigerateur'],
  refrigerateur: ['refrigerateur', 'frigo', 'fridge'],
  refrigerateurs: ['refrigerateur', 'frigo', 'fridge'],
  ثلاجة: ['refrigerateur', 'frigo'],

  // Climatiseurs & Ventilateurs (séparés)
  ac: ['climatiseur', 'climatisation', 'split'],
  'air conditioner': ['climatiseur', 'climatisation', 'split'],
  'aire acondicionado': ['climatiseur', 'climatisation', 'split'],
  climatiseur: ['climatiseur', 'climatisation', 'split'],
  split: ['split', 'climatiseur'],
  fan: ['ventilateur', 'brasseur', 'fan'],
  fans: ['ventilateur', 'brasseur', 'fan'],
  ventilador: ['ventilateur', 'brasseur'],
  ventilateur: ['ventilateur', 'brasseur', 'fan'],

  // Énergie & Groupes
  generator: ['groupe electrogene', 'generateur', 'electrogene'],
  generador: ['groupe electrogene', 'generateur'],
  مولد: ['groupe electrogene', 'generateur'],
  solar: ['solaire', 'photovoltaique', 'panneau solaire'],
  inverter: ['onduleur', 'convertisseur'],
  battery: ['batterie', 'accumulateur'],

  // BTP, Industrie & Agricole
  tractor: ['tracteur', 'motoculteur'],
  pump: ['pompe', 'motopompe', 'surpresseur'],
  bomba: ['pompe', 'motopompe'],
  truck: ['camion', 'poids lourd', 'benne'],
  camion: ['camion', 'poids lourd'],
  excavator: ['pelleteuse', 'pelle', 'excavatrice'],
  forklift: ['chariot elevateur', 'transpalette'],
  mixer: ['betonniere', 'malaxeur', 'mixeur', 'batteur'],
  cement: ['ciment'],
  steel: ['acier', 'fer a beton'],
  welding: ['soudure', 'poste a souder', 'soudeuse'],
  oven: ['four', 'cuisiniere'],
  stove: ['cuisiniere', 'rechaud', 'plaque'],
  washer: ['lave linge', 'machine a laver'],
  'washing machine': ['lave linge', 'machine a laver'],
  tv: ['televiseur', 'tele', 'smart tv', 'tv'],
  television: ['televiseur', 'tele', 'smart tv'],
  printer: ['imprimante', 'photocopieur'],
  laptop: ['ordinateur portable', 'laptop', 'pc portable'],
  computer: ['ordinateur', 'pc'],
  phone: ['telephone', 'smartphone'],
  motorcycle: ['moto', 'tricycle'],
  tyre: ['pneu', 'pneumatique'],
  tire: ['pneu', 'pneumatique'],
  'spare part': ['piece detachee', 'piece de rechange'],
  parts: ['piece detachee', 'pieces'],
};

function levenshteinAtMost1(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (la > lb) i += 1;
      else if (lb > la) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  if (i < la || j < lb) edits += 1;
  return edits <= 1;
}

function tokenMatchesWords(term: string, words: string[], fullText: string): boolean {
  if (!term) return false;
  if (term.includes(' ')) return fullText.includes(term);
  if (fullText.includes(term)) return true;
  if (term.length >= 5) {
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (w.length >= 5 && Math.abs(w.length - term.length) <= 1 && levenshteinAtMost1(term, w)) {
        return true;
      }
    }
  }
  return false;
}

function expandToken(tok: string): string[] {
  const direct = STRICT_MULTILINGUAL_MAP[tok];
  if (direct) return Array.from(new Set([tok, ...direct]));
  // Tolérance faute de frappe sur les clés du dictionnaire (ex: "frezer" -> "freezer")
  if (tok.length >= 5) {
    for (const [k, vals] of Object.entries(STRICT_MULTILINGUAL_MAP)) {
      if (!k.includes(' ') && k.length >= 5 && levenshteinAtMost1(tok, k)) {
        return Array.from(new Set([tok, k, ...vals]));
      }
    }
  }
  return [tok];
}

export interface SmartSearchProductInput {
  name?: string;
  brand?: string;
  category?: string;
  subcategory?: string;
  sector?: string;
  division?: string;
  taxCode?: string;
  sellerName?: string;
  originCode?: string;
}

/**
 * Retourne un score de pertinence (> 0 si le produit correspond, 0 sinon).
 */
export function scoreSmartMultilingualSearch(item: SmartSearchProductInput, rawQuery: string): number {
  const qNorm = normalizeSearchText(rawQuery);
  if (!qNorm) return 1;

  const title = normalizeSearchText(item.name || '');
  const brand = normalizeSearchText(item.brand || '');
  const subcat = normalizeSearchText(item.subcategory || '');
  const cat = normalizeSearchText(item.category || '');
  const meta = normalizeSearchText(`${item.sector || ''} ${item.division || ''} ${item.taxCode || ''} ${item.sellerName || ''} ${item.originCode || ''}`);

  const titleWords = title.split(' ').filter(Boolean);
  const subcatWords = subcat.split(' ').filter(Boolean);
  const catWords = cat.split(' ').filter(Boolean);
  const allText = `${title} ${brand} ${subcat} ${cat} ${meta}`;
  const allWords = allText.split(' ').filter(Boolean);

  // Règle d'intention stricte : Congélateur pur vs Réfrigérateur / Mixte
  const wantsFreezerOnly =
    /\b(freezer|freezers|frezer|congelateur|congelateurs|congelador|bahut|surgelateur)\b/.test(qNorm) &&
    !/\b(frigo|fridge|refrigerateur|refrigerator|mixte|combine|combi)\b/.test(qNorm);

  const isFridgeOrMixedTitle =
    /\b(refrigerateur|frigo|fridge|combine|combi|mixte)\b/.test(title) &&
    !title.startsWith('congelateur');

  if (wantsFreezerOnly && isFridgeOrMixedTitle) {
    return 0;
  }

  // Vérification phrase complète d'abord (ex: "chest freezer", "air conditioner")
  const phraseExpansions = STRICT_MULTILINGUAL_MAP[qNorm];
  if (phraseExpansions) {
    let score = 0;
    for (const term of phraseExpansions) {
      if (tokenMatchesWords(term, titleWords, title)) score = Math.max(score, 120);
      else if (tokenMatchesWords(term, subcatWords, subcat)) score = Math.max(score, 55);
      else if (tokenMatchesWords(term, catWords, cat)) score = Math.max(score, 35);
    }
    return score;
  }

  const tokens = qNorm.split(' ').filter((t) => t.length >= 2);
  if (tokens.length === 0) return 1;

  let totalScore = 0;
  for (const tok of tokens) {
    const candidates = expandToken(tok);
    let bestForToken = 0;

    for (const cand of candidates) {
      if (title.startsWith(cand)) {
        bestForToken = Math.max(bestForToken, 140);
      } else if (tokenMatchesWords(cand, titleWords, title)) {
        bestForToken = Math.max(bestForToken, 100);
      } else if (brand && tokenMatchesWords(cand, brand.split(' '), brand)) {
        bestForToken = Math.max(bestForToken, 70);
      } else if (subcat && tokenMatchesWords(cand, subcatWords, subcat)) {
        bestForToken = Math.max(bestForToken, 40);
      } else if (cat && tokenMatchesWords(cand, catWords, cat)) {
        bestForToken = Math.max(bestForToken, 25);
      } else if (tokenMatchesWords(cand, allWords, allText)) {
        bestForToken = Math.max(bestForToken, 10);
      }
    }

    if (bestForToken === 0) return 0; // Tous les mots-clés doivent correspondre
    totalScore += bestForToken;
  }

  // Bonus supplémentaire si le titre correspond directement au début de la requête
  if (title.includes(qNorm)) totalScore += 40;
  return totalScore;
}
