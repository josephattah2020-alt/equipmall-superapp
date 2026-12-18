import fs from 'fs';

const APP_PATH = 'src/App.jsx';
if (!fs.existsSync(APP_PATH)) {
  console.error('ERREUR: src/App.jsx introuvable.');
  process.exit(1);
}

let code = fs.readFileSync(APP_PATH, 'utf8');
let changed = false;

// 1. Ajouter les imports si absents
if (!code.includes('countryLangMap.js')) {
  code = `import { langForCountry } from './utils/countryLangMap.js';\nimport { setAutoI18nLang } from './utils/autoI18nEngine.js';\n` + code;
  changed = true;
}

// 2. Brancher la synchronisation automatique Pays -> Langue + Moteur DOM 12 langues
if (!code.includes('setAutoI18nLang(lang)')) {
  // Repérer le useEffect ou la déclaration de state lang / market
  const langStateRe = /(const\s*\[\s*lang\s*,\s*setLang\s*\]\s*=\s*useState\([^)]*\)\s*;)/;
  if (langStateRe.test(code)) {
    code = code.replace(
      langStateRe,
      `$1
  useEffect(() => { setAutoI18nLang(lang); }, [lang]);`
    );
    changed = true;
  }
}

if (!code.includes('langForCountry(')) {
  // Repérer le changement de market (onChange ou useEffect sur market)
  const marketStateRe = /(const\s*\[\s*market\s*,\s*setMarket\s*\]\s*=\s*useState\([^)]*\)\s*;)/;
  if (marketStateRe.test(code)) {
    code = code.replace(
      marketStateRe,
      `$1
  useEffect(() => {
    const targetLang = langForCountry(market?.code || market?.name);
    if (targetLang && targetLang !== lang) setLang(targetLang);
  }, [market?.code, market?.name]);`
    );
    changed = true;
  }
}

if (changed) {
  fs.writeFileSync(APP_PATH, code, 'utf8');
  console.log('PATCH_APP_I18N_COUNTRY_OK | Alignement automatique Pays -> Langue + traduction totale 12 langues activés dans src/App.jsx.');
} else {
  console.log('PATCH_APP_I18N_COUNTRY_ALREADY_OK | src/App.jsx est déjà synchronisé.');
}
