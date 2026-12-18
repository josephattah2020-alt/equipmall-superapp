/* EQUIPMALL V5.4.7.2-R6 — relevant catalogue discovery/search helpers. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.EQM_DISCOVERY_CORE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalize(value) {
    return String(value == null ? '' : value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('fr')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function canonicalSector(value, division) {
    if (division === 'EQUIPMENT' || division === 'Équipements & machines') {
      if (normalize(value) === 'construction btp') return 'Construction, BTP & immobilier';
      if (normalize(value) === 'energie electricite') return 'Énergie & environnement';
    }
    return value;
  }
  function tokens(value) {
    return normalize(value).split(/\s+/).filter(Boolean);
  }

  function productText(product, scope) {
    const p = product || {};
    const supplierFields = [p.seller, p.supplier, p.manufacturer, p.brand, p.country, p.region];
    if (scope === 'suppliers') return normalize(supplierFields.join(' '));
    if (scope === 'categories') return '';
    const fields = [
      p.name, p.name_fr, p.name_en, p.name_pt, p.name_es, p.name_ar,
      p.desc, p.description, p.desc_en, p.desc_pt, p.desc_es, p.desc_ar,
      p.cat, p.category, p.subcategory, p.sector,
      p.seller, p.supplier, p.country, p.region, p.brand, p.model,
      p.manufacturer, p.sku, p.tag, p.keywords, p.originCountry,
      p.origin_country_code, p.availabilityType, p.sourceType,
      p.specifications && JSON.stringify(p.specifications)
    ];
    return normalize(fields.filter(Boolean).join(' '));
  }

  function matchesProduct(product, query, scope = 'all', paths = []) {
    const words = tokens(query);
    if (!words.length || scope === 'categories') return false;
    const path = scope !== "suppliers" && productPath(product, paths);
    if(path && normalize(query)===normalize(path.division)) return true;
    const text = productText(product, scope) + (path ? " " + normalize([path.sector,path.name,classification(product,paths).subcategory].join(" ")) : "");
    return words.every(word => text.includes(word));
  }

  function searchProducts(products, query, scope = 'all', paths = []) {
    return (Array.isArray(products) ? products : []).filter(product => matchesProduct(product, query, scope, paths));
  }

  function searchTaxonomy(paths, query) {
    const words = tokens(query);
    if (!words.length) return [];
    const rows = (Array.isArray(paths) ? paths : []).map(path => {
      const subs = Array.isArray(path.subcategories) ? path.subcategories : [];
      const categoryText = normalize(path.name);
      const matchedSubs = subs.filter(sub => {
        const text = normalize(sub);
        return words.every(word => text.includes(word));
      });
      const categoryMatch = words.every(word => categoryText.includes(word));
      const sectorMatch = words.every(word => normalize(path.sector).includes(word));
      if (categoryMatch) return { ...path, matchType: 'category', relevance: 100, matchedSubcategories: [] };
      if (matchedSubs.length) return { ...path, matchType: 'subcategory', relevance: 90, matchedSubcategories: matchedSubs };
      // A sector name may return its own category paths, but the division label
      // is deliberately excluded: 'machine' must not match every category in
      // the 'Équipements & machines' division.
      if (sectorMatch) return { ...path, matchType: 'sector', relevance: 50, matchedSubcategories: [] };
      return null;
    }).filter(Boolean);
    return rows.sort((a, b) => b.relevance - a.relevance || String(a.name).localeCompare(String(b.name), 'fr'));
  }

  function buildTree(paths) {
    const divisions = new Map();
    (Array.isArray(paths) ? paths : []).forEach(path => {
      const divisionKey = path.divisionCode || path.division || 'OTHER';
      const divisionName = path.division || 'Autres divisions';
      if (!divisions.has(divisionKey)) divisions.set(divisionKey, {
        code: divisionKey, name: divisionName, sectors: new Map(), categoryCount: 0, subcategoryCount: 0
      });
      const division = divisions.get(divisionKey);
      const sectorKey = `${divisionKey}::${normalize(path.sector || path.sectorCode || 'OTHER_SECTOR')}`;
      const sectorName = path.sector || 'Autres secteurs';
      if (!division.sectors.has(sectorKey)) division.sectors.set(sectorKey, {
        code: sectorKey, name: sectorName, categories: [], categoryCount: 0, subcategoryCount: 0
      });
      const sector = division.sectors.get(sectorKey);
      const categoryKey = path.key || `${divisionKey}::${sectorKey}::${path.code || path.name}`;
      if (!sector.categories.some(item => item.key === categoryKey)) {
        const category = {
          key: categoryKey, code: path.code || '', name: path.name || '',
          image: path.img || 'industrial.webp', imageStatus: path.imageStatus || 'category_illustration_existing_asset',
          subcategories: [...new Set((path.subcategories || []).filter(Boolean))]
        };
        sector.categories.push(category);
        sector.categoryCount += 1;
        sector.subcategoryCount += category.subcategories.length;
        division.categoryCount += 1;
        division.subcategoryCount += category.subcategories.length;
      }
    });
    return [...divisions.values()].map(division => ({
      ...division,
      sectors: [...division.sectors.values()].map(sector => ({
        ...sector,
        categories: sector.categories.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
      })).sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    })).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  function productPath(product, paths) {
    const rows = paths.filter(p => normalize(p.name) === normalize(product.cat || product.category));
    const exact = rows.filter(p => (!product.division || [p.division,p.divisionCode].some(x=>normalize(x)===normalize(product.division))) && (!product.sector || normalize(canonicalSector(p.sector,p.divisionCode))===normalize(canonicalSector(product.sector,p.divisionCode))));
    const sub = exact.filter(p => product.subcategory && (p.subcategories||[]).some(x=>normalize(x)===normalize(product.subcategory)));
    return sub.length===1 ? sub[0] : exact.length===1 ? exact[0] : null;
  }
  function classification(product, paths) {
    const path = productPath(product, paths);
    const sub = path && (path.subcategories||[]).find(x=>normalize(x)===normalize(product.subcategory));
    return {path, subcategory:sub||null, complete:!!(path&&sub)};
  }
  function matchesPath(product, paths, filters) {
    const active = x => x && x !== 'Tous';
    if (![filters.division,filters.sector,filters.category,filters.subcategory].some(active)) return true;
    const p = productPath(product,paths);
    if (!p) return false;
    return (!active(filters.division)||p.division===filters.division) && (!active(filters.sector)||p.sector===filters.sector) && (!active(filters.category)||p.name===filters.category) && (!active(filters.subcategory)||normalize(product.subcategory)===normalize(filters.subcategory) && (p.subcategories||[]).includes(filters.subcategory));
  }
  return { classification, canonicalSector, productPath, matchesPath, normalize, tokens, matchesProduct, searchProducts, searchTaxonomy, buildTree };
});
