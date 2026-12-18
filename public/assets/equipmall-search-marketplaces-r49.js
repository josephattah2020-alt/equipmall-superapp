/* EQUIPMALL Fast Hero Catalog Sync, Universal Instant Search & Autonomous Next-Gen Marketplaces (R51) */
(function (global) {
  'use strict';

  var TAXONOMY_INDEX = [
    // 4 Divisions
    { type: 'Division', title: 'Équipements & Machines', sub: '12 secteurs · Maison, Santé, Labo, CHR, BTP, Solaire, Agro, Industrie', route: '#/catalog', q: 'Équipements' },
    { type: 'Division', title: 'Matériaux & Fournitures', sub: '4 secteurs · Acier, Clinker, Ciment, Quincaillerie', route: '#/catalog', q: 'Matériaux' },
    { type: 'Division', title: 'Commerce International & Import', sub: 'Sourcing usine Chine, Turquie, Inde & Groupage CBM', route: '#/global-trade', q: 'Import' },
    { type: 'Division', title: 'Services Pro, IA & B2G', sub: 'Installation, Maintenance, Copilote IA & Appels d’offres', route: '#/services', q: 'Services' },
    // Secteurs, Catégories & Sous-catégories
    { type: 'Secteur', title: 'Énergie, Kits Solaires & Groupes Électrogènes', sub: 'Panneaux, Onduleurs, Batteries Lithium, Groupes Diesel', route: '#/catalog', q: 'Solaire' },
    { type: 'Secteur', title: 'Matières Premières (B2B · Brut)', sub: 'Acier, Fer à béton, Clinker, Intrants industriels en gros', route: '#/catalog', q: 'Matières premières' },
    { type: 'Catégorie', title: 'Électroménager & Cuisine', sub: 'Micro-ondes, Blenders, Bouilloires, Air Fryer, Réfrigérateurs, Congélateurs, Cuisinières, Machines à laver', route: '#/catalog', q: 'Électroménager' },
    { type: 'Catégorie', title: 'Mobilier & Maison', sub: 'Tables à manger, Tables basses, Buffets, Armoires, Portemanteaux, Chariots de rangement', route: '#/catalog', q: 'Table' },
    { type: 'Catégorie', title: 'TV, Audio & Électronique', sub: 'Télévisions LED 43", Smart TV, Accessoires', route: '#/catalog', q: 'Television' },
    { type: 'Catégorie', title: 'Bébé, Enfant & Puériculture', sub: 'Coffrets naissance, Bonnets coton, Coussins de soutien', route: '#/catalog', q: 'Bébé' },
    { type: 'Catégorie', title: 'Sports, Fitness & Accessoires', sub: 'Appareils d’exercice, Équipements sportifs', route: '#/catalog', q: 'Sport' },
    { type: 'Sous-catégorie', title: 'Transport, Logistique & Groupage Conteneur', sub: 'Fret maritime/aérien, Dédouanement suivi (-40 % fret)', route: '#/module/M37', q: 'Groupage' },
    // 5 Marketplaces Autonomes & Services Clés
    { type: 'Marketplace', title: 'Marketplace Produits (B2C · B2B)', sub: 'Boutiques vérifiées, stock local & import direct', route: '#/marketplace', q: 'Marketplace Produits' },
    { type: 'Marketplace', title: 'Marketplace Services Pro', sub: 'Installateurs, techniciens, mainteneurs, transporteurs', route: '#/services', q: 'Services' },
    { type: 'Marketplace', title: 'Marketplace Emploi & Missions (B2E)', sub: 'Offres d’emploi, recrutement, talents & missions', route: '#/jobs', q: 'Emploi' },
    { type: 'Marketplace', title: 'Marketplace Numérique & SaaS', sub: 'Logiciels, licences pro, formations & documents', route: '#/digital', q: 'Numérique' },
    { type: 'Marketplace', title: 'Portail B2G, Entreprises & Appels d’Offres', sub: 'Marchés publics, ONG, dossiers UEMOA & SHA-256', route: '#/companies', q: 'B2G' },
    { type: 'Service', title: 'Super-Wallet Multi-Rails & Crypto (USDT/USDC/BTC)', sub: 'Mobile Money, Cartes Visa/Mastercard, Swap & Escrow', route: '#/wallet', q: 'Wallet' },
    { type: 'Service', title: 'Demande de Devis Usine (RFQ B2B)', sub: 'Comparez plusieurs fournisseurs & tarifs gros MOQ', route: '#/rfq', q: 'Devis' },
    { type: 'Service', title: 'EQUIPMALL ADS · Régie Publicitaire', sub: 'Billboard IAB, Vidéo B2B, Native Ads, Pavés CPC/CPM', route: '#/ads', q: 'Publicité' }
  ];

  var MARKETPLACE_META = {
    marketplace: { key: 'marketplace', title: 'Marketplace Produits Autonome (B2C · B2B)', badge: 'B2C · B2B', desc: 'Boutiques indépendantes vérifiées, paiement Super-Wallet / Escrow et livraison multi-pays.', cta: 'Publier un produit' },
    'marketplace-products': { key: 'marketplace', title: 'Marketplace Produits Autonome (B2C · B2B)', badge: 'B2C · B2B', desc: 'Boutiques indépendantes vérifiées, paiement Super-Wallet / Escrow et livraison multi-pays.', cta: 'Publier un produit' },
    services: { key: 'services', title: 'Marketplace Services Pro & Technique', badge: 'Services Pro', desc: 'Trouvez des installateurs solaires, mainteneurs industriels, transitaires et consultants avec paiement Escrow par jalons.', cta: 'Proposer un service' },
    jobs: { key: 'jobs', title: 'Marketplace Emploi, Talents & Missions (B2E)', badge: 'B2E · Emploi', desc: 'Recrutez des ingénieurs, commerciaux, techniciens et freelances qualifiés partout en Afrique et à l’international.', cta: 'Publier une offre d’emploi' },
    digital: { key: 'digital', title: 'Marketplace Numérique, Logiciels & SaaS', badge: 'SaaS · Digital', desc: 'Licences pro, ERP/CRM, formations certifiantes et modèles métier livrés instantanément après règlement Wallet.', cta: 'Publier un produit numérique' },
    companies: { key: 'companies', title: 'Portail Entreprises, Annuaire & Appels d’Offres B2G', badge: 'B2G · Institutionnel', desc: 'Répondez aux marchés publics et appels d’offres ONG avec dossiers conformes UEMOA et signature SHA-256.', cta: 'Publier un appel d’offres / Entreprise' }
  };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // 1. Collect ALL live products (DOM + global arrays + admin published)
  var cachedProducts = [];
  function harvestProducts() {
    var map = {};
    var out = [];

    function addProd(p) {
      if (!p || !p.title) return;
      var k = norm(p.title);
      if (!k || map[k]) return;
      map[k] = true;
      out.push(p);
    }

    // Admin published products
    try {
      var adm = JSON.parse(localStorage.getItem('eqm_admin_products_v48') || '[]');
      if (Array.isArray(adm)) {
        adm.forEach(function (p) {
          addProd({
            type: 'Produit',
            title: p.title,
            sub: (p.country || 'Local') + ' · ' + (p.marketplace || 'Catalogue'),
            price: p.price ? Number(p.price).toLocaleString('fr-FR') + ' XOF' : '',
            img: p.image || '/assets/ad-raw-materials.jpg',
            route: '#/catalog'
          });
        });
      }
    } catch (_) {}

    // Global arrays if exposed by core scripts
    ['PRODUCTS', 'CATALOG_PRODUCTS', 'EQM_PRODUCTS', 'ALL_PRODUCTS'].forEach(function (gKey) {
      var arr = global[gKey];
      if (Array.isArray(arr)) {
        arr.forEach(function (p) {
          addProd({
            type: 'Produit',
            title: p.name || p.title || p.label,
            sub: (p.category || p.sector || p.country || 'Catalogue EQUIPMALL'),
            price: p.price ? Number(p.price).toLocaleString('fr-FR') + ' XOF' : '',
            img: p.image || p.img || p.thumbnail || '',
            route: '#/catalog'
          });
        });
      }
    });

    // Rendered product cards in DOM
    var cards = document.querySelectorAll('.product-card, .product-grid > *, .eqm-home-products > *');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var h = c.querySelector('h3, h4, .product-title, strong');
      var title = h ? h.textContent.trim() : '';
      if (!title || title.length < 3) continue;
      var txt = c.textContent || '';
      var priceMatch = txt.match(/[\d\s.,]{3,}\s*(?:XOF|FCFA|USD|EUR|\$|€)/i);
      var imgEl = c.querySelector('img');
      addProd({
        type: 'Produit',
        title: title,
        sub: 'Disponible dans le catalogue',
        price: priceMatch ? priceMatch[0].trim() : '',
        img: imgEl ? imgEl.getAttribute('src') : '',
        route: '#/catalog',
        el: c
      });
    }

    if (out.length > cachedProducts.length) cachedProducts = out;
    else if (out.length > 0) cachedProducts = out;
    return cachedProducts;
  }

  // 2. Faster Hero Carousel + Edge-to-Edge Image Fit + Live Catalog Product Strip
  var heroTimer = null;
  var heroPaused = false;

  function findHeroBox(main) {
    var direct = main.querySelector('.hero-slider, .hero-card, .hero, .eqm-disc-hero');
    if (direct) return direct;
    var nodes = main.querySelectorAll('section, article, div');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.id === 'eqm-discovery-root' || n.id === 'app') continue;
      if (n.querySelector('.product-grid, .eqm-home-divisions')) continue;
      var txt = (n.textContent || '');
      if ((/\b[1-7]\s*\/\s*7\b/.test(txt) || /Showroom Pro|Voir le catalogue/i.test(txt)) && n.querySelector('img') && n.offsetHeight > 180 && n.offsetHeight < 750) {
        return n;
      }
    }
    return null;
  }

  function upgradeHeroCarousel() {
    var main = document.querySelector('#app main') || document.querySelector('main');
    if (!main) return;
    var hero = findHeroBox(main);
    if (!hero) return;

    // Edge-to-edge fit for hero images (eliminates white left/right bars seen in 1005063706.png)
    var imgs = hero.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].style.setProperty('width', '100%', 'important');
      imgs[i].style.setProperty('height', '100%', 'important');
      imgs[i].style.setProperty('object-fit', 'cover', 'important');
      imgs[i].style.setProperty('display', 'block', 'important');
      imgs[i].style.setProperty('border-radius', '12px', 'important');
      if (imgs[i].parentElement) {
        imgs[i].parentElement.style.setProperty('padding', '0', 'important');
        imgs[i].parentElement.style.setProperty('overflow', 'hidden', 'important');
      }
    }

    if (!hero.dataset.eqmFastWired) {
      hero.dataset.eqmFastWired = '1';
      hero.addEventListener('touchstart', function () { heroPaused = true; }, { passive: true });
      hero.addEventListener('touchend', function () { setTimeout(function () { heroPaused = false; }, 3500); }, { passive: true });
      hero.addEventListener('mouseenter', function () { heroPaused = true; });
      hero.addEventListener('mouseleave', function () { heroPaused = false; });
    }

    // R73 stability: disabled aggressive 2.8s forced hero click that caused page jitter
    if (false && !heroTimer) {
      heroTimer = setInterval(function () {
        if (heroPaused || document.hidden) return;
        var h = String(global.location.hash || '');
        if (h && h !== '#' && h !== '#/' && h !== '#/home') return;
        var hEl = findHeroBox(document.querySelector('#app main') || document.body);
        if (!hEl) return;
        var btns = hEl.querySelectorAll('button');
        for (var b = 0; b < btns.length; b++) {
          var t = (btns[b].textContent || '').trim();
          var aria = (btns[b].getAttribute('aria-label') || '').toLowerCase();
          if (t === '>' || t === '›' || t === '→' || aria.indexOf('next') >= 0 || aria.indexOf('suivant') >= 0) {
            btns[b].click();
            break;
          }
        }
      }, 2800);
    }

    // Circulate real catalog products RIGHT INSIDE the Hero Advertising Box + below it
    var prods = harvestProducts().filter(function (p) { return p.img; });
    if (prods.length >= 2 && !hero.querySelector('#eqm-hero-in-ad-ticker')) {
      var ticker = document.createElement('div');
      ticker.id = 'eqm-hero-in-ad-ticker';
      ticker.className = 'eqm-hero-in-ad-ticker';
      ticker.innerHTML =
        '<div class="eqm-hero-in-ad-head"><span>🔥 PRODUITS SPONSORISÉS EN DIRECT</span><a href="#/catalog">Tout voir →</a></div>' +
        '<div class="eqm-hero-in-ad-track">' +
          prods.slice(0, 12).map(function (p) {
            return '<a class="eqm-hero-in-ad-pill" href="#/catalog">' +
              '<img src="' + esc(p.img) + '" alt="' + esc(p.title) + '" loading="lazy">' +
              '<div><span>' + esc(p.title) + '</span>' + (p.price ? '<b>' + esc(p.price) + '</b>' : '') + '</div>' +
            '</a>';
          }).join('') +
        '</div>';
      hero.appendChild(ticker);
      // R73 stability: disabled forced horizontal auto-scroll jitter
      if (false) setInterval(function () {
        var tr = ticker.querySelector('.eqm-hero-in-ad-track');
        if (!tr || heroPaused || document.hidden) return;
        if (tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 8) tr.scrollTo({ left: 0, behavior: 'smooth' });
        else tr.scrollBy({ left: 190, behavior: 'smooth' });
      }, 2400);
    }

    if (prods.length >= 2 && !document.getElementById('eqm-hero-catalog-strip')) {
      var strip = document.createElement('section');
      strip.id = 'eqm-hero-catalog-strip';
      strip.className = 'eqm-hero-cat-strip';
      strip.innerHTML =
        '<div class="eqm-hero-cat-head"><strong>⚡ En vedette dans le catalogue (' + prods.length + ' offres)</strong><a href="#/catalog">Tout voir →</a></div>' +
        '<div class="eqm-hero-cat-track">' +
          prods.slice(0, 10).map(function (p) {
            return '<a class="eqm-hero-cat-card" href="#/catalog">' +
              '<div class="eqm-hero-cat-imgwrap"><img src="' + esc(p.img) + '" alt="' + esc(p.title) + '" loading="lazy"></div>' +
              '<div class="eqm-hero-cat-info"><span>' + esc(p.title) + '</span>' +
              (p.price ? '<b>' + esc(p.price) + '</b>' : '') + '</div>' +
            '</a>';
          }).join('') +
        '</div>';
      var anchor = hero.closest('.hero-layout') || hero;
      if (anchor.parentNode) anchor.parentNode.insertBefore(strip, anchor.nextSibling);
    }
  }

  // 3. Universal Instant Search Bar Synchronization (Products, Services, Categories, Sub-categories, Sectors, Divisions)
  function wireUniversalSearch() {
    var input = document.querySelector('#search-input, .searchbar input[type="search"], .searchbar input[type="text"], header input[type="search"], header input[placeholder*="Recherch"], header input[placeholder*="Search"]');
    if (!input || input.dataset.eqmUniversalSearch) return;
    input.dataset.eqmUniversalSearch = '1';

    var host = input.closest('.searchbar') || input.parentElement;
    if (host) host.style.position = 'relative';

    var drop = document.createElement('div');
    drop.id = 'eqm-universal-search-dropdown';
    drop.className = 'eqm-usearch-drop';
    drop.style.display = 'none';
    (host || document.body).appendChild(drop);

    function renderResults(rawQ) {
      var q = norm(rawQ);
      if (q.length < 1) {
        drop.style.display = 'none';
        return;
      }
      var allItems = TAXONOMY_INDEX.concat(harvestProducts());
      var matches = allItems.filter(function (item) {
        var hay = norm(item.title + ' ' + (item.sub || '') + ' ' + (item.type || ''));
        return hay.indexOf(q) >= 0;
      });

      if (!matches.length) {
        drop.innerHTML = '<div class="eqm-usearch-empty">Aucun résultat exact pour « ' + esc(rawQ) + ' ». <a href="#/rfq">Publier une demande de devis (RFQ) →</a></div>';
        drop.style.display = 'block';
        return;
      }

      drop.innerHTML =
        '<div class="eqm-usearch-meta">' + matches.length + ' résultat(s) synchronisés (Produits, Catégories, Secteurs & Services)</div>' +
        matches.slice(0, 12).map(function (m, idx) {
          var badgeCls = m.type === 'Produit' ? 'is-prod' : (m.type === 'Marketplace' || m.type === 'Service' ? 'is-mkt' : 'is-tax');
          return '<a class="eqm-usearch-item" href="' + esc(m.route || '#/catalog') + '" data-us-idx="' + idx + '">' +
            (m.img ? '<img class="eqm-usearch-thumb" src="' + esc(m.img) + '" alt="">' : '<span class="eqm-usearch-ico">🔎</span>') +
            '<div class="eqm-usearch-text">' +
              '<div class="eqm-usearch-row"><span class="eqm-usearch-badge ' + badgeCls + '">' + esc(m.type) + '</span><strong>' + esc(m.title) + '</strong></div>' +
              '<small>' + esc(m.sub || '') + (m.price ? ' · <b>' + esc(m.price) + '</b>' : '') + '</small>' +
            '</div>' +
          '</a>';
        }).join('');
      drop.style.display = 'block';

      var links = drop.querySelectorAll('.eqm-usearch-item');
      for (var i = 0; i < links.length; i++) {
        links[i].addEventListener('click', function () {
          var item = matches[Number(this.getAttribute('data-us-idx'))];
          drop.style.display = 'none';
          if (item && item.el && document.body.contains(item.el)) {
            item.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else if (item && item.route) {
            global.location.hash = item.route;
          }
        });
      }
    }

    input.addEventListener('input', function () { renderResults(input.value); });
    input.addEventListener('focus', function () { if (input.value.trim()) renderResults(input.value); });
    document.addEventListener('click', function (e) {
      if (!drop.contains(e.target) && e.target !== input) drop.style.display = 'none';
    });
  }

  // 4. Autonomous Next-Gen Marketplace Workspace Injector
  function renderAutonomousMarketplace() {
    var h = String(global.location.hash || '').replace(/^#\/?/, '').split(/[?#]/)[0].toLowerCase();
    var meta = MARKETPLACE_META[h];
    if (!meta) return;
    var main = document.querySelector('#app main') || document.querySelector('main');
    if (!main) return;
    var boxId = 'eqm-auto-mkt-' + meta.key;
    if (document.getElementById(boxId)) return;

    var storeKey = 'eqm_mkt_items_' + meta.key;
    var items = [];
    try { items = JSON.parse(localStorage.getItem(storeKey) || '[]'); } catch (_) { items = []; }

    var box = document.createElement('section');
    box.id = boxId;
    box.className = 'eqm-sw-shell';
    box.innerHTML =
      '<div class="eqm-sw-hero">' +
        '<div class="eqm-sw-hero-top">' +
          '<div><span class="eqm-sw-badge">MARKETPLACE AUTONOME · ' + esc(meta.badge) + '</span><h2 class="eqm-sw-title">' + esc(meta.title) + '</h2></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<a href="#/wallet" class="eqm-sw-tab is-active" style="text-decoration:none">💳 Payer Wallet / Escrow</a>' +
            '<a href="#/rfq" class="eqm-sw-tab" style="text-decoration:none">📄 Devis B2B (RFQ)</a>' +
          '</div>' +
        '</div>' +
        '<p style="margin:8px 0 0;font-size:12.5px;color:#e9d5ff">' + esc(meta.desc) + '</p>' +
      '</div>' +
      '<div class="eqm-sw-card" style="margin-top:10px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
          '<strong>⚡ Publication autonome sur cet espace (' + items.length + ' offres ajoutées)</strong>' +
          '<button type="button" class="eqm-sw-btn eqm-sw-btn-primary" id="eqm-mkt-toggle-form">+ ' + esc(meta.cta) + '</button>' +
        '</div>' +
        '<form id="eqm-mkt-pub-form" style="display:none;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px">' +
          '<input name="title" required placeholder="Titre de l’offre / service / poste">' +
          '<input name="country" required placeholder="Pays / Ville (ex. Lomé, Togo)" value="Togo">' +
          '<input name="price" type="number" min="0" placeholder="Tarif / Salaire (XOF)" value="25000">' +
          '<button type="submit" class="eqm-sw-btn eqm-sw-btn-dark">Publier maintenant</button>' +
        '</form>' +
        (items.length ? '<div class="product-grid eqm-hscroll" style="margin-top:8px">' + items.map(function (it) {
          return '<article class="eqm-sw-card" style="min-width:230px"><strong>' + esc(it.title) + '</strong><small>' + esc(it.country) + '</small><b style="color:#5b21b6">' + Number(it.price || 0).toLocaleString('fr-FR') + ' XOF</b><a href="#/wallet" class="eqm-sw-btn eqm-sw-btn-outline" style="text-decoration:none;font-size:12px">Commander via Escrow</a></article>';
        }).join('') + '</div>' : '') +
      '</div>';

    main.insertBefore(box, main.firstChild);

    var tBtn = box.querySelector('#eqm-mkt-toggle-form');
    var form = box.querySelector('#eqm-mkt-pub-form');
    if (tBtn && form) {
      tBtn.addEventListener('click', function () {
        form.style.display = form.style.display === 'none' ? 'grid' : 'none';
      });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        items.unshift({ title: form.title.value.trim(), country: form.country.value.trim(), price: Number(form.price.value || 0) });
        try { localStorage.setItem(storeKey, JSON.stringify(items)); } catch (_) {}
        box.remove();
        renderAutonomousMarketplace();
      });
    }
  }

  function runR49() {
    try { harvestProducts(); } catch (_) {}
    try { upgradeHeroCarousel(); } catch (_) {}
    try { wireUniversalSearch(); } catch (_) {}
    try { renderAutonomousMarketplace(); } catch (_) {}
  }

  global.addEventListener('hashchange', function () { setTimeout(runR49, 120); });
  setTimeout(runR49, 300);
  /* R73 stability: removed 1800ms polling loop */
})(window);
