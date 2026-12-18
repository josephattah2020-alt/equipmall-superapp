/* EQUIPMALL Unified Monetization Hub: IAB, Video, Native & Brand Content Horizontal Carousel (R44)
 * - Handles hash '', '#', '#/', '#/home'
 * - Unifies Hero-aside Video/Sponsored cards + Pre-configured IAB/Native/Pro formats into one sleek horizontal swipeable showcase
 * - Reads live ads from localStorage ('eqm_pro_ads_v16') so every ad can be edited, paused, or deleted in Admin (#/admin)
 */
(function (global) {
  'use strict';

  var ADS_KEY = 'eqm_pro_ads_v16';

  function adImageFor(c) {
    if (c && c.image) return c.image;
    var f = (c && c.format) || '';
    var t = String((c && c.title) || '').toLowerCase();
    if (f === 'native' || t.indexOf('acier') >= 0 || t.indexOf('clinker') >= 0) return '/assets/ad-raw-materials.jpg?v=69';
    if (f === 'pave' || t.indexOf('escrow') >= 0 || t.indexOf('fedapay') >= 0) return '/assets/ad-escrow-fintech.jpg?v=69';
    if (f === 'brand' || t.indexOf('b2g') >= 0 || t.indexOf('appels') >= 0) return '/assets/ad-b2g-procurement.jpg?v=69';
    return '/assets/ad-container-freight.jpg?v=69';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isHomeHash() {
    var hash = String(global.location.hash || '');
    return !hash || hash === '#' || hash === '#/' || hash === '#/home' || hash.indexOf('#/home') === 0;
  }

  function getActiveAds() {
    var fallback = Array.isArray(global.EQM_DEFAULT_ADS) ? global.EQM_DEFAULT_ADS : [
      { id: 'iab_bb_1', format: 'billboard', badge: 'Sponsorisé · Billboard IAB', title: 'Import Usine Direct & Groupage Conteneur (-40 % fret)', desc: 'Turquie, Chine & Inde vers Lomé, Abidjan, Cotonou, Dakar et Conakry · Paiement sécurisé Escrow.', cta: 'Réserver un conteneur →', url: '#/module/M37', active: true },
      { id: 'iab_pave_1', format: 'pave', badge: 'Pavé 300×250 · Finance', title: 'Escrow Mobile Money & FedaPay', desc: 'Vos fonds sont protégés jusqu’à l’inspection et la livraison confirmée par QR.', cta: 'Activer l’Escrow →', url: '#/module/M36', active: true },
      { id: 'iab_native_1', format: 'native', badge: 'Native Ad · Matières Premières', title: 'Acier, Clinker & Intrants en Gros', desc: 'Tarifs usine garantis avec contrôle qualité SGS avant embarquement.', cta: 'Voir les lots bruts →', url: '#/catalog', scope: 'Matières premières', active: true },
      { id: 'iab_brand_1', format: 'brand', badge: 'Brand Content · B2G', title: 'Appels d’Offres & Institutions', desc: 'Répondez aux marchés publics et ONG avec dossiers conformes UEMOA.', cta: 'Ouvrir l’espace B2G →', url: '#/module/M38', active: true },
      { id: 'ad1', format: 'pro_card', badge: 'Sponsorisé · Logistique', title: 'Groupage Conteneur Turquie & Chine (-40 % fret)', desc: 'Réservez votre volume CBM partagé vers Lomé, Abidjan, Cotonou, Dakar et Lagos avec dédouanement suivi.', cta: 'Réserver un espace →', url: '#/module/M37', active: true },
      { id: 'iab_slide_1', format: 'slidein', badge: 'EQUIPMALL ADS · Push-up', title: 'Boostez vos offres sur 10+ pays', desc: 'Formats IAB, Native Ads et Vidéo B2B disponibles dès maintenant.', cta: 'Lancer une campagne →', url: '#/ads', active: true }
    ];
    try {
      var raw = localStorage.getItem(ADS_KEY);
      var list = raw === null ? fallback : JSON.parse(raw);
      if (!Array.isArray(list)) list = fallback;
      return list.filter(function (a) { return a && a.active !== false; });
    } catch (_) {
      return fallback;
    }
  }

  function clearRenderedAds() {
    ['eqm-iab-monetization-hub', 'eqm-iab-billboard', 'eqm-iab-row', 'eqm-slidein-ad'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
  }

  function findHomeAnchor(main) {
    var hl = main.querySelector('.hero-layout, .eqm-disc-hero, .hero, .hero-slider, .eqm-hero');
    if (hl && hl.parentNode) return hl;
    var pillars = document.getElementById('eqm-pillars-strip');
    if (pillars && pillars.parentNode) return pillars;
    var sec = main.querySelector('section');
    return sec && sec.parentNode ? sec : null;
  }

  function absorbHeroAsideAds(main, row) {
    if (!main || !row) return;
    var candidates = main.querySelectorAll('section, article, div');
    var movedParents = [];
    for (var i = 0; i < candidates.length; i++) {
      var card = candidates[i];
      if (!card || card.dataset.eqmMovedToAdRow) continue;
      if (card.closest('#eqm-iab-monetization-hub') || card.closest('header') || card.closest('footer') || card.closest('#eqm-ecosystem-40-hub')) continue;
      if (card.id === 'eqm-discovery-root' || card.id === 'eqm-pro-ads-strip' || card.id === 'eqm-partners-marquee') continue;
      if (card.querySelector('h1, h2, .product-grid, .eqm-home-divisions, .ecosystem-grid, .eqm-hscroll')) continue;
      var txt = (card.textContent || '').trim();
      if (!txt || txt.length > 420) continue;
      var isVideoAd = /^(publicit[eé]\s+vid[eé]o|video\s+advertising)/i.test(txt) || (txt.indexOf('SPOT B2B') >= 0 && card.querySelector('video, canvas, img, button'));
      var isNiceliaAd = /^(sponsoris[eé]|sponsored)\s*[·•-]\s*nicelia\.com/i.test(txt);
      if (isVideoAd || isNiceliaAd) {
        if (card.parentNode) movedParents.push(card.parentNode);
        card.dataset.eqmMovedToAdRow = '1';
        card.classList.add('eqm-iab-pave', 'eqm-unified-ad-card');
        card.style.setProperty('margin', '0', 'important');
        row.insertBefore(card, row.firstChild);
      }
    }
    for (var j = 0; j < movedParents.length; j++) {
      var p = movedParents[j];
      if (p && p !== main && p.children && p.children.length === 0) {
        p.style.display = 'none';
      }
    }
  }


  function injectHeroSponsorBar(main) {
    var heroCard = main.querySelector('.hero-card, .hero-slider, .eqm-disc-hero, .hero');
    if (!heroCard || document.getElementById('eqm-hero-sponsor-bar')) return;
    var bar = document.createElement('a');
    bar.id = 'eqm-hero-sponsor-bar';
    bar.className = 'eqm-hero-sponsor-bar';
    bar.href = '#/ads';
    bar.setAttribute('data-route', 'ads');
    bar.innerHTML =
      '<span class="eqm-hero-sp-badge">SPONSORISÉ · DEAL DU JOUR</span>' +
      '<span class="eqm-hero-sp-text">Sourcing Usine & Groupage -40 % · Réserver cet espace</span>' +
      '<span class="eqm-hero-sp-cta">Annoncer →</span>';
    heroCard.appendChild(bar);
  }

  function renderIabAds() {
    var main = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app');
    if (!main || !isHomeHash()) return;

    injectHeroSponsorBar(main);
    var anchor = findHomeAnchor(main);
    if (!anchor || !anchor.parentNode) return;

    var ads = getActiveAds();
    var billboards = ads.filter(function (a) { return a.format === 'billboard'; });
    var cards = ads.filter(function (a) {
      return a.format === 'pave' || a.format === 'native' || a.format === 'brand' || a.format === 'pro_card' || !a.format;
    });
    var slideins = ads.filter(function (a) { return a.format === 'slidein'; });

    var hub = document.getElementById('eqm-iab-monetization-hub');
    if (!hub) {
      hub = document.createElement('section');
      hub.id = 'eqm-iab-monetization-hub';
      hub.className = 'eqm-iab-monetization-hub';
      hub.innerHTML =
        '<div class="eqm-ads-hub-header">' +
          '<div class="eqm-ads-hub-title"><span>⚡</span><strong>EQUIPMALL ADS · Régie & Espaces Sponsorisés</strong></div>' +
          '<a href="#/ads" data-route="ads" class="eqm-ads-hub-cta">Lancer une campagne →</a>' +
        '</div>';

      if (billboards.length) {
        var b = billboards[0];
        var billboard = document.createElement('div');
        billboard.id = 'eqm-iab-billboard';
        billboard.className = 'eqm-iab-billboard';
        billboard.innerHTML =
          '<div>' +
            '<span class="eqm-iab-tag">' + esc(b.badge || 'Sponsorisé · Billboard IAB') + '</span>' +
            '<h3 style="margin:5px 0 2px;font-size:15px;color:#fff">' + esc(b.title) + '</h3>' +
            '<p style="margin:0;font-size:12px;color:#e9d5ff">' + esc(b.desc) + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<a href="' + esc(b.url || '#/module/M37') + '" class="btn" style="background:#fbbf24;color:#1e133a;font-weight:700;padding:7px 13px;border-radius:10px;text-decoration:none;font-size:12px">' + esc(b.cta || 'Découvrir →') + '</a>' +
            '<a href="#/ads" data-route="ads" style="color:#fde047;font-size:11.5px;text-decoration:underline">Annonceur : Réserver</a>' +
          '</div>';
        hub.appendChild(billboard);
      }

      if (cards.length) {
        var row = document.createElement('div');
        row.id = 'eqm-iab-row';
        row.className = 'eqm-iab-row eqm-hscroll';
        row.innerHTML = cards.map(function (c) {
          var tagStyle = c.format === 'pave'
            ? 'background:#fef3c7;color:#92400e;border-color:#fcd34d'
            : (c.format === 'brand'
              ? 'background:#dcfce7;color:#166534;border-color:#86efac'
              : (c.format === 'pro_card'
                ? 'background:#fce7f3;color:#9d174d;border-color:#f9a8d4'
                : 'background:#ede9fe;color:#5b21b6;border-color:#c4b5fd'));
          var scopeAttr = c.scope ? ' data-eqm-scope="' + esc(c.scope) + '"' : '';
          var imgSrc = adImageFor(c);
          return '<article class="eqm-iab-pave eqm-unified-ad-card">' +
            '<div class="eqm-iab-imgwrap"><img class="eqm-iab-img" src="' + esc(imgSrc) + '" alt="' + esc(c.title) + '" loading="eager" decoding="async" onerror="if(!this.dataset.eqmAdRetry){this.dataset.eqmAdRetry=\'1\';this.src=this.src.replace(/^\\/assets\\//,\'assets/\');}"></div>' +
            '<div style="padding-top:4px">' +
              '<span class="eqm-iab-tag" style="' + tagStyle + '">' + esc(c.badge || 'Sponsorisé') + '</span>' +
              '<h4 style="margin:7px 0 4px;font-size:14.5px;color:#1e133a">' + esc(c.title) + '</h4>' +
              '<p style="margin:0;font-size:12.5px;color:#4b5563;line-height:1.4">' + esc(c.desc) + '</p>' +
            '</div>' +
            '<a href="' + esc(c.url || '#/ads') + '"' + scopeAttr + ' style="display:inline-block;margin-top:8px;padding:8px 13px;border-radius:9px;background:#5b21b6;color:#fff;font-size:12px;font-weight:700;text-decoration:none;width:fit-content">' + esc(c.cta || 'Découvrir →') + '</a>' +
          '</article>';
        }).join('');
        hub.appendChild(row);
      }

      anchor.parentNode.insertBefore(hub, anchor.nextSibling);
      if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
        global.EQM_I18N.schedule(hub);
      }
    }

    var rowEl = document.getElementById('eqm-iab-row');
    if (rowEl) absorbHeroAsideAds(main, rowEl);

    if (slideins.length && !document.getElementById('eqm-slidein-ad') && !sessionStorage.getItem('eqm_slidein_closed')) {
      var sl = slideins[0];
      var slide = document.createElement('aside');
      slide.id = 'eqm-slidein-ad';
      slide.className = 'eqm-slidein-ad';
      slide.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
          '<span class="eqm-iab-tag">' + esc(sl.badge || 'EQUIPMALL ADS · Push-up') + '</span>' +
          '<button type="button" id="eqm-close-slidein" aria-label="Fermer" style="background:transparent;border:none;color:#cbd5e1;font-size:16px;cursor:pointer;line-height:1">×</button>' +
        '</div>' +
        '<strong style="display:block;font-size:13.5px;color:#fff;margin-bottom:4px">' + esc(sl.title) + '</strong>' +
        '<p style="margin:0 0 8px;font-size:12px;color:#d8d0ec">' + esc(sl.desc) + '</p>' +
        '<a href="' + esc(sl.url || '#/ads') + '" data-route="ads" style="display:inline-block;padding:6px 11px;border-radius:8px;background:#fbbf24;color:#1e133a;font-weight:700;text-decoration:none;font-size:12px">' + esc(sl.cta || 'Lancer une campagne →') + '</a>';
      document.body.appendChild(slide);
      var closeBtn = document.getElementById('eqm-close-slidein');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          sessionStorage.setItem('eqm_slidein_closed', '1');
          slide.remove();
        });
      }
      if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
        global.EQM_I18N.schedule(slide);
      }
    }
  }

  var t = null;
  function sched() {
    if (t) return;
    t = setTimeout(function () { t = null; renderIabAds(); }, 140);
  }
  setTimeout(renderIabAds, 300);
  setTimeout(renderIabAds, 1000);
  /* R73 stability: removed 1400ms polling loop */
  global.addEventListener('eqm:ads-updated', function () {
    clearRenderedAds();
    renderIabAds();
  });
  global.addEventListener('hashchange', function () {
    clearRenderedAds();
    setTimeout(renderIabAds, 80);
  });
  global.addEventListener('storage', function (e) {
    if (e && e.key === ADS_KEY) {
      clearRenderedAds();
      renderIabAds();
    }
  });
  /* R73 stability: removed body MutationObserver to stop DOM thrashing */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderIabAds, { once: true });
  } else {
    renderIabAds();
  }
})(window);
