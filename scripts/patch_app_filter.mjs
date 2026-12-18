import fs from 'fs';

const APP_PATH = 'src/App.jsx';
if (!fs.existsSync(APP_PATH)) {
  console.error('ERREUR: src/App.jsx introuvable.');
  process.exit(1);
}

let code = fs.readFileSync(APP_PATH, 'utf8');
let changed = false;

// 1. Corriger le bug de filtrage où avail==='all' masque les produits hors-Togo même quand un filtre tax.* est actif
const bugRe = /if\s*\(\s*!ql\s*\)\s*\{\s*if\s*\(\s*avail\s*===\s*['"]all['"]\s*&&\s*loc\s*&&\s*pc\s*!==\s*market\.code\s*\)\s*return\s+false\s*;/;
if (bugRe.test(code)) {
  code = code.replace(
    bugRe,
    "const hasTaxFilter=Boolean(tax.div||tax.sec||tax.cat||tax.sub||tax.country||tax.stock||tax.brand||tax.condition||tax.saleMode);\n      if(!ql){if(avail==='all'&&!hasTaxFilter&&loc&&pc!==market.code)return false;"
  );
  changed = true;
}

// 2. Ajouter les filtres complémentaires tax.brand, tax.condition, tax.saleMode juste après tax.sub ou tax.country
if (!code.includes('tax.condition')) {
  const anchorRe = /(if\s*\(\s*tax\.sub\s*&&\s*p\.subcat\s*!==\s*tax\.sub\s*\)\s*return\s+false\s*;)/;
  if (anchorRe.test(code)) {
    code = code.replace(
      anchorRe,
      `$1
      if(tax.brand&&String(p.brand||'').toLowerCase()!==String(tax.brand).toLowerCase())return false;
      if(tax.condition&&(p.condition||'Neuf')!==tax.condition)return false;
      if(tax.saleMode&&(p.saleMode||'Achat')!==tax.saleMode)return false;`
    );
    changed = true;
  }
}

if (changed) {
  fs.writeFileSync(APP_PATH, code, 'utf8');
  console.log('PATCH_APP_FILTER_OK | src/App.jsx mis à jour : les filtres Division/Secteur/Catégorie/Marque affichent 100% des produits comptés.');
} else if (code.includes('hasTaxFilter')) {
  console.log('PATCH_APP_FILTER_ALREADY_APPLIED | src/App.jsx contient déjà le correctif hasTaxFilter.');
} else {
  console.log('PATCH_APP_FILTER_WARN | Motif exact non trouvé dans src/App.jsx — vérifiez les lignes 45-70 de src/App.jsx.');
}
