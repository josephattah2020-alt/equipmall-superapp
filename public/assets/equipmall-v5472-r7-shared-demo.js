if(!localStorage.getItem('eqm_m35_v6')){Object.keys(localStorage).forEach(k=>{if(/demo|ecosystem|r5|r7|module/i.test(k))localStorage.removeItem(k);});localStorage.setItem('eqm_m35_v6','1');}
/* EQUIPMALL V5.4.7.2-R7 — localized modules and optional RLS-protected shared workspace. */
(function () {
  'use strict';
  if (window.__eqmR6Installed) return;
  window.__eqmR6Installed = true;

  const SEED_URL = '/data/equipmall_ecosystem_demo_seed_v1.json?v=6';
  const STORAGE_KEY = 'eqm_ecosystem_demo_seed_v1';
  const REMOTE_TABLE = 'eqm_admin_demo_modules';
  let remoteSyncState = 'local';
  let remoteSyncMessage = '';
  let remoteRowsLoaded = 0;
  let remoteLoadPending = false;
  const PRICE_SEED_URL = '/data/market_price_reference_seed_v1.json';
  const COVERAGE_URL = '/data/catalogue_coverage_matrix_v1.json';
  const PRICE_STORAGE_KEY = 'eqm_market_price_reference_demo_v1';
  const initialAdminTab = new URLSearchParams((location.hash.split('?')[1] || '')).get('tab') || '';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[ch]));
  const getCountries = () => {
    try { return typeof EQM_COUNTRIES !== 'undefined' && Array.isArray(EQM_COUNTRIES) ? EQM_COUNTRIES : []; }
    catch (_) { return []; }
  };
  const getCurrencies = () => {
    try { return typeof EQM_CURRENCIES !== 'undefined' && Array.isArray(EQM_CURRENCIES) ? EQM_CURRENCIES : []; }
    catch (_) { return []; }
  };
  const getLocales = () => {
    try { return typeof EQM_V52_LANGUAGES !== 'undefined' && Array.isArray(EQM_V52_LANGUAGES) ? EQM_V52_LANGUAGES : []; }
    catch (_) { return []; }
  };
  const getCurrentCurrency = () => {
    try { return typeof eqmCurrentCurrency === 'function' ? eqmCurrentCurrency() : (state.currency || 'XOF'); }
    catch (_) { return state.currency || 'XOF'; }
  };
  const countryFlag = country => {
    try { const cc=String(country.code||country.iso2||'').toUpperCase(); if(/^[A-Z]{2}$/.test(cc)) return String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))); return typeof eqmCountryFlag === 'function' ? eqmCountryFlag(country.name) : '🌍'; }
    catch (_) { return '🌐'; }
  };

  // The original 18 built-in catalogue rows have no publication status. They are
  // sample content, not approved offers; mark them as demo so discovery can find
  // them without exposing fictitious stock, ratings or firm prices.
  function classifyLegacySeedProducts() {
    try {
      if (!Array.isArray(products)) return;
      products.forEach(product => {
        if (!product || product.status || product.demo) return;
        product.demo = true;
        product.status = 'demo';
        product.availabilityType = 'request_quote';
        product.price = null;
        product.rating = null;
        product.reviews = 0;
        product.seller = product.seller && /démo|demo/i.test(product.seller)
          ? product.seller : 'Fournisseur à valider';
      });
    } catch (error) {
      console.warn('EQUIPMALL R6 demo classification:', error?.message || error);
    }
  }
  classifyLegacySeedProducts();

  function marketOptions() {
    const countries = getCountries();
    const selected = String(state.market || 'Togo');
    const active = window.EQM_ACTIVE_MARKETS instanceof Set ? window.EQM_ACTIVE_MARKETS : new Set(['TG']);
    const options = countries.slice().sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), 'fr')
    ).map(country => {
      const code = String(country.code || '').toUpperCase();
      const flag = countryFlag(country);
      const currency = String(country.currency || '');
      const status = active.has(code) || code === 'TG' ? ' · pilote' : '';
      return `<option value="${esc(country.name)}" ${selected === country.name ? 'selected' : ''}>${flag} ${esc(country.name)} · ${esc(currency)}${status}</option>`;
    }).join('');
    return options || `<option value="${esc(selected)}" selected>${esc(selected)}</option>`;
  }

  function currencyOptions() {
    const all = getCurrencies();
    const market = getCountries().find(country => country.name === state.market);
    const allowedCodes = [...new Set((market?.currencies?.length ? market.currencies : [market?.currency || getCurrentCurrency()]).filter(Boolean).map(code => String(code).toUpperCase()))];
    const selected = String(state.currency || getCurrentCurrency() || market?.currency || 'XOF').toUpperCase();
    if (!allowedCodes.includes(selected)) allowedCodes.unshift(selected);
    const currencies = allowedCodes.map(code => all.find(item => item.currency_code === code) || { currency_code: code, symbol: code });
    return currencies.map(currency => {
      const code = String(currency.currency_code || '').toUpperCase();
      const rawSymbol = String(currency.symbol || '').trim();
      const fallbackSymbols = { XOF: 'FCFA', XAF: 'FCFA', USD: '$US', EUR: '€', GBP: '£', NGN: '₦', GHS: 'GH₵', KES: 'KSh', JPY: '¥', CAD: 'CA$', AUD: 'A$', CNY: '元', INR: '₹', ZAR: 'R' };
      const displaySymbol = rawSymbol && rawSymbol.toUpperCase() !== code ? rawSymbol : (fallbackSymbols[code] || '');
      return `<option value="${esc(code)}" ${selected === code ? 'selected' : ''}>${esc(code)}${displaySymbol ? ' · ' + esc(displaySymbol) : ''}</option>`;
    }).join('') || `<option value="${esc(selected)}" selected>${esc(selected)}</option>`;
  }

  function localeOptions() {
    const locales = getLocales();
    const selected = String(state.language || 'fr');
    return locales.map(locale =>
      `<option value="${esc(locale.code)}" ${selected === locale.code ? 'selected' : ''}>${esc(locale.flag || '🌐')} ${esc(locale.native || locale.label || locale.code)}</option>`
    ).join('') || `<option value="fr" selected>🇫🇷 Français</option>`;
  }

  function installMarketControls() {
    const main = document.querySelector('.eqm-admin-main');
    const login = document.querySelector('.eqm-admin-login-page');
    const host = main || login;
    if (!host) return;

    let market = host.querySelector('#market-select');
    let language = host.querySelector('#language-select');
    if (!market || !language) {
      if (!login) return;
      let controls = login.querySelector('.eqm-r5-login-market-controls');
      if (!controls) {
        controls = document.createElement('div');
        controls.className = 'eqm-r5-login-market-controls';
        controls.innerHTML = `
          <label><span>Marché</span><select id="market-select" aria-label="Pays et marché"></select></label>
          <label><span>Devise</span><select id="currency-select" aria-label="Devise d'affichage"></select></label>
          <label><span>Langue</span><select id="language-select" aria-label="Langue de l'interface"></select></label>`;
        const title = login.querySelector('.page-title');
        if (title) title.insertAdjacentElement('afterend', controls);
        else login.prepend(controls);
      }
      market = controls.querySelector('#market-select');
      language = controls.querySelector('#language-select');
    }

    if (!market || !language) return;
    const currency = host.querySelector('#currency-select') || document.getElementById('currency-select');

    // Rebuild selectors from the canonical runtime registries, not the old
    // 70-country/5-language bootstrap lists.
    market.innerHTML = marketOptions();
    language.innerHTML = localeOptions();
    let currencySelect = currency;
    if (!currencySelect) {
      currencySelect = document.createElement('select');
      currencySelect.id = 'currency-select';
      currencySelect.className = 'eqm-admin-select eqm-admin-currency-select';
      currencySelect.setAttribute('aria-label', 'Devise d’affichage');
      currencySelect.title = 'Devise d’affichage';
      market.insertAdjacentElement('afterend', currencySelect);
    }
    currencySelect.innerHTML = currencyOptions();
    market.classList.add('eqm-admin-select', 'eqm-admin-market-select');
    language.classList.add('eqm-admin-select', 'eqm-admin-language-select');
    market.setAttribute('aria-label', 'Pays et marché');
    language.setAttribute('aria-label', 'Langue de l’interface');
    currencySelect.setAttribute('aria-label', 'Devise d’affichage');
    market.title = 'Choisir le pays et le marché';
    language.title = 'Choisir la langue de l’interface';
    currencySelect.title = 'Choisir la devise d’affichage';
  }

  let seed = null;
  let modules = null;
  let priceSeed = null;
  let priceRecords = null;
  let coverageMatrix = null;
  let loadingSeed = false;

  function safeClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function currentModuleMarketCode() {
    try {
      if (typeof eqmAdminRole !== 'undefined' && eqmAdminRole === 'super_admin') return 'GLOBAL';
      if (typeof eqmCurrentMarketCode === 'function') return String(eqmCurrentMarketCode() || 'TG').toUpperCase();
    } catch (_) {}
    return 'TG';
  }
  function localStorageKey() {
    const code = currentModuleMarketCode();
    return code === 'GLOBAL' ? STORAGE_KEY : `${STORAGE_KEY}:${code}`;
  }
  function hasAdminBackendSession() {
    try { return !!(eqmSupabase && eqmAdminSession?.user?.id && ['admin','super_admin','editor'].includes(eqmAdminRole)); }
    catch (_) { return false; }
  }
  async function loadSharedModules() {
    if (!hasAdminBackendSession()) { remoteSyncState = 'local'; return; }
    const marketCode = currentModuleMarketCode();
    remoteSyncState = 'loading';
    try {
      const { data, error } = await eqmSupabase.from(REMOTE_TABLE)
        .select('module_code,market_code,module_payload,updated_at')
        .eq('market_code', marketCode);
      if (error) throw error;
      const rows = Array.isArray(data) ? data : [];
      remoteRowsLoaded = rows.length;
      if (rows.length && Array.isArray(modules)) {
        const byCode = new Map(rows.filter(row => row.module_payload && typeof row.module_payload === 'object').map(row => [row.module_code, row.module_payload]));
        modules = modules.map(base => byCode.has(base.code) ? { ...base, ...safeClone(byCode.get(base.code)), code: base.code } : base);
      }
      remoteSyncState = 'ready';
      remoteSyncMessage = rows.length ? `${rows.length} module(s) partagé(s) chargés pour ${marketCode}.` : `Table partagée accessible pour ${marketCode}; aucune surcharge enregistrée.`;
    } catch (error) {
      remoteSyncState = 'unavailable';
      remoteSyncMessage = error?.message || 'Table de synchronisation indisponible';
      console.warn('EQUIPMALL R7 shared modules:', remoteSyncMessage);
    }
  }
  async function saveSharedModule(module) {
    if (!hasAdminBackendSession()) return { synced: false, reason: 'no-session' };
    const marketCode = currentModuleMarketCode();
    const row = {
      module_code: module.code,
      market_code: marketCode,
      module_payload: module,
      updated_by: eqmAdminSession.user.id,
      updated_at: new Date().toISOString()
    };
    const { error } = await eqmSupabase.from(REMOTE_TABLE).upsert(row, { onConflict: 'module_code,market_code' });
    if (error) {
      remoteSyncState = 'restricted';
      remoteSyncMessage = error.message || 'Écriture distante refusée';
      return { synced: false, reason: 'remote-error', error };
    }
    remoteSyncState = 'ready';
    remoteRowsLoaded = Math.max(remoteRowsLoaded, 1);
    remoteSyncMessage = `Module ${module.code} synchronisé sur ${marketCode}.`;
    return { synced: true };
  }
  function moduleDisplayName(module) {
    const lang = String(state.language || 'fr').toLowerCase();
    if (lang.startsWith('fr')) return module.name_fr || module.name || module.code;
    if (lang.startsWith('en')) return module.name_en || module.name || module.code;
    return module.name_fr || module.name || module.code;
  }

  function loadSavedSeed() {
    try {
      const saved = localStorage.getItem(localStorageKey()) || localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.modules) && parsed.modules.length === 35) return parsed;
      if (Array.isArray(parsed) && parsed.length === 35) return { ...(seed || {}), modules: parsed };
    } catch (_) {}
    return null;
  }

  async function loadSeed() {
    if (loadingSeed) return;
    if (seed) {
      if (hasAdminBackendSession() && remoteSyncState === 'local' && !remoteLoadPending) {
        remoteLoadPending = true;
        await loadSharedModules();
        remoteLoadPending = false;
        if (state.route === 'admin') requestAnimationFrame(installDemoWorkspace);
      }
      return;
    }
    loadingSeed = true;
    try {
      const [moduleResponse, priceResponse, coverageResponse] = await Promise.all([
        fetch(SEED_URL, { cache: 'no-store' }),
        fetch(PRICE_SEED_URL, { cache: 'no-store' }),
        fetch(COVERAGE_URL, { cache: 'force-cache' })
      ]);
      if (!moduleResponse.ok) throw new Error('fichier de préconfiguration indisponible');
      const data = await moduleResponse.json();
      if (!data || !Array.isArray(data.modules) || data.modules.length !== 35) throw new Error('registre des 35 modules incomplet');
      seed = data;
      const savedSeed = loadSavedSeed();
      modules = safeClone(Array.isArray(savedSeed?.modules) ? savedSeed.modules : data.modules);
      await loadSharedModules();
      if (priceResponse.ok) {
        priceSeed = await priceResponse.json();
        if (priceSeed && Array.isArray(priceSeed.records)) {
          let savedPrices = null;
          try { savedPrices = JSON.parse(localStorage.getItem(PRICE_STORAGE_KEY) || 'null'); } catch (_) {}
          priceRecords = Array.isArray(savedPrices) ? savedPrices : safeClone(priceSeed.records);
        }
      }
      if (coverageResponse.ok) coverageMatrix = await coverageResponse.json();
    } catch (error) {
      console.warn('EQUIPMALL R6 ecosystem seed:', error?.message || error);
    } finally {
      loadingSeed = false;
      if (state.route === 'admin') requestAnimationFrame(installDemoWorkspace);
    }
  }

  function readinessTone(label) {
    const value = String(label || '').toLowerCase();
    if (value.includes('partiel')) return 'partial';
    if (value.includes('requis') || value.includes('connexion')) return 'gated';
    return 'demo';
  }

  function renderRecord(record, index) {
    return `<div class="eqm-r5-demo-record" data-record-index="${index}">
      <label>Libellé<input data-demo-field="title" value="${esc(record.title)}" maxlength="140"></label>
      <div class="eqm-r5-demo-record-grid">
        <label>Statut<input data-demo-field="status" value="${esc(record.status)}" maxlength="80"></label>
        <label>Marché<input data-demo-field="market_code" value="${esc(record.market_code || 'TG')}" maxlength="3"></label>
        <label>Devise<input data-demo-field="currency" value="${esc(record.currency || 'XOF')}" maxlength="8"></label>
        <label>Montant indicatif<input data-demo-field="amount" inputmode="decimal" value="${esc(record.amount || '')}" placeholder="Laisser vide si non applicable"></label>
        <label>Référence / source<input data-demo-field="source_reference" value="${esc(record.source_reference || 'Donnée de démonstration')}" maxlength="180"></label>
        <label>Date d’observation<input data-demo-field="observed_at" value="${esc(record.observed_at || '')}" placeholder="AAAA-MM-JJ" maxlength="10"></label>
      </div>
      <label>Description / contenu<textarea data-demo-field="summary" rows="3" maxlength="900">${esc(record.summary)}</textarea></label>
    </div>`;
  }

  function renderModule(module) {
    const tone = readinessTone(module.readiness);
    const title = moduleDisplayName(module);
    return `<details class="eqm-r5-demo-module" data-demo-module="${esc(module.code)}">
      <summary>
        <span class="eqm-r5-demo-code">${esc(module.code)}</span>
        <span class="eqm-r5-demo-module-name"><b>${esc(title)}</b><small>${esc(module.group)} · ${module.records.length} service(s) actif(s)</small></span>
        <span class="eqm-r5-demo-status ${tone}">${esc(module.readiness)}</span>
      </summary>
      <div class="eqm-r5-demo-module-body">
        <div class="eqm-r5-module-config">
          <label>Nom du module (français)<input data-demo-module-field="name_fr" value="${esc(module.name_fr || module.name || '')}" maxlength="120"></label>
          <label>Module name (English)<input data-demo-module-field="name_en" value="${esc(module.name_en || module.name || '')}" maxlength="120"></label>
          <label>Famille / groupe<input data-demo-module-field="group" value="${esc(module.group)}" maxlength="100"></label>
          <label>État de préparation<input data-demo-module-field="readiness" value="${esc(module.readiness)}" maxlength="180"></label>
          <label>Description et périmètre<textarea data-demo-module-field="description" rows="3" maxlength="900">${esc(module.description)}</textarea></label>
        </div>
        ${module.records.map(renderRecord).join('')}
        <div class="eqm-r5-demo-module-actions">
          <button type="button" class="btn btn-orange btn-small" data-eqm-r5-save-module="${esc(module.code)}">Enregistrer ce module</button>
          <span>Modifications locales uniquement</span>
        </div>
      </div>
    </details>`;
  }

  function priceValue(record, field) {
    const value = record[field];
    return value === null || value === undefined ? '' : String(value);
  }

  function renderPriceReferences() {
    if (!Array.isArray(priceRecords)) return '';
    return `<div class="eqm-r5-price-panel">
      <div class="eqm-r5-price-heading"><div><h3>Références de prix sourcées — marché multi-pays EQUIPMALL</h3><p>Ces références ne sont pas des prix fermes. Les mercuriales de la DNCF sont des prix de référence de commande publique ; les prix Alibaba sont des prix affichés par fournisseurs, sans coût rendu confirmé.</p></div><button type="button" class="btn btn-orange btn-small" data-eqm-r5-save-prices>Enregistrer les références</button></div>
      <div class="eqm-r5-price-list">${priceRecords.map((record,index) => {
        const low = record.lower ?? record.price_min ?? '';
        const high = record.upper ?? record.price_max ?? '';
        const avg = record.average ?? '';
        const sourceUrl = String(record.source_url || '').startsWith('https://') ? record.source_url : '';
        return `<article class="eqm-r5-price-record" data-price-record="${index}">
          <div class="eqm-r5-price-record-head"><b>${esc(record.product)}<small>${esc(record.price_type || 'Référence')}</small></b><span>${esc(record.verification_status || 'À vérifier')}</span></div>
          <div class="eqm-r5-price-fields">
            <label>Prix bas<input data-price-field="${record.lower !== undefined ? 'lower' : 'price_min'}" inputmode="decimal" value="${esc(low)}"></label>
            <label>Prix moyen<input data-price-field="average" inputmode="decimal" value="${esc(avg)}"></label>
            <label>Prix haut<input data-price-field="${record.upper !== undefined ? 'upper' : 'price_max'}" inputmode="decimal" value="${esc(high)}"></label>
            <label>Devise<input data-price-field="currency" value="${esc(record.currency || '')}" maxlength="8"></label>
          </div>
          <p>${esc(record.display_note || '')}${record.original_price ? ` PVC observé : ${new Intl.NumberFormat('fr-FR').format(Number(record.original_price))} ${esc(record.currency||'XOF')}.` : ''}</p>
          <div class="eqm-r5-price-source"><span>${esc(record.source_name || '')} · ${esc(record.source_reference || record.minimum_order_quantity || '')}</span>${sourceUrl ? `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">Consulter la source ↗</a>` : ''}</div>
        </article>`;
      }).join('')}</div>
      <p class="eqm-r5-demo-footnote">Une modification manuelle d'un montant doit être accompagnée d'une nouvelle source, d'une date d'observation et d'une validation avant toute publication. Les montants importés ne sont jamais convertis automatiquement en XOF.</p>
    </div>`;
  }

  function renderCoverageSummary() {
    if (!coverageMatrix?.taxonomy) return '';
    const taxonomy = coverageMatrix.taxonomy;
    const dnc = (priceRecords || []).filter(x => x.price_type === 'local_market_reference').length;
    const imported = (priceRecords || []).filter(x => x.price_type === 'supplier_list_price' || x.price_type === 'supplier_list_price_range').length;
    const retail = (priceRecords || []).filter(x => x.price_type === 'retail_listing_observation').length;
    const images = coverageMatrix.items?.length || 0;
    return `<div class="eqm-r5-coverage-panel">
      <div><span class="eqm-r5-demo-eyebrow">COUVERTURE DU CATALOGUE</span><h3>Taxonomie complète, prix à sourcer par produit</h3>
        <p>${taxonomy.divisions} divisions · ${taxonomy.sectors} secteurs · ${taxonomy.categories} catégories · ${taxonomy.subcategories} sous-catégories liées. Chaque sous-catégorie hérite de l'illustration de sa catégorie parente ; ce visuel n'est pas une photo d'offre vendeur.</p>
        <p>Références de prix jointes : ${dnc} mercuriales publiques, ${imported} prix fournisseurs/importateurs et ${retail} observations de catalogues de détail locaux (Nicelia). Ces dernières sont indicatives, non vérifiées et ne constituent pas des offres EQUIPMALL. Aucun coût rendu import n'est validé à ce stade.</p>
      </div>
      <button type="button" class="btn btn-outline btn-small" data-eqm-r5-export-coverage>Exporter matrice des 580 sous-catégories</button>
    </div>`;
  }

  function renderDemoPanel() {
    if (!modules) return `<section id="eqm-admin-ecosystem-demo" class="eqm-r5-demo-panel"><p>Chargement de la préconfiguration des 35 modules…</p></section>`;
    const safeModules = Array.isArray(modules) ? modules : [];
    const totalRecords = safeModules.reduce((sum, module) => sum + (module.records || []).length, 0);
    return `<section id="eqm-admin-ecosystem-demo" class="eqm-r5-demo-panel">
      <div class="eqm-r5-demo-head">
        <div>
          <span class="eqm-r5-demo-eyebrow">HORIZONXPERT · EQUIPMALL · PRÉCONFIGURATION</span>
          <h2>Écosystème complet — 35 modules</h2>
          <p>Des contenus de travail réalistes, modifiables et clairement identifiés comme démonstrations. Ils ne sont pas publiés, ne déclenchent aucun paiement et ne créent aucune transaction.</p>
        </div>
        <div class="eqm-r5-demo-actions">
          <button type="button" class="btn btn-outline btn-small" data-eqm-r5-export>Exporter JSON</button>
          <button type="button" class="btn btn-outline btn-small" data-eqm-r5-reset>Réinitialiser la démo</button>
          <label class="eqm-r5-import-label">Importer JSON<input type="file" accept="application/json,.json" data-eqm-r5-import hidden></label>
        </div>
      </div>
      <div class="eqm-r5-demo-notice"><b>Mode démonstration — non connecté aux opérations commerciales réelles.</b> ${remoteSyncState === 'ready' ? esc(remoteSyncMessage || 'Synchronisation Supabase disponible selon les droits RLS.') : remoteSyncState === 'loading' ? 'Vérification de la synchronisation Supabase…' : remoteSyncState === 'restricted' ? 'Sauvegarde locale effectuée ; écriture partagée refusée par les autorisations Supabase. Vérifiez le rôle et la capacité ecosystem.demo.manage.' : remoteSyncState === 'unavailable' ? 'Mode local actif : appliquez la migration SQL 007 pour activer la sauvegarde partagée, puis vérifiez les autorisations RLS.' : 'Les modifications restent sur cet appareil tant que la synchronisation Supabase n’est pas configurée et autorisée.'} Aucun faux fournisseur, avis, stock, paiement, agrément ou financement n'est présenté comme vérifié.</div>
      <div class="eqm-r5-demo-stats">
        <article><b>35</b><span>modules référencés</span></article>
        <article><b>${totalRecords}</b><span>contenus préconfigurés</span></article>
        <article><b>0</b><span>offre réelle publiée par cette préconfiguration</span></article>
      </div>
      <div class="eqm-r5-demo-toolbar">
        <input type="search" data-eqm-r5-filter placeholder="Rechercher un module ou un contenu…" aria-label="Rechercher dans les 35 modules">
        <span>Architecture modulaire EQUIPMALL V6.0 (M01–M35) · Statut opérationnel.</span>
      </div>
      <div class="eqm-r5-demo-grid">${safeModules.map(renderModule).join('')}</div>
      ${renderPriceReferences()}
      ${renderCoverageSummary()}
      <p class="eqm-r5-demo-footnote">Les prix, taxes, stocks, frais de transport, délais, certifications, avis et disponibilités doivent provenir de sources datées et vérifiées avant toute publication commerciale.</p>
    </section>`;
  }

  function installDemoWorkspace() {
    if (state.route !== 'admin') return;
    installMarketControls();
    const main = document.querySelector('.eqm-admin-main');
    if (!main || !main.querySelector('.eqm-admin-shell') && !document.querySelector('.eqm-admin-sidebar')) return;
    if (!modules && !loadingSeed) loadSeed();
    if (modules && hasAdminBackendSession() && remoteSyncState === 'local' && !remoteLoadPending) {
      remoteLoadPending = true;
      loadSharedModules().then(() => {
        remoteLoadPending = false;
        if (state.route === 'admin') requestAnimationFrame(installDemoWorkspace);
      });
    }
    if (!modules) return;
    let section = main.querySelector('#eqm-admin-ecosystem-demo');
    if (!section) {
      const overview = main.querySelector('#eqm-admin-overview');
      const wrapper = document.createElement('div');
      wrapper.innerHTML = renderDemoPanel();
      section = wrapper.firstElementChild;
      if (overview) overview.insertAdjacentElement('afterend', section);
      else {
        const topbar = main.querySelector('.eqm-admin-topbar');
        if (topbar) topbar.insertAdjacentElement('afterend', section);
        else main.prepend(section);
      }
    } else {
      const active = section.querySelector('[data-eqm-r5-filter]');
      const filterValue = active?.value || '';
      const openCodes = [...section.querySelectorAll('.eqm-r5-demo-module[open]')].map(node => node.dataset.demoModule);
      section.outerHTML = renderDemoPanel();
      section = main.querySelector('#eqm-admin-ecosystem-demo');
      const nextFilter = section?.querySelector('[data-eqm-r5-filter]');
      if (nextFilter) nextFilter.value = filterValue;
      openCodes.forEach(code => { const node = section?.querySelector(`[data-demo-module="${CSS.escape(code)}"]`); if (node) node.open = true; });
    }

    const sidebar = document.querySelector('.eqm-admin-sidebar .eqm-admin-nav');
    if (sidebar && !sidebar.querySelector('[data-eqm-admin-group="Écosystème"]')) {
      const group = document.createElement('details');
      group.className = 'eqm-admin-nav-group eqm-r5-demo-nav-group';
      group.dataset.eqmAdminGroup = 'Écosystème';
      group.innerHTML = `<summary><span class="eqm-admin-group-icon" aria-hidden="true">▦</span><span class="eqm-admin-group-label">Écosystème</span><span class="eqm-admin-chevron" aria-hidden="true">⌄</span></summary>
        <div class="eqm-admin-nav-items"><a href="#/admin?tab=eqm-admin-ecosystem-demo" data-eqm-admin-nav="eqm-admin-ecosystem-demo"><span class="eqm-admin-link-icon" aria-hidden="true">35</span><span>Modules & contenus démo</span></a></div>`;
      sidebar.appendChild(group);
    }
    const navLink = document.querySelector('[data-eqm-admin-nav="eqm-admin-ecosystem-demo"]');
    if (navLink) {
      const targetId = new URLSearchParams((location.hash.split('?')[1] || '')).get('tab');
      const activeTab = new URLSearchParams((location.hash.split('?')[1] || '')).get('tab');
      navLink.classList.toggle('is-active', activeTab === 'eqm-admin-ecosystem-demo');
      if (activeTab === 'eqm-admin-ecosystem-demo') {
        const group = navLink.closest('details');
        if (group) group.open = true;
        if (typeof window.EQM_SYNC_ADMIN_TAB === 'function') window.EQM_SYNC_ADMIN_TAB(false);
      }
    }
    applyDemoFilter(section);
  }

  function applyDemoFilter(section) {
    if (!section) return;
    const query = String(section.querySelector('[data-eqm-r5-filter]')?.value || '').trim().toLocaleLowerCase('fr');
    section.querySelectorAll('.eqm-r5-demo-module').forEach(card => {
      const match = !query || card.textContent.toLocaleLowerCase('fr').includes(query);
      card.hidden = !match;
    });
  }

  async function saveModule(code) {
    if (!modules) return;
    const card = document.querySelector(`[data-demo-module="${CSS.escape(code)}"]`);
    const module = modules.find(item => item.code === code);
    if (!card || !module) return;
    card.querySelectorAll('[data-demo-module-field]').forEach(input => {
      module[input.dataset.demoModuleField] = input.value.trim();
    });
    card.querySelectorAll('.eqm-r5-demo-record').forEach((recordNode, index) => {
      if (!module.records[index]) return;
      ['title','status','market_code','currency','amount','source_reference','observed_at','summary'].forEach(field => {
        const input = recordNode.querySelector(`[data-demo-field="${field}"]`);
        if (input) module.records[index][field] = input.value.trim();
      });
    });
    try {
      localStorage.setItem(localStorageKey(), JSON.stringify({ ...(seed || {}), modules }));
      const result = await saveSharedModule(module);
      if (typeof toast === 'function') toast(result.synced ? `${code} · modifications enregistrées et synchronisées dans Supabase.` : `${code} · sauvegarde locale effectuée. ${result.reason === 'remote-error' ? 'Synchronisation partagée refusée : vérifiez la migration 007 et les droits RLS.' : 'Aucune session Supabase autorisée : les autres appareils ne voient pas ces modifications.'}`);
      requestAnimationFrame(installDemoWorkspace);
    } catch (error) {
      if (typeof toast === 'function') toast('Enregistrement local impossible : espace de stockage insuffisant.');
    }
  }

  function savePrices() {
    if (!Array.isArray(priceRecords)) return;
    document.querySelectorAll('[data-price-record]').forEach(node => {
      const record = priceRecords[Number(node.dataset.priceRecord)];
      if (!record) return;
      node.querySelectorAll('[data-price-field]').forEach(input => {
        const field = input.dataset.priceField;
        const value = input.value.trim();
        record[field] = value === '' ? null : (['currency'].includes(field) ? value.toUpperCase() : Number(value));
      });
      if (record.verification_status && record.verification_status !== 'manual_edit_requires_revalidation') {
        record.original_verification_status = record.verification_status;
        record.verification_status = 'manual_edit_requires_revalidation';
      }
    });
    try {
      localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(priceRecords));
      if (typeof toast === 'function') toast('Références de prix enregistrées localement ; nouvelle validation requise.');
    } catch (_) {
      if (typeof toast === 'function') toast('Enregistrement local des prix impossible.');
    }
  }

  function exportCoverage() {
    if (!coverageMatrix) return;
    const blob = new Blob([JSON.stringify(coverageMatrix, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'EQUIPMALL_MATRICE_COUVERTURE_580_SOUS_CATEGORIES.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSeed() {
    if (!modules) return;
    const payload = JSON.stringify({ ...seed, modules, priceReferences: priceRecords || [] }, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'EQUIPMALL_35_MODULES_DEMO_EDITABLES.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function resetSeed() {
    if (!seed) return;
    modules = safeClone(seed.modules);
    priceRecords = Array.isArray(priceSeed?.records) ? safeClone(priceSeed.records) : [];
    try { localStorage.removeItem(localStorageKey()); if (localStorageKey() === STORAGE_KEY) localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(PRICE_STORAGE_KEY); } catch (_) {}
    installDemoWorkspace();
    if (typeof toast === 'function') toast('Préconfiguration des 35 modules réinitialisée.');
  }

  async function importSeed(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.modules) || parsed.modules.length !== 35) throw new Error('Le fichier doit contenir les 35 modules.');
      const expected = new Set(seed.modules.map(item => item.code));
      if (parsed.modules.some(item => !expected.has(item.code) || !Array.isArray(item.records) || !(item.name_fr || item.name) || !item.description)) throw new Error('Structure de module invalide.');
      if (parsed.modules.some(item => item.records.some(record => !record || typeof record.title !== 'string' || typeof record.summary !== 'string'))) throw new Error('Un contenu de démonstration est incomplet.');
      modules = safeClone(parsed.modules);
      if (Array.isArray(parsed.priceReferences)) priceRecords = safeClone(parsed.priceReferences);
      localStorage.setItem(localStorageKey(), JSON.stringify({ ...(seed || {}), modules }));
      if (Array.isArray(priceRecords)) localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(priceRecords));
      installDemoWorkspace();
      if (typeof toast === 'function') toast('Préconfiguration JSON importée localement.');
    } catch (error) {
      alert('Import impossible : ' + (error?.message || 'fichier invalide'));
    }
  }

  document.addEventListener('click', event => {
    const save = event.target.closest('[data-eqm-r5-save-module]');
    if (save) { saveModule(save.dataset.eqmR5SaveModule); return; }
    if (event.target.closest('[data-eqm-r5-export]')) { exportSeed(); return; }
    if (event.target.closest('[data-eqm-r5-reset]')) { resetSeed(); return; }
    if (event.target.closest('[data-eqm-r5-save-prices]')) { savePrices(); return; }
    if (event.target.closest('[data-eqm-r5-export-coverage]')) { exportCoverage(); return; }
  });
  document.addEventListener('input', event => {
    const filter = event.target.closest('[data-eqm-r5-filter]');
    if (filter) { applyDemoFilter(filter.closest('#eqm-admin-ecosystem-demo')); return; }
    const priceField = event.target.closest('[data-price-field]');
    const priceNode = priceField?.closest('[data-price-record]');
    if (priceField && priceNode && Array.isArray(priceRecords)) {
      const record = priceRecords[Number(priceNode.dataset.priceRecord)];
      if (record) {
        const key = priceField.dataset.priceField;
        const value = priceField.value.trim();
        record[key] = value === '' ? null : (key === 'currency' ? value.toUpperCase() : Number(value));
      }
      return;
    }
    const field = event.target.closest('[data-demo-field]');
    const card = field?.closest('[data-demo-module]');
    const recordNode = field?.closest('[data-record-index]');
    if (!field || !card || !recordNode || !modules) return;
    const module = modules.find(item => item.code === card.dataset.demoModule);
    const record = module?.records?.[Number(recordNode.dataset.recordIndex)];
    if (record) record[field.dataset.demoField] = field.value;
  });
  document.addEventListener('change', event => {
    if (event.target?.id === 'market-select' && state.route === 'admin' && typeof eqmAdminRole !== 'undefined' && eqmAdminRole !== 'super_admin' && seed) {
      modules = safeClone(seed.modules);
      const saved = loadSavedSeed();
      if (Array.isArray(saved?.modules)) modules = safeClone(saved.modules);
      remoteSyncState = 'local'; remoteRowsLoaded = 0;
      loadSharedModules().then(() => requestAnimationFrame(installDemoWorkspace));
    }
    const input = event.target.closest('[data-eqm-r5-import]');
    if (input?.files?.[0]) importSeed(input.files[0]);
  });

  // Add the editable demo workspace after the existing admin renderer, preserving
  // its authentication, RBAC, URL tab navigation and all current modules.
  if (typeof window.render === 'function' && !window.__eqmR5RenderWrapped) {
    const previousRender = window.render;
    window.render = function () {
      const result = previousRender.apply(this, arguments);
      if (state.route === 'admin') requestAnimationFrame(installDemoWorkspace);
      return result;
    };
    window.__eqmR5RenderWrapped = true;
  }

  window.EQM_R7_ECOSYSTEM_STATUS = () => ({ ready: Array.isArray(modules) && modules.length === 35, moduleCount: Array.isArray(modules) ? modules.length : 0, recordCount: Array.isArray(modules) ? modules.reduce((sum, item) => sum + (item.records || []).length, 0) : 0, sync: remoteSyncState, remoteRows: remoteRowsLoaded, marketCode: currentModuleMarketCode() });
  if (state.route === 'admin') requestAnimationFrame(installDemoWorkspace);
  else loadSeed();
})();
