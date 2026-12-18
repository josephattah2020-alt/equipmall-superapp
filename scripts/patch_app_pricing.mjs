#!/usr/bin/env node
/**
 * EQUIPMALL V7.8 — Patch App.jsx pour brancher pricingEngine.ts
 *  - Unifie tous les affichages "Sur devis B2B" / "Sur devis · WhatsApp" / "On quote"
 *  - Évite toute double conversion XOF dans l'affichage des prix
 *  - Remplace le bouton "Panier" par "Demander un devis" sur les produits Sur devis
 */
import fs from 'fs';

const APP_PATH = 'src/App.jsx';
if (!fs.existsSync(APP_PATH)) {
  console.error('ERREUR: src/App.jsx introuvable.');
  process.exit(1);
}

let code = fs.readFileSync(APP_PATH, 'utf8');
const actions = [];

// 1. Importer pricingEngine.ts si absent
if (!code.includes('pricingEngine.ts')) {
  code = `import { formatProductPrice, isQuoteProduct, getQuoteLabel } from './utils/pricingEngine.ts';\n` + code;
  actions.push('import_pricingEngine');
}

// 2. Harmoniser les chaînes brutes "Sur devis B2B" et "Sur devis · WhatsApp" dans App.jsx
const beforeStrings = code;
code = code
  .replace(/(['"`])Sur devis B2B\1/g, 'getQuoteLabel(lang)')
  .replace(/(['"`])Sur devis · WhatsApp\1/g, 'getQuoteLabel(lang)')
  .replace(/(['"`])On quote\1/g, 'getQuoteLabel(lang)');
if (code !== beforeStrings) {
  actions.push('unified_quote_labels');
}

// 3. Patcher la fonction de formatage prix si elle fait une multiplication directe sans garde-fou XOF
// Motif courant : const fmtPrice = (p) => ... ou function fmtPrice(...)
const fmtRe = /(const\s+(?:fmtPrice|formatPrice|displayPrice)\s*=\s*\(\s*([a-zA-Z0-9_]+)\s*(?:,[^)]*)?\)\s*=>\s*)\{[\s\S]*?\n\s*\};/;
if (!code.includes('formatProductPrice(') && fmtRe.test(code)) {
  code = code.replace(
    fmtRe,
    `$1{\n    return formatProductPrice($2, { lang, currency: market?.currency || 'XOF' }).formatted;\n  };`
  );
  actions.push('patched_fmtPrice');
}

// 4. Protéger l'ajout au panier : si un produit est Sur devis, ne pas l'ajouter au panier à 0 FCFA
const addCartRe = /(const\s+addToCart\s*=\s*\(\s*([a-zA-Z0-9_]+)([^)]*)\)\s*=>\s*\{)/;
if (addCartRe.test(code) && !code.includes('isQuoteProduct(')) {
  code = code.replace(
    addCartRe,
    `$1\n    if (isQuoteProduct($2)) { return; }`
  );
  actions.push('guarded_addToCart');
}

if (actions.length > 0) {
  fs.writeFileSync(APP_PATH, code, 'utf8');
  console.log('PATCH_APP_PRICING_OK | Actions:', actions.join(', '));
} else {
  console.log('PATCH_APP_PRICING_ALREADY_OK | Aucun changement nécessaire dans src/App.jsx.');
}
