/* EQUIPMALL Production Security & Commerce Engine */
(() => {
  'use strict';
  const isLocal = /^(127\.0\.0\.1|localhost)$/i.test(location.hostname);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // 1. Empreinte SHA-256 réelle pour RFQ / B2G / LOI
  window.eqmSignDocumentSha256 = async function (payload) {
    const data = new TextEncoder().encode(JSON.stringify(payload));
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // 2. Paiement FedaPay réel via Edge Function + JWT Supabase
  window.eqmStartRealFedaPayCheckout = async function (orderId, amountXof) {
    const cfg = window.EQM_PUBLIC_CONFIG || {};
    const client = window.eqmSupabase;
    if (!client || !cfg.supabaseUrl) throw new Error('Backend Supabase non initialisé.');
    const { data: { session } } = await client.auth.getSession();
    if (!session?.access_token) throw new Error('Connexion requise pour payer via FedaPay.');
    const res = await fetch(`${cfg.supabaseUrl}/functions/v1/fedapay-create-checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
        'apikey': cfg.supabaseAnonKey || ''
      },
      body: JSON.stringify({ order_id: orderId, amount_xof: Math.round(Number(amountXof || 0)) })
    });
    const out = await res.json();
    if (!res.ok || !out.checkout_url) throw new Error(out.error || 'Échec initialisation FedaPay');
    window.location.href = out.checkout_url;
  };

  // 3. Recherche instantanée tolérante aux fautes/accents
  function bindInstantSearch() {
    const input = document.querySelector('.searchbar input');
    if (!input || input.dataset.eqmSearchBound) return;
    input.dataset.eqmSearchBound = '1';
    let box = document.getElementById('eqm-live-suggest');
    if (!box) {
      box = document.createElement('div');
      box.id = 'eqm-live-suggest';
      box.style.cssText = 'position:absolute;top:100%;left:0;right:0;background:#fff;border:1px solid #ddd6fe;border-radius:10px;box-shadow:0 12px 30px rgba(30,27,75,.14);z-index:99;display:none;max-height:300px;overflow:auto;';
      input.closest('.searchbar').style.position = 'relative';
      input.closest('.searchbar').appendChild(box);
    }
    input.addEventListener('input', () => {
      const q = norm(input.value.trim());
      if (q.length < 2 || typeof products === 'undefined') { box.style.display = 'none'; return; }
      const matches = window.eqmSearchAllSpaces ? [] : products.filter(p => norm(`${p.name} ${p.brand || ''} ${p.sku || ''} ${p.region || ''} ${p.country || ''} ${p.division || ''} ${p.sector || ''} ${p.cat || ''} ${p.subcategory || ''}`).includes(q)).slice(0, 6);
      const hits = window.eqmSearchAllSpaces(input.value, 'all'); if (!hits.length) { box.style.display = 'none'; return; }
      box.innerHTML = hits.map(h => `<button type="button" data-suggest-type="${h.type}" data-suggest-id="${h.id}" data-suggest-route="${h.route}" style="width:100%;text-align:left;padding:9px 12px;border-bottom:1px solid #f1f5f9;background:#fff;display:flex;justify-content:space-between;gap:8px;font-size:12px;"><span><small style="background:#ede9fe;color:#5b21b6;padding:1px 6px;border-radius:6px;font-weight:700;margin-right:6px">${h.label}</small><b>${h.title}</b><br><small style="color:#64748b">${h.sub}</small></span><b style="color:#6d28d9;white-space:nowrap">${h.price}</b></button>`).join(''); box.style.display = 'block'; return;
      box.innerHTML = matches.map(p => `<button type="button" data-suggest-id="${p.id}" style="width:100%;text-align:left;padding:9px 12px;border-bottom:1px solid #f1f5f9;background:#fff;display:flex;justify-content:space-between;gap:8px;font-size:12px;"><span><b>${p.name}</b><br><small style="color:#64748b">${p.cat || ''}</small></span><b style="color:#6d28d9;white-space:nowrap">${p.price ? new Intl.NumberFormat('fr-FR').format(p.price) + ' ' + (p.currency || 'XOF') : 'Devis'}</b></button>`).join('');
      box.style.display = 'block';
    });
    box.addEventListener('click', e => {
      const btn = e.target.closest('[data-suggest-id]');
      if (!btn) return;
      box.style.display = 'none';
      if (btn.dataset.suggestType === 'products') window.eqmOpenProductModal?.(btn.dataset.suggestId); else if (typeof go === 'function') go(btn.dataset.suggestRoute);
    });
    document.addEventListener('click', e => { if (!input.closest('.searchbar')?.contains(e.target)) box.style.display = 'none'; });
  }

  // 4. Verrouillage /admin/ en prod + nettoyage footer
  function hardenProductionUI() {
    bindInstantSearch();
    document.querySelectorAll('.footer-col').forEach(col => {
      if (col.textContent.includes('Liens sociaux à renseigner')) col.style.display = 'none';
    });
    if (!isLocal && location.pathname.startsWith('/admin') && !window.eqmAdminSession) {
      const notice = document.querySelector('.notice');
      if (notice && notice.textContent.includes('Mode local de démonstration')) {
        notice.innerHTML = '<b>Sécurité Production :</b> Authentification Supabase requise pour accéder à l’administration.';
      }
    }
  }
  document.addEventListener('DOMContentLoaded', hardenProductionUI);
  setTimeout(hardenProductionUI, 650);

  // Regroupements dynamiques + Fiche produit détaillée au clic
  document.addEventListener('change', e => {
    const f = window.EQM_R2_FILTER;
    if (!f) return;
    const map = { 'eqm-filter-region': 'region', 'eqm-filter-country': 'country', 'eqm-filter-sector': 'sector' };
    if (map[e.target.id]) { f[map[e.target.id]] = e.target.value; if (typeof renderPage === 'function') renderPage(); }
  });

  window.eqmOpenProductModal = function (id) {
    const list = (typeof products !== 'undefined' && products.length) ? products : [];
    const p = list.find(x => String(x.id) === String(id));
    if (!p) return;
    document.getElementById('eqm-product-detail-overlay')?.remove();
    const imgs = (Array.isArray(p.gallery) && p.gallery.length) ? p.gallery : [p.imageUrl || p.image_url].filter(Boolean);
    const el = document.createElement('div');
    el.id = 'eqm-product-detail-overlay';
    el.className = 'eqm-detail-backdrop';
    el.innerHTML = `<div class="eqm-detail-modal">
      <div style="display:flex;justify-content:space-between;align-items:start;gap:12px;margin-bottom:12px">
        <div><small style="color:#6d28d9;font-weight:700">${p.division || ''} · ${p.sector || ''} · ${p.cat || ''} ${p.subcategory ? '› ' + p.subcategory : ''}</small><h2 style="margin:4px 0 0;font-size:1.15rem">${p.name}</h2></div>
        <button type="button" onclick="this.closest('#eqm-product-detail-overlay').remove()" style="background:#f1f5f9;border-radius:999px;width:32px;height:32px;font-weight:700">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
        <div>
          <div style="aspect-ratio:1/1;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;background:#fff"><img id="eqm-modal-main-img" src="${imgs[0] || ''}" style="width:100%;height:100%;object-fit:cover;object-position:top center"></div>
          ${imgs.length > 1 ? `<div style="display:flex;gap:6px;margin-top:8px;overflow-x:auto">${imgs.map(u => `<img src="${u}" onclick="document.getElementById('eqm-modal-main-img').src='${u}'" style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #cbd5e1;cursor:pointer">`).join('')}</div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem">
          <div style="font-size:1.3rem;font-weight:800;color:#5b21b6">${Number(p.price) > 0 ? new Intl.NumberFormat('fr-FR').format(p.price) + ' ' + (p.currency || 'XOF') : 'Sur devis'}</div>
          <div><b>Zone / Pays :</b> ${p.region || 'Afrique de l’Ouest'} · ${p.country || 'Togo'}</div>
          <div><b>Disponibilité :</b> ${p.availabilityType === 'local_stock' ? 'En stock local' : 'Sur commande / Sourcing'} · <b>MOQ :</b> ${p.moq || '1 unité'}</div>
          <p style="line-height:1.55;color:#334155;white-space:pre-line;margin:6px 0">${p.desc || 'Description détaillée disponible sur demande.'}</p>
        </div>
      </div>
    </div>`;
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });
    document.body.appendChild(el);
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action="view-product"]');
    if (t && t.dataset.id) { e.preventDefault(); e.stopPropagation(); window.eqmOpenProductModal(t.dataset.id); }
  }, true);


  // Débloquer le sélecteur Fournisseurs / Catégories / Recherche du haut + badge public
  function wireTopSearchBar() {
    const sel = document.querySelector('.searchbar select');
    const inp = document.querySelector('.searchbar input');
    const btn = document.querySelector('.searchbar button');
    if (sel && !sel.dataset.eqmWired) {
      sel.dataset.eqmWired = '1';
      sel.addEventListener('change', () => {
        const v = (sel.value || sel.options[sel.selectedIndex]?.text || '').toLowerCase();
        if (v.includes('fournisseur') || v.includes('vendeur')) {
          if (typeof go === 'function') go('companies');
          else if (typeof state !== 'undefined') { state.page = 'companies'; renderPage?.(); }
        } else if (v.includes('cat')) {
          if (typeof go === 'function') go('catalog');
          else if (typeof state !== 'undefined') { state.page = 'catalog'; renderPage?.(); }
          setTimeout(() => document.querySelector('.eqm-taxo-bar')?.scrollIntoView({ behavior: 'smooth' }), 150);
        }
      });
    }
    const runSearch = () => {
      if (!inp) return;
      if (window.EQM_R2_FILTER) window.EQM_R2_FILTER.q = inp.value || '';
      if (typeof go === 'function') go('catalog');
      if (typeof state !== 'undefined') { state.search = inp.value || ''; state.page = 'catalog'; }
      if (typeof renderPage === 'function') renderPage();
    };
    if (btn && !btn.dataset.eqmWired) { btn.dataset.eqmWired = '1'; btn.addEventListener('click', e => { e.preventDefault(); runSearch(); }); }
    if (inp && !inp.dataset.eqmEnter) { inp.dataset.eqmEnter = '1'; inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSearch(); } }); }
    document.querySelectorAll('.r2-badge, .eyebrow, span, div').forEach(el => {
      if (el.childNodes.length === 1 && el.textContent.includes('V6.0 R2')) {
        el.textContent = 'EQUIPMALL · B2C · B2B · B2G · B2E';
      }
    });
  }
  setTimeout(wireTopSearchBar, 650);


  // Index unifié des 5 Marketplaces pour la barre de recherche principale
  window.eqmSearchAllSpaces = function (rawQ, scope) {
    const q = norm(rawQ);
    if (q.length < 2) return [];
    const results = [];
    const add = (type, label, id, title, sub, route, price) => {
      if (scope && scope !== 'all' && scope !== type) return;
      if (norm(`${title} ${sub}`).includes(q)) results.push({ type, label, id, title, sub, route, price });
    };
    (typeof products !== 'undefined' ? products : []).forEach(p =>
      add('products', 'Produit', p.id, p.name, `${p.brand || ''} ${p.cat || ''} ${p.country || ''}`, 'catalog', p.price ? new Intl.NumberFormat('fr-FR').format(p.price) + ' ' + (p.currency || 'XOF') : 'Devis')
    );
    (typeof servicesList !== 'undefined' ? servicesList : []).forEach(s =>
      add('services', 'Service', s.id || s.name, s.name || s.title, `${s.cat || s.city || ''}`, 'services', s.price || 'Sur devis')
    );
    (typeof jobsList !== 'undefined' ? jobsList : []).forEach(j =>
      add('jobs', 'Emploi', j.id || j.title, j.title || j.role, `${j.company || ''} ${j.city || ''}`, 'jobs', j.type || 'Offre')
    );
    (typeof digitalList !== 'undefined' ? digitalList : []).forEach(d =>
      add('digital', 'Numérique', d.id || d.title, d.title || d.name, `${d.cat || ''}`, 'digital', d.price ? new Intl.NumberFormat('fr-FR').format(d.price) + ' XOF' : 'Accès')
    );
    (typeof suppliersList !== 'undefined' ? suppliersList : []).forEach(u =>
      add('companies', 'Fournisseur', u.id || u.name, u.name, `${u.country || ''} ${u.cat || ''}`, 'companies', 'Vérifié')
    );
    return results.slice(0, 8);
  };


  // Hub Écosystème & Outils Avancés (Publicité/Ads, B2G, IA, Global Trade, Wallet, Business, Connect, Media)
  const EQM_HUB_MODULES = [
    { route: 'ads', title: 'Publicité & Ads', desc: 'Campagnes sponsorisées, bannières & boosts' },
    { route: 'rfq', title: 'B2G & Appels d’offres', desc: 'Devis institutionnels, LOI & vérification SHA-256' },
    { route: 'global-trade', title: 'Global Trade & Import', desc: 'Sourcing usine, Incoterms & fret international' },
    { route: 'intelligence', title: 'IA & Intelligence', desc: 'Studio IA, analyse documents & études marché' },
    { route: 'wallet', title: 'Wallet & Épargne', desc: 'E-Livret, Tontines, Layaway & FedaPay' },
    { route: 'business', title: 'Solutions Business', desc: 'SaaS vendeur, boutiques & multi-pays' },
    { route: 'connect', title: 'EQUIPMALL CONNECT', desc: 'Réseau pro, publications & échanges' },
    { route: 'media', title: 'Media Center', desc: 'Actualités, guides & vidéos sectorielles' },
    { route: 'earn', title: 'EARN & Affiliation', desc: 'Commissions apporteurs & parrainage' },
    { route: 'companies', title: 'Annuaire Entreprises', desc: 'Fabricants, fournisseurs & partenaires' },
    { route: 'services', title: 'Marketplace Services', desc: 'Installation, maintenance & transport' },
    { route: 'jobs', title: 'Marketplace Emploi', desc: 'Recrutement, missions & talents' },
    { route: 'digital', title: 'Marketplace Numérique', desc: 'Logiciels, licences & formations' },
    { route: 'plans', title: 'Abonnements Pro', desc: 'Plans vendeurs, acheteurs & B2G' },
    { route: 'dashboard', title: 'Tableau de bord', desc: 'Commandes, favoris & gestion compte' }
  ];

  function unlockAndRenderHub() {
    // Débloquer les éléments visuellement verrouillés (.locked)
    document.querySelectorAll('.locked').forEach(el => el.classList.remove('locked'));
    document.querySelectorAll('.lock-label').forEach(el => { el.textContent = 'Actif'; el.style.background = '#dcfce7'; el.style.color = '#047857'; });

    // Injecter le Hub Écosystème sur l'accueil si absent
    const main = document.querySelector('main.page .wrap, main.page');
    if (main && !document.getElementById('eqm-ecosystem-hub')) {
      const isHome = !location.pathname.includes('/admin') && (typeof state === 'undefined' || state.page === 'home' || !state.page);
      if (isHome) {
        const sec = document.createElement('section');
        sec.id = 'eqm-ecosystem-hub';
        sec.className = 'eqm-hub-section';
        sec.innerHTML = `<h2>Écosystème EQUIPMALL · Outils & Marketplaces (B2C · B2B · B2G · B2E)</h2>
          <div class="eqm-hub-grid">${EQM_HUB_MODULES.map(m => `<button type="button" class="eqm-hub-btn" data-route="${m.route}"><b>${m.title}</b><small>${m.desc}</small></button>`).join('')}</div>`;
        const firstSec = main.querySelector('section, .r2-channel-grid, .eqm-taxo-bar');
        if (firstSec) firstSec.parentNode.insertBefore(sec, firstSec);
        else main.prepend(sec);
      }
    }
  }
  void 0 /* R78: legacy hub loop disabled */;

})();
