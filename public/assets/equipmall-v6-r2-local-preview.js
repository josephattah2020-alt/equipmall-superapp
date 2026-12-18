/* EQUIPMALL V6 — Catalogue Pro (10 pays + Sourcing) administrable dans /admin/ */
(() => {
  'use strict';
  const originalRenderPage = window.renderPage;
  if (typeof originalRenderPage !== 'function') return;

  let preconfigured = [];
  const filterState = { region: '', country: '', division: '', sector: '', cat: '', sub: '', q: '', avail: '' };
  window.EQM_R2_FILTER = filterState;
  const WHATSAPP_BY_MARKET = { Togo: '22892366789', Mali: '22370077581' };
  
  function getFullTaxonomyOptions(items) {
    const divs = [...new Set([...(window.EQM_DIVISION_OPTIONS || []), ...items.map(i => i.division).filter(Boolean)])];
    const catsSrc = typeof window.EQM_CATEGORIES_FOR_FILTER === 'function'
      ? window.EQM_CATEGORIES_FOR_FILTER(filterState.division || 'Tous', 'Tous').map(x => x.name)
      : (window.EQM_TAXONOMY_CATEGORIES || []).map(x => x.name);
    const cats = [...new Set([...catsSrc, ...items.map(i => i.cat).filter(Boolean)])];
    const subsSrc = (filterState.cat && typeof window.EQM_SUBCATEGORIES_FOR_CATEGORY === 'function')
      ? window.EQM_SUBCATEGORIES_FOR_CATEGORY(filterState.cat, 'Tous', filterState.division || 'Tous')
      : Object.values(window.EQM_SUBCATEGORIES || {}).flat();
    const subs = [...new Set([...subsSrc, ...items.filter(i => !filterState.cat || i.cat === filterState.cat).map(i => i.subcategory).filter(Boolean)])];
    return { divs, cats, subs };
  }

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => new Intl.NumberFormat('fr-FR').format(Number(v || 0));

  function syncIntoNativeCatalog(items) {
    if (typeof products === 'undefined' || !Array.isArray(products)) return;
    const deletedIds = JSON.parse(localStorage.getItem('eqm_deleted_preconfigured') || '[]');
    const existingIds = new Set(products.map(p => String(p.id)));
    let added = 0;
    for (const item of items) {
      if (deletedIds.includes(String(item.id))) continue;
      if (!existingIds.has(String(item.id))) {
        products.push({ ...item, preconfigured: true });
        existingIds.add(String(item.id));
        added++;
      }
    }
    if (added > 0 && typeof persist === 'function') {
      try { persist(); } catch (e) {}
    }
  }

  function addOfferToCart(id, goToCart) {
    const item = (typeof products !== 'undefined' && products.find(p => String(p.id) === String(id))) || preconfigured.find(p => String(p.id) === String(id));
    if (!item || typeof state === 'undefined') return;
    state.cart = Array.isArray(state.cart) ? state.cart : [];
    const existing = state.cart.find(c => String(c.id) === String(id));
    if (existing) existing.qty = Number(existing.qty || 1) + 1;
    else state.cart.push({ id: item.id, qty: 1, name: item.name, price: Number(item.price || 0) });
    if (typeof persist === 'function') persist();
    if (goToCart) { state.route = 'cart'; location.hash = '#/cart'; }
    if (typeof render === 'function') render();
  }

  function buildWhatsAppUrl(p, isSourcing) {
    const market = p.country || (typeof state !== 'undefined' && state.market) || 'Togo';
    const phone = WHATSAPP_BY_MARKET[market] || WHATSAPP_BY_MARKET.Togo;
    const prefix = isSourcing ? 'Demande sourcing' : 'Commande';
    const text = `Bonjour EQUIPMALL (${prefix}), article : ${p.name} (${Number(p.price) > 0 ? money(p.price) + ' ' + (p.currency || 'FCFA') : 'Sur devis'}) — Marché : ${market}.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function renderCard(p) {
    const isLocal = p.availabilityType === 'local_stock';
    const gallery = Array.isArray(p.gallery) ? p.gallery : [];
    const mainImg = p.imageUrl || p.image_url || gallery[0] || '';

    const actionsHtml = isLocal
      ? `<button type="button" class="r2-btn-primary" data-eqm-add-cart="${esc(p.id)}">+ Panier</button>
         <a class="r2-btn-wa-mini" href="${buildWhatsAppUrl(p, false)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`
      : `<button type="button" class="r2-btn-primary" data-action="rfq-product" data-id="${esc(p.id)}">Devis</button>
         <a class="r2-btn-wa-mini" href="${buildWhatsAppUrl(p, true)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`;

    return `<article class="r2-source-card">
      <div class="r2-source-image" data-action="view-product" data-id="${esc(p.id)}">
        <img src="${esc(mainImg)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.r2-source-card').style.display='none'">
      </div>
      ${gallery.length > 1 ? `<div class="r2-source-gallery">${gallery.map(u => `<button type="button" data-eqm-thumb="${esc(u)}"><img src="${esc(u)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}</div>` : ''}
      <div class="r2-source-body">
        <div class="r2-source-tags">
          <span class="${isLocal ? 'r2-badge-stock' : 'r2-badge-import'}">${isLocal ? 'En stock' : 'Sur commande'}</span>
        </div>
        <div class="r2-badge-cat">${esc(p.cat)}</div>
        <h3 data-action="view-product" data-id="${esc(p.id)}" style="cursor:pointer">${esc(p.name)}</h3>
        <div class="r2-source-price">${Number(p.price) > 0 ? `${money(p.price)} ${esc(p.currency || 'FCFA')}` : 'Sur devis'} ${p.originalPrice ? `<del>${money(p.originalPrice)}</del>` : ''}</div>
        <div class="r2-source-actions">${actionsHtml}</div>
      </div>
    </article>`;
  }

  function getActiveProducts() {
    const src = [...((typeof products !== 'undefined' && products.length) ? products : []), ...(Array.isArray(preconfigured) ? preconfigured : [])].filter((v,i,a)=>a.findIndex(x=>(x.id||x.slug||x.name)===(v.id||v.slug||v.name))===i);
    const market = (typeof state !== 'undefined' && state.market) ? state.market : '';
    const q = filterState.q.trim().toLowerCase();
    return src.filter(p => {
      if (p.status && p.status !== 'published') return false;
      const img = p.imageUrl || p.image_url || p.img || '';
      if (!img || String(img).includes('photo-pending')) return false;
      if (market && p.country && p.country !== market) return false;
      if (filterState.region && p.region !== filterState.region) return false;
      if (filterState.country && p.country !== filterState.country) return false;
      if (filterState.division && (p.division || p.sector) !== filterState.division) return false;
      if (filterState.sector && p.sector !== filterState.sector) return false;
      if (filterState.cat && p.cat !== filterState.cat) return false;
      if (filterState.sub && p.subcategory !== filterState.sub) return false;
      if (filterState.avail === 'local' && p.availabilityType !== 'local_stock') return false;
      if (filterState.avail === 'sourcing' && p.availabilityType === 'local_stock') return false;
      if (q && !`${p.name} ${p.brand || ''} ${p.sku || ''} ${p.region || ''} ${p.country || ''} ${p.division || ''} ${p.sector || ''} ${p.cat || ''} ${p.subcategory || ''} ${p.desc || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(q.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return false;
      return true;
    });
  }

  function applyVioletThemeVars() {
    const r = document.documentElement.style;
    r.setProperty('--orange', '#6d28d9', 'important');
    r.setProperty('--orange-dark', '#5b21b6', 'important');
    r.setProperty('--ink', '#1e1b4b', 'important');
    r.setProperty('--navy', '#1e1b4b', 'important');
    r.setProperty('--green', '#059669', 'important');
  }

  function renderFilterBar(allMarket) {
    const natDivs = Array.isArray(window.EQM_DIVISION_OPTIONS) ? window.EQM_DIVISION_OPTIONS : [];
    const divisions = [...new Set([...natDivs, ...allMarket.map(p => p.division || p.sector).filter(Boolean)])].sort();
    const natCats = (window.EQM_CATEGORIES_FOR_FILTER ? window.EQM_CATEGORIES_FOR_FILTER(filterState.division || 'Tous', 'Tous') : (window.EQM_TAXONOMY_CATEGORIES || [])).map(c => c.name || c);
    const cats = [...new Set([...natCats, ...allMarket.filter(p => !filterState.division || (p.division || p.sector) === filterState.division).map(p => p.cat).filter(Boolean)])].sort();
    const natSubs = (filterState.cat && window.EQM_SUBCATEGORIES_FOR_CATEGORY) ? window.EQM_SUBCATEGORIES_FOR_CATEGORY(filterState.cat, 'Tous', filterState.division || 'Tous') : Object.values(typeof EQM_SUBCATEGORIES !== 'undefined' ? EQM_SUBCATEGORIES : {}).flat();
    const subs = [...new Set([...natSubs, ...allMarket.filter(p => (!filterState.division || (p.division || p.sector) === filterState.division) && (!filterState.cat || p.cat === filterState.cat)).map(p => p.subcategory).filter(Boolean)])].sort();

    return `<div class="eqm-taxo-bar">
      <select id="eqm-filter-region"><option value="">Zones (${[...new Set(allMarket.map(x=>x.region).filter(Boolean))].length})</option>${[...new Set(allMarket.map(x=>x.region).filter(Boolean))].sort().map(z=>`<option value="${esc(z)}" ${filterState.region===z?'selected':''}>${esc(z)}</option>`).join('')}</select><select id="eqm-filter-country"><option value="">Pays (${[...new Set(allMarket.map(x=>x.country).filter(Boolean))].length})</option>${[...new Set(allMarket.map(x=>x.country).filter(Boolean))].sort().map(c=>`<option value="${esc(c)}" ${filterState.country===c?'selected':''}>${esc(c)}</option>`).join('')}</select><select id="eqm-filter-sector"><option value="">Secteurs (${(window.EQM_SECTOR_OPTIONS||[]).length})</option>${(window.EQM_SECTOR_OPTIONS||[]).map(s=>`<option value="${esc(s)}" ${filterState.sector===s?'selected':''}>${esc(s)}</option>`).join('')}</select><select id="eqm-filter-division"><option value="">Divisions (${divisions.length})</option>${divisions.map(d => `<option value="${esc(d)}" ${filterState.division === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
      <select id="eqm-filter-cat"><option value="">Catégories (${cats.length})</option>${cats.map(c => `<option value="${esc(c)}" ${filterState.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select id="eqm-filter-sub"><option value="">Sous-catégories (${subs.length})</option>${subs.map(s => `<option value="${esc(s)}" ${filterState.sub === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
      <select id="eqm-filter-avail"><option value="">Stock & Import</option><option value="local" ${filterState.avail==='local'?'selected':''}>En stock local</option><option value="sourcing" ${filterState.avail==='sourcing'?'selected':''}>Sur commande / Import</option></select>
      <input id="eqm-filter-q" type="search" placeholder="Rechercher un produit, une marque, un équipement..." value="${esc(filterState.q)}" style="grid-column:1 / -1">
    </div>`;
  }

  function renderCatalogSection(limit, heading, showFilters) {
    const market = (typeof state !== 'undefined' && state.market) ? state.market : 'Togo';
    const src = ((typeof products !== 'undefined' && products.length) ? products : preconfigured).filter(p => (!p.status || p.status === 'published') && (!market || !p.country || p.country === market) && (p.imageUrl || p.image_url || (p.img && !String(p.img).includes('photo-pending'))));
    const filtered = getActiveProducts();
    const list = filtered.slice(0, limit);
    return `<section class="section r2-source-section">
      <div class="section-head">
        <div>
          <h2>${esc(heading)}</h2>
          <p>${filtered.length} article${filtered.length > 1 ? 's' : ''} disponible${filtered.length > 1 ? 's' : ''} sur ${esc(market)}</p>
        </div>
        <a class="btn btn-outline btn-small" href="#/catalog" data-route="catalog">Tout voir →</a>
      </div>
      ${showFilters ? renderFilterBar(src) : ''}
      <div class="r2-source-grid">${list.length ? list.map(renderCard).join('') : '<p>Aucune offre publiée avec photo pour ces critères.</p>'}</div>
      ${limit < filtered.length ? '<div class="flex" style="justify-content:center;margin-top:16px"><a class="btn btn-orange" href="#/catalog" data-route="catalog">Explorer tout le catalogue (' + filtered.length + ' offres)</a></div>' : ''}
    </section>`;
  }

  if (!window.__EQM_R2_EVENTS_BOUND__) {
    window.__EQM_R2_EVENTS_BOUND__ = true;
    document.addEventListener('click', e => {
      const thumb = e.target.closest('[data-eqm-thumb]');
      if (thumb) {
        const card = thumb.closest('.r2-source-card');
        const img = card && card.querySelector('.r2-source-image img');
        if (img) img.src = thumb.getAttribute('data-eqm-thumb');
        return;
      }
      const addBtn = e.target.closest('[data-eqm-add-cart]');
      if (addBtn) { addOfferToCart(addBtn.getAttribute('data-eqm-add-cart'), false); addBtn.textContent = 'Ajouté ✓'; return; }
      const orderBtn = e.target.closest('[data-eqm-order]');
      if (orderBtn) { addOfferToCart(orderBtn.getAttribute('data-eqm-order'), true); }
    });
    document.addEventListener('change', e => {
      if (e.target.id === 'eqm-filter-division') { filterState.division = e.target.value; filterState.cat = ''; filterState.sub = ''; if (typeof render === 'function') render(); }
      else if (e.target.id === 'eqm-filter-cat') { filterState.cat = e.target.value; filterState.sub = ''; if (typeof render === 'function') render(); }
      else if (e.target.id === 'eqm-filter-sub') { filterState.sub = e.target.value; if (typeof render === 'function') render(); }
      else if (e.target.id === 'eqm-filter-avail') { filterState.avail = e.target.value; if (typeof render === 'function') render(); }
    });
    document.addEventListener('input', e => {
      if (e.target.id === 'eqm-filter-q') { filterState.q = e.target.value; if (typeof render === 'function') render(); }
    });
  }

  applyVioletThemeVars();
  window.renderPage = function () {
    applyVioletThemeVars();
    let html = originalRenderPage.apply(this, arguments);
    if (typeof state === 'undefined') return html;
    if (state.route === 'home') {
      html = html.replace('<section class="section"><div class="section-head"><div><h2>1. Le catalogue principal EQUIPMALL</h2>', '<section class="section eqm-hide-public-bloat"><div class="section-head"><div><h2>1. Le catalogue principal EQUIPMALL</h2>');
      const marker = '<section class="section eqm-hide-public-bloat">';
      if (html.includes(marker)) html = html.replace(marker, renderCatalogSection(8, `Offres populaires · ${state.market || 'Togo'}`, false) + marker);
    } else if (state.route === 'catalog') {
      const marker = '<section class="section"><div class="r2-model-grid">';
      if (html.includes(marker)) html = html.replace(marker, renderCatalogSection(60, `Catalogue EQUIPMALL · ${state.market || 'Togo'}`, true) + marker);
    }
    return html;
  };

  fetch('/data/equipmall_preconfigured_catalog.json', { cache: 'no-store' })
    .then(r => r.json())
    .then(doc => {
      preconfigured = Array.isArray(doc.products) ? doc.products : [];
      syncIntoNativeCatalog(preconfigured);
      if (typeof render === 'function') render();
    })
    .catch(err => console.warn('[EQUIPMALL preconfigured]', err.message));
})();
