/* EQUIPMALL Multi-Admin Cockpit & Express Publisher (R48)
 * - Injects Multi-Admin RBAC, Express Product/Service Publisher, 5 Marketplaces Controls & Backend API Connectors on #/admin
 * - Published products are persisted in localStorage ('eqm_admin_products_v48') and rendered live in the storefront catalog
 */
(function (global) {
  'use strict';

  var PRODS_KEY = 'eqm_admin_products_v48';
  var ADMINS_KEY = 'eqm_multi_admins_v48';
  var MKTS_KEY = 'eqm_marketplaces_cfg_v48';
  var API_KEY = 'eqm_backend_cfg_v48';

  var DEFAULT_ADMINS = [
    { name: 'Séfa Kossi ATTAH', email: 'fondateur@horizonxpert.com', role: 'Super Admin', country: 'Tous (Global)', active: true },
    { name: 'Admin Opérations UEMOA', email: 'ops-uemoa@equipmall.com', role: 'Admin Pays', country: 'Togo / Bénin / CI', active: true }
  ];

  var DEFAULT_MKTS = [
    { id: 'products', name: 'Marketplace Produits (B2C/B2B)', commission: 5, active: true },
    { id: 'services', name: 'Marketplace Services Pro', commission: 8, active: true },
    { id: 'jobs', name: 'Marketplace Emploi & Missions', commission: 0, active: true },
    { id: 'digital', name: 'Marketplace Numérique & SaaS', commission: 10, active: true },
    { id: 'b2g', name: 'Portail B2G & Appels d’Offres', commission: 3, active: true }
  ];

  var DEFAULT_API = {
    backendUrl: '',
    fedapayMode: 'sandbox',
    cryptoRail: 'USDT-TRC20 / Polygon',
    kycRequired: true
  };

  function loadJson(key, fb) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fb));
    } catch (_) {
      return JSON.parse(JSON.stringify(fb));
    }
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function notify(msg) {
    if (typeof global.toast === 'function') global.toast(msg);
    else alert(msg);
  }

  function isAdminRoute() {
    var h = String(global.location.hash || '').toLowerCase();
    var p = String(global.location.pathname || '').toLowerCase();
    return h.indexOf('#/admin') === 0 || p.indexOf('/admin') === 0;
  }

  function renderAdminPublishedShelf() {
    var h = String(global.location.hash || '');
    if (h && h !== '#' && h !== '#/' && h !== '#/home' && h.indexOf('#/catalog') !== 0 && h.indexOf('#/marketplace') !== 0) return;
    var prods = loadJson(PRODS_KEY, []);
    if (!prods.length) return;
    var main = document.querySelector('#app main') || document.querySelector('main');
    if (!main || document.getElementById('eqm-admin-live-shelf')) return;

    var sec = document.createElement('section');
    sec.id = 'eqm-admin-live-shelf';
    sec.className = 'eqm-sw-shell';
    sec.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
        '<strong style="font-size:15px;color:#2e1065">✨ Nouveautés publiées par les Administrateurs (' + prods.length + ')</strong>' +
        '<a href="#/admin" style="font-size:12px;color:#6d28d9;font-weight:700">Gérer →</a>' +
      '</div>' +
      '<div class="product-grid eqm-hscroll">' +
        prods.map(function (p) {
          return '<article class="product-card" style="background:#fff;border:1px solid #e5dff5;border-radius:14px;padding:12px">' +
            '<span style="display:inline-block;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;font-size:11px;font-weight:700;width:fit-content">' + esc(p.country) + ' · ' + esc(p.mode) + '</span>' +
            (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" style="width:100%;height:130px;object-fit:cover;border-radius:10px;margin:8px 0">' : '') +
            '<h4 style="margin:4px 0;font-size:14px;color:#1e133a">' + esc(p.title) + '</h4>' +
            '<small style="color:#6b7280">' + esc(p.marketplace) + ' · MOQ ' + esc(p.moq || 1) + '</small>' +
            '<div style="font-size:16px;font-weight:800;color:#5b21b6;margin:6px 0">' + Number(p.price || 0).toLocaleString('fr-FR') + ' XOF</div>' +
            '<div class="product-actions">' +
              '<a href="#/wallet" class="eqm-sw-btn eqm-sw-btn-primary" style="text-decoration:none;font-size:12px;padding:6px 8px">Payer Wallet</a>' +
              '<a href="#/rfq" class="eqm-sw-btn eqm-sw-btn-outline" style="text-decoration:none;font-size:12px;padding:6px 8px">Devis B2B</a>' +
            '</div>' +
          '</article>';
        }).join('') +
      '</div>';
    var anchor = main.querySelector('#eqm-iab-monetization-hub, .hero-layout, section');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else main.insertBefore(sec, main.firstChild);
  }

  function renderMultiAdminCockpit(forceRedraw) {
    if (!isAdminRoute() || document.getElementById('eqm-super-admin-r74')) return;
    var host = document.querySelector('#app main') || document.querySelector('main') || document.body;
    if (!host) return;
    var existing = document.getElementById('eqm-multiadmin-r48');
    if (existing && !forceRedraw) return;

    var prods = loadJson(PRODS_KEY, []);
    var admins = loadJson(ADMINS_KEY, DEFAULT_ADMINS);
    var mkts = loadJson(MKTS_KEY, DEFAULT_MKTS);
    var api = loadJson(API_KEY, DEFAULT_API);

    var box = existing || document.createElement('section');
    box.id = 'eqm-multiadmin-r48';
    box.className = 'eqm-sw-shell';
    box.innerHTML =
      '<div class="eqm-sw-hero">' +
        '<span class="eqm-sw-badge">HORIZONXPERT · COCKPIT MULTI-ADMINISTRATEURS</span>' +
        '<h2 class="eqm-sw-title">Publication Produits, Gestion des 5 Marketplaces & Équipe Admin</h2>' +
      '</div>' +
      '<div class="eqm-sw-body">' +
        '<div class="eqm-sw-pane" style="display:grid">' +
          '<form id="eqm-adm-pub-form" class="eqm-sw-card">' +
            '<h3>📦 Publier un Produit / Service (' + prods.length + ' publiés)</h3>' +
            '<label>Titre de l’offre<input name="title" required placeholder="Ex. Groupe Électrogène 15kVA Diesel"></label>' +
            '<label>Marketplace cible<select name="marketplace">' +
              mkts.map(function (m) { return '<option>' + esc(m.name) + '</option>'; }).join('') +
            '</select></label>' +
            '<label>Pays / Zone<select name="country"><option>Togo</option><option>Bénin</option><option>Côte d’Ivoire</option><option>Sénégal</option><option>Burkina Faso</option><option>Ghana</option><option>Nigeria</option><option>Import Chine/Turquie</option></select></label>' +
            '<label>Disponibilité<select name="mode"><option>Stock Local</option><option>Sur commande · Import</option></select></label>' +
            '<label>Prix unitaire (XOF)<input type="number" name="price" min="100" required value="45000"></label>' +
            '<label>Quantité minimale (MOQ)<input type="number" name="moq" min="1" value="1"></label>' +
            '<label>URL de la photo (optionnel)<input name="image" placeholder="https://..."></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Publier immédiatement sur EQUIPMALL</button>' +
          '</form>' +

          '<div class="eqm-sw-card">' +
            '<h3>🏛️ Contrôle des 5 Marketplaces & Commissions</h3>' +
            mkts.map(function (m, idx) {
              return '<div class="eqm-sw-tx">' +
                '<div><strong>' + esc(m.name) + '</strong><small>Commission : ' + m.commission + ' % · ' + (m.active ? '🟢 Actif' : '⏸️ Maintenance') + '</small></div>' +
                '<button type="button" class="eqm-sw-btn eqm-sw-btn-outline" data-adm-toggle-mkt="' + idx + '">' + (m.active ? 'Pause' : 'Activer') + '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="eqm-sw-pane" style="display:grid;margin-top:12px">' +
          '<form id="eqm-adm-team-form" class="eqm-sw-card">' +
            '<h3>👥 Équipe Multi-Administrateurs (' + admins.length + ')</h3>' +
            '<label>Nom complet<input name="name" required placeholder="Ex. Kofi Mensah"></label>' +
            '<label>Email professionnel<input type="email" name="email" required placeholder="admin@equipmall.com"></label>' +
            '<label>Rôle (RBAC)<select name="role"><option>Admin Pays</option><option>Modérateur Catalogue</option><option>Finance & Escrow</option><option>Super Admin</option></select></label>' +
            '<label>Pays assigné<input name="country" placeholder="Ex. Togo / Sénégal" value="Togo"></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-dark">Ajouter un administrateur</button>' +
            '<div style="margin-top:10px">' +
              admins.map(function (a, idx) {
                return '<div class="eqm-sw-tx"><div><strong>' + esc(a.name) + '</strong><small>' + esc(a.role) + ' · ' + esc(a.country) + ' (' + esc(a.email) + ')</small></div>' +
                  (idx > 0 ? '<button type="button" class="eqm-sw-btn eqm-sw-btn-outline" data-adm-del="' + idx + '">Retirer</button>' : '<small style="color:#5b21b6;font-weight:700">Fondateur</small>') +
                '</div>';
              }).join('') +
            '</div>' +
          '</form>' +

          '<form id="eqm-adm-api-form" class="eqm-sw-card">' +
            '<h3>🔌 Connecteurs Backend Cloud, PSP & Crypto</h3>' +
            '<p class="eqm-sw-muted">Branchez votre serveur API (Supabase / Node.js) pour synchroniser les produits et activer les paiements réels.</p>' +
            '<label>URL Backend API<input name="backendUrl" value="' + esc(api.backendUrl) + '" placeholder="https://api.equipmall.com/v1"></label>' +
            '<label>Mode FedaPay / Mobile Money<select name="fedapayMode"><option value="sandbox"' + (api.fedapayMode === 'sandbox' ? ' selected' : '') + '>Sandbox (Test local)</option><option value="live"' + (api.fedapayMode === 'live' ? ' selected' : '') + '>Production Live</option></select></label>' +
            '<label>Rail Crypto Stablecoins<input name="cryptoRail" value="' + esc(api.cryptoRail) + '"></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Enregistrer la configuration</button>' +
          '</form>' +
        '</div>' +
      '</div>';

    if (!existing) host.insertBefore(box, host.firstChild);

    var pubForm = box.querySelector('#eqm-adm-pub-form');
    if (pubForm) pubForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var list = loadJson(PRODS_KEY, []);
      list.unshift({
        id: 'PRD-' + Date.now(),
        title: pubForm.title.value.trim(),
        marketplace: pubForm.marketplace.value,
        country: pubForm.country.value,
        mode: pubForm.mode.value,
        price: Number(pubForm.price.value || 0),
        moq: Number(pubForm.moq.value || 1),
        image: pubForm.image.value.trim()
      });
      saveJson(PRODS_KEY, list);
      notify('Produit publié ! Visible sur la page d’accueil et le catalogue.');
      renderMultiAdminCockpit(true);
    });

    var mktBtns = box.querySelectorAll('[data-adm-toggle-mkt]');
    for (var i = 0; i < mktBtns.length; i++) {
      mktBtns[i].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-adm-toggle-mkt'));
        var list = loadJson(MKTS_KEY, DEFAULT_MKTS);
        if (list[idx]) {
          list[idx].active = !list[idx].active;
          saveJson(MKTS_KEY, list);
          renderMultiAdminCockpit(true);
        }
      });
    }

    var teamForm = box.querySelector('#eqm-adm-team-form');
    if (teamForm) teamForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var list = loadJson(ADMINS_KEY, DEFAULT_ADMINS);
      list.push({ name: teamForm.name.value.trim(), email: teamForm.email.value.trim(), role: teamForm.role.value, country: teamForm.country.value.trim(), active: true });
      saveJson(ADMINS_KEY, list);
      notify('Nouvel administrateur ajouté.');
      renderMultiAdminCockpit(true);
    });

    var delBtns = box.querySelectorAll('[data-adm-del]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-adm-del'));
        var list = loadJson(ADMINS_KEY, DEFAULT_ADMINS);
        list.splice(idx, 1);
        saveJson(ADMINS_KEY, list);
        renderMultiAdminCockpit(true);
      });
    }

    var apiForm = box.querySelector('#eqm-adm-api-form');
    if (apiForm) apiForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      saveJson(API_KEY, {
        backendUrl: apiForm.backendUrl.value.trim(),
        fedapayMode: apiForm.fedapayMode.value,
        cryptoRail: apiForm.cryptoRail.value.trim(),
        kycRequired: true
      });
      notify('Configuration API Backend & PSP enregistrée.');
    });
  }

  function tick() {
    try { renderMultiAdminCockpit(false); } catch (_) {}
    try { renderAdminPublishedShelf(); } catch (_) {}
  }
  global.addEventListener('hashchange', function () { setTimeout(tick, 120); });
  setTimeout(tick, 400);
  /* R73 stability: removed 1800ms polling loop */
})(window);
