/* EQUIPMALL V5.4.7.2-R6 — locale, taxonomy and hierarchical administration workspace. */
(function () {
  'use strict';

  const VERSION = '5.4.7.2-R7';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const divisionLabels = {
    EQUIPMENT: 'Équipements & machines',
    MATERIALS: 'Matériaux & matières premières',
    GLOBAL_TRADE: 'Commerce international & logistique',
    INTELLIGENCE: 'Numérique & intelligence',
    OTHER: 'Autres divisions'
  };
  window.EQM_DIVISION_LABELS = divisionLabels;
  let taxonomyReady = false;
  let integrationPanelAdded = false;

  function divisionLabel(code, fallback = '') {
    return divisionLabels[code] || fallback || code || divisionLabels.OTHER;
  }

  function categoryImageFor(name, sector = '') {
    const clean = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const category = clean(name);
    const parent = clean(sector);
    // Match the category first. A broad parent such as 'logistique' must not
    // override a more precise child such as 'entreposage & stockage'.
    if (/rayonnage|stockage|entrepot|entreposage|rack|palett/.test(category)) return 'warehouse.webp';
    if (/chariot elevateur|manutention|palette|levage/.test(category)) return 'forklift.webp';
    if (/solaire|photovoltaique|borne.*recharge|station.*recharge/.test(category)) return 'solar.webp';
    if (/groupe electrogene|generateur|onduleur|batterie|electricite|eclairage|transformateur/.test(category)) return 'generator.webp';
    if (/pompe|tuyau|plomberie|eau|assainissement|irrigation|forage|filtration|canalisation/.test(category)) return 'pipes.webp';
    if (/ciment|beton|materiaux de construction|granulat|brique/.test(category)) return 'cement.webp';
    if (/acier|fer a beton|metaux|minerais|profil/.test(category)) return 'steel.webp';
    if (/pelle|chargeuse|bulldozer|chantier|extraction|concassage|machinisme|foreuse|tracteur|niveleuse/.test(category)) return 'excavator.webp';
    if (/transport|conteneur|livraison|transit|douane|flotte|vehicule|camion|remorque|portuaire/.test(category)) return 'port.webp';
    if (/occasion|reconditionne|reprise|recyclage|automobile|garage|atelier/.test(category)) return 'loader.webp';
    if (/agriculture|elevage|peche|aquaculture|intrants/.test(category)) return 'loader.webp';
    if (/stockage|logistique|commerce|distribution|mobilier|bibliotheque|agencement|reception|literie/.test(category)) return 'warehouse.webp';
    if (/logistique|transport|conteneur|transit/.test(parent)) return 'port.webp';
    if (/agriculture|elevage|peche/.test(parent)) return 'loader.webp';
    if (/construction|btp/.test(parent)) return 'cement.webp';
    if (/energie|electricite/.test(parent)) return 'generator.webp';
    if (/materiaux|acier|matiere premiere/.test(parent)) return 'steel.webp';
    if (/numerique|informatique|telecom/.test(parent)) return 'industrial.webp';
    return 'industrial.webp';
  }

  async function loadTaxonomy() {
    if (window.EQM_TAXONOMY_DATA?.product_sectors?.length) return window.EQM_TAXONOMY_DATA;
    const response = await fetch('/data/taxonomy_hierarchy_v5_5.json', { cache: 'force-cache' });
    if (!response.ok) throw new Error('Taxonomie V5.5 indisponible');
    const data = await response.json();
    if (!Array.isArray(data.divisions) || !Array.isArray(data.product_sectors) || !Array.isArray(data.nodes)) {
      throw new Error('Taxonomie V5.5 incomplète');
    }
    window.EQM_TAXONOMY_DATA = data;
    window.EQM_STATIC_TAXONOMY_NODES = data.nodes;
    return data;
  }

  function buildTaxonomy(data) {
    // Keep category identity by its full parent path. A repeated display label
    // can legitimately belong to more than one sector; flattening by label
    // alone silently detaches one of those relationships.
    const paths = new Map();
    const add = (name, divisionCode, sector, subcategories = [], code = '', source = 'local', sectorCode = '', image = '') => {
      const cleanName = String(name || '').trim();
      if (!cleanName) return;
      const divCode = divisionCode || 'OTHER';
      const divName = divisionLabel(divCode);
      const sectorName = window.EQM_DISCOVERY_CORE?.canonicalSector(String(sector || 'Autres secteurs').trim(),divCode) || String(sector || 'Autres secteurs').trim();
      const stableCode = String(code || '').trim();
      let key = stableCode ? `${divCode}::${sectorCode || sectorName}::${stableCode}` : '';
      if (!key) {
        const existing = [...paths.entries()].find(([, item]) =>
          item.name === cleanName && item.divisionCode === divCode && item.sector === sectorName
        );
        key = existing?.[0] || `${divCode}::${sectorCode || sectorName}::name:${cleanName}`;
      }
      const current = paths.get(key) || {
        key, name: cleanName, division: divName, divisionCode: divCode,
        sector: sectorName, originalSector: String(sector || 'Autres secteurs').trim(), sectorCode: sectorCode || '', subcategories: [],
        code: stableCode, source, icon: '▦', img: categoryImageFor(cleanName, sectorName), count: 0,
        imageStatus: 'category_illustration_existing_asset'
      };
      const suppliedImage = String(image || '').split('/').pop();
      if (suppliedImage && /^[a-z0-9._-]+\.(?:webp|png|jpe?g|svg)$/i.test(suppliedImage)) current.img = suppliedImage;
      current.subcategories = [...new Set([
        ...(current.subcategories || []),
        ...(subcategories || []).map(x => String(x).trim()).filter(Boolean)
      ])];
      if (!current.code && stableCode) current.code = stableCode;
      if (current.source !== source && source !== 'local_or_legacy') current.source = `${current.source}+${source}`;
      paths.set(key, current);
    };

    // Legacy V5.1 four-level hierarchy.
    (data.divisions || []).forEach(division => {
      (division.sectors || []).forEach(sector => {
        (sector.categories || []).forEach(category => {
          add(category.name, division.code, sector.label, category.subcategories || [], category.code || '', 'taxonomie_v5_1', sector.code || '', category.image || categoryImageFor(category.name, sector.label));
        });
      });
    });

    // Extended V5.2 sector catalogue. Keep every category under its own sector.
    (data.product_sectors || []).forEach(sector => {
      (sector.categories || []).forEach(category => {
        add(category.name, sector.division_code || 'EQUIPMENT', sector.label_fr, category.subcategories || [], category.code || '', 'sector_catalog_v5_2', sector.code || '', category.image || categoryImageFor(category.name, sector.label_fr));
      });
    });

    // Merge legacy and user-defined records into the correct parent path.
    // Old V5.0 category objects often have no division field; never attach those
    // records to a synthetic OTHER division when a matching CORE path exists.
    const localLists = [];
    try { if (Array.isArray(categories)) localLists.push(...categories); } catch (_) {}
    try { if (Array.isArray(eqmCategories)) localLists.push(...eqmCategories); } catch (_) {}
    try {
      const custom = JSON.parse(localStorage.getItem('eqm_taxonomy_custom_paths') || '[]');
      if (Array.isArray(custom)) localLists.push(...custom);
    } catch (_) {}
    const divisionCodeFor = value =>
      Object.keys(divisionLabels).find(code => code === value) ||
      Object.keys(divisionLabels).find(code => divisionLabels[code] === value) || '';
    localLists.forEach(category => {
      const explicitSectors = Array.isArray(category.sectors) && category.sectors.length
        ? category.sectors.filter(value => value && value !== 'Plusieurs secteurs')
        : [category.sector && category.sector !== 'Plusieurs secteurs' ? category.sector : ''];
      const inferredSector = category.sector || (() => {
        try { return EQM_SECTOR_BY_CAT[category.name] || ''; } catch (_) { return ''; }
      })();
      const sectorNames = [...new Set(explicitSectors.filter(Boolean).length ? explicitSectors.filter(Boolean) : [inferredSector].filter(Boolean))];
      const explicitDivisions = Array.isArray(category.divisions) && category.divisions.length
        ? category.divisions.filter(value => value && value !== 'Plusieurs divisions')
        : [category.division && category.division !== 'Plusieurs divisions' ? category.division : ''].filter(Boolean);
      const explicitCodes = [...new Set([
        ...explicitDivisions.map(divisionCodeFor).filter(Boolean),
        (category.division === 'Plusieurs divisions' ? '' : (category.divisionCode || category.division_code || ''))
      ].filter(Boolean))];
      const sameName = [...paths.values()].filter(item => item.name === category.name);
      let matches = sameName.filter(item =>
        (!explicitCodes.length || explicitCodes.includes(item.divisionCode)) &&
        (!sectorNames.length || sectorNames.some(n => (window.EQM_DISCOVERY_CORE?.canonicalSector(n,item.divisionCode)||n) === item.sector))
      );
      if (matches.length > 1 && sectorNames.length && !explicitCodes.length) {
        const exactOriginal = matches.filter(item => sectorNames.includes(item.originalSector));
        if (exactOriginal.length) matches = exactOriginal;
      }
      // If the legacy sector label drifted but the category has one unambiguous
      // CORE parent, merge into that parent rather than manufacture an orphan.
      if (!matches.length && !explicitCodes.length && sameName.length === 1) matches = sameName;
      if (!matches.length && !explicitCodes.length && !sectorNames.length && sameName.length > 1) {
        // A previously aggregated category has lost its exact parent. Preserve
        // its visual metadata but do not copy a mixed subcategory list to every parent.
        sameName.forEach(existing => {
          existing.icon = category.icon || existing.icon;
          existing.img = category.img || existing.img;
          existing.count = Number(category.count || existing.count || 0);
        });
        return;
      }
      if (matches.length) {
        const aggregateRecord =
          (Array.isArray(category.sectors) && category.sectors.filter(Boolean).length > 1) ||
          (Array.isArray(category.divisions) && category.divisions.filter(Boolean).length > 1) ||
          category.sector === 'Plusieurs secteurs' || category.division === 'Plusieurs divisions';
        matches.forEach(existing => {
          // Aggregated compatibility records contain a union of child labels.
          // Never copy that union into every parent; exact additions are stored
          // separately in eqm_taxonomy_custom_paths.
          if (!aggregateRecord) {
            existing.subcategories = [...new Set([...(existing.subcategories || []), ...(category.subcategories || [])])];
          }
          existing.icon = category.icon || existing.icon;
          existing.img = category.img || existing.img;
          existing.count = Number(category.count || existing.count || 0);
        });
        return;
      }
      const sectorName = sectorNames[0] || 'Autres secteurs';
      const inferredDivision = [...paths.values()].find(item => item.sector === sectorName)?.divisionCode || 'OTHER';
      const divCode = explicitCodes[0] || inferredDivision;
      add(category.name, divCode, sectorName, category.subcategories || [], category.code || '', 'local_or_legacy', category.sectorCode || '');
    });

    const pathList = [...paths.values()].sort((a, b) =>
      a.division.localeCompare(b.division, 'fr') ||
      a.sector.localeCompare(b.sector, 'fr') ||
      a.name.localeCompare(b.name, 'fr')
    );

    // Backward-compatible unique category list for the existing catalogue/admin forms.
    const aggregate = new Map();
    pathList.forEach(item => {
      const current = aggregate.get(item.name) || {
        name: item.name, icon: item.icon, img: item.img, imageStatus: item.imageStatus || 'category_illustration_existing_asset', count: item.count,
        divisions: [], sectors: [], subcategories: [], paths: [], code: item.code || ''
      };
      if (!current.divisions.includes(item.division)) current.divisions.push(item.division);
      if (!current.sectors.includes(item.sector)) current.sectors.push(item.sector);
      current.subcategories = [...new Set([...current.subcategories, ...(item.subcategories || [])])];
      current.paths.push(item.key);
      if (!current.code && item.code) current.code = item.code;
      aggregate.set(item.name, current);
    });
    const categoryList = [...aggregate.values()].map(item => ({
      ...item,
      division: item.divisions.length === 1 ? item.divisions[0] : 'Plusieurs divisions',
      divisionCode: item.divisions.length === 1
        ? (pathList.find(path => path.name === item.name)?.divisionCode || 'OTHER') : 'OTHER',
      sector: item.sectors.length === 1 ? item.sectors[0] : 'Plusieurs secteurs',
      subcategories: [...new Set(item.subcategories)]
    })).sort((a, b) => a.name.localeCompare(b.name, 'fr'));

    const sectors = [...new Set(pathList.map(x => x.sector).filter(Boolean))].sort((a, b) => {
      const legacy = typeof EQM_SECTORS !== 'undefined' ? EQM_SECTORS : [];
      const ai = legacy.indexOf(a), bi = legacy.indexOf(b);
      if (ai >= 0 && bi >= 0) return ai - bi;
      if (ai >= 0) return -1;
      if (bi >= 0) return 1;
      return a.localeCompare(b, 'fr');
    });
    const divisionOrder = ['Équipements & machines', 'Matériaux & matières premières', 'Commerce international & logistique', 'Numérique & intelligence', 'Autres divisions'];
    const divisions = [...new Set(pathList.map(x => x.division).filter(Boolean))].sort((a, b) => {
      const ai = divisionOrder.indexOf(a), bi = divisionOrder.indexOf(b);
      if (ai >= 0 && bi >= 0) return ai - bi;
      if (ai >= 0) return -1;
      if (bi >= 0) return 1;
      return a.localeCompare(b, 'fr');
    });

    window.EQM_TAXONOMY_PATHS = pathList;
    window.EQM_TAXONOMY_CATEGORIES = categoryList;
    window.EQM_SECTOR_OPTIONS = sectors;
    window.EQM_DIVISION_OPTIONS = divisions;
    window.EQM_CATEGORY_META = Object.fromEntries(categoryList.map(item => [item.name, item]));
    window.EQM_CATEGORIES_FOR_FILTER = (division = 'Tous', sector = 'Tous') => {
      const seen = new Set();
      return pathList.filter(item =>
        (division === 'Tous' || item.division === division) &&
        (sector === 'Tous' || item.sector === sector)
      ).filter(item => {
        const key = `${item.divisionCode}::${item.sectorCode || item.sector}::${item.name}`;
        if (seen.has(key)) return false;
        seen.add(key); return true;
      }).map(item => ({ ...item, subcategories: [...(item.subcategories || [])] }));
    };
    window.EQM_SECTORS_FOR_DIVISION = (division = 'Tous') => [...new Set(pathList
      .filter(item => division === 'Tous' || item.division === division)
      .map(item => item.sector))].sort((a, b) => a.localeCompare(b, 'fr'));
    window.EQM_SUBCATEGORIES_FOR_CATEGORY = (category, sector = 'Tous', division = 'Tous') => {
      if (!category || category === 'Tous') return [];
      return [...new Set(pathList.filter(item =>
        item.name === category &&
        (sector === 'Tous' || item.sector === sector) &&
        (division === 'Tous' || item.division === division)
      ).flatMap(item => item.subcategories || []))];
    };
    window.EQM_CATEGORY_META_FOR_PRODUCT = product => {
      const name = product?.cat || product?.category || '';
      const division = product?.division || '';
      const sector = product?.sector || '';
      const candidates = pathList.filter(item => item.name === name);
      return candidates.find(item =>
        (!sector || sector === 'Autres secteurs' || item.sector === sector) &&
        (!division || division === 'Autres divisions' || item.division === division || item.divisionCode === division)
      ) || candidates.find(item => !sector || sector === 'Autres secteurs' || item.sector === sector) || candidates[0] || window.EQM_CATEGORY_META[name] || null;
    };

    try {
      categories.splice(0, categories.length, ...categoryList.map(item => ({ ...item })));
      eqmCategories = categoryList.map(item => ({ ...item, subcategories: [...(item.subcategories || [])] }));
      localStorage.setItem('eqm_categories', JSON.stringify(eqmCategories));
    } catch (error) {
      console.warn('EQUIPMALL taxonomy merge:', error?.message || error);
    }

    // Normalize legacy product metadata against the exact category parent path.
    try {
      products.forEach(product => {
        const candidates = pathList.filter(item => item.name === (product?.cat || product?.category || ''));
        const meta = window.EQM_CATEGORY_META_FOR_PRODUCT(product);
        if (!meta) return;
        const validDivision = candidates.some(item => item.division === product.division || item.divisionCode === product.division);
        const validSector = candidates.some(item => item.sector === product.sector);
        const selectedPath = candidates.find(item => item.division === meta.division && item.sector === meta.sector);
        const validSubcategory = !!selectedPath && (selectedPath.subcategories || []).includes(product.subcategory);
        // Store the French display label, not an internal code or an obsolete label.
        product.division = meta.division;
        if (!validSector || product.sector !== meta.sector) product.sector = meta.sector;
        const explicit = /panneau solaire/i.test(product.name) ? 'Panneaux solaires' : /chariot élévateur/i.test(product.name) ? 'Chariots élévateurs' : /pelle hydraulique/i.test(product.name) ? 'Pelles hydrauliques' : /groupe électrogène/i.test(product.name) ? 'Groupes électrogènes' : '';
        if (product.demo && explicit && meta.subcategories?.includes(explicit)) product.subcategory = explicit;
        else if (!validSubcategory) product.subcategory = '';
      });
    } catch (_) {}

    taxonomyReady = true;
    try { window.dispatchEvent(new CustomEvent('eqm:taxonomy-ready', { detail: { paths: pathList.length } })); } catch (_) {}
    return pathList;
  }

  window.EQM_REBUILD_TAXONOMY = (data) => buildTaxonomy(data || window.EQM_TAXONOMY_DATA);

  function updateSelect(select, values, selected, placeholder = 'Tous') {
    if (!select) return;
    const unique = [...new Set((values || []).filter(Boolean))];
    const html = `<option value="${esc(placeholder)}">${esc(placeholder)}</option>` + unique.map(value =>
      `<option value="${esc(value)}">${esc(value)}</option>`
    ).join('');
    // Avoid rewriting identical option trees: the modal MutationObserver also watches childList.
    if (select.innerHTML !== html) select.innerHTML = html;
    const next = unique.includes(selected) ? selected : placeholder;
    if (select.value !== next) select.value = next;
  }

  function normalizeCatalogFilterState() {
    if (!taxonomyReady || state.route !== 'catalog') return;
    state.filters.division = state.filters.division || 'Tous';
    state.filters.sector = state.filters.sector || 'Tous';
    state.filterCat = state.filterCat || 'Tous';
    state.filters.subcategory = state.filters.subcategory || 'Tous';
    if (state.filters.division !== 'Tous' && !window.EQM_DIVISION_OPTIONS.includes(state.filters.division)) state.filters.division = 'Tous';
    const validSectors = window.EQM_SECTORS_FOR_DIVISION(state.filters.division);
    if (state.filters.sector !== 'Tous' && !validSectors.includes(state.filters.sector)) state.filters.sector = 'Tous';
    const validCategories = window.EQM_CATEGORIES_FOR_FILTER(state.filters.division, state.filters.sector).map(x => x.name);
    if (state.filterCat !== 'Tous' && !validCategories.includes(state.filterCat)) state.filterCat = 'Tous';
    const validSubcategories = window.EQM_SUBCATEGORIES_FOR_CATEGORY(state.filterCat, state.filters.sector, state.filters.division);
    if (state.filters.subcategory !== 'Tous' && !validSubcategories.includes(state.filters.subcategory)) state.filters.subcategory = 'Tous';
  }

  function refreshCatalogFilters() {
    const panel = $('.filter-panel');
    if (!panel || state.route !== 'catalog' || !taxonomyReady) return;
    normalizeCatalogFilterState();
    const divisionValue = state.filters.division || 'Tous';
    const sectorValue = state.filters.sector || 'Tous';
    const categoryValue = state.filterCat || 'Tous';
    const subcategoryValue = state.filters.subcategory || 'Tous';
    updateSelect($('#eqm-division-filter', panel), window.EQM_DIVISION_OPTIONS, divisionValue);
    updateSelect($('#eqm-sector-filter', panel), window.EQM_SECTORS_FOR_DIVISION(divisionValue), sectorValue);
    updateSelect($('#eqm-category-filter', panel), window.EQM_CATEGORIES_FOR_FILTER(divisionValue, sectorValue).map(x => x.name), categoryValue);
    updateSelect($('#eqm-subcategory-filter', panel), window.EQM_SUBCATEGORIES_FOR_CATEGORY(categoryValue, sectorValue, divisionValue), subcategoryValue);
  }

  function syncDependentForm(form, changedField = '') {
    if (!form || !taxonomyReady) return;
    const division = form.querySelector('[data-eqm-division]');
    const sector = form.querySelector('[data-eqm-sector]');
    const category = form.querySelector('[data-eqm-category]');
    const subcategory = form.querySelector('[data-eqm-subcategory]');
    const currentDivision = division?.value || 'Tous';
    const currentSector = sector?.value || 'Tous';
    const currentCategory = category?.value || '';

    if (division && sector) {
      updateSelect(sector, window.EQM_SECTORS_FOR_DIVISION(currentDivision), currentSector, 'Sélectionner un secteur');
    }
    const activeSector = sector?.value || currentSector;
    if (category) {
      const categoryNames = window.EQM_CATEGORIES_FOR_FILTER(currentDivision, activeSector).map(x => x.name);
      updateSelect(category, categoryNames, currentCategory, 'Sélectionner une catégorie');
    }
    const activeCategory = category?.value || currentCategory;
    const subs = window.EQM_SUBCATEGORIES_FOR_CATEGORY(activeCategory, activeSector, currentDivision);
    if (subcategory) {
      if (subcategory.tagName === 'SELECT') updateSelect(subcategory, subs, subcategory.value, 'Sélectionner une sous-catégorie');
      else {
        const listId = subcategory.getAttribute('list');
        const list = listId ? document.getElementById(listId) : null;
        if (list) { const html = subs.map(value => `<option value="${esc(value)}"></option>`).join(''); if (list.innerHTML !== html) list.innerHTML = html; }
      }
    }
  }

  function bindTaxonomyForms(root = document) {
    $$('form[data-form="eqm-admin-product"],form[data-form="rfq"],form[data-form="eqm-category"]', root).forEach(form => syncDependentForm(form));
  }

  function addIntegrationCenter(content) {
    if (!content || $('#eqm-integrations-center', content)) return;
    const google = $('#eqm-google-center', content);
    if (!google) return;
    const section = document.createElement('section');
    section.className = 'section eqm-integrations-center';
    section.id = 'eqm-integrations-center';
    section.innerHTML = `
      <div class="section-head"><div><h2>CONNECTEURS ET INTÉGRATIONS DE L’ÉCOSYSTÈME</h2><p>Centre de préparation des connexions externes d'EQUIPMALL.</p></div><span class="eqm-status-pill eqm-status-pending">Architecture à configurer</span></div>
      <div class="eqm-integration-intro"><b>Règle de sécurité :</b> les connexions Google, Meta, Microsoft, Yahoo, les paiements et les transporteurs ne sont pas déclarés actifs par la simple présence de ces cartes. Chaque connexion nécessite une application enregistrée, des autorisations, des secrets côté serveur, des tests et une validation du marché.</div>
      <div class="eqm-integration-grid">
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-google">G</div><div><h3>Google Workspace & Cloud</h3><p>Search Console, Analytics, Tag Manager, Maps, Merchant Center, Ads, OAuth et services professionnels.</p><span class="eqm-status-pill eqm-status-pending">À connecter</span><a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a><a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console</a></div></article>
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-meta">M</div><div><h3>Meta — Facebook & Instagram</h3><p>Connexion des Pages, comptes professionnels, campagnes publicitaires, événements et publications autorisées.</p><span class="eqm-status-pill eqm-status-pending">À connecter</span><a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer">Meta for Developers</a><a href="https://business.facebook.com/" target="_blank" rel="noopener noreferrer">Meta Business Suite</a></div></article>
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-microsoft">O</div><div><h3>Microsoft — Outlook & Hotmail</h3><p>Connexion Microsoft, Microsoft 365, identité Entra, notifications et échanges professionnels autorisés.</p><span class="eqm-status-pill eqm-status-pending">À connecter</span><a href="https://entra.microsoft.com/" target="_blank" rel="noopener noreferrer">Microsoft Entra</a><a href="https://learn.microsoft.com/graph/" target="_blank" rel="noopener noreferrer">Microsoft Graph</a></div></article>
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-yahoo">Y</div><div><h3>Yahoo Mail & Identity</h3><p>Étude de disponibilité des API et des flux OAuth adaptés aux fonctions réellement nécessaires.</p><span class="eqm-status-pill eqm-status-review">Étude préalable</span><a href="https://developer.yahoo.com/" target="_blank" rel="noopener noreferrer">Yahoo Developer Network</a></div></article>
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-payments">₣</div><div><h3>Paiements & wallet</h3><p>Mobile Money, cartes, virements, wallets partenaires, remboursements, rapprochement et séquestre si juridiquement disponible.</p><span class="eqm-status-pill eqm-status-review">Par pays et partenaire habilité</span><small>Les fonds ne doivent pas être conservés par EQUIPMALL sans cadre réglementaire et partenaire agréé.</small></div></article>
        <article class="eqm-integration-card"><div class="eqm-integration-icon eqm-logistics">↗</div><div><h3>Logistique & commerce international</h3><p>Transporteurs, transitaires, douanes, suivi des expéditions, assurance, Incoterms et preuves de livraison.</p><span class="eqm-status-pill eqm-status-pending">À connecter</span><small>Connecteurs activés après vérification des partenaires et des zones couvertes.</small></div></article>
      </div>
      <div class="eqm-integration-footnote">Architecture cible : OAuth 2.0 / OpenID Connect lorsque disponible, callbacks HTTPS, stockage chiffré des jetons côté serveur, rotation des secrets, journal d'audit, consentements et révocation. Aucune clé privée ne doit être placée dans le JavaScript public.</div>`;
    google.insertAdjacentElement('afterend', section);
    integrationPanelAdded = true;
  }

  function marketPricingCurrencyFor(code) {
    const country = (typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES : []).find(item => item.code === code);
    return (typeof EQM_CURRENCY_BY_CODE !== 'undefined' && EQM_CURRENCY_BY_CODE[code]) || country?.currency || '';
  }

  function marketPricingCountryOptions(selectedCode) {
    const rows = typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES : [];
    return rows.map(country => `<option value="${esc(country.code)}" data-currency="${esc(marketPricingCurrencyFor(country.code))}" ${country.code === selectedCode ? 'selected' : ''}>${esc(country.name)} · ${esc(marketPricingCurrencyFor(country.code) || 'Devise à configurer')}</option>`).join('');
  }

  function marketPricingCurrencyOptions(selected) {
    const rows = typeof EQM_CURRENCIES !== 'undefined' ? EQM_CURRENCIES : [];
    const codes = [...new Set(rows.map(item => item.currency_code).filter(Boolean))];
    if (!codes.length) codes.push('XOF','XAF','EUR','USD','GHS','NGN','KES','MAD','CNY');
    return codes.map(code => `<option value="${esc(code)}" ${code === selected ? 'selected' : ''}>${esc(code)}</option>`).join('');
  }

  function addMarketPricingPanel(content) {
    if (!content || $('#eqm-admin-market-pricing', content)) return;
    const countryCode = typeof eqmMarketCode === 'function' ? eqmMarketCode(state.market) : 'TG';
    const marketCurrency = marketPricingCurrencyFor(countryCode) || 'XOF';
    const countries = marketPricingCountryOptions(countryCode);
    const currencies = marketPricingCurrencyOptions(marketCurrency);
    const section = document.createElement('section');
    section.className = 'section eqm-market-pricing';
    section.id = 'eqm-admin-market-pricing';
    section.innerHTML = `
      <div class="section-head"><div><h2>PRIX DES MARCHÉS & APPROVISIONNEMENT INTERNATIONAL</h2><p>Deux circuits distincts : prix réellement observés chez les fournisseurs locaux et coût rendu des produits importés.</p></div><span class="eqm-status-pill eqm-status-review">Outil de préparation · brouillons locaux</span></div>
      <div class="eqm-pricing-policy"><b>Règle de fiabilité :</b> aucun prix n'est présenté comme réel sans fournisseur identifié, source, date d'observation, devise et validation. Les droits et taxes douaniers doivent provenir d'une source officielle ou d'un devis de transitaire ; ils ne sont pas inventés par le calculateur.</div>
      <div class="eqm-market-pricing-grid">
        <article class="eqm-market-pricing-card">
          <div class="eqm-market-pricing-card-head"><span class="eqm-pricing-step">01</span><div><h3>Prix disponible sur le marché local</h3><p>Produit acheté auprès d'un vendeur ou distributeur présent dans le pays de destination.</p></div></div>
          <form id="eqm-market-local-price-form" class="eqm-market-pricing-form">
            <div class="field"><label>Marché / pays</label><select name="marketCode" data-eqm-market-local required>${countries}</select></div>
            <div class="field"><label>Devise locale</label><select name="currency" data-eqm-local-currency required>${currencies}</select></div>
            <div class="field full"><label>Produit / désignation précise</label><input name="productName" required placeholder="Ex. Ciment CPJ 42,5 — sac de 50 kg"></div>
            <div class="field"><label>Catégorie</label><input name="category" placeholder="Catégorie EQUIPMALL"></div>
            <div class="field"><label>Fournisseur local</label><input name="supplier" required placeholder="Nom du fournisseur / magasin"></div>
            <div class="field"><label>Prix constaté</label><input name="price" type="number" min="0.01" step="0.01" required></div>
            <div class="field"><label>Unité</label><input name="unit" required placeholder="sac, pièce, tonne…"></div>
            <div class="field"><label>Quantité minimale</label><input name="minimumQuantity" type="number" min="1" step="1" value="1"></div>
            <div class="field"><label>Date d'observation</label><input name="observedAt" type="date" required></div>
            <div class="field"><label>Validité / prochaine vérification</label><input name="validUntil" type="date"></div>
            <div class="field full"><label>Source / preuve (URL, proforma, facture, relevé terrain)</label><input name="sourceReference" required placeholder="URL ou référence du justificatif vérifiable"></div>
            <div class="field full"><button class="btn btn-orange" type="submit">Enregistrer le relevé local en brouillon</button><small class="form-help">Le relevé reste dans ce navigateur. Il n'est ni publié ni synchronisé avec Supabase dans cette version.</small></div>
          </form>
          <div id="eqm-market-local-drafts" class="eqm-pricing-drafts" aria-live="polite"></div>
        </article>
        <article class="eqm-market-pricing-card">
          <div class="eqm-market-pricing-card-head"><span class="eqm-pricing-step">02</span><div><h3>Coût rendu d'un produit importé</h3><p>Calculer le coût d'acquisition estimatif à destination, en tenant compte des frais réels saisis.</p></div></div>
          <form id="eqm-import-landed-cost-form" class="eqm-market-pricing-form">
            <div class="field"><label>Pays de destination</label><select name="marketCode" data-eqm-market-import required>${countries}</select></div>
            <div class="field"><label>Devise de destination</label><select name="localCurrency" data-eqm-import-currency required>${currencies}</select></div>
            <div class="field full"><label>Produit / référence</label><input name="productName" required placeholder="Produit, modèle et spécification"></div>
            <div class="field"><label>Pays d'origine / usine</label><input name="originCountry" required placeholder="Ex. Chine, Turquie, Inde…"></div>
            <div class="field"><label>Fournisseur / usine</label><input name="supplier" required placeholder="Raison sociale du fournisseur"></div>
            <div class="field"><label>Prix d'achat fournisseur</label><input name="supplierPrice" type="number" min="0" step="0.01" required></div>
            <div class="field"><label>Devise fournisseur</label><select name="supplierCurrency" required>${marketPricingCurrencyOptions('USD')}</select></div>
            <div class="field"><label>Incoterm de l'offre fournisseur</label><select name="incoterm" required>${['EXW','FCA','FAS','FOB','CFR','CIF','CPT','CIP','DAP','DPU','DDP'].map(code => `<option value="${code}" ${code === 'FOB' ? 'selected' : ''}>${code}</option>`).join('')}</select></div>
            <div class="field"><label>Taux de change appliqué</label><input name="fxRate" type="number" min="0.000001" step="0.000001" value="1" required><small class="form-help">1 unité de devise fournisseur = ce nombre d'unités de devise destination.</small></div>
            <div class="field"><label>Source et date du taux</label><input name="fxReference" required placeholder="Source + date du taux vérifié"></div>
            <div class="field"><label>Code SH / HS (si connu)</label><input name="hsCode" placeholder="Classement tarifaire à vérifier"></div>
            <div class="field full"><div class="eqm-pricing-subhead">Frais additionnels — tous les montants ci-dessous en devise de destination</div></div>
            <div class="field"><label>Frais à l'origine / manutention</label><input name="originCosts" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Emballage / inspection</label><input name="packagingInspection" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Transport intérieur origine</label><input name="originInland" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Fret international</label><input name="freight" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Transbordement / groupage</label><input name="transshipment" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Assurance transport</label><input name="insurance" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Droits de douane</label><input name="customsDuty" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>TVA / taxes à l'importation</label><input name="importTaxes" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Port / terminal / transit</label><input name="portTransit" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Transitaire / dédouanement</label><input name="brokerage" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Stockage / manutention destination</label><input name="storage" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Transport intérieur destination</label><input name="destinationInland" type="number" min="0" step="0.01" value="0"></div>
            <div class="field"><label>Autres frais directement imputables</label><input name="otherCosts" type="number" min="0" step="0.01" value="0"></div>
            <div class="field full"><label>Référence tarif douanier / devis transitaire</label><input name="customsReference" required placeholder="Code SH, source officielle, avis ou devis daté"></div>
            <div class="field"><label>Unités conformes réceptionnées</label><input name="goodUnits" type="number" min="1" step="1" value="1" required></div>
            <div class="field"><label>Marge commerciale cible (%)</label><input name="targetMargin" type="number" min="0" max="90" step="0.1" value="20"></div>
            <div class="field full"><button class="btn btn-orange" type="submit">Calculer le coût rendu estimatif</button></div>
          </form>
          <div id="eqm-import-landed-cost-result" class="eqm-landed-result" aria-live="polite"><b>Résultat du calcul</b><p>Complétez les données fournisseur, le taux de change et les frais vérifiés pour obtenir une estimation.</p></div>
        </article>
      </div>
      <div class="eqm-pricing-roadmap-note"><b>Limite de cette version :</b> ces outils sont des brouillons et simulations locales. Les prix ne sont pas automatiquement récupérés chez les commerçants, les tarifs douaniers ne sont pas calculés par code SH, et aucun relevé n'est publié. La synchronisation Supabase et les sources tarifaires pays par pays seront développées après le diagnostic SQL V5.5.</div>`;
    const overview = $('#eqm-admin-overview', content);
    if (overview) overview.insertAdjacentElement('afterend', section);
    else content.prepend(section);
    const localForm = $('#eqm-market-local-price-form', section);
    const today = new Date().toISOString().slice(0, 10);
    if (localForm?.elements.namedItem('observedAt')) localForm.elements.namedItem('observedAt').value = today;
    renderMarketPriceDrafts(section);
    refreshMarketPricingCountryOptions(section);
  }

  function refreshMarketPricingCountryOptions(root = document) {
    const localSelect = $('#eqm-market-local-price-form select[name="marketCode"]', root);
    const importSelect = $('#eqm-import-landed-cost-form select[name="marketCode"]', root);
    [localSelect, importSelect].forEach(select => {
      if (!select) return;
      const previous = select.value || (typeof eqmMarketCode === 'function' ? eqmMarketCode(state.market) : 'TG');
      const count = typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES.length : 0;
      if (count && select.options.length !== count) {
        select.innerHTML = marketPricingCountryOptions(previous);
        if ([...select.options].some(option => option.value === previous)) select.value = previous;
      }
    });
    const localForm = $('#eqm-market-local-price-form', root);
    const importForm = $('#eqm-import-landed-cost-form', root);
    const currencySelects = [
      localForm?.elements.namedItem('currency'),
      importForm?.elements.namedItem('localCurrency'),
      importForm?.elements.namedItem('supplierCurrency')
    ].filter(Boolean);
    const currencyCount = typeof EQM_CURRENCIES !== 'undefined' ? EQM_CURRENCIES.length : 0;
    currencySelects.forEach(select => {
      const previous = select.value;
      if (currencyCount && select.options.length !== currencyCount) {
        select.innerHTML = marketPricingCurrencyOptions(previous);
        if ([...select.options].some(option => option.value === previous)) select.value = previous;
      }
    });
    if (localForm && localSelect && localForm.elements.namedItem('currency')) {
      localForm.elements.namedItem('currency').value = marketPricingCurrencyFor(localSelect.value) || localForm.elements.namedItem('currency').value;
    }
    if (importForm && importSelect && importForm.elements.namedItem('localCurrency')) {
      importForm.elements.namedItem('localCurrency').value = marketPricingCurrencyFor(importSelect.value) || importForm.elements.namedItem('localCurrency').value;
    }
  }

  function renderMarketPriceDrafts(root = document) {
    const target = $('#eqm-market-local-drafts', root);
    if (!target) return;
    let rows = [];
    try { rows = JSON.parse(localStorage.getItem('eqm_market_price_drafts_v55') || '[]'); } catch (_) {}
    target.innerHTML = rows.length
      ? `<b>Derniers relevés enregistrés sur cet appareil</b><ul>${rows.slice(0, 5).map(row => `<li><span>${esc(row.productName)} · ${esc(row.marketName)}</span><b>${esc(row.priceLabel)}</b><small>${esc(row.supplier)} · ${esc(row.observedAt)} · Brouillon non publié</small></li>`).join('')}</ul>`
      : '<small>Aucun relevé local enregistré sur cet appareil.</small>';
  }

  function marketPricingNumber(form, name) {
    const field = form.elements.namedItem(name);
    const value = Number(field?.value || 0);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  }

  function marketPricingFormat(amount, currency) {
    try { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount); }
    catch (_) { return `${amount.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${currency}`; }
  }

  function calculateLandedCost(input) {
    const supplierPrice = Number(input?.supplierPrice || 0);
    const fxRate = Number(input?.fxRate || 0);
    const goodUnits = Number(input?.goodUnits || 0);
    const margin = Number(input?.targetMargin || 0);
    const costFields = ['originCosts','packagingInspection','originInland','freight','transshipment','insurance','customsDuty','importTaxes','portTransit','brokerage','storage','destinationInland','otherCosts'];
    const costValues = costFields.map(key => Number(input?.[key] || 0));
    if (!Number.isFinite(supplierPrice) || supplierPrice < 0 || !Number.isFinite(fxRate) || fxRate <= 0 || !Number.isFinite(goodUnits) || goodUnits <= 0 || !Number.isFinite(margin) || margin < 0 || margin >= 100 || costValues.some(value => !Number.isFinite(value) || value < 0)) {
      throw new Error('Données de calcul invalides.');
    }
    const additionalCosts = costValues.reduce((sum, value) => sum + value, 0);
    const supplierInLocal = supplierPrice * fxRate;
    const total = supplierInLocal + additionalCosts;
    const unitCost = total / goodUnits;
    const targetPrice = margin > 0 ? unitCost / (1 - margin / 100) : unitCost;
    return { supplierInLocal, additionalCosts, total, unitCost, targetPrice, goodUnits, margin };
  }
  window.EQM_CALCULATE_LANDED_COST = calculateLandedCost;

  function handleMarketPricingSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'eqm-market-local-price-form') {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const country = (typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES : []).find(item => item.code === values.marketCode);
      const price = Number(values.price);
      if (!Number.isFinite(price) || price <= 0) { alert('Saisissez un prix local supérieur à zéro.'); return; }
      const row = {
        ...values, price, minimumQuantity: Math.max(1, Number(values.minimumQuantity || 1)),
        marketName: country?.name || values.marketCode,
        priceLabel: marketPricingFormat(price, values.currency),
        status: 'draft', verified: false, createdAt: new Date().toISOString()
      };
      let rows = [];
      try { rows = JSON.parse(localStorage.getItem('eqm_market_price_drafts_v55') || '[]'); } catch (_) {}
      rows.unshift(row);
      localStorage.setItem('eqm_market_price_drafts_v55', JSON.stringify(rows.slice(0, 100)));
      renderMarketPriceDrafts(form.closest('#eqm-admin-market-pricing') || document);
      form.reset();
      const localCurrency = form.elements.namedItem('currency');
      const marketSelect = form.elements.namedItem('marketCode');
      if (marketSelect && localCurrency) localCurrency.value = marketPricingCurrencyFor(marketSelect.value) || 'XOF';
      if (form.elements.namedItem('observedAt')) form.elements.namedItem('observedAt').value = new Date().toISOString().slice(0, 10);
      alert('Relevé enregistré en brouillon local. Il n’est pas publié ni synchronisé avec Supabase.');
      return;
    }
    if (form.id === 'eqm-import-landed-cost-form') {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const supplierPrice = Number(values.supplierPrice);
      const fxRate = Number(values.fxRate);
      const goodUnits = Number(values.goodUnits);
      const margin = Number(values.targetMargin || 0);
      if (!Number.isFinite(supplierPrice) || supplierPrice < 0 || !Number.isFinite(fxRate) || fxRate <= 0 || !Number.isFinite(goodUnits) || goodUnits <= 0 || margin < 0 || margin >= 100) {
        alert('Vérifiez le prix fournisseur, le taux de change, les unités conformes et la marge cible.'); return;
      }
      let calculation;
      try { calculation = calculateLandedCost({ ...values, ...Object.fromEntries(['originCosts','packagingInspection','originInland','freight','transshipment','insurance','customsDuty','importTaxes','portTransit','brokerage','storage','destinationInland','otherCosts'].map(key => [key, marketPricingNumber(form, key)])) }); }
      catch (error) { alert(error.message); return; }
      const { supplierInLocal, additionalCosts, total, unitCost, targetPrice } = calculation;
      const localCurrency = values.localCurrency || 'XOF';
      const result = $('#eqm-import-landed-cost-result', form.closest('#eqm-admin-market-pricing') || document);
      if (result) result.innerHTML = `<b>Estimation du coût rendu · ${esc(values.incoterm || 'Incoterm à confirmer')}</b><div class="eqm-landed-result-grid"><div><small>Prix fournisseur converti</small><strong>${esc(marketPricingFormat(supplierInLocal, localCurrency))}</strong></div><div><small>Frais additionnels</small><strong>${esc(marketPricingFormat(additionalCosts, localCurrency))}</strong></div><div><small>Coût total estimé</small><strong>${esc(marketPricingFormat(total, localCurrency))}</strong></div><div><small>Coût rendu / unité conforme</small><strong>${esc(marketPricingFormat(unitCost, localCurrency))}</strong></div><div><small>Prix de vente indicatif à ${esc(margin)} % de marge</small><strong>${esc(marketPricingFormat(targetPrice, localCurrency))}</strong></div></div><p class="eqm-landed-warning">Simulation uniquement. Hypothèses : tous les frais additionnels sont saisis dans la devise de destination ; les droits et taxes sont saisis à partir d'une référence vérifiée. Vérifiez les frais déjà inclus dans l'Incoterm ${esc(values.incoterm || '')} pour éviter tout double comptage. Le calcul ne remplace pas une liquidation douanière ni un devis de transitaire.</p>`;
      return;
    }
  }

  function adminNavItems(content) {
    const candidates = [
      ['Vue générale', 'eqm-admin-overview', 'Pilotage'],
      ['Accès & backend', 'eqm-admin-backend', 'Pilotage'],
      ['Site & coordonnées', 'eqm-admin-site-content', 'Site public'],
      ['Pages publiques', 'eqm-admin-pages', 'Site public'],
      ['Blocs éditoriaux', 'eqm-admin-blocks', 'Site public'],
      ['Publications du site', 'eqm-admin-publications', 'Site public'],
      ['FAQ & assistance', 'eqm-admin-faq', 'Site public'],
      ['Référencement SEO', 'eqm-admin-seo', 'Site public'],
      ['Catalogue & offres', 'eqm-admin-catalog', 'Commerce'],
      ['Prix locaux & import', 'eqm-admin-market-pricing', 'Commerce'],
      ['Taxonomie liée', 'eqm-admin-taxonomy', 'Commerce'],
      ['Demandes & messages', 'eqm-admin-inbox', 'Commerce'],
      ['Contrôle CORE', 'eqm-core-control', 'International'],
      ['Google & Growth', 'eqm-google-center', 'Croissance'],
      ['Connecteurs externes', 'eqm-integrations-center', 'Croissance'],
      ['Identité & thème', 'v54-brand-studio', 'Croissance'],
      ['Publicité & campagnes', 'v54-ads-studio', 'Croissance'],
      ['Données & intelligence', 'v54-research-center', 'Croissance'],
      ['SEO & indexation', 'v54-seo-center', 'Croissance'],
      ['Notifications', 'v54-notifications', 'Croissance'],
      ['Sauvegarde & transfert', 'eqm-admin-backup', 'Outils']
    ];
    return candidates.filter(([, id]) => id === 'eqm-admin-overview' || document.getElementById(id));
  }

  function assignAdminSectionIds(content) {
    const map = [
      ['Connexion au backend sécurisé', 'eqm-admin-backend'],
      ['Contenus du site et coordonnées', 'eqm-admin-site-content'],
      ['Textes des pages publiques', 'eqm-admin-pages'],
      ['Blocs éditoriaux personnalisés', 'eqm-admin-blocks'],
      ['Questions fréquentes (FAQ)', 'eqm-admin-faq'],
      ['Référencement naturel (SEO)', 'eqm-admin-seo'],
      ['Catalogue et offres', 'eqm-admin-catalog'],
      ['Taxonomie des catégories', 'eqm-admin-taxonomy'],
      ['Boîte de réception commerciale', 'eqm-admin-inbox'],
      ['Sauvegarde et transfert', 'eqm-admin-backup']
    ];
    $$('h2,h3', content).forEach(heading => {
      const title = heading.textContent.trim();
      const match = map.find(([label]) => title.toLowerCase().includes(label.toLowerCase()));
      if (!match) return;
      const section = heading.closest('section') || heading.closest('.module-panel');
      if (section && !section.id) section.id = match[1];
    });
  }

  function adminTabFromLocation() {
    const hash = location.hash || '';
    if (hash.startsWith('#/admin')) {
      const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
      return new URLSearchParams(query).get('tab') || 'eqm-admin-overview';
    }
    const legacy = hash.replace(/^#/, '');
    return /^(eqm-admin-|eqm-core-|eqm-google-|eqm-integrations-|v54-)/.test(legacy)
      ? legacy : 'eqm-admin-overview';
  }

  function syncAdminTabFromLocation(scroll = true) {
    const requested = adminTabFromLocation();
    const id = requested;
    const canonical = `#/admin?tab=${encodeURIComponent(id)}`;
    if (location.hash !== canonical) history.replaceState({ eqmAdminSection: id }, '', canonical);
    const links = $$('.eqm-admin-nav a');
    links.forEach(item => item.classList.toggle('is-active', item.dataset.eqmAdminNav === id));
    const activeLink = links.find(item => item.dataset.eqmAdminNav === id);
    const activeGroup = activeLink?.closest('.eqm-admin-nav-group');
    if (activeGroup) activeGroup.open = true;
    const currentTitle = $('.eqm-admin-current-title');
    if (currentTitle) currentTitle.textContent = activeLink?.textContent.trim() || 'Vue générale';
    const target = document.getElementById(id);
    if (scroll && target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    return id;
  }
  window.EQM_SYNC_ADMIN_TAB = syncAdminTabFromLocation;

  let lastAdminAutoAnchor = null;
  function avatarKey(){const id=typeof eqmAdminSession!=='undefined'&&eqmAdminSession?.user?.id;return id?'eqm-avatar-r158:'+id:null;}
  function localAvatar(){try{return avatarKey()?localStorage.getItem(avatarKey()):null;}catch{return null;}}
  document.addEventListener('change',async e=>{
    if(!e.target.matches('[data-eqm-avatar-file]'))return;
    const file=e.target.files?.[0], key=avatarKey();if(!file||!key)return;
    try{if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>12*1024*1024)throw Error();
      const bmp=await createImageBitmap(file),c=document.createElement('canvas');c.width=c.height=256;const n=Math.min(bmp.width,bmp.height);c.getContext('2d').drawImage(bmp,(bmp.width-n)/2,(bmp.height-n)/2,n,n,0,0,256,256);bmp.close();if(key!==avatarKey())return;localStorage.setItem(key,c.toDataURL('image/jpeg',.88));window.render();
    }catch{alert('Photo non enregistrée. Choisissez un JPEG, PNG ou WebP de moins de 12 Mo.');}
  },true);
  document.addEventListener('click',e=>{if(e.target.closest('[data-eqm-avatar-remove]')){const key=avatarKey();if(key)localStorage.removeItem(key);window.render();}},true);
  function enhanceAdminWorkspace() {
    if (state.route !== 'admin') return;
    const app = $('#app');
    const main = $('main.page', app);
    if (!main) return;
    app.classList.add('eqm-admin-app');
    $('.topline', app)?.remove();
    $('.main-header', app)?.remove();
    $('footer', app)?.remove();
    $('.site-footer', app)?.remove();
    $('.mobile-bottom', app)?.remove();

    const accessTitle = $('h1', main)?.textContent?.trim().toLowerCase() || '';
    if (accessTitle.includes('accès administrateur')) {
      main.classList.add('eqm-admin-login-page');
      return;
    }
    if ($('.eqm-admin-shell', main)) {
      refreshMarketPricingCountryOptions(main);
      return;
    }

    const originalChildren = Array.from(main.children);
    const shell = document.createElement('div');
    shell.className = 'eqm-admin-shell';
    const sidebar = document.createElement('aside');
    sidebar.className = 'eqm-admin-sidebar';
    sidebar.id = 'eqm-admin-sidebar';
    sidebar.setAttribute('aria-label', 'Menu principal de l’administration');
    const backdrop = document.createElement('button');
    backdrop.type = 'button';
    backdrop.className = 'eqm-admin-backdrop';
    backdrop.setAttribute('aria-label', 'Fermer le menu d’administration');
    const content = document.createElement('div');
    content.className = 'eqm-admin-main';
    originalChildren.forEach(child => content.appendChild(child));
    shell.append(sidebar, backdrop, content);
    main.appendChild(shell);
    main.classList.add('eqm-admin-page');

    const firstWrap = $('.wrap:not(.v54-admin-hub)', content);
    const title = $('.page-title', firstWrap);
    const email = (typeof eqmAdminSession !== 'undefined' && eqmAdminSession?.user?.email) || 'Administrateur local';
    const rawAvatar = localAvatar() || (typeof eqmAdminSession !== 'undefined' ? eqmAdminSession?.user?.user_metadata?.avatar_url || eqmAdminSession?.user?.user_metadata?.picture : '');
    const avatar = typeof rawAvatar==='string' && /^(https:\/\/|data:image\/jpeg;base64,)/i.test(rawAvatar) ? `<img src="${esc(rawAvatar)}" alt="Photo de profil" referrerpolicy="no-referrer">` : esc(String(email).slice(0,1).toUpperCase());
    const role = (typeof eqmAdminRole !== 'undefined' && eqmAdminRole) || 'Mode démonstration';
    const backendReady = typeof eqmSupabase !== 'undefined' && !!eqmSupabase;
    const published = (typeof products !== 'undefined' ? products.filter(p => !p.demo && p.status === 'published').length : 0);
    const demos = (typeof products !== 'undefined' ? products.filter(p => p.demo).length : 0);
    const countryCount = (typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES.length : 249);
    const taxonomyNodes = window.EQM_TAXONOMY_DATA?.nodes || [];
    const categoryCount = taxonomyNodes.filter(node => node.node_type === 'category').length || window.EQM_TAXONOMY_CATEGORIES?.length || 0;
    const subcategoryCount = taxonomyNodes.filter(node => node.node_type === 'subcategory').length || 0;
    const legacyCategoryCount = taxonomyNodes.filter(node => node.node_type === 'category' && node.source === 'taxonomie_v5_1').length;
    const extendedCategoryCount = taxonomyNodes.filter(node => node.node_type === 'category' && node.source !== 'taxonomie_v5_1').length;
    const legacySubcategoryCount = taxonomyNodes.filter(node => node.node_type === 'subcategory' && node.source === 'taxonomie_v5_1').length;
    const extendedSubcategoryCount = taxonomyNodes.filter(node => node.node_type === 'subcategory' && node.source !== 'taxonomie_v5_1').length;
    const sectorCount = taxonomyNodes.filter(node => node.node_type === 'sector').length || 0;
    const channelCount = window.EQM_TAXONOMY_DATA?.channels?.length || 5;

    if (title && !$('#eqm-admin-overview', content)) {
      const overview = document.createElement('section');
      overview.className = 'eqm-admin-overview';
      overview.id = 'eqm-admin-overview';
      overview.innerHTML = `
        <div class="eqm-admin-overview-head"><div><span class="eqm-admin-eyebrow">HORIZONXPERT · EQUIPMALL</span><h2>Vue générale</h2></div><div class="eqm-admin-overview-actions"><span class="eqm-status-pill ${backendReady ? 'eqm-status-ready' : 'eqm-status-review'}">${backendReady ? 'Supabase configuré' : 'Mode local'}</span></div></div>
        <div class="eqm-admin-metrics">
          <article><span>Offres commerciales publiées</span><b>${published}</b><small>Offres non démonstratives présentes dans cette session</small></article>
          <article><span>Pays & territoires</span><b>${countryCount}</b><small>Registre ISO 3166-1 embarqué</small></article>
          <article><span>Catégories liées · total</span><b>${categoryCount}</b><small>${legacyCategoryCount} historiques + ${extendedCategoryCount} étendues</small></article>
          <article><span>Sous-catégories liées · total</span><b>${subcategoryCount}</b><small>${legacySubcategoryCount} historiques + ${extendedSubcategoryCount} étendues · ${sectorCount} secteurs · ${channelCount} canaux</small></article>
        </div>
        <details class="eqm-admin-overview-note"><summary>État du système et précautions</summary><p>${backendReady ? 'Le backend Supabase est configuré. Les opérations restent soumises aux rôles, aux politiques RLS et à la disponibilité des migrations.' : 'Mode local : les modifications réalisées ici restent dans ce navigateur. Connectez Supabase et vérifiez les rôles/RLS avant toute exploitation partagée.'} Les images de catégories sont des illustrations représentatives issues du pack local ; elles ne remplacent pas les photos vérifiées des offres vendeurs. ${demos ? `${demos} fiches de démonstration sont conservées et ne sont pas comptées comme offres commerciales publiées.` : ''}</p></details>`;
      title.insertAdjacentElement('afterend', overview);
    }

    assignAdminSectionIds(content);
    addIntegrationCenter(content);
    addMarketPricingPanel(content);
    const nav = adminNavItems(content);
    const groups = [...new Set(nav.map(item => item[2]))];
    const groupIcons = {
      'Pilotage': '◈', 'Site public': '▤', 'Commerce': '▦',
      'International': '◎', 'Croissance': '↗', 'Outils': '⚙'
    };
    const linkIcons = {
      'eqm-admin-overview':'⌂','eqm-admin-backend':'⚙','eqm-admin-site-content':'▣',
      'eqm-admin-pages':'▤','eqm-admin-blocks':'▧','eqm-admin-publications':'✎','eqm-admin-faq':'?',
      'eqm-admin-seo':'⌕','eqm-admin-catalog':'▦','eqm-admin-market-pricing':'¤',
      'eqm-admin-taxonomy':'⌘','eqm-admin-inbox':'✉','eqm-core-control':'◎',
      'eqm-google-center':'G','eqm-integrations-center':'↔','v54-brand-studio':'✦',
      'v54-ads-studio':'▣','v54-research-center':'⌁','v54-seo-center':'⌕',
      'v54-notifications':'♢','eqm-admin-backup':'⇩'
    };
    const localTools = ['127.0.0.1','localhost'].includes(location.hostname) ? [
      ['Synchroniser / éditer le catalogue','/ATELIER_EDITION_R143.html','↻'],
      ['Contrôle du catalogue','/PILOTAGE_R15.html','▦'],
      ['Publicités locales','/ATELIER_PUBLICITE_R145.html','▣']
    ] : [];
    const currentId = adminTabFromLocation();
    const currentGroup = nav.find(item => item[1] === currentId)?.[2] || 'Pilotage';
    let savedOpenGroups = [];
    try { savedOpenGroups = JSON.parse(localStorage.getItem('eqm_admin_open_groups') || '[]'); } catch (_) {}
    sidebar.innerHTML = `
      <div class="eqm-admin-brand">
        <div class="eqm-admin-brand-mark"><img src="/assets/horizonxpert-mark.svg" alt="HorizonXpert" width="44" height="44"></div>
        <div class="eqm-admin-brand-copy"><b>EQUIPMALL</b><small>ADMINISTRATION · HORIZONXPERT</small></div>
        <button class="eqm-admin-sidebar-close" type="button" data-eqm-admin-close aria-label="Fermer le menu">×</button>
      </div>
      <div class="eqm-admin-user"><div class="eqm-admin-avatar">${avatar}</div><div class="eqm-admin-user-copy"><b>${esc(email)}</b><small>${esc(role.replaceAll('_',' '))}</small></div><span class="eqm-admin-user-status" title="Session active"></span></div>${avatarKey()?`<div class="eqm-avatar-actions"><label>Modifier la photo<input type="file" accept="image/jpeg,image/png,image/webp" data-eqm-avatar-file></label>${localAvatar()?'<button type="button" data-eqm-avatar-remove>Retirer</button>':''}<small>Photo locale à ce navigateur</small></div>`:''}
      <div class="eqm-admin-nav-caption">ESPACE DE TRAVAIL</div>
      <label class="eqm-admin-drawer-search"><span aria-hidden="true">⌕</span><input type="search" data-eqm-admin-search placeholder="Rechercher un module…" aria-label="Rechercher un module"></label>
      <nav class="eqm-admin-nav" aria-label="Navigation de l'administration">
        ${groups.map(group => {
          const groupOpen = group === currentGroup || savedOpenGroups.includes(group);
          return `<details class="eqm-admin-nav-group" data-eqm-admin-group="${esc(group)}" ${groupOpen ? 'open' : ''}>
            <summary><span class="eqm-admin-group-icon" aria-hidden="true">${groupIcons[group] || '·'}</span><span class="eqm-admin-group-label">${esc(group)}</span><span class="eqm-admin-chevron" aria-hidden="true">⌄</span></summary>
            <div class="eqm-admin-nav-items">${nav.filter(item => item[2] === group).map(([label,id]) => `<a href="#/admin?tab=${encodeURIComponent(id)}" title="${esc(label)}" data-eqm-admin-nav="${esc(id)}"><span class="eqm-admin-link-icon" aria-hidden="true">${linkIcons[id] || '·'}</span><span>${esc(label)}</span></a>`).join('')}</div>
          </details>`;
        }).join('')}
        ${localTools.length ? `<details class="eqm-admin-nav-group" data-eqm-admin-group="Ateliers locaux"><summary><span class="eqm-admin-group-icon">⚙</span><span class="eqm-admin-group-label">Ateliers locaux</span><span class="eqm-admin-chevron">⌄</span></summary><div class="eqm-admin-nav-items">${localTools.map(([label,url,icon])=>`<a href="${url}"><span class="eqm-admin-link-icon" aria-hidden="true">${icon}</span><span>${esc(label)}</span></a>`).join('')}</div></details>` : ''}
      </nav>
      <div class="eqm-admin-sidebar-footer"><a href="#/home">↗ <span>Ouvrir le site public</span></a>${backendReady && typeof eqmAdminSession !== 'undefined' && eqmAdminSession ? '<button type="button" data-action="eqm-admin-signout">⇥ <span>Se déconnecter</span></button>' : '<small>Mode local / démonstration</small>'}</div>`;

    const marketRegistry = typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES : [];
    const currentMarketName = String(state.market || 'Togo');
    const currentMarketExists = marketRegistry.some(country => country.name === currentMarketName);
    const marketOptions = (currentMarketExists ? '' : `<option value="${esc(currentMarketName)}" selected>${esc(currentMarketName)}</option>`) + marketRegistry.map(country =>
      `<option value="${esc(country.name)}" ${currentMarketName === country.name ? 'selected' : ''}>${esc((typeof eqmCountryFlag === 'function' ? eqmCountryFlag(country.name) + ' ' : '') + country.name)}</option>`
    ).join('');
    const localeOptions = [
      ['fr','Français'],['en','English'],['es','Español'],['pt','Português'],['ru','Русский'],
      ['ar','العربية'],['zh-CN','简体中文'],['de','Deutsch'],['tr','Türkçe'],['hi','हिन्दी'],['ja','日本語'],['he','עברית']
    ].map(([code,label]) => `<option value="${code}" ${state.language === code ? 'selected' : ''}>${code.toUpperCase()}</option>`).join('');
    const notificationShortcut = document.getElementById('v54-notifications')
      ? `<a class="eqm-admin-notification-shortcut" href="#/admin?tab=v54-notifications" data-eqm-admin-nav="v54-notifications" title="Centre de notifications" aria-label="Centre de notifications">♢</a>` : '';
    const topbar = document.createElement('div');
    topbar.className = 'eqm-admin-topbar';
    topbar.innerHTML = `
      <div class="eqm-admin-topbar-left">
        <button type="button" class="eqm-admin-menu-toggle" data-eqm-admin-menu-toggle aria-controls="eqm-admin-sidebar" aria-expanded="false" aria-label="Ouvrir le menu">☰</button>
        <div class="eqm-admin-breadcrumb"><span>HORIZONXPERT</span><b>Administration</b><strong class="eqm-admin-current-title">Vue générale</strong></div>
      </div>
      <div class="eqm-admin-topbar-right">
        <label class="eqm-admin-search"><span aria-hidden="true">⌕</span><input type="search" data-eqm-admin-search placeholder="Menu…" aria-label="Rechercher dans les menus"></label>
        <select id="market-select" class="eqm-admin-select eqm-admin-market-select" aria-label="Marché actif" title="Choisir le marché">${marketOptions || `<option value="${esc(state.market || 'Togo')}">${esc(state.market || 'Togo')}</option>`}</select>
        <select id="language-select" class="eqm-admin-select eqm-admin-language-select" aria-label="Langue de l'interface" title="Langue">${localeOptions}</select>
        ${notificationShortcut}
        <a class="eqm-admin-topbar-public" href="#/home" title="Ouvrir le site public">↗ <span>Site public</span></a>
      </div>`;
    content.insertBefore(topbar, content.firstChild);

    const backupSection = $('#eqm-admin-backup', content);
    if (backupSection) backupSection.classList.add('eqm-admin-anchor-section');
    $$('.section,.module-panel', content).forEach(section => section.classList.add('eqm-admin-card-section'));
    const anchor = adminTabFromLocation();
    const shouldScroll = lastAdminAutoAnchor !== anchor;
    lastAdminAutoAnchor = anchor;
    syncAdminTabFromLocation(false);
  }

  function installEvents() {
    document.addEventListener('submit', handleMarketPricingSubmit, true);
    document.addEventListener('change', event => {
      const target = event.target;
      if (!target) return;
      if (target.matches('select[data-eqm-market-local],select[data-eqm-market-import]')) {
        const form = target.closest('form');
        const currency = form?.elements.namedItem(target.dataset.eqmMarketLocal !== undefined ? 'currency' : 'localCurrency');
        if (currency) currency.value = marketPricingCurrencyFor(target.value) || currency.value;
      }
      if (target.id === 'eqm-division-filter') {
        event.stopImmediatePropagation();
        state.filters.division = target.value;
        state.filters.sector = 'Tous'; state.filterCat = 'Tous'; state.filters.subcategory = 'Tous';
        (window.EQM_NAVIGATE_TAXONOMY || render)(); return;
      }
      if (target.id === 'eqm-sector-filter') {
        event.stopImmediatePropagation();
        state.filters.sector = target.value; state.filterCat = 'Tous'; state.filters.subcategory = 'Tous';
        (window.EQM_NAVIGATE_TAXONOMY || render)(); return;
      }
      if (target.id === 'eqm-category-filter') {
        event.stopImmediatePropagation();
        state.filterCat = target.value; state.filters.subcategory = 'Tous';
        (window.EQM_NAVIGATE_TAXONOMY || render)(); return;
      }
      if (target.id === 'eqm-subcategory-filter') {
        event.stopImmediatePropagation(); state.filters.subcategory = target.value; (window.EQM_NAVIGATE_TAXONOMY || render)(); return;
      }
      const form = target.closest('form[data-form="eqm-admin-product"],form[data-form="rfq"],form[data-form="eqm-category"]');
      if (form && target.matches('[data-eqm-division]')) { syncDependentForm(form, 'division'); return; }
      if (form && target.matches('[data-eqm-sector]')) { syncDependentForm(form, 'sector'); return; }
      if (form && target.matches('[data-eqm-category]')) { syncDependentForm(form, 'category'); return; }
    }, true);

    const modalRoot = $('#modal-root');
    if (modalRoot && window.MutationObserver) {
      const observer = new MutationObserver(() => bindTaxonomyForms(modalRoot));
      observer.observe(modalRoot, { childList: true, subtree: true });
    }

    document.addEventListener('click', event => {
      const toggle = event.target.closest('[data-eqm-admin-menu-toggle]');
      if (toggle) {
        const shell = $('.eqm-admin-shell');
        const isOpen = shell?.classList.toggle('is-mobile-open') || false;
        toggle.setAttribute('aria-expanded', String(isOpen));
        document.body.classList.toggle('eqm-admin-drawer-open', isOpen);
        return;
      }
      if (event.target.closest('[data-eqm-admin-close],.eqm-admin-backdrop')) {
        const shell = $('.eqm-admin-shell');
        shell?.classList.remove('is-mobile-open');
        $('[data-eqm-admin-menu-toggle]')?.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('eqm-admin-drawer-open');
        return;
      }
      const groupSummary = event.target.closest('.eqm-admin-nav-group > summary');
      if (groupSummary) {
        const group = groupSummary.closest('.eqm-admin-nav-group');
        requestAnimationFrame(() => {
          const open = $$('.eqm-admin-nav-group[open]').map(item => item.dataset.eqmAdminGroup);
          try { localStorage.setItem('eqm_admin_open_groups', JSON.stringify(open)); } catch (_) {}
        });
      }
      const link = event.target.closest('[data-eqm-admin-nav], .eqm-admin-main a[href^="#"]');
      if (!link || state.route !== 'admin') return;
      const id = link.dataset.eqmAdminNav || (link.getAttribute('href')||'').slice(1);
      if (!/^(eqm-|v54-)/.test(id)) return;
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      lastAdminAutoAnchor = id;
      const next = `#/admin?tab=${encodeURIComponent(id)}`;
      if (location.hash !== next) history.pushState({ eqmAdminSection: id }, '', next);
      $$('.eqm-admin-nav a').forEach(item => item.classList.toggle('is-active', item.dataset.eqmAdminNav === id));
      const group = link.closest('.eqm-admin-nav-group');
      if (group) group.open = true;
      const currentTitle = $('.eqm-admin-current-title');
      if (currentTitle) currentTitle.textContent = link.textContent.trim();
      const shell = $('.eqm-admin-shell');
      shell?.classList.remove('is-mobile-open');
      $('[data-eqm-admin-menu-toggle]')?.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('eqm-admin-drawer-open');
      requestAnimationFrame(()=>{const section=document.getElementById(id);if(section)section.scrollIntoView({behavior:"instant",block:"start"});});
    });
    document.addEventListener('input', event => {
      const search = event.target.closest('[data-eqm-admin-search]');
      if (!search) return;
      const query = search.value.trim().toLocaleLowerCase('fr');
      $$('[data-eqm-admin-search]').forEach(input => { if(input !== search) input.value = search.value; });
      $$('.eqm-admin-nav-group').forEach(group => {
        let visible = 0;
        $$('.eqm-admin-nav-items a', group).forEach(link => {
          const match = !query || link.textContent.toLocaleLowerCase('fr').includes(query);
          link.hidden = !match;
          if (match) visible++;
        });
        group.hidden = visible === 0;
        if (query && visible) group.open = true;
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        $('.eqm-admin-shell')?.classList.remove('is-mobile-open');
        $('[data-eqm-admin-menu-toggle]')?.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('eqm-admin-drawer-open');
      }
    });
    window.addEventListener('popstate', () => {
      const hash = location.hash || '';
      const route = hash.startsWith('#/') ? hash.replace(/^#\//, '').split('?')[0] || 'home' : 'home';
      if (route !== state.route) {
        state.route = route;
        if (typeof window.render === 'function') window.render();
        window.scrollTo(0, 0);
      }
      if (route === 'admin') syncAdminTabFromLocation(false);
    });
  }

  function wrapRender() {
    if (typeof window.render !== 'function' || window.__eqm5472RenderWrapped) return;
    const previousRender = window.render;
    let pendingAdminRender = false;
    const interacting = () => !!$('.eqm-admin-shell.is-mobile-open') || !!document.activeElement?.closest('.eqm-admin-main input,.eqm-admin-main textarea,.eqm-admin-main select,[data-eqm-admin-search]');
    document.addEventListener('focusout', () => setTimeout(() => {if(pendingAdminRender && !interacting()){pendingAdminRender=false;window.render();}}, 100));
    document.addEventListener('click', e => {if(e.target.closest('[data-eqm-admin-close],.eqm-admin-backdrop,[data-eqm-admin-nav],[data-eqm-admin-menu-toggle]'))setTimeout(()=>{if(pendingAdminRender&&!interacting()){pendingAdminRender=false;window.render();}},100);});
    window.render = function () {
      if(state.route==='admin' && $('.eqm-admin-shell') && interacting()){pendingAdminRender=true;return;}
      pendingAdminRender=false;
      if (state.route !== 'admin') {lastAdminAutoAnchor = null; document.body.classList.remove('eqm-admin-drawer-open');}
      document.documentElement.classList.toggle('eqm-admin-stable',state.route==='admin');
      if (state.route === 'catalog') normalizeCatalogFilterState();
      const sameAdmin = state.route === 'admin' && !!document.querySelector('.eqm-admin-shell');
      const previousY = window.scrollY;
      const oldSidebar = $('.eqm-admin-sidebar');
      const sidebarY = oldSidebar?.scrollTop || 0;
      const drawerOpen = !!$('.eqm-admin-shell.is-mobile-open');
      const searchValue = $('[data-eqm-admin-search]', oldSidebar || document)?.value || '';
      previousRender();
      if (state.route === 'admin') enhanceAdminWorkspace();
      if (state.route === 'catalog') refreshCatalogFilters();
      bindTaxonomyForms(document);
      if (sameAdmin) {
        const sidebar = $('.eqm-admin-sidebar');
        if (drawerOpen && sidebar) {
          $('.eqm-admin-shell')?.classList.add('is-mobile-open');
          document.body.classList.add('eqm-admin-drawer-open');
          $('[data-eqm-admin-menu-toggle]')?.setAttribute('aria-expanded','true');
          const search = $('[data-eqm-admin-search]',sidebar);
          if(search && searchValue){search.value=searchValue;search.dispatchEvent(new Event('input',{bubbles:true}));}
          sidebar.scrollTop=sidebarY;
        }
        window.scrollTo({top:previousY,behavior:'instant'});
      }
    };
    window.__eqm5472RenderWrapped = true;
  }

  async function init() {
    try {
      const data = await loadTaxonomy();
      buildTaxonomy(data);
    } catch (error) {
      console.warn('EQUIPMALL V5.4.7.2 taxonomy initialization:', error?.message || error);
      const fallback = (typeof categories !== 'undefined' ? categories : []).map(category => ({
        ...category, division: category.division || divisionLabels.OTHER, sector: category.sector || 'Autres secteurs'
      }));
      window.EQM_TAXONOMY_CATEGORIES = fallback;
      window.EQM_SECTOR_OPTIONS = [...new Set(fallback.map(x => x.sector))];
      window.EQM_DIVISION_OPTIONS = [...new Set(fallback.map(x => x.division))];
      window.EQM_TAXONOMY_PATHS = fallback;
      window.EQM_CATEGORY_META = Object.fromEntries(fallback.map(x => [x.name, x]));
      window.EQM_CATEGORIES_FOR_FILTER = (division = 'Tous', sector = 'Tous') => fallback.filter(x => (division === 'Tous' || x.division === division) && (sector === 'Tous' || x.sector === sector));
      window.EQM_SECTORS_FOR_DIVISION = division => [...new Set(fallback.filter(x => division === 'Tous' || x.division === division).map(x => x.sector))];
      window.EQM_SUBCATEGORIES_FOR_CATEGORY = (name, sector = 'Tous', division = 'Tous') => [...new Set(fallback.filter(x => x.name === name && (sector === 'Tous' || x.sector === sector) && (division === 'Tous' || x.division === division)).flatMap(x => x.subcategories || []))];
      window.EQM_CATEGORY_META_FOR_PRODUCT = product => fallback.find(x => x.name === product?.cat && (!product?.sector || x.sector === product.sector) && (!product?.division || x.division === product.division)) || window.EQM_CATEGORY_META?.[product?.cat] || null;
    }

    const originalCard = window.eqmProductCard || (typeof eqmProductCard === 'function' ? eqmProductCard : null);
    if (originalCard && !window.__eqm5472ProductCardWrapped) {
      const wrappedCard = function (product) {
        const html = originalCard(product);
        const meta = window.EQM_CATEGORY_META_FOR_PRODUCT?.(product) || window.EQM_CATEGORY_META?.[product.cat] || {};
        const attrs = `data-eqm-division="${esc(product.division || meta.division || '')}" data-eqm-sector="${esc(product.sector || meta.sector || '')}" data-eqm-category="${esc(product.cat || '')}" data-eqm-subcategory="${esc(product.subcategory || '')}"`;
        return html.replace('<article class="product-card">', `<article class="product-card" ${attrs}>`);
      };
      window.eqmProductCard = wrappedCard;
      try { eqmProductCard = wrappedCard; } catch (_) {}
      window.__eqm5472ProductCardWrapped = true;
    }

    // A compact visual version marker is available for support and regression screenshots.
    try { state.filters.division = state.filters.division || 'Tous'; state.filters.subcategory = state.filters.subcategory || 'Tous'; } catch (_) {}
    document.documentElement.dataset.eqmVersion = VERSION;
    installEvents();
    wrapRender();
    if (typeof window.render === 'function') window.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
