// Alignement automatique Pays -> Langue principale parmi les 12 langues EQUIPMALL
// Langues supportées : fr, en, es, pt, ar, de, tr, zh-CN, hi, ru, ja, he

const COUNTRY_CODE_TO_LANG = {
  // Francophone (Afrique & International)
  TG: 'fr', ML: 'fr', CI: 'fr', SN: 'fr', BJ: 'fr', BF: 'fr', NE: 'fr', GN: 'fr',
  CM: 'fr', GA: 'fr', CG: 'fr', CD: 'fr', TD: 'fr', CF: 'fr', DJ: 'fr', KM: 'fr',
  MG: 'fr', BI: 'fr', RW: 'fr', FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr', HT: 'fr',

  // Anglophone (Afrique & International)
  GM: 'en', GH: 'en', NG: 'en', SL: 'en', LR: 'en', KE: 'en', UG: 'en', TZ: 'en',
  ZA: 'en', ZW: 'en', ZM: 'en', BW: 'en', NA: 'en', MW: 'en', LS: 'en', SZ: 'en',
  ET: 'en', SS: 'en', MU: 'en', SC: 'en', GB: 'en', UK: 'en', US: 'en', CA: 'en',
  AU: 'en', NZ: 'en', IE: 'en', SG: 'en',

  // Lusophone (Portugais)
  AO: 'pt', MZ: 'pt', CV: 'pt', GW: 'pt', ST: 'pt', PT: 'pt', BR: 'pt',

  // Arabophone (Arabe - RTL)
  MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', EG: 'ar', MR: 'ar', SD: 'ar', SO: 'ar',
  SA: 'ar', AE: 'ar', QA: 'ar', KW: 'ar', OM: 'ar', BH: 'ar', JO: 'ar', LB: 'ar', IQ: 'ar',

  // Hispanophone (Espagnol)
  GQ: 'es', ES: 'es', MX: 'es', CO: 'es', AR: 'es', CL: 'es', PE: 'es',

  // Germanophone (Allemand)
  DE: 'de', AT: 'de', CH: 'de',

  // Autres grands marchés industriels & sourcing
  TR: 'tr',
  CN: 'zh-CN', HK: 'zh-CN', TW: 'zh-CN',
  IN: 'hi',
  RU: 'ru', BY: 'ru', KZ: 'ru',
  JP: 'ja',
  IL: 'he',
};

const COUNTRY_NAME_TO_LANG = {
  gambia: 'en', gambie: 'en', ghana: 'en', nigeria: 'en', kenya: 'en',
  'south africa': 'en', 'afrique du sud': 'en', uganda: 'en', ouganda: 'en',
  tanzania: 'en', tanzanie: 'en', liberia: 'en', 'sierra leone': 'en',
  ethiopia: 'en', ethiopie: 'en', 'united kingdom': 'en', 'united states': 'en',
  togo: 'fr', mali: 'fr', senegal: 'fr', 'cote d ivoire': 'fr', 'ivory coast': 'fr',
  benin: 'fr', 'burkina faso': 'fr', niger: 'fr', guinee: 'fr', guinea: 'fr',
  cameroun: 'fr', cameroon: 'fr', gabon: 'fr', congo: 'fr', france: 'fr',
  angola: 'pt', mozambique: 'pt', 'cabo verde': 'pt', 'cap vert': 'pt',
  'guinee bissau': 'pt', portugal: 'pt', bresil: 'pt', brazil: 'pt',
  maroc: 'ar', morocco: 'ar', algerie: 'ar', algeria: 'ar', tunisie: 'ar', tunisia: 'ar',
  egypte: 'ar', egypt: 'ar', mauritanie: 'ar', mauritania: 'ar', soudan: 'ar',
  turquie: 'tr', turkey: 'tr', chine: 'zh-CN', china: 'zh-CN',
  allemagne: 'de', germany: 'de', espagne: 'es', spain: 'es',
  inde: 'hi', india: 'hi', russie: 'ru', russia: 'ru', japon: 'ja', japan: 'ja',
  israel: 'he',
};

export function langForCountry(codeOrName) {
  const raw = String(codeOrName || '').trim();
  if (!raw) return 'fr';
  const upper = raw.toUpperCase();
  if (COUNTRY_CODE_TO_LANG[upper]) return COUNTRY_CODE_TO_LANG[upper];
  const clean = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim();
  if (COUNTRY_NAME_TO_LANG[clean]) return COUNTRY_NAME_TO_LANG[clean];
  for (const [k, v] of Object.entries(COUNTRY_NAME_TO_LANG)) {
    if (clean.includes(k)) return v;
  }
  return 'fr';
}
