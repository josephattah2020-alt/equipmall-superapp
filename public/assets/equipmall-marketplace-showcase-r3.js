/* EQUIPMALL V6 R3 — public marketplace showcase cards.
   These records are explicitly non-transactional demo examples, not real supplier offers. */
(() => {
  'use strict';
  const CHANNELS = {
    products: { route: 'marketplace-products', title: 'Marketplace Produits' },
    services: { route: 'services', title: 'Marketplace Services' },
    jobs: { route: 'jobs', title: 'Marketplace Emploi' },
    digital: { route: 'digital', title: 'Marketplace Numérique' },
    companies: { route: 'companies', title: 'Annuaire des entreprises' }
  };
  const ROUTE_CHANNEL = Object.fromEntries(Object.entries(CHANNELS).map(([code, x]) => [x.route, code]));
  const LISTING_TYPE = { products: 'product', services: 'service', jobs: 'job', digital: 'digital', companies: 'company' };
  let rows = [];
  let liveRows = [];
  let activeMarket = '';
  let requestNumber = 0;
  let lastError = '';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const marketCode = () => {
    if (typeof eqmCurrentMarketCode === 'function') return String(eqmCurrentMarketCode() || '').toUpperCase();
    if (typeof state !== 'undefined' && state.market === 'Togo') return 'TG';
    return '';
  };
  const safeImage = value => {
    const url = String(value || '');
    return /^\/assets\/editorial-generated\/[a-f0-9]{24}\.webp$/i.test(url) ? url : '';
  };
  const validRows = (items, market) => (Array.isArray(items) ? items : []).filter(x =>
    x && x.market_code === market && Object.prototype.hasOwnProperty.call(CHANNELS, x.channel_code) &&
    x.is_demo === true && x.is_transactional === false &&
    String(x.title || '').trim() && String(x.demo_notice || '').trim()
  ).sort((a,b) => String(a.channel_code).localeCompare(String(b.channel_code)) || Number(a.sort_order || 0)-Number(b.sort_order || 0));
  function card(item) {
    const image = safeImage(item.image_url);
    const tags = Array.isArray(item.tags) ? item.tags.slice(0,4).map(t => `<span>${esc(t)}</span>`).join('') : '';
    return `<article class="eqm-showcase-card"><div class="eqm-showcase-image">${image ? `<img src="${esc(image)}" alt="Illustration : ${esc(item.title)}" loading="lazy" decoding="async">` : '<div class="eqm-showcase-placeholder">EQUIPMALL</div>'}<span class="eqm-showcase-tag">DÉMONSTRATION</span></div><div class="eqm-showcase-body"><p class="eqm-showcase-category">${esc(item.category_label || CHANNELS[item.channel_code]?.title || '')}</p><h3>${esc(item.title)}</h3><p class="eqm-showcase-description">${esc(item.description || '')}</p><div class="eqm-showcase-meta"><span>${esc(item.price_label || 'Information à confirmer')}</span><span>${esc(item.location_label || '')}</span></div>${tags ? `<div class="eqm-showcase-tags">${tags}</div>` : ''}<p class="eqm-showcase-notice">${esc(item.demo_notice)}</p><span class="eqm-showcase-cta">${esc(item.cta_label || 'Exemple')}</span>${item.image_credit ? `<div class="eqm-showcase-credit">${esc(item.image_credit)}</div>` : ''}</div></article>`;
  }
  function section(channel) {
    const items = rows.filter(x => x.channel_code === channel);
    if (!items.length) return `<section class="section eqm-showcase-section"><div class="section-head"><div><h2>Exemples de fiches préconfigurées</h2><p>Aucun exemple n’est actuellement chargé pour le marché sélectionné. Les annonces réelles restent soumises à validation.</p></div></div></section>`;
    const title = CHANNELS[channel].title;
    return `<section class="section eqm-showcase-section"><div class="section-head"><div><h2>Exemples préconfigurés — ${esc(title)}</h2><p>${items.length} fiches de démonstration pour illustrer les formats, les informations attendues et le parcours de publication.</p></div><span class="eqm-showcase-count">${items.length} exemples</span></div><div class="eqm-showcase-grid">${items.map(card).join('')}</div><p class="eqm-showcase-footnote">Ces fiches sont fictives ou illustratives. Elles ne constituent ni des offres vérifiées, ni des disponibilités, ni des annonces d’emploi ouvertes, ni des contenus téléchargeables, ni des profils d’entreprise vérifiés. Aucun paiement ou achat n’est possible depuis ces exemples.</p></section>`;
  }
  function overview() {
    const cards = Object.entries(CHANNELS).map(([code, item]) => {
      const count = rows.filter(x => x.channel_code === code).length;
      const liveCount = liveRows.filter(x => x.listing_type === LISTING_TYPE[code]).length;
      return `<a href="#/${item.route}" data-route="${item.route}"><b>${esc(item.title)}</b><small>${liveCount} offre(s) publiée(s) · ${count} exemple(s) non transactionnel(s)</small></a>`;
    }).join('');
    return `<section class="section eqm-showcase-section"><div class="section-head"><div><h2>Contenus de démonstration disponibles</h2><p>Les cinq espaces disposent de fiches exemples. Les annonces commerciales réelles restent séparées et nécessitent une validation.</p></div><span class="eqm-showcase-count">${rows.length} exemples</span></div><div class="eqm-showcase-overview">${cards}</div></section>`;
  }
  function liveProductSection() {
    const items = liveRows.filter(x => x.listing_type === 'product');
    if (!items.length) return `<section class="section eqm-showcase-section"><div class="section-head"><div><h2>Offres commerciales réelles</h2><p>Aucune offre produit réelle n’est actuellement publiée et qualifiée sur ce marché. Les fiches suivantes sont des exemples de démonstration uniquement.</p></div><span class="eqm-showcase-count">0 offre publiée</span></div></section>`;
    const money = item => {
      if (item.price == null || item.price === '') return 'Prix sur demande';
      const amount = Number(item.price);
      if (!Number.isFinite(amount)) return 'Prix sur demande';
      const formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(amount);
      return `${formatted} ${esc(item.currency_code || '')}`.trim();
    };
    const cards = items.map(item => `<article class="eqm-live-product-card"><div class="eqm-live-product-label">OFFRE PUBLIÉE</div><h3>${esc(item.title)}</h3><p>${esc(item.description || '')}</p><strong>${money(item)}</strong><small>${esc(item.market_code || '')}</small></article>`).join('');
    return `<section class="section eqm-showcase-section"><div class="section-head"><div><h2>Offres commerciales publiées</h2><p>Offres réelles rendues visibles par la vue publique sécurisée.</p></div><span class="eqm-showcase-count">${items.length} offre(s)</span></div><div class="eqm-live-product-grid">${cards}</div></section>`;
  }
  const originalRenderPage = window.renderPage;
  if (typeof originalRenderPage === 'function') {
    window.renderPage = function () {
      let html = originalRenderPage.apply(this, arguments);
      if (typeof state === 'undefined') return html;
      if (state.route === 'marketplace') html = html.replace('</main>', overview() + '</main>');
      const channel = ROUTE_CHANNEL[state.route];
      if (channel) html = html.replace('</main>', (channel === 'products' ? liveProductSection() : '') + section(channel) + '</main>');
      return html;
    };
  }
  async function load(market) {
    const code = String(market || '').toUpperCase();
    if (!code) { rows = []; activeMarket = ''; return rows; }
    const seq = ++requestNumber;
    activeMarket = code;
    let data = null;
    liveRows = [];
    const client = typeof eqmSupabase !== 'undefined' ? eqmSupabase : null;
    if (client) {
      try {
        const results = await Promise.all([
          client.from('eqm_public_marketplace_showcase').select('channel_code,market_code,currency_code,title,description,category_label,image_url,image_credit,price_label,location_label,tags,demo_notice,cta_label,sort_order,is_demo,is_transactional').eq('market_code', code).eq('is_demo', true).eq('is_transactional', false).order('channel_code', { ascending: true }).order('sort_order', { ascending: true }),
          client.from('eqm_marketplace_public_search').select('listing_type,id,slug,title,description,market_code,currency_code,price,created_at').eq('market_code', code).order('created_at', { ascending: false }).limit(250)
        ]);
        if (results[0].error) throw results[0].error;
        data = results[0].data || [];
        if (!results[1].error) liveRows = results[1].data || [];
      } catch (error) { lastError = String(error?.message || 'public_marketplace_views_unavailable'); }
    }
    if (!Array.isArray(data) || data.length === 0) {
      try {
        const response = await fetch('/data/marketplace_showcase_demo.json', { cache: 'no-store' });
        if (response.ok) data = await response.json();
      } catch (error) { lastError = lastError || String(error?.message || 'local_showcase_unavailable'); }
    }
    if (seq !== requestNumber) return rows;
    rows = validRows(data, code);
    if (typeof window.render === 'function') window.render();
    else if (typeof render === 'function') render();
    return rows;
  }
  function syncMarket() {
    const code = marketCode();
    if (code && code !== activeMarket) load(code);
  }
  const app = document.getElementById('app');
  if (app && typeof MutationObserver !== 'undefined') new MutationObserver(syncMarket).observe(app, { childList: true, subtree: false });
  window.addEventListener('hashchange', syncMarket);
  load(marketCode());
  window.EQM_MARKETPLACE_SHOWCASE_R3 = Object.freeze({ channels: Object.keys(CHANNELS), get marketCode() { return activeMarket; }, get count() { return rows.length; }, get error() { return lastError; }, countByChannel(code) { return rows.filter(x => x.channel_code === code).length; },
    liveCountByChannel(code) { return liveRows.filter(x => x.listing_type === LISTING_TYPE[code]).length; } });
})();
