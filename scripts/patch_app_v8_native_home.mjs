#!/usr/bin/env node
/**
 * EQUIPMALL V8.3 — Active EquipmallV8Shell comme véritable expérience d'accueil par défaut
 * tout en conservant un basculement en 1 clic vers la vue classique V7 et l'Admin Suite.
 * Corrige également le bug d'affichage brut {tr(lang,7)} / {tr(lang,8)} dans src/App.jsx.
 */
import fs from 'fs';

const APP_PATH = 'src/App.jsx';
if (!fs.existsSync(APP_PATH)) {
  console.error('ERREUR: src/App.jsx introuvable.');
  process.exit(1);
}

let code = fs.readFileSync(APP_PATH, 'utf8');
const actions = [];

// 1. Nettoyer le bug d'affichage littéral "{tr(lang,7)}" / "{tr(lang,8)}" s'il existe en chaîne JSX
const beforeTr = code;
code = code
  .replace(/['"`]\{tr\(lang,\s*7\)\}['"`]/g, `'Historique'`)
  .replace(/['"`]\{tr\(lang,\s*8\)\}['"`]/g, `'Retours'`)
  .replace(/>(\s*⏳\s*)\{tr\(lang,\s*7\)\}/g, '>$1Historique')
  .replace(/>(\s*🔄\s*)\{tr\(lang,\s*8\)\}/g, '>$1Retours');
if (code !== beforeTr) {
  actions.push('fixed_raw_tr_labels');
}

// 2. Importer EquipmallV8Shell
if (!code.includes('EquipmallV8Shell')) {
  code = `import EquipmallV8Shell from './components/v8/EquipmallV8Shell.jsx';\n` + code;
  actions.push('import_EquipmallV8Shell');
}

// 3. Ajouter le state v8NativeHome (activé par défaut !)
if (!code.includes('v8NativeHome')) {
  const anchorRe = /(const\s*\[\s*lang\s*,\s*setLang\s*\]\s*=\s*useState\([^)]*\)\s*;)/;
  if (anchorRe.test(code)) {
    code = code.replace(
      anchorRe,
      `$1\n  const [v8NativeHome, setV8NativeHome] = useState(true);`
    );
    actions.push('state_v8NativeHome');
  }
}

// 4. Si v8NativeHome est vrai (et pas dans l'Admin), rendre directement EquipmallV8Shell comme écran principal
if (!code.includes('<EquipmallV8Shell')) {
  // Chercher le return principal de App (le dernier "return (" de niveau composant)
  const retIdx = code.lastIndexOf('return (');
  if (retIdx !== -1) {
    const guardSnippet = `  if (v8NativeHome && !(typeof showAdmin !== 'undefined' && showAdmin)) {
    return (
      <EquipmallV8Shell
        rawProducts={typeof products !== 'undefined' ? products : []}
        lang={typeof lang !== 'undefined' ? lang : 'fr'}
        setLang={typeof setLang === 'function' ? setLang : undefined}
        market={typeof market !== 'undefined' ? market : { code: 'TG', name: 'Togo', currency: 'XOF' }}
        cartCount={typeof cart !== 'undefined' && Array.isArray(cart) ? cart.length : 0}
        onAddToCart={typeof addToCart === 'function' ? addToCart : undefined}
        onOpenCart={typeof setShowCart === 'function' ? () => { setV8NativeHome(false); setShowCart(true); } : () => setV8NativeHome(false)}
        onOpenAdmin={typeof setShowAdmin === 'function' ? () => { setV8NativeHome(false); setShowAdmin(true); } : () => setV8NativeHome(false)}
        onSwitchClassicV7={() => setV8NativeHome(false)}
      />
    );
  }\n\n  `;
    code = code.slice(0, retIdx) + guardSnippet + code.slice(retIdx);
    actions.push('mounted_v8_as_default_home');
  }
}

if (actions.length > 0) {
  fs.writeFileSync(APP_PATH, code, 'utf8');
  console.log('PATCH_V8_3_NATIVE_HOME_OK | Actions:', actions.join(', '));
} else {
  console.log('PATCH_V8_3_ALREADY_OK | EquipmallV8Shell est déjà l’accueil par défaut.');
}
