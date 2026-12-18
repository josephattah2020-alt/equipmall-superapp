/* R18.1 commercial */
/* EQUIPMALL V5.4.7.2-R6 — linked taxonomy explorer and relevant cross-catalogue discovery. */
(function () {
  'use strict';

  const core = window.EQM_DISCOVERY_CORE;
  if (!core) { console.error('EQUIPMALL discovery core is missing.'); return; }
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const paths = () => Array.isArray(window.EQM_TAXONOMY_PATHS) ? window.EQM_TAXONOMY_PATHS : [];
  const allProducts = () => { try { return products; } catch (_) { return []; } };
  let sourcingRows=[];
  if (['127.0.0.1','localhost','[::1]'].includes(location.hostname)) fetch('/data/sourcing_preview_r159.json',{cache:'no-store'}).then(r=>r.ok?r.json():[]).then(rows=>{sourcingRows=Array.isArray(rows)?rows:[];if(state.route==='catalog')render();}).catch(()=>{});
  const currentScope = () => window.EQM_DISCOVERY_SCOPE || 'all';
  window.EQM_DISCOVERY_SCOPE = window.EQM_DISCOVERY_SCOPE || 'all';

  function eligibleProducts() {
    const rows = allProducts().filter(p => window.eqmHasProductPhoto(p));
    const liveRows = rows.filter(p => !p.demo && (p.status === 'published' || p.previewDraft));
    // In the pilot build, legacy catalogue seeds had no status field at all.
    // They are now explicitly classified as demonstration rows by R6 and remain
    // searchable while no approved live offer exists.
    if (liveRows.length) {
      return liveRows.filter(p => p.previewDraft ? (p.previewDraft && ["127.0.0.1","localhost","[::1]"].includes(location.hostname) && (!state.filters.country||state.filters.country==='Tous'||p.country===state.filters.country)) : typeof window.eqmOfferVisibleInMarket !== 'function' || window.eqmOfferVisibleInMarket(p));
    }
    return rows.filter(p => p.demo || p.status === 'published' || (!p.status && !p.demo));
  }
  window.EQM_DISCOVERY_ELIGIBLE_PRODUCTS = eligibleProducts;

  function navigatePath() {
    sourcingOrigin='';
    const params=new URLSearchParams();
    for(const [k,v] of Object.entries({division:state.filters.division,sector:state.filters.sector,category:state.filterCat,subcategory:state.filters.subcategory})) if(v && v!== 'Tous') params.set(k,v);
    state.route='catalog'; const next='#/catalog'+(params.toString()?'?'+params.toString():''); if(location.hash!==next) history.pushState(null,'',next); render(); window.scrollTo?.({top:0,behavior:'instant'});
  }
  window.EQM_NAVIGATE_TAXONOMY = navigatePath;
  function readPath() {
    if(!location.hash.startsWith('#/catalog')) return;
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    state.filters=state.filters||{};
    for(const k of ['division','sector','subcategory']) state.filters[k]=params.get(k)||'Tous';
    state.filters.sector=core.canonicalSector(state.filters.sector,state.filters.division);
    state.filterCat=params.get('category')||'Tous';
    if(params.size) state.query='';
  }
  function setTaxonomyPath(path, subcategory = '') {
    if (!path) return;
    state.filters = state.filters || {};
    state.filters.division = path.division || 'Tous';
    state.filters.sector = path.sector || 'Tous';
    state.filterCat = path.name || 'Tous';
    state.filters.subcategory = subcategory || 'Tous';
    state.query = '';
    window.EQM_DISCOVERY_SCOPE = 'all';
    Object.assign(state.filters,{country:'Tous',condition:'Tous',availability:'Tous',region:'Tous',min:'',max:''});
    navigatePath();
  }

  function renderDivisionOverview() {
    const tree = core.buildTree(paths());
    if (!tree.length) return '<div class="eqm-home-divisions"><p>Chargement du catalogue hiérarchique…</p></div>';
    return `<div class="eqm-home-divisions">${tree.map(division => `
      <button type="button" class="eqm-home-division" data-eqm-division-pick="${esc(division.name)}">
        <span class="eqm-home-division-mark">${division.code === 'EQUIPMENT' ? '⚙' : division.code === 'MATERIALS' ? '▦' : division.code === 'GLOBAL_TRADE' ? '⇄' : '✦'}</span>
        <span class="eqm-home-division-copy"><b>${esc(division.name)}</b><small>${division.sectors.length} secteurs · ${division.categoryCount} catégories · ${division.subcategoryCount} sous-catégories</small></span>
        <span class="eqm-home-division-arrow">›</span>
      </button>`).join('')}</div>`;
  }

  const originName = code => {try{return new Intl.DisplayNames(['fr'],{type:'region'}).of(code)||code;}catch(_){return code||'À confirmer';}};
  let sourcingOrigin='';
  const sourceCard = p => `<button type="button" class="eqm-nav-tile eqm-sourcing-card" data-eqm-source-detail="${sourcingRows.indexOf(p)}"><span class="eqm-nav-visual eqm-nav-photos"><img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy"></span><b>${esc(p.name)}</b><small>${esc(p.manufacturer)} · ${esc(originName(p.originCountry))}</small><em>Sur cotation · Voir la fiche</em></button>`;
  function sourceDetail(p){
    openModal('Fiche sourcing international',`<div class="eqm-source-detail"><img src="${esc(p.imageUrl)}" alt="${esc(p.name)}"><h2>${esc(p.name)}</h2><p>${esc(p.description||'Documentation technique à demander au fabricant.')}</p><p><b>Marque :</b> ${esc(p.manufacturer)}<br><b>Modèle :</b> ${esc(p.model||'À confirmer')}<br><b>Pays fournisseur déclaré :</b> ${esc(originName(p.originCountry))}<br><b>Origine douanière :</b> à confirmer<br><b>Classement :</b> ${esc(p.sector)} / ${esc(p.cat)} / ${esc(p.subcategory)}</p><p><b>MOQ :</b> ${esc(p.moq??"Non communiqué par le fabricant")}<br><b>Prix :</b> sur cotation personnalisée après demande d’achat.</p><p>Disponibilité, transport et spécifications à confirmer. Aperçu local non publié.</p><div class="eqm-source-actions"><button class="btn btn-orange" data-eqm-source-rfq="${sourcingRows.indexOf(p)}" data-kind="Cotation">Initier une demande de cotation</button><button class="btn btn-outline" data-eqm-source-rfq="${sourcingRows.indexOf(p)}" data-kind="Proforma">Demander une proforma</button><button class="btn btn-outline" data-eqm-source-rfq="${sourcingRows.indexOf(p)}" data-kind="Lettre d’intention d’achat">Préparer une lettre d’intention</button><button class="btn btn-outline" data-eqm-source-connect="${sourcingRows.indexOf(p)}">Contacter EQUIPMALL</button></div></div>`);
  }
  // Permanent editorial images: never use an unrelated generic warehouse as a fallback.
  const editorial = { 'Construction, BTP & immobilier':'excavator','Construction & BTP':'excavator','Énergie & environnement':'solar','Énergie & électricité':'generator','Transport & logistique':'port',"Logistique & chaîne d'approvisionnement":'port','Industrie & matières premières':'steel','Matériaux de construction':'cement','Engins & machines de chantier':'excavator','Réfrigérateurs & congélateurs':'nicelia-refrigeration','Électroménagers de cuisine':'nicelia-kitchen','Bébé & puériculture':'nicelia-baby','Lavage & entretien du linge':'nicelia-laundry','Mobilier domestique & rangement':'nicelia-furniture','Ventilation & climatisation':'nicelia-climate','Télévision & audiovisuel grand public':'nicelia-tv','Mode & accessoires grand public':'nicelia-fashion','Fitness & loisirs domestiques':'nicelia-fitness'};
  function visual(name, key) {
    const imagePath = window.EQM_RUBRIQUE_VISUELS?.[key];
    if (imagePath) return `<span class="eqm-nav-visual eqm-editorial-visual"><img src="${esc(imagePath)}" alt="" data-rubrique-v6 loading="lazy"></span>`;

    const shapes={
      tools:'<path d="M14 6a5 5 0 0 0-6 6L3 17l4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4z"/>',
      building:'<path d="M3 21V8l9-5 9 5v13M1 21h22M8 21v-6h8v6M7 10h2m6 0h2"/>',
      crane:'<path d="M5 22V3h15v4H5m3 0v15M2 22h9M17 7v7a2 2 0 1 0 4 0M5 3l7 4"/>',
      factory:'<path d="M3 21V11l6-4v5l6-4v4l6-3v12zM17 10V3h3v7M7 16h2m3 0h2m3 0h2"/>',
      box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5M12 12v9M7 5l10 5"/>',
      globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
      chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
      health:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M9 5V3h6v2m-3 4v8m-4-4h8"/>',
      lab:'<path d="M9 3h6m-5 0v7L4 20h16l-6-10V3M7 15h10"/><circle cx="11" cy="17" r=".6"/>',
      leaf:'<path d="M4 20C4 7 10 3 21 3c0 11-4 17-14 17M4 21 16 9"/>',
      tractor:'<circle cx="6" cy="17" r="4"/><circle cx="19" cy="18" r="3"/><path d="M6 13V5h8l2 8h5v2M10 17h6M9 5v8M18 13V8"/>',
      truck:'<path d="M2 5h13v12H2zM15 10h4l3 4v3h-7"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
      car:'<path d="m4 11 2-6h12l2 6 2 3v5H2v-5zM4 11h16M5 19v2m14-2v2M5 15h3m8 0h3"/>',
      bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
      water:'<path d="M12 2C9 7 4 12 4 16a8 8 0 0 0 16 0c0-4-5-9-8-14zM8 16a4 4 0 0 0 4 4"/>',
      bed:'<path d="M3 5v16m18-10v10M3 17h18M3 11h18v6M6 11V7h6v4"/>',
      chair:'<path d="M6 12V4h12v8M4 12h16v5H4zM6 17v5m12-5v5"/>',
      kitchen:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M7 6h1m4 0h1m4 0h1M7 13h10v5H7z"/>',
      fridge:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M6 10h12M9 5v3m0 5v4"/>',
      wash:'<rect x="3" y="2" width="18" height="20" rx="2"/><circle cx="12" cy="13" r="6"/><path d="M3 6h18M7 4h1m0 9q4-4 8 0"/>',
      screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
      phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/>',
      shirt:'<path d="m8 3-6 4 3 6 3-2v10h8V11l3 2 3-6-6-4q-4 5-8 0z"/>',
      book:'<path d="M12 5Q7 2 2 4v16q5-2 10 1 5-3 10-1V4q-5-2-10 1zM12 5v16"/>',
      money:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5 9v6m14-6v6"/>',
      shield:'<path d="m12 2 9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6"/>',
      cart:'<path d="M2 3h3l3 13h12l2-10H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="19" cy="20" r="1.5"/>',
      sport:'<path d="M2 9v6m4-9v12m12-12v12m4-9v6M6 12h12M2 12h4m12 0h4"/>',
      camera:'<rect x="2" y="6" width="20" height="15" rx="2"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
      beauty:'<path d="M8 8h8v14H8zM10 8V3h4v5M6 12h12M18 3v4m-2-2h4"/>',
      baby:'<circle cx="12" cy="13" r="8"/><path d="M12 5q-4-5 1-4M8 12h.1m8 0h.1M9 16q3 3 6 0"/>',
      fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10C3 10 3 2 9 3q5 1 3 7m2 2c0-9 8-9 7-3q-1 5-7 3m-2 2c9 0 9 8 3 7q-5-1-3-7m-2-2c0 9-8 9-7 3q1-5 7-3"/>',
      layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
      network:'<circle cx="12" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><rect x="9" y="10" width="6" height="5"/><path d="M12 6v4m-3 5-4 3m10-3 4 3"/>'
    };
    const rules=[['baby','bebe|puericul|nourrisson'],['fridge','refriger|congel|chambre froide'],['wash','lavage|linge|lave.linge'],['fan','ventil|climatis|ventilateur'],['kitchen','cuisine|boulanger|patisser|four|petri|restauration|cuisson'],['lab','laboratoire|microscop|diagnostic|analyseur|centrifug'],['health','sante|medical|chirurg|hospital|clinique|pharma|orthoped|dentaire'],['tractor','agric|tracteur|recolte|semoir|moisson|elevage'],['water','eau|irrigation|pompage|assainissement|hydraulique'],['crane','grue|chantier|excavat|bulldozer|chargeuse|btp|construction'],['car','automobile|voiture|moto|vehicule|pneu'],['truck','transport|logistique|fret|camion|livraison'],['bolt','energie|solaire|electri|batterie|generateur|eolien'],['bed','hotel|hebergement|literie|tourisme'],['chair','mobilier|meuble|chaise|amenagement|rangement'],['screen','television|informatique|ordinateur|ecran|audiovisuel'],['phone','telephone|smartphone|mobile'],['network','telecommunication|reseau|communication|internet'],['chip','numerique|intelligence|electronique|logiciel|digital'],['shirt','textile|mode|habillement|vetement|chaussure'],['book','education|enseignement|livre|formation|recherche'],['money','finance|banque|comptab|assurance|paiement'],['shield','securite|protection|surveillance'],['cart','commerce|distribution|magasin|vente'],['sport','sport|fitness|loisir'],['camera','media|creation|photo|video|evenement'],['beauty','beaute|cosmet|coiffure|bien.etre'],['leaf','environnement|plante|semence|vegetal'],['building','immobilier|batiment|architecture'],['factory','industrie|fabrication|machine|usine|mines|carriere'],['tools','outil|equipement|equipment|maintenance|atelier'],['layers','materia|materials|acier|metal|bois|ciment|plastique'],['globe','global trade|international|import|export|douane'],['box','emballage|stockage|conteneur|conditionnement']];
    const norm=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const parts=String(key||name).split('|'); let selected;
    for(const part of [name,...parts.slice(0,-1).reverse()]) {selected=rules.find(r=>new RegExp(r[1]).test(norm(part)));if(selected)break;}
    const id=selected?selected[0]:'layers'; const depth=Math.min(4,parts.length);
    return `<span class="eqm-tax-icon" data-depth="${depth}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg></span>`;
  }

  function renderTaxonomyExplorer() {
    const f=state.filters, active=v=>v&&v!=='Tous';
    const div=active(f.division)?f.division:'', sec=active(f.sector)?f.sector:'', cat=active(state.filterCat)?state.filterCat:'', sub=active(f.subcategory)?f.subcategory:'';
    const scoped=paths().filter(p=>(!div||p.division===div)&&(!sec||p.sector===sec)&&(!cat||p.name===cat));
    if(!scoped.length)return '<section class="eqm-nav-explorer"><p>Aucune classification correspondante.</p><button data-eqm-all-families>Revenir aux familles</button></section>';
    const tree=core.buildTree(scoped), photoMap=new Map(), counts=new Map(), sourcingCounts=new Map();
    let incomplete=0, unclassified=0;
    for(const p of eligibleProducts()) {
      const c=core.classification(p,paths()), path=c.path;if(!path){unclassified++;continue;}if(!c.complete)incomplete++;
      const u=p.imageUrl||p.image_url;
      const keys=[path.division,path.division+'|'+path.sector,path.division+'|'+path.sector+'|'+path.name];
      if(c.subcategory)keys.push(keys[2]+'|'+c.subcategory);
      for(const k of keys){counts.set(k,(counts.get(k)||0)+1);if(u){const a=photoMap.get(k)||[];if(!a.includes(u)&&a.length<4)a.push(u);photoMap.set(k,a);}}
    }
    for(const p of sourcingRows){const c=core.classification(p,paths()),path=c.path;if(!path)continue;const keys=[path.division,path.division+'|'+path.sector,path.division+'|'+path.sector+'|'+path.name];if(c.subcategory)keys.push(keys[2]+'|'+c.subcategory);for(const k of keys){sourcingCounts.set(k,(sourcingCounts.get(k)||0)+1);const a=photoMap.get(k)||[];if(!a.includes(p.imageUrl)&&a.length<4)a.push(p.imageUrl);photoMap.set(k,a);}}
    const tile=(name,kind,count,attrs,key)=>`<button type="button" class="eqm-nav-tile eqm-nav-uniform" ${attrs}>${visual(name,key)}<span class="eqm-nav-copy"><small>${kind}</small><b>${esc(name)}</b>${count?`<em>${esc(count)}</em>`:''}${counts.get(key)?`<em>${counts.get(key)} référence(s) catalogue</em>`:''}${sourcingCounts.get(key)?`<em>${sourcingCounts.get(key)} référence(s) sourcing · sur cotation</em>`:''}${!counts.get(key)&&!sourcingCounts.get(key)?'<em>Sur demande</em>':''}</span><span class="eqm-nav-chevron">›</span></button>`;
    let tiles='',level='',heading='';
    if(!div){level='01 · Familles';heading='Explorer les familles';tiles=tree.map(d=>tile(d.name,'Famille',d.sectors.length+' secteurs',`data-eqm-division-pick="${esc(d.name)}"`,d.name)).join('');}
    else if(!sec){level='02 · Secteurs';heading='Choisir un secteur';tiles=tree.flatMap(d=>d.sectors.map(s=>tile(s.name,'Secteur',s.categoryCount+(s.categoryCount===1?' catégorie':' catégories'),`data-eqm-sector-pick="${esc(s.name)}" data-division="${esc(d.name)}"`,d.name+'|'+s.name))).join('');}
    else if(!cat){level='03 · Catégories';heading='Choisir une catégorie';tiles=tree.flatMap(d=>d.sectors.flatMap(s=>s.categories.map(c=>tile(c.name,'Catégorie',c.subcategories.length+(c.subcategories.length===1?' sous-catégorie':' sous-catégories'),`data-eqm-taxonomy-pick="category" data-division="${esc(d.name)}" data-sector="${esc(s.name)}" data-category="${esc(c.name)}"`,d.name+'|'+s.name+'|'+c.name)))).join('');}
    else if(!sub){level='04 · Sous-catégories';heading='Choisir une sous-catégorie';tiles=tree.flatMap(d=>d.sectors.flatMap(s=>s.categories.flatMap(c=>c.subcategories.map(x=>tile(x,'Sous-catégorie','',`data-eqm-taxonomy-pick="subcategory" data-division="${esc(d.name)}" data-sector="${esc(s.name)}" data-category="${esc(c.name)}" data-subcategory="${esc(x)}"`,d.name+'|'+s.name+'|'+c.name+'|'+x))))).join('');}
    else {level='05 · Offres';heading=sub;}
    const tileLayout=tiles?`${window.EQM_EDITORIAL_LOCAL_PREVIEW?'<p>Navigation par familles de produits</p>':''}<div class="eqm-nav-grid">${tiles}</div>`:'';
    const sourcingSelection=sourcingRows.filter(p=>(!div&&!sec&&!cat&&!sub)||core.matchesPath(p,paths(),{division:div,sector:sec,category:cat,subcategory:sub}));
    const origins=[...new Set(sourcingSelection.map(p=>p.originCountry).filter(Boolean))].sort();
    const visibleSources=sourcingSelection.filter(p=>!sourcingOrigin||p.originCountry===sourcingOrigin);
    const sourcingSection=sourcingSelection.length?`<section class="eqm-nav-sourcing"><h3>Sourcing international · aperçu local</h3><p>Références fabricant à qualifier, prix sur cotation.</p><label>Pays fournisseur <select data-eqm-source-origin><option value="">Tous les pays</option>${origins.map(c=>`<option value="${esc(c)}" ${c===sourcingOrigin?'selected':''}>${esc(originName(c))}</option>`).join('')}</select></label><div class="eqm-nav-grid">${visibleSources.map(sourceCard).join('')}</div></section>`:'';
    const crumbs=`<button data-eqm-all-families>Familles</button>${div?`<span>›</span><button data-eqm-division-pick="${esc(div)}">${esc(div)}</button>`:''}${sec?`<span>›</span><button data-eqm-sector-pick="${esc(sec)}" data-division="${esc(div)}">${esc(sec)}</button>`:''}${cat?`<span>›</span><button data-eqm-taxonomy-pick="category" data-division="${esc(div)}" data-sector="${esc(sec)}" data-category="${esc(cat)}">${esc(cat)}</button>`:''}${sub?`<span>›</span><b>${esc(sub)}</b>`:''}`;
    return `<section class="eqm-nav-explorer" aria-label="Navigation du catalogue"><nav class="eqm-nav-crumb">${crumbs}</nav><small class="eqm-nav-level">${level}</small><h2>${esc(heading)}</h2>${tileLayout}${(div||sec||cat||sub)?`<p><button class="btn btn-outline" data-eqm-rubric-request>Demander un produit dans cette rubrique</button></p>`:''}${sourcingSection}${tiles?'<a class="eqm-nav-see" href="#eqm-offers" data-eqm-view-offers>Voir les offres de cette sélection ↓</a>':''}</section>`;
  }
  window.EQM_RENDER_TAXONOMY = () => state.query ? "" : `<div data-eqm-taxonomy-mounted>${renderTaxonomyExplorer()}</div>`;
  function renderSearchResults() {
    const query = String(state.query || '').trim();
    if (!query) return '';
    const scope = currentScope();
    const productsFound = core.searchProducts(eligibleProducts(), query, scope, paths());
    const sourcingFound=scope==='categories'?[]:core.searchProducts(sourcingRows,query,scope,paths());
    const categoriesFound = scope === 'products' || scope === 'suppliers' ? [] : core.searchTaxonomy(paths(), query);
    const scopeLabel = { all: 'Tout EQUIPMALL', products: 'Produits', categories: 'Catégories', suppliers: 'Fournisseurs' }[scope] || 'Tout EQUIPMALL';
    const supplierRows = scope === 'suppliers' ? [...new Map(productsFound.map(product => {
      const name = String(product.seller || product.supplier || product.manufacturer || 'Fournisseur à confirmer');
      return [name, { name, products: productsFound.filter(item => String(item.seller || item.supplier || item.manufacturer || 'Fournisseur à confirmer') === name) }];
    })).values()] : [];
    const productSection = productsFound.length
      ? `<div class="eqm-search-product-section"><h3>${scope === 'suppliers' ? 'Fournisseurs correspondants' : 'Produits et offres correspondants'}</h3>${scope === 'suppliers' ? `<div class="eqm-search-supplier-list">${supplierRows.map(row => `<article class="eqm-search-supplier"><b>${esc(row.name)}</b><span>${row.products.length} fiche(s) associée(s)</span></article>`).join('')}</div>` : ''}<p class="eqm-search-result-guidance">${productsFound.length} résultat(s) correspondant(s). Les fiches sont affichées dans la liste filtrée du catalogue ci-dessous.</p></div>`
      : (scope === 'categories' ? '' : `<p class="eqm-search-no-products">Aucun produit ou fournisseur correspondant aux fiches chargées pour ce marché. Explorez les catégories ou envoyez une demande de sourcing.</p>`);
    const categoryLimit = 24;
    const categoryShown = categoriesFound.slice(0, categoryLimit);
    const categorySection = categoriesFound.length
      ? `<div class="eqm-search-category-list"><h3>Catégories et sous-catégories correspondantes</h3><p class="eqm-search-match-count">${categoriesFound.length} correspondance(s) hiérarchique(s) · ${categoryShown.length} affichée(s)</p>${categoryShown.map(path => `<article class="eqm-search-category-result"><button class="eqm-search-category-open" type="button" data-eqm-taxonomy-pick="category" data-division="${esc(path.division)}" data-sector="${esc(path.sector)}" data-category="${esc(path.name)}"><b>${esc(path.name)}</b><span>${esc(path.division)} / ${esc(path.sector)}</span></button>${(path.matchedSubcategories || []).slice(0, 8).map(sub => `<button type="button" class="eqm-search-subcategory-result" data-eqm-taxonomy-pick="subcategory" data-division="${esc(path.division)}" data-sector="${esc(path.sector)}" data-category="${esc(path.name)}" data-subcategory="${esc(sub)}">↳ ${esc(sub)}</button>`).join('')}</article>`).join('')}</div>`
      : (scope === 'categories' || scope === 'all' ? `<p class="eqm-search-no-category">Aucune catégorie ou sous-catégorie correspondante dans la taxonomie chargée.</p>` : '');
    const empty = !productsFound.length && !categoriesFound.length
      ? `<div class="eqm-search-empty"><b>Aucun résultat exact pour « ${esc(query)} ».</b><p>Essayez un nom de produit, une marque, un fournisseur, un secteur ou une sous-catégorie. Vous pouvez également élargir la recherche à « Tout EQUIPMALL ».</p><a class="btn btn-orange" href="#/rfq" data-route="rfq">Demander un sourcing</a></div>` : '';
    return `<section class="eqm-search-results" aria-live="polite" aria-label="Résultats de recherche"><div class="eqm-search-results-head"><div><span class="eqm-taxonomy-eyebrow">RÉSULTATS DE RECHERCHE · ${esc(scopeLabel.toUpperCase())}</span><h2>Recherche : « ${esc(query)} »</h2><p>${productsFound.length} fiche(s) produit/fournisseur · ${categoriesFound.length} correspondance(s) hiérarchique(s)</p></div><button type="button" class="eqm-search-clear" data-eqm-search-clear>Effacer la recherche</button></div>${productSection}${sourcingFound.length?`<section class="eqm-nav-sourcing"><h3>${sourcingFound.length} références sourcing à qualifier (local)</h3><div class="eqm-nav-grid">${sourcingFound.map(sourceCard).join('')}</div></section>`:''}${categorySection}${empty}<p class="eqm-search-integrity-note">Les fiches de démonstration sont identifiées comme telles. Elles ne constituent pas des offres commerciales, des prix de marché vérifiés ni des stocks disponibles.</p></section>`;
  }

  function installHeaderScope() {
    if (typeof window.header !== 'function' || window.__eqmDiscoveryHeaderWrapped) return;
    const original = window.header;
    window.header = function () {
      let html = original();
      const options = [
        ['all', 'Tout EQUIPMALL'], ['products', 'Produits'],
        ['categories', 'Catégories'], ['suppliers', 'Fournisseurs']
      ].map(([value, label]) => `<option value="${value}" ${currentScope() === value ? 'selected' : ''}>${label}</option>`).join('');
      html = html.replace(/<select id="search-scope"[\s\S]*?<\/select>/, `<select id="search-scope" aria-label="Type de recherche">${options}</select>`);
      return html;
    };
    window.__eqmDiscoveryHeaderWrapped = true;
  }

  function installPageRenderer() {
    if (typeof window.renderPage !== 'function' || window.__eqmDiscoveryPageWrapped) return;
    const original = window.renderPage;
    window.renderPage = function () {
      let html = original();
      if (state.route === 'catalog') {
        const filtered = state.query;
        const insertion = `${renderSearchResults()}${filtered || html.includes("data-eqm-taxonomy-mounted") ? "" : renderTaxonomyExplorer()}`;
        if (html.includes('<div class="two-col">')) {
          html = html.replace('<div class="two-col">', `${insertion}<div class="two-col">`);
        } else if (html.includes('</main>')) {
          html = html.replace('</main>', `${insertion}</main>`);
        }
        if (state.query && currentScope() === 'categories') {
          html = html.replace(/<div class="empty"><b>Aucune offre trouvée dans les résultats chargés\.<\/b>[\s\S]*?<\/div>/, '<div class="eqm-category-search-hint">La recherche est limitée aux catégories et sous-catégories. Sélectionnez un résultat ci-dessus pour afficher les offres correspondantes.</div>');
        }
      }
      if (state.route === 'home') {
        const template = document.createElement("template"); template.innerHTML = html; const grid = template.content.querySelector(".category-grid"); if (grid) { grid.outerHTML = renderDivisionOverview(); html = template.innerHTML; }
      }
      return html;
    };
    window.__eqmDiscoveryPageWrapped = true;
  }

  function installEvents() {
    document.addEventListener('change', event=>{
      if(event.target.matches('[data-eqm-source-origin]')){sourcingOrigin=event.target.value;render();return;}
      const k={'eqm-division-filter':'division','eqm-sector-filter':'sector','eqm-category-filter':'category','eqm-subcategory-filter':'subcategory'}[event.target.id];
      if(!k)return;event.stopImmediatePropagation();const v=event.target.value;
      if(k==='division'){state.filters.division=v;state.filters.sector=state.filterCat=state.filters.subcategory='Tous';}
      if(k==='sector'){state.filters.sector=v;state.filterCat=state.filters.subcategory='Tous';}
      if(k==='category'){state.filterCat=v;state.filters.subcategory='Tous';}
      if(k==='subcategory')state.filters.subcategory=v;
      navigatePath();
    },true);
    document.addEventListener('submit', event => {
      const form = event.target.closest('#global-search');
      if (!form) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const input = form.querySelector('#search-input');
      state.query = String(input?.value || '').trim();
      window.EQM_DISCOVERY_SCOPE = form.querySelector('#search-scope')?.value || 'all';
      state.filterCat = 'Tous';
      state.filters = state.filters || {};
      state.filters.division = 'Tous'; state.filters.sector = 'Tous'; state.filters.subcategory = 'Tous';
      state.filters.country = 'Tous';
      Object.assign(state.filters,{condition:'Tous',availability:'Tous',region:'Tous',min:'',max:''});
      if (typeof routeTo === 'function') routeTo('catalog');
      else { state.route = 'catalog'; location.hash = '#/catalog'; if (typeof render === 'function') render(); }
      if (input) input.blur();
    }, true);

    document.addEventListener('click', event => {
      if(event.target.closest('[data-eqm-rubric-request]')){event.preventDefault();event.stopImmediatePropagation();eqmRFQPrefill='';window.EQM_SOURCE_REQUEST={kind:'Sourcing',details:[state.filters.division,state.filters.sector,state.filterCat,state.filters.subcategory].filter(x=>x&&x!=='Tous').join(' / ')};routeTo('rfq');return;}
      const detail=event.target.closest('[data-eqm-source-detail]');if(detail){event.preventDefault();event.stopImmediatePropagation();const p=sourcingRows[Number(detail.dataset.eqmSourceDetail)];if(p)sourceDetail(p);return;}
      const inquiry=event.target.closest('[data-eqm-source-rfq]');if(inquiry){event.preventDefault();event.stopImmediatePropagation();const p=sourcingRows[Number(inquiry.dataset.eqmSourceRfq)];if(!p)return;closeModal();eqmRFQPrefill=p.name;window.EQM_SOURCE_REQUEST={kind:inquiry.dataset.kind,product:p.name,origin:originName(p.originCountry),details:inquiry.dataset.kind+' — '+p.name+' / '+(p.model||'')+' / '+p.manufacturer+' / '+p.sector+' / '+p.cat+' / '+p.subcategory};routeTo('rfq');const f=document.querySelector('form[data-form="rfq"]');if(f){f.elements.details.value=inquiry.dataset.kind+' — '+p.name+' / '+(p.model||'')+' / '+p.manufacturer+' / '+originName(p.originCountry)+' / '+p.sector+' / '+p.cat+' / '+p.subcategory+'\nOrigine effective et conditions à confirmer.';f.elements.source_type.value='partner_sourcing';const o=originName(p.originCountry);if([...f.elements.origin.options].some(x=>x.value===o))f.elements.origin.value=o;}return;}
      const contact=event.target.closest('[data-eqm-source-connect]');if(contact){event.preventDefault();event.stopImmediatePropagation();const p=sourcingRows[Number(contact.dataset.eqmSourceConnect)];closeModal();window.EQM_CONNECT_CONTEXT=p?'Demande sourcing : '+p.name:'';routeTo('connect');return;}

      if(event.target.closest('[data-eqm-view-offers]')){event.preventDefault();document.querySelector('.two-col')?.scrollIntoView({behavior:'instant',block:'start'});return;}
      if(event.target.closest('[data-eqm-all-families]')) { event.preventDefault(); state.filters.division=state.filters.sector=state.filters.subcategory=state.filterCat='Tous';state.query='';navigatePath();return; }
      const general=event.target.closest('[data-route="catalog"]');
      if(general){event.preventDefault();event.stopImmediatePropagation();state.filters.division=state.filters.sector=state.filters.subcategory=state.filterCat='Tous';state.query='';navigatePath();return;}
      const division = event.target.closest('[data-eqm-division-pick]');
      if (division) {
        event.preventDefault();
        state.filters = state.filters || {};
        Object.assign(state.filters,{country:'Tous',condition:'Tous',availability:'Tous',region:'Tous',min:'',max:''}); window.EQM_DISCOVERY_SCOPE='all';
        state.filters.division = division.dataset.eqmDivisionPick;
        state.filters.sector = 'Tous'; state.filters.subcategory = 'Tous'; state.filterCat = 'Tous'; state.query = '';
        navigatePath();
        return;
      }
      const sector=event.target.closest('[data-eqm-sector-pick]');
      if(sector){event.preventDefault();setTaxonomyPath({division:sector.dataset.division,sector:sector.dataset.eqmSectorPick});return;}
      const chip=event.target.closest('[data-action="category"]');
      if(chip){event.preventDefault();event.stopImmediatePropagation();if(state.route!=='catalog')state.filters.division=state.filters.sector='Tous';state.filterCat=chip.dataset.cat||'Tous';state.filters.subcategory='Tous';state.query='';navigatePath();return;}
      const pick = event.target.closest('[data-eqm-taxonomy-pick]');
      if (pick) {
        event.preventDefault();
        setTaxonomyPath({ division: pick.dataset.division, sector: pick.dataset.sector, name: pick.dataset.category }, pick.dataset.subcategory || '');
        return;
      }
      if (event.target.closest('[data-eqm-search-clear]')) {
        event.preventDefault(); state.query = ''; window.EQM_DISCOVERY_SCOPE = 'all'; state.filterCat = 'Tous';
        if (typeof render === 'function') render();
      }
    }, true);
  }

  async function initTaxonomy() {
    if (!Array.isArray(window.EQM_TAXONOMY_PATHS) || !window.EQM_TAXONOMY_PATHS.length) {
      try {
        const response = await fetch('/data/taxonomy_hierarchy_v5_5.json', { cache: 'force-cache' });
        if (response.ok) {
          const data = await response.json();
          window.EQM_TAXONOMY_DATA = data;
          window.EQM_REBUILD_TAXONOMY?.(data);
        }
      } catch (error) { console.warn('EQUIPMALL discovery taxonomy:', error?.message || error); }
    }
    if (typeof window.render === 'function') window.render();
  }

  document.addEventListener('error', event => { const img=event.target; if(img.matches?.('.eqm-nav-visual img'))img.remove(); }, true);
  readPath();
  window.addEventListener("hashchange",readPath,true);
  window.addEventListener('popstate',()=>{if(location.hash.startsWith('#/catalog')){readPath();state.route='catalog';if(typeof window.render==='function')window.render();}},true);
  installHeaderScope();
  installPageRenderer();
  installEvents();
  initTaxonomy();
  window.addEventListener('eqm:taxonomy-ready', () => { if (typeof window.render === 'function') window.render(); });
})();
