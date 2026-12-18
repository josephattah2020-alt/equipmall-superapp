#!/usr/bin/env node
/**
 * EQUIPMALL V7.8 — Audit et Assainissement Automatique des Prix Catalogue
 * Corrige :
 *  1) Les prix aberrants multipliés par erreur (ex: 2 999 997 000 FCFA -> 3 000 000 FCFA)
 *  2) Les dérives d'arrondi flottant (ex: 7 799 985 -> 7 800 000, 5 800 005 -> 5 800 000)
 *  3) L'harmonisation unique des produits "Sur devis" (price: 0, priceOnQuote: true, priceLabel: "Sur devis")
 */
import fs from 'fs';

const CATALOG_PATH = 'public/data/v7_catalog.json';
const BACKUP_PATH = 'public/data/v7_catalog.before_price_fix.json';
const REPORT_PATH = 'public/data/price_audit_report.json';

if (!fs.existsSync(CATALOG_PATH)) {
  console.error(`ERREUR: ${CATALOG_PATH} introuvable.`);
  process.exit(1);
}

const rawText = fs.readFileSync(CATALOG_PATH, 'utf8');
if (!fs.existsSync(BACKUP_PATH)) {
  fs.writeFileSync(BACKUP_PATH, rawText, 'utf8');
}

const data = JSON.parse(rawText);
const list = Array.isArray(data)
  ? data
  : Array.isArray(data.products)
  ? data.products
  : Array.isArray(data.items)
  ? data.items
  : null;

if (!list) {
  console.error('ERREUR: Format JSON non reconnu dans v7_catalog.json.');
  process.exit(1);
}

const QUOTE_RE = /\b(sur\s*devis|on\s*quote|devis\s*b2b|b2b\s*quote|upon\s*request|request\s*quote|prix\s*sur\s*demande)\b/i;
const HIGH_VALUE_RE = /\b(usine\s*compl[eè]te|ligne\s*de\s*production|centrale\s*(?:solaire|[eé]lectrique|b[eé]ton)|grue\s*[aà]\s*tour|excavatrice\s*min[iè]re|navire|cargo)\b/i;

function roundCommercialXof(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const rounded = Math.round(amount);
  if (rounded >= 100_000) {
    const n1000 = Math.round(rounded / 1000) * 1000;
    if (Math.abs(rounded - n1000) <= 50) return n1000;
    const n500 = Math.round(rounded / 500) * 500;
    if (Math.abs(rounded - n500) <= 25) return n500;
  } else if (rounded >= 5_000) {
    const n100 = Math.round(rounded / 100) * 100;
    if (Math.abs(rounded - n100) <= 10) return n100;
  }
  return rounded;
}

const report = {
  generatedAt: new Date().toISOString(),
  totalProducts: list.length,
  stats: {
    overflowFixed: 0,
    roundingFixed: 0,
    quoteHarmonized: 0,
    pricedNormal: 0,
    highValueToReview: 0,
  },
  overflowChanges: [],
  roundingChanges: [],
  highValueWatchlist: [],
};

for (const p of list) {
  const name = String(p.name || p.title || '');
  const rawPrice = Number(p.price_xof ?? p.price ?? 0);
  const label = String(p.priceLabel || '');
  const isQuote =
    p.priceOnQuote === true ||
    p.onQuote === true ||
    !Number.isFinite(rawPrice) ||
    rawPrice <= 0 ||
    QUOTE_RE.test(label);

  if (isQuote) {
    const prevLabel = p.priceLabel;
    p.price = 0;
    p.price_xof = 0;
    p.priceOnQuote = true;
    p.priceLabel = 'Sur devis';
    if (!p.currency) p.currency = 'XOF';
    if (prevLabel !== 'Sur devis' || rawPrice > 0) {
      report.stats.quoteHarmonized++;
    }
    continue;
  }

  let nextPrice = rawPrice;

  // 1) Détection multiplication aberrante (ex: 2 999 997 000 FCFA -> 3 000 000 FCFA)
  if (nextPrice >= 250_000_000 && !p.verifiedHighValue && !HIGH_VALUE_RE.test(name)) {
    let fixed = null;
    if (nextPrice % 1000 === 0) {
      const candidate = roundCommercialXof(nextPrice / 1000);
      if (candidate >= 50_000 && candidate <= 150_000_000) fixed = candidate;
    }
    if (fixed === null && nextPrice >= 500_000_000) {
      const candidate = roundCommercialXof(nextPrice / 600);
      if (candidate >= 50_000 && candidate <= 150_000_000) fixed = candidate;
    }
    if (fixed !== null) {
      report.overflowChanges.push({
        id: p.id,
        name,
        oldPrice: rawPrice,
        newPrice: fixed,
      });
      nextPrice = fixed;
      report.stats.overflowFixed++;
    }
  }

  // 2) Détection dérive d'arrondi flottant (ex: 7 799 985 -> 7 800 000, 5 800 005 -> 5 800 000)
  const cleanPrice = roundCommercialXof(nextPrice);
  if (cleanPrice !== Math.round(nextPrice)) {
    report.roundingChanges.push({
      id: p.id,
      name,
      oldPrice: nextPrice,
      newPrice: cleanPrice,
    });
    nextPrice = cleanPrice;
    report.stats.roundingFixed++;
  } else {
    nextPrice = cleanPrice;
  }

  p.price = nextPrice;
  p.price_xof = nextPrice;
  p.priceOnQuote = false;
  p.currency = 'XOF';
  p.priceLabel = `${nextPrice.toLocaleString('fr-FR')} FCFA`;
  report.stats.pricedNormal++;

  if (nextPrice >= 50_000_000) {
    report.highValueWatchlist.push({ id: p.id, name, price: nextPrice });
    report.stats.highValueToReview++;
  }
}

fs.writeFileSync(CATALOG_PATH, JSON.stringify(data, null, 2), 'utf8');
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');

console.log('AUDIT_PRIX_V7_8_OK', JSON.stringify(report.stats));
if (report.overflowChanges.length) {
  console.log('Prix aberrants corrigés :', report.overflowChanges.length);
  for (const c of report.overflowChanges.slice(0, 10)) {
    console.log(`  - ${c.name}: ${c.oldPrice.toLocaleString('fr-FR')} -> ${c.newPrice.toLocaleString('fr-FR')} FCFA`);
  }
}
if (report.roundingChanges.length) {
  console.log('Arrondis flottants corrigés :', report.roundingChanges.length);
}
