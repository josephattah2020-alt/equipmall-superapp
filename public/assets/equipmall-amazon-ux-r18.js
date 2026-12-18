/* EQUIPMALL Premium Amazon-Grade Mobile UX, Zones/Pays, Safe Leaf-Grid Carousels & Copywriting (R51) */
(function (global) {
  'use strict';

  var ZONES_MAP = {
    'Afrique de l’Ouest (UEMOA / CEDEAO)': ['Togo', 'Mali', 'Burkina Faso', 'Bénin', 'Sénégal', 'Côte d’Ivoire', 'Niger', 'Guinée', 'Ghana', 'Nigeria'],
    'Afrique Centrale (CEMAC)': ['Cameroun', 'Gabon', 'Congo', 'Tchad'],
    'Afrique du Nord': ['Maroc', 'Tunisie', 'Égypte'],
    'Europe & Turquie': ['France', 'Turquie', 'Allemagne', 'Espagne'],
    'Asie & Moyen-Orient': ['Chine', 'Inde', 'Émirats Arabes Unis'],
    'Amériques': ['États-Unis', 'Canada', 'Brésil']
  };
  var ALL_COUNTRIES = [];
  Object.keys(ZONES_MAP).forEach(function (z) {
    ZONES_MAP[z].forEach(function (c) {
      if (ALL_COUNTRIES.indexOf(c) < 0) ALL_COUNTRIES.push(c);
    });
  });

  var COPY_REWRITES = [
    ['HORIZONXPERT · ARCHITECTURE COMPLÈTE', 'HORIZONXPERT · INFRASTRUCTURE COMMERCIALE'],
    ['Écosystème EQUIPMALL — 40 Modules Opérationnels (M01 à M40)', 'Écosystème EQUIPMALL — Commerce, Sourcing & Services Intégrés'],
    [
      'Les 35 modules fondateurs enrichis de 5 modules nouvelle génération (Escrow Mobile Money, Groupage Conteneur, B2G Marchés Publics, Inspection Terrain et Copilote IA Hors-Ligne) pour surpasser les géants du e-commerce sur nos marchés.',
      'Stock local vérifié, import usine direct, matières premières, paiement sécurisé Escrow Mobile Money, logistique conteneur et marchés publics B2G : tout un écosystème au service de votre croissance.'
    ],
    ['Écosystème EQUIPMALL · Outils & Marketplaces (B2C · B2B · B2G · B2E)', '5 Marketplaces Autonomes & Outils Entreprise (B2C · B2B · B2G · B2E)'],
    ['Module de démonstration', 'Outil opérationnel'],
    ['Tester le compte de démonstration', 'Créer un compte gratuit'],
    ['Test demo account', 'Create a free account'],
    ['EQUIPMALL V6.0 local de présentation, non certifié production.', 'EQUIPMALL.']
  ];

  function formatCurrencySelect() {
    var sels = document.querySelectorAll('.topline-right select, header select');
    for (var i = 0; i < sels.length; i++) {
      var s = sels[i];
      if (s.id === 'market-select' || s.id === 'language-select' || s.id === 'search-scope') continue;
      if (s.options && s.options.length && /devise|currency/i.test(s.options[0].textContent || '')) {
        s.options[0].textContent = '💱 Devise';
      }
    }
  }

  function unifyLogos() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].getAttribute('src') || '';
      if (/^https?:\/\//i.test(src) || src.indexOf('data:') === 0) continue;
      if (src.indexOf('logo-light.svg') >= 0) {
        if (src !== '/assets/logo-light.svg?v=51') imgs[i].setAttribute('src', '/assets/logo-light.svg?v=51');
      } else if (src.indexOf('logo.svg') >= 0) {
        if (src !== '/assets/logo.svg?v=51') imgs[i].setAttribute('src', '/assets/logo.svg?v=51');
      }
    }
  }

  function refinePublicCopy() {
    if (!document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (w.nextNode()) {
      var v = w.currentNode.nodeValue || '';
      if (
        v.indexOf('ARCHITECTURE COMPLÈTE') >= 0 ||
        v.indexOf('40 Modules Opérationnels') >= 0 ||
        v.indexOf('35 modules fondateurs') >= 0 ||
        v.indexOf('Outils & Marketplaces') >= 0 ||
        v.indexOf('Module de démonstration') >= 0 ||
        v.indexOf('compte de démonstration') >= 0 ||
        v.indexOf('Test demo account') >= 0 ||
        v.indexOf('non certifié production') >= 0
      ) {
        nodes.push(w.currentNode);
      }
    }
    for (var i = 0; i < nodes.length; i++) {
      var txt = nodes[i].nodeValue;
      for (var r = 0; r < COPY_REWRITES.length; r++) {
        if (txt.indexOf(COPY_REWRITES[r][0]) >= 0) {
          txt = txt.split(COPY_REWRITES[r][0]).join(COPY_REWRITES[r][1]);
        }
      }
      if (nodes[i].nodeValue !== txt) nodes[i].nodeValue = txt;
    }
  }

  function populateZonesAndCountries() {
    var selects = document.querySelectorAll('select');
    var zoneSel = null;
    var countrySel = null;

    for (var i = 0; i < selects.length; i++) {
      var s = selects[i];
      if (s.id === 'market-select' || s.id === 'language-select' || s.id === 'search-scope' || s.id === 'eqm-footer-currency-select') continue;
      var firstOpt = s.options && s.options[0] ? s.options[0].textContent.trim() : '';
      if (/^Zones?\s*\(0\)/i.test(firstOpt) || s.dataset.eqmZonePopulated) {
        zoneSel = s;
      } else if (/^(Pays|Countries)\s*\(0\)/i.test(firstOpt) || s.dataset.eqmCountryPopulated) {
        countrySel = s;
      }
    }

    if (zoneSel && !zoneSel.dataset.eqmZonePopulated) {
      zoneSel.dataset.eqmZonePopulated = '1';
      var zKeys = Object.keys(ZONES_MAP);
      zoneSel.innerHTML = '<option value="">Zones (' + zKeys.length + ')</option>' +
        zKeys.map(function (z) { return '<option value="' + z + '">' + z + '</option>'; }).join('');
    }

    if (countrySel && !countrySel.dataset.eqmCountryPopulated) {
      countrySel.dataset.eqmCountryPopulated = '1';
      countrySel.innerHTML = '<option value="">Pays (' + ALL_COUNTRIES.length + ')</option>' +
        ALL_COUNTRIES.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
    }

    if (zoneSel && countrySel && !zoneSel.dataset.eqmBound) {
      zoneSel.dataset.eqmBound = '1';
      zoneSel.addEventListener('change', function () {
        var z = zoneSel.value;
        var list = z && ZONES_MAP[z] ? ZONES_MAP[z] : ALL_COUNTRIES;
        countrySel.innerHTML = '<option value="">Pays (' + list.length + ')</option>' +
          list.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
      });
    }

    if (countrySel && !countrySel.dataset.eqmBound) {
      countrySel.dataset.eqmBound = '1';
      countrySel.addEventListener('change', function () {
        var val = countrySel.value;
        var mkt = document.getElementById('market-select');
        if (val && mkt) {
          for (var j = 0; j < mkt.options.length; j++) {
            if (mkt.options[j].value === val || mkt.options[j].text.indexOf(val) >= 0) {
              mkt.value = mkt.options[j].value;
              mkt.dispatchEvent(new Event('change', { bubbles: true }));
              break;
            }
          }
        }
      });
    }
  }

  function wireInteractiveAdsLinks() {
    var main = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app') || document.body;
    if (!main) return;
    var candidates = main.querySelectorAll('a, button, span, p, strong, div');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.dataset.eqmAdWired) continue;
      var txt = (el.textContent || '').trim();
      if (
        txt === 'Valid per-click billing' ||
        txt === 'Billing per impression' ||
        txt.indexOf('Billing per impression') === 0 ||
        txt === 'Facturation au clic valide' ||
        txt === 'Facturation à l’impression'
      ) {
        el.dataset.eqmAdWired = '1';
        el.style.cursor = 'pointer';
        el.style.textDecoration = 'underline';
        el.addEventListener('click', function (ev) {
          ev.preventDefault();
          var sim = Array.prototype.find.call(document.querySelectorAll('h2,h3,section'), function (n) {
            return /simulator|simulateur|campagne/i.test(n.textContent || '');
          });
          if (sim) {
            sim.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else if (typeof global.openModal === 'function') {
            global.openModal(
              'EQUIPMALL ADS — Lancer une campagne',
              '<p>Choisissez votre format (CPC au clic ou CPM à l’impression), votre marché cible et votre budget journalier pour activer votre visibilité.</p>' +
              '<div style="display:grid;gap:10px;margin-top:10px">' +
                '<input id="eqm-ad-title" placeholder="Titre de votre offre ou marque" style="padding:9px;border:1px solid #d1d5db;border-radius:8px">' +
                '<select id="eqm-ad-format" style="padding:9px;border:1px solid #d1d5db;border-radius:8px"><option>Sponsored Products · CPC</option><option>Banners · CPM</option><option>Showroom Pro</option></select>' +
                '<input id="eqm-ad-budget" type="number" min="5000" value="25000" placeholder="Budget journalier (XOF)" style="padding:9px;border:1px solid #d1d5db;border-radius:8px">' +
              '</div>',
              '<button class="btn btn-primary" onclick="(window.toast&&toast(\'Demande de campagne enregistrée !\'));if(window.closeModal)closeModal();">Valider la campagne</button>'
            );
          }
        });
      }
    }
  }

  function ensureForceStyle() {
    if (!document.head) return;
    var st = document.getElementById('eqm-ux-r51-force');
    if (!st) {
      st = document.createElement('style');
      st.id = 'eqm-ux-r51-force';
      st.textContent =
        '@media (max-width: 900px) {' +
          'html body .eqm-hscroll,' +
          'html body #app .product-grid,' +
          'html body #eqm-discovery-root .product-grid,' +
          'html body #eqm-discovery-root .eqm-home-products,' +
          'html body #eqm-discovery-root .eqm-home-divisions,' +
          'html body #eqm-discovery-root .category-grid,' +
          'html body #eqm-discovery-root .eqm-nav-grid,' +
          'html body #eqm-discovery-root .eqm-taxonomy-category-grid,' +
          'html body #eqm-discovery-root .eqm-search-category-list,' +
          'html body #eqm-ecosystem-40-hub .ecosystem-grid,' +
          'html body #eqm-pro-ads-strip,' +
          'html body .eqm-ads-strip,' +
          'html body .product-grid,' +
          'html body .category-grid,' +
          'html body .ecosystem-grid,' +
          'html body .eqm-home-divisions,' +
          'html body .eqm-nav-grid,' +
          'html body .eqm-taxonomy-category-grid,' +
          'html body .eqm-search-category-list {' +
            'display: flex !important; grid-template-columns: none !important;' +
            'flex-direction: row !important; flex-wrap: nowrap !important;' +
            'align-items: stretch !important;' +
            'overflow-x: auto !important; overflow-y: hidden !important;' +
            '-webkit-overflow-scrolling: touch !important;' +
            'scroll-snap-type: x mandatory !important; gap: 12px !important;' +
            'padding: 6px 12px 14px !important; touch-action: pan-x pan-y pinch-zoom !important;' +
          '}' +
          'html body .eqm-hscroll > *,' +
          'html body #app .product-grid > *,' +
          'html body #eqm-discovery-root .product-grid > *,' +
          'html body #eqm-ecosystem-40-hub .ecosystem-grid > *,' +
          'html body .product-grid > *,' +
          'html body .ecosystem-grid > * {' +
            'flex: 0 0 76% !important; min-width: 245px !important; max-width: 310px !important;' +
            'scroll-snap-align: start !important; height: auto !important;' +
          '}' +
          'html body #eqm-discovery-root .eqm-home-divisions > *,' +
          'html body #eqm-discovery-root .category-grid > *,' +
          'html body #eqm-discovery-root .eqm-nav-grid > *,' +
          'html body .category-grid > *,' +
          'html body .eqm-home-divisions > *,' +
          'html body .eqm-nav-grid > *,' +
          'html body .eqm-taxonomy-category-grid > * {' +
            'flex: 0 0 58% !important; min-width: 185px !important; max-width: 240px !important;' +
            'scroll-snap-align: start !important; height: auto !important;' +
          '}' +
          'html body #eqm-pro-ads-strip > *,' +
          'html body .eqm-ads-strip > * {' +
            'flex: 0 0 82% !important; min-width: 265px !important; max-width: 340px !important;' +
            'scroll-snap-align: start !important; height: auto !important;' +
          '}' +
        '}';
      document.head.appendChild(st);
    } else if (document.head.lastElementChild !== st) {
      document.head.appendChild(st);
    }
  }

  function applyMobileFlex(el, isCompact, isAd) {
    if (!el || el.id === 'eqm-regional-hub' || (el.closest && el.closest('#eqm-regional-hub')) || el.classList.contains('eqm-home-divisions') || (el.dataset && el.dataset.eqmR59Hidden === '1')) return;

    if (!el || (global.innerWidth && global.innerWidth > 900)) return;
    el.classList.add('eqm-hscroll');
    el.style.setProperty('display', 'flex', 'important');
    el.style.setProperty('grid-template-columns', 'none', 'important');
    el.style.setProperty('flex-direction', 'row', 'important');
    el.style.setProperty('flex-wrap', 'nowrap', 'important');
    el.style.setProperty('overflow-x', 'auto', 'important');
    el.style.setProperty('overflow-y', 'hidden', 'important');
    el.style.setProperty('align-items', 'stretch', 'important');
    el.style.setProperty('scroll-snap-type', 'x mandatory', 'important');
    el.style.setProperty('gap', '12px', 'important');
    el.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
    el.style.setProperty('touch-action', 'pan-x pan-y pinch-zoom', 'important');
    var flexVal = isAd ? '0 0 82%' : (isCompact ? '0 0 58%' : '0 0 76%');
    var minW = isAd ? '265px' : (isCompact ? '185px' : '245px');
    var maxW = isAd ? '340px' : (isCompact ? '240px' : '310px');
    var kids = el.children;
    for (var j = 0; j < kids.length; j++) {
      var ch = kids[j];
      ch.style.setProperty('flex', flexVal, 'important');
      ch.style.setProperty('min-width', minW, 'important');
      ch.style.setProperty('max-width', maxW, 'important');
      ch.style.setProperty('scroll-snap-align', 'start', 'important');
      ch.style.setProperty('height', 'auto', 'important');
      ch.style.setProperty('display', 'flex', 'important');
      ch.style.setProperty('flex-direction', 'column', 'important');
      ch.style.setProperty('justify-content', 'space-between', 'important');
      ch.style.setProperty('box-sizing', 'border-box', 'important');
    }
  }

  function isOuterLayoutWrapper(el) {
    if (!el || !el.tagName) return true;
    var tag = el.tagName.toUpperCase();
    if (tag === 'BODY' || tag === 'MAIN' || tag === 'HEADER' || tag === 'FOOTER' || tag === 'FORM' || tag === 'NAV' || tag === 'ASIDE') return true;
    var id = el.id || '';
    if (id === 'app' || id === 'eqm-discovery-root' || id === 'eqm-ecosystem-40-hub' || id === 'eqm-partners-marquee' || id === 'eqm-iab-monetization-hub') return true;
    var cls = typeof el.className === 'string' ? el.className : '';
    if (/\b(wrap|page|container|hero|hero-layout|hero-grid|catalog-layout|marketplace-layout|split-layout|two-col|main-grid)\b/.test(cls)) return true;
    if (el.closest('form, header, footer, nav, .hero, .hero-slider, .hero-slide, .hero-card, .hero-layout, .eqm-disc-hero, .eqm-hero')) return true;
    if (el.querySelector('h1, h2, section, aside, form, select, input, .sidebar, .hero, .hero-slider, .hero-slide, .hero-card, .hero-layout, .eqm-disc-hero, .eqm-hero, .product-grid, .category-grid, .eqm-home-divisions')) return true;
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var kt = kids[i].tagName.toUpperCase();
      if (kt === 'SECTION' || kt === 'ASIDE' || kt === 'HEADER' || kt === 'FOOTER' || kt === 'FORM' || kt === 'NAV' || kt === 'OPTION') return true;
      if (kids[i].id === 'eqm-discovery-root' || kids[i].id === 'eqm-ecosystem-40-hub') return true;
      if (kids[i].offsetHeight && kids[i].offsetHeight > 460) return true;
    }
    return false;
  }

  function enableMobileHorizontalCarousels() {
    ensureForceStyle();
    var main = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app') || document.body;
    if (!main) return;

    if (global.innerWidth && global.innerWidth <= 900) {
      var wrappers = main.querySelectorAll('#eqm-discovery-root, #eqm-ecosystem-40-hub, .hero-layout, .catalog-layout, .two-col, .split-layout, .main-grid');
      for (var w = 0; w < wrappers.length; w++) {
        wrappers[w].style.setProperty('display', 'block', 'important');
        wrappers[w].style.setProperty('width', '100%', 'important');
      }
    }

    var cardSelectors = '.product-grid, .products-grid, .category-grid, .categories-grid, .cat-grid, .ecosystem-grid, .eqm-eco-grid, .service-grid, .promo-grid, .ads-grid, .plans-grid, .savings-grid, .stat-grid, .catalog-grid, .cards-grid, .marketplace-grid, .offers-grid, .trust-strip, .supplier-row, .eqm-nav-grid, .eqm-nav-request-grid, .eqm-taxonomy-category-grid, .eqm-home-divisions, .eqm-search-category-list, .eqm-home-products, .eqm-ads-strip, #eqm-pro-ads-strip, .eqm-iab-row, #eqm-iab-row, .eqm-ads-row, #eqm-ads-grid';
    var grids = main.querySelectorAll(cardSelectors);
    for (var i = 0; i < grids.length; i++) {
      var el = grids[i];
      if (!el.children || el.children.length < 2) continue;
      if (isOuterLayoutWrapper(el)) continue;
      var isAd = el.classList.contains('eqm-ads-strip') || el.id === 'eqm-pro-ads-strip' || el.classList.contains('eqm-iab-row') || el.classList.contains('eqm-ads-row') || el.id === 'eqm-ads-grid';
      var isCompact = el.classList.contains('category-grid') || el.classList.contains('eqm-home-divisions') || el.classList.contains('eqm-nav-grid') || el.classList.contains('eqm-taxonomy-category-grid') || el.classList.contains('trust-strip');
      applyMobileFlex(el, isCompact, isAd);
    }

    // Safe Leaf-Grid Detector across main: turns 4 Divisions, 5 Marketplaces, Offres populaires, Products into horizontal carousels
    var allDivs = main.querySelectorAll('div');
    for (var dIdx = 0; dIdx < allDivs.length; dIdx++) {
      var d = allDivs[dIdx];
      if (d.closest && d.closest('#eqm-regional-hub, #eqm-super-admin-r75, #eqm-admin-total-r52, #eqm-r70-footer-partners')) continue;
      if (d.classList.contains('eqm-hscroll') || !d.children || d.children.length < 2) continue;
      if (isOuterLayoutWrapper(d)) continue;
      var cs = global.getComputedStyle ? global.getComputedStyle(d) : null;
      var isGrid = (cs && (cs.display === 'grid' || cs.display === 'inline-grid')) || String(d.style.display || '').indexOf('grid') >= 0;
      if (!isGrid) continue;
      var cols = cs ? String(cs.gridTemplateColumns || '').trim().split(/\s+/).length : 0;
      if (cols >= 2 || d.children.length >= 3) {
        var compactGuess = d.children[0] && d.children[0].offsetHeight > 0 && d.children[0].offsetHeight < 130;
        applyMobileFlex(d, compactGuess, false);
      }
    }

    // Split large product grids (>= 6 products) into TWO pure horizontal product-only carousels
    if (!global.innerWidth || global.innerWidth <= 900) {
      var prodGrids = main.querySelectorAll('.eqm-hscroll:not(.eqm-product-row-2), .product-grid:not(.eqm-product-row-2), .eqm-home-products:not(.eqm-product-row-2)');
      for (var pgIdx = 0; pgIdx < prodGrids.length; pgIdx++) {
        var pg = prodGrids[pgIdx];
        if (!pg || pg.dataset.eqmSplitDone === '1' || pg.children.length < 6 || (pg.closest && pg.closest('#eqm-regional-hub'))) continue;
        var pgTxt = (pg.textContent || '');
        if (!/(XOF|FCFA|Panier|Shopping cart|WhatsApp)/i.test(pgTxt)) continue;
        var nextEl = pg.nextElementSibling;
        if (nextEl && nextEl.classList.contains('eqm-product-row-2')) nextEl.remove();
        var prevLabel = pg.previousElementSibling;
        if (!prevLabel || !prevLabel.classList.contains('eqm-prod-row-label')) {
          var lbl1 = document.createElement('div');
          lbl1.className = 'eqm-prod-row-label';
          lbl1.textContent = '🔥 Produits Stock Local & Offres Vedettes';
          pg.parentNode.insertBefore(lbl1, pg);
        }
        var row2 = document.createElement('div');
        row2.className = 'product-grid eqm-hscroll eqm-product-row-2';
        var half = Math.ceil(pg.children.length / 2);
        while (pg.children.length > half) {
          row2.appendChild(pg.children[half]);
        }
        var lbl2 = document.createElement('div');
        lbl2.className = 'eqm-prod-row-label';
        lbl2.textContent = '📦 Sélection Équipements & Import Direct';
        pg.parentNode.insertBefore(lbl2, pg.nextSibling);
        pg.parentNode.insertBefore(row2, lbl2.nextSibling);
        pg.dataset.eqmSplitDone = '1';
        applyMobileFlex(pg, false, false);
        applyMobileFlex(row2, false, false);
      }
    }

    // Active cleanup: if any outer wrapper or hero ever got .eqm-hscroll, strip it immediately
    var polluted = main.querySelectorAll('.eqm-hscroll');
    for (var pIdx = 0; pIdx < polluted.length; pIdx++) {
      var p = polluted[pIdx];
      if (isOuterLayoutWrapper(p)) {
        p.classList.remove('eqm-hscroll');
        ['display', 'grid-template-columns', 'flex-direction', 'flex-wrap', 'overflow-x', 'overflow-y', 'align-items', 'scroll-snap-type', 'gap'].forEach(function (prop) {
          p.style.removeProperty(prop);
        });
        for (var cIdx = 0; cIdx < p.children.length; cIdx++) {
          var ch = p.children[cIdx];
          ['flex', 'min-width', 'max-width', 'scroll-snap-align', 'height', 'display', 'flex-direction', 'justify-content'].forEach(function (prop) {
            ch.style.removeProperty(prop);
          });
        }
      }
    }
  }

  function injectAutonomousPillars() {
    var main = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app') || document.body;
    if (!main || document.getElementById('eqm-pillars-strip')) return;

    var hero = main.querySelector('.hero-layout, .eqm-disc-hero, .hero, .hero-slider, .eqm-hero') || main.querySelector('section');
    if (!hero) return;
    if (hero.id !== 'eqm-discovery-root' && hero.closest && hero.closest('.hero-layout')) hero = hero.closest('.hero-layout');
    if (!hero.parentNode) return;

    var strip = document.createElement('div');
    strip.id = 'eqm-pillars-strip';
    strip.className = 'eqm-pillars-strip';
    strip.innerHTML =
      '<a class="eqm-pillar-chip" href="#/marketplace" data-route="marketplace"><span class="eqm-p-badge">B2C · B2B</span><span>Marketplace Produits</span></a>' +
      '<a class="eqm-pillar-chip" href="#/catalog" data-eqm-scope="Matières premières"><span class="eqm-p-badge">B2B · Brut</span><span>Matières premières</span></a>' +
      '<a class="eqm-pillar-chip" href="#/services" data-route="services"><span class="eqm-p-badge">Pro</span><span>Marketplace Services</span></a>' +
      '<a class="eqm-pillar-chip" href="#/jobs" data-route="jobs"><span class="eqm-p-badge">B2E</span><span>Emplois & Missions</span></a>' +
      '<a class="eqm-pillar-chip" href="#/digital" data-route="digital"><span class="eqm-p-badge">SaaS</span><span>Numérique & Licences</span></a>' +
      '<a class="eqm-pillar-chip" href="#/companies" data-route="companies"><span class="eqm-p-badge">B2G</span><span>Entreprises & Appels d’offres</span></a>' +
      '<a class="eqm-pillar-chip" href="#/global-trade" data-route="global-trade"><span class="eqm-p-badge">Import</span><span>Groupage & Escrow</span></a>' +
      '<a class="eqm-pillar-chip" href="#/intelligence" data-route="intelligence"><span class="eqm-p-badge">IA</span><span>Copilote Business</span></a>';

    hero.parentNode.insertBefore(strip, hero.nextSibling);
    if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
      global.EQM_I18N.schedule(strip);
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-eqm-scope]');
    if (!link) return;
    e.preventDefault();
    var scopeVal = link.getAttribute('data-eqm-scope');
    var sel = document.getElementById('search-scope');
    if (sel && scopeVal) {
      sel.value = scopeVal;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (typeof global.routeTo === 'function') {
      global.routeTo('catalog');
    } else {
      global.location.hash = '#/catalog';
    }
  });


  // Bulletproof Bottom-Nav Accueil / Home handler (R51)
  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('a, button') : null;
    if (!target) return;
    if (target.closest('header') && !target.classList.contains('brand')) return;
    var href = (target.getAttribute('href') || '').trim();
    var route = (target.getAttribute('data-route') || '').trim().toLowerCase();
    var txt = (target.textContent || '').trim().toLowerCase();
    var inBottomNav = !!(target.closest('.bottom-nav, .mobile-nav, .tab-bar, [class*="bottom-nav"], [class*="tabbar"]') || (target.getBoundingClientRect && target.getBoundingClientRect().top > (global.innerHeight || 800) - 95));
    var isHomeBtn = route === 'home' || href === '#/' || href === '#/home' || href === '#' || (inBottomNav && (txt === 'accueil' || txt === 'home' || txt === 'inicio' || txt === 'início'));
    if (!isHomeBtn) return;
    e.preventDefault();
    if (typeof global.routeTo === 'function') {
      try { global.routeTo('home'); } catch (_) { global.location.hash = '#/'; }
    } else {
      global.location.hash = '#/';
    }
    try {
      global.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch (_) {
      global.scrollTo(0, 0);
    }
    setTimeout(function () {
      runR28();
      global.dispatchEvent(new CustomEvent('eqm:ads-updated'));
    }, 120);
  }, true);

  function runR28() {
    try { formatCurrencySelect(); } catch (_) {}
    try { unifyLogos(); } catch (_) {}
    try { refinePublicCopy(); } catch (_) {}
    try { populateZonesAndCountries(); } catch (_) {}
    try { wireInteractiveAdsLinks(); } catch (_) {}
    try { enableMobileHorizontalCarousels(); } catch (_) {}
    try { injectAutonomousPillars(); } catch (_) {}
    try {
      if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
        var m = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app');
        if (m) global.EQM_I18N.schedule(m);
      }
    } catch (_) {}
  }
  /* R74: removed 1200ms polling loop */

  var timer = null;
  function scheduleR28() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; runR28(); }, 100);
  }
  setTimeout(runR28, 250);
  global.__EQM_RUN_CAROUSELS = enableMobileHorizontalCarousels; global.EQM_R28_POPULATE = populateZonesAndCountries;
  setTimeout(runR28, 900);
  setTimeout(enableMobileHorizontalCarousels, 1800);

  global.addEventListener('hashchange', function () { setTimeout(runR28, 150); }); /* R74: no body MutationObserver */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runR28, { once: true });
  } else {
    runR28();
  }
})(window);
