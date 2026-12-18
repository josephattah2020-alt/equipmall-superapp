/* EQUIPMALL R76 — Console Super Administrateur Complète (10 Onglets + Verrou PIN + Commandes/Escrow/MTCN + Partenaires + Régie Pub + Copilote IA) */
(function () {
  'use strict';

  const K_MOD = 'eqm_sa_moderation_v72';
  const K_ORD = 'eqm_sa_orders_v75';
  const K_ADM = 'eqm_multi_admins_v48';
  const K_MKT = 'eqm_sa_marketplaces_v72';
  const K_PRT = 'eqm_sa_partners_v75';
  const K_ADS = 'eqm_pro_ads_v16';
  const K_SUB = 'eqm_sa_subscriptions_v72';
  const K_PRO = 'eqm_admin_products_v48';
  const K_SYS = 'eqm_sa_sys_v75';
  const K_LOG = 'eqm_sa_audit_v72';

  const DEFAULT_MOD = [
    { id: 'MOD-101', type: 'Fournisseur KYC', title: 'Éts. Togo Froid & Clim SARL (Lomé)', country: 'Togo', amount: 'KYC Niveau 2', status: 'pending', note: '' },
    { id: 'MOD-102', type: 'Produit Vendeur', title: 'Groupe Électrogène Diesel 30 kVA Insonorisé', country: 'Sénégal', amount: '4 850 000 FCFA', status: 'pending', note: '' },
    { id: 'MOD-103', type: 'LOI Import', title: 'Ligne Boulangerie Rotative 16 Plateaux (Turquie → Cotonou)', country: 'Bénin', amount: '12 400 000 FCFA', status: 'pending', note: '' }
  ];

  const DEFAULT_ORDERS = [
    { id: 'CMD-2026-881', client: 'Koffi Agbeko (Kara, Togo)', product: 'Congélateur Debout Roch RUF-260', flow: 'Hors capitale · Autocar 10 %', amount: 165000, payMethod: 'Mobile Money (Mixx by Yas)', mtcn: '', escrow: 'locked', status: 'pending_ship' },
    { id: 'CMD-2026-882', client: 'Société Bénin Froid (Cotonou)', product: 'Climatiseur Split Sharp 1.5 CV (Stock Lomé)', flow: 'Transfrontalier (TG → BJ)', amount: 245000, payMethod: 'Western Union (MTCN 482-910-3341)', mtcn: '482-910-3341', escrow: 'pending_mtcn', status: 'pending_mtcn' },
    { id: 'CMD-2026-883', client: 'Hôtel La Palmeraie (Lomé)', product: 'Réfrigérateur Roch Noir 275 000', flow: 'Stock local · Capitale (COD)', amount: 275000, payMethod: 'Espèces à la livraison', mtcn: '', escrow: 'cod', status: 'in_delivery' }
  ];

  const DEFAULT_ADM = [
    { name: 'Séfa Kossi ATTAH', email: 'fondateur@horizonxpert.com', role: 'Super Admin', country: 'Tous (Global)', active: true, protected: true },
    { name: 'Admin Pays Togo', email: 'togo@equipmall.com', role: 'Admin Pays', country: 'Togo', active: true, protected: false },
    { name: 'Modérateur Sénégal', email: 'senegal@equipmall.com', role: 'Modérateur Catalogue', country: 'Sénégal', active: true, protected: false },
    { name: 'Contrôleur Finance & Escrow', email: 'finance@equipmall.com', role: 'Finance & Escrow', country: 'UEMOA / CEDEAO', active: true, protected: false }
  ];

  const DEFAULT_MKT = [
    { id: 'MKT-1', name: 'Marketplace Produits (Équipements & Machines)', active: true, commission: 8, escrow: 2.5, autocar: 10 },
    { id: 'MKT-2', name: 'Marketplace Matériaux, Mobilier & Intrants', active: true, commission: 7, escrow: 2.0, autocar: 10 },
    { id: 'MKT-3', name: 'Marketplace Commerce International & Import', active: true, commission: 6, escrow: 2.5, autocar: 12 },
    { id: 'MKT-4', name: 'Marketplace Services, Techniciens & Emploi', active: true, commission: 12, escrow: 2.0, autocar: 0 },
    { id: 'MKT-5', name: 'Marketplace Numérique, FinTech, Assurances & B2G', active: true, commission: 5, escrow: 1.5, autocar: 0 }
  ];

  const DEFAULT_PARTNERS = [
    { id: 'PRT-1', type: 'Assurance', name: 'NSIA / Sunu Assurances Cargo & Casse', country: 'UEMOA', rate: '1.5 % valeur', active: true },
    { id: 'PRT-2', type: 'Banque / Financement', name: 'Coris Bank / BOAD Financement Équipement', country: 'Togo · Bénin · BF', rate: 'Crédit-bail 12–36 mois', active: true },
    { id: 'PRT-3', type: 'Technicien Certifié', name: 'Réseau Installateurs Froid, Clim & Solaire Lomé', country: 'Togo', rate: '15 000 FCFA / pose (12 % comm.)', active: true },
    { id: 'PRT-4', type: 'Transporteur / Autocar', name: 'Lignes Interurbaines & Corridor CEDEAO', country: 'TG · BJ · GH · SN · ML', rate: '10 % intérieur / 12 % voisin', active: true }
  ];

  const DEFAULT_SUB = {
    plans: [
      { id: 'PL-1', name: 'Starter Vendeur', price: 0, period: 'mois', active: true, perks: 'Jusqu’à 20 produits · Commission standard' },
      { id: 'PL-2', name: 'Business Distributeur', price: 25000, period: 'mois', active: true, perks: 'Produits illimités · Badge Vérifié · Support WhatsApp' },
      { id: 'PL-3', name: 'Pro Import & Multi-Pays', price: 75000, period: 'mois', active: true, perks: 'Vente transfrontalière · LOI & Escrow prioritaire · Pub IAB -20%' },
      { id: 'PL-4', name: 'Enterprise / Institution B2G', price: 180000, period: 'mois', active: true, perks: 'Multi-utilisateurs · API ERP · Account Manager dédié' }
    ],
    members: [
      { id: 'SUB-01', org: 'EQUIPEMENTS EXPERT (Lomé)', plan: 'Pro Import & Multi-Pays', status: 'active', renew: '2027-01-15' },
      { id: 'SUB-02', org: 'EQUIPEMENTAFRIQUE (Bamako)', plan: 'Business Distributeur', status: 'active', renew: '2027-01-20' },
      { id: 'SUB-03', org: 'Ezone Retails (Dakar)', plan: 'Pro Import & Multi-Pays', status: 'active', renew: '2027-02-01' }
    ]
  };

  const DEFAULT_SYS = {
    pin: '2026',
    superOverride: true,
    requireSuperApprovalForDelete: true,
    allowCodCapitalOnly: true,
    nonCapitalAutocarPct: 10,
    fedapayMode: 'sandbox'
  };

  function load(k, fb) {
    try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fb)); }
    catch (e) { return JSON.parse(JSON.stringify(fb)); }
  }
  function save(k, val) { try { localStorage.setItem(k, JSON.stringify(val)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function logAudit(action, detail) {
    const logs = load(K_LOG, []);
    logs.unshift({ ts: new Date().toLocaleString('fr-FR'), actor: 'Super Admin', action, detail });
    save(K_LOG, logs.slice(0, 150));
  }
  function isAdminRoute() { return String(location.hash || '').toLowerCase().startsWith('#/admin'); }

  function injectStyles() {
    if (document.getElementById('eqm-sa-r76-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-sa-r76-css';
    st.textContent = `
      #eqm-super-admin-r78 {
        max-width: 1240px; margin: 16px auto 28px; padding: 18px;
        background: #fff; border: 1.5px solid #E2E8F0; border-radius: 18px;
        box-shadow: 0 10px 30px rgba(15,23,42,.06); font-family: system-ui,-apple-system,sans-serif;
        color: #0F172A; box-sizing: border-box;
      }
      .sa-hdr { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; border-bottom:1px solid #E2E8F0; padding-bottom:12px; margin-bottom:14px; }
      .sa-badge { display:inline-block; background:#4F46E5; color:#fff; font-size:11px; font-weight:800; padding:3px 10px; border-radius:999px; letter-spacing:.04em; }
      .sa-kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:9px; margin-bottom:14px; }
      .sa-kpi { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:10px 12px; }
      .sa-kpi b { display:block; font-size:19px; color:#0F172A; }
      .sa-kpi span { font-size:11.5px; color:#64748B; font-weight:600; }
      .sa-tabs { display:flex; gap:6px; overflow-x:auto; padding-bottom:6px; margin-bottom:12px; -webkit-overflow-scrolling:touch; }
      .sa-tab { flex:0 0 auto; padding:8px 12px; border-radius:10px; border:1px solid #CBD5E1; background:#F8FAFC; color:#334155; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap; }
      .sa-tab.active { background:#0F172A; color:#fff; border-color:#0F172A; }
      .sa-card { border:1px solid #E2E8F0; border-radius:12px; padding:12px; margin-bottom:9px; background:#fff; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; }
      .sa-btn { padding:6px 11px; border-radius:8px; border:none; font-size:12px; font-weight:700; cursor:pointer; }
      .sa-btn-ok { background:#059669; color:#fff; }
      .sa-btn-warn { background:#D97706; color:#fff; }
      .sa-btn-del { background:#DC2626; color:#fff; }
      .sa-btn-pri { background:#4F46E5; color:#fff; }
      .sa-btn-sec { background:#E2E8F0; color:#0F172A; }
      .sa-form { display:grid; grid-template-columns:repeat(auto-fit,minmax(165px,1fr)); gap:8px; background:#F8FAFC; padding:12px; border-radius:12px; border:1px solid #E2E8F0; margin-bottom:12px; }
      .sa-form input, .sa-form select { width:100%; padding:8px 10px; border:1px solid #CBD5E1; border-radius:8px; font-size:12.5px; box-sizing:border-box; }
      .sa-pill { font-size:11px; font-weight:800; padding:3px 8px; border-radius:999px; display:inline-block; }
      .sa-pill-pending, .sa-pill-pending_mtcn, .sa-pill-pending_ship { background:#FEF3C7; color:#92400E; }
      .sa-pill-approved, .sa-pill-active, .sa-pill-released, .sa-pill-in_delivery { background:#DCFCE7; color:#166534; }
      .sa-pill-rejected, .sa-pill-suspended, .sa-pill-dispute { background:#FEE2E2; color:#991B1B; }
    `;
    document.head.appendChild(st);
  }

  let activeTab = 'orders';

  function mountSuperAdmin() {
    const existing = document.getElementById('eqm-super-admin-r78');
    if (!isAdminRoute()) {
      if (existing) existing.style.display = 'none';
      return;
    }
    injectStyles();
    let root = existing;
    if (!root) {
      root = document.createElement('section');
      root.id = 'eqm-super-admin-r78';
      const host = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app') || document.body;
      host.insertBefore(root, host.firstChild);
    }
    root.style.display = '';
    if (root.dataset.saRendered === '1') return;
    root.dataset.saRendered = '1';
    render(root);
  }

  function render(root) {
    const sys = load(K_SYS, DEFAULT_SYS);
    const unlocked = sessionStorage.getItem('eqm_sa_unlocked_v76') === '1';

    if (!unlocked) {
      root.innerHTML = `
        <div style="max-width:420px;margin:18px auto;text-align:center;padding:22px;border:1px solid #E2E8F0;border-radius:16px;background:#F8FAFC;">
          <span class="sa-badge">🔒 ACCÈS SUPER ADMIN SÉCURISÉ</span>
          <h2 style="margin:10px 0 6px;font-size:20px;">Console Super Administrateur</h2>
          <p style="font-size:12.5px;color:#64748B;margin:0 0 14px;">Saisissez votre code PIN Super Admin pour contrôler les 5 Marketplaces, les admins, l'Escrow et la régie pub. <br><small>(Code initial : <strong>2026</strong> — modifiable dans l'onglet Système)</small></p>
          <form id="sa-pin-form" style="display:flex;gap:8px;justify-content:center;">
            <input id="sa-pin-inp" type="password" inputmode="numeric" placeholder="Code PIN" style="width:150px;padding:9px 12px;border:1.5px solid #CBD5E1;border-radius:10px;font-size:15px;text-align:center;font-weight:800;" required />
            <button type="submit" class="sa-btn sa-btn-pri" style="padding:9px 16px;">Déverrouiller</button>
          </form>
          <div id="sa-pin-err" style="color:#DC2626;font-size:12px;margin-top:8px;font-weight:700;"></div>
        </div>
      `;
      root.querySelector('#sa-pin-form').onsubmit = (e) => {
        e.preventDefault();
        const val = (root.querySelector('#sa-pin-inp').value || '').trim();
        if (val === String(sys.pin || '2026')) {
          sessionStorage.setItem('eqm_sa_unlocked_v76', '1');
          logAudit('Connexion Super Admin', 'Session déverrouillée par PIN');
          render(root);
        } else {
          root.querySelector('#sa-pin-err').textContent = 'Code PIN incorrect.';
        }
      };
      return;
    }

    const mods = load(K_MOD, DEFAULT_MOD);
    const orders = load(K_ORD, DEFAULT_ORDERS);
    const admins = load(K_ADM, DEFAULT_ADM);
    const mkts = load(K_MKT, DEFAULT_MKT);
    const partners = load(K_PRT, DEFAULT_PARTNERS);
    const ads = load(K_ADS, []);
    const subs = load(K_SUB, DEFAULT_SUB);
    const prods = load(K_PRO, []);
    const logs = load(K_LOG, []);

    const pendingMod = mods.filter(m => m.status === 'pending').length;
    const pendingOrd = orders.filter(o => o.status !== 'released').length;

    root.innerHTML = `
      <div class="sa-hdr">
        <div>
          <span class="sa-badge">👑 SUPER ADMIN R76 · ÉCOSYSTÈME COMPLET</span>
          <h2 style="margin:6px 0 2px;font-size:20px;font-weight:900;">Tour de Contrôle EQUIPMALL</h2>
          <div style="font-size:12.5px;color:#64748B;">Contrôle total · 5 Marketplaces · Escrow &amp; MTCN · Partenaires · Régie Pub · Copilote IA</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="sa-btn sa-btn-sec" id="sa-lock-btn">🔒 Verrouiller</button>
          <a href="/" class="sa-btn sa-btn-pri" style="text-decoration:none;">← Boutique</a>
        </div>
      </div>

      <div class="sa-kpis">
        <div class="sa-kpi"><b>${pendingOrd}</b><span>Commandes / Escrow</span></div>
        <div class="sa-kpi"><b>${pendingMod}</b><span>Validations KYC/LOI</span></div>
        <div class="sa-kpi"><b>${admins.filter(a=>a.active!==false).length}/${admins.length}</b><span>Admins actifs</span></div>
        <div class="sa-kpi"><b>${mkts.filter(m=>m.active).length}/5</b><span>Marketplaces</span></div>
        <div class="sa-kpi"><b>${partners.filter(p=>p.active).length}</b><span>Partenaires écosystème</span></div>
      </div>

      <div class="sa-tabs">
        <button class="sa-tab ${activeTab==='orders'?'active':''}" data-sa-tab="orders">🚚 Commandes &amp; Escrow (${orders.length})</button>
        <button class="sa-tab ${activeTab==='moderation'?'active':''}" data-sa-tab="moderation">✅ Validations (${pendingMod})</button>
        <button class="sa-tab ${activeTab==='admins'?'active':''}" data-sa-tab="admins">👥 Admins (${admins.length})</button>
        <button class="sa-tab ${activeTab==='marketplaces'?'active':''}" data-sa-tab="marketplaces">🏪 5 Marketplaces</button>
        <button class="sa-tab ${activeTab==='partners'?'active':''}" data-sa-tab="partners">🤝 Assurances · Banques · Tech</button>
        <button class="sa-tab ${activeTab==='ads'?'active':''}" data-sa-tab="ads">📢 Régie Pub &amp; Vidéo</button>
        <button class="sa-tab ${activeTab==='theme'?'active':''}" data-sa-tab="theme">🎨 Couleurs &amp; Thème</button>
        <button class="sa-tab ${activeTab==='subscriptions'?'active':''}" data-sa-tab="subscriptions">💳 Abonnements</button>
        <button class="sa-tab ${activeTab==='ai_products'?'active':''}" data-sa-tab="ai_products">🤖 Copilote IA &amp; Produits</button>
        <button class="sa-tab ${activeTab==='system'?'active':''}" data-sa-tab="system">⚙️ Délégation &amp; PIN</button>
        <button class="sa-tab ${activeTab==='audit'?'active':''}" data-sa-tab="audit">📜 Audit (${logs.length})</button>
      </div>

      <div id="sa-panel"></div>
    `;

    root.querySelector('#sa-lock-btn').onclick = () => {
      sessionStorage.removeItem('eqm_sa_unlocked_v76');
      render(root);
    };
    root.querySelectorAll('[data-sa-tab]').forEach(btn => {
      btn.onclick = () => { activeTab = btn.dataset.saTab; render(root); };
    });

    const panel = root.querySelector('#sa-panel');

    if (activeTab === 'orders') {
      panel.innerHTML = orders.map((o, i) => `
        <div class="sa-card">
          <div style="flex:1;min-width:230px;">
            <span class="sa-pill sa-pill-${o.status}">${o.status==='released'?'Escrow débloqué ✓':o.status==='dispute'?'Litige ouvert':o.status==='pending_mtcn'?'MTCN à vérifier':'En cours'}</span>
            <strong style="margin-left:6px;">${esc(o.id)} — ${esc(o.product)}</strong>
            <div style="font-size:12px;color:#64748B;margin-top:3px;">Client : ${esc(o.client)} · Flux : <strong>${esc(o.flow)}</strong> · ${Number(o.amount).toLocaleString('fr-FR')} FCFA</div>
            <div style="font-size:11.5px;color:#4F46E5;margin-top:2px;">Paiement : ${esc(o.payMethod)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${o.status === 'pending_mtcn' ? `<button class="sa-btn sa-btn-pri" data-ord-mtcn="${i}">✓ Valider MTCN</button>` : ''}
            <button class="sa-btn sa-btn-ok" data-ord-rel="${i}">QR Livré · Débloquer Escrow</button>
            <button class="sa-btn sa-btn-warn" data-ord-disp="${i}">Arbitrer Litige</button>
            <button class="sa-btn sa-btn-del" data-ord-del="${i}">Supprimer</button>
          </div>
        </div>
      `).join('');
      panel.querySelectorAll('[data-ord-mtcn]').forEach(b => b.onclick = () => { const i = +b.dataset.ordMtcn; orders[i].status = 'pending_ship'; orders[i].escrow = 'locked'; save(K_ORD, orders); logAudit('Validation MTCN', orders[i].id); render(root); });
      panel.querySelectorAll('[data-ord-rel]').forEach(b => b.onclick = () => { const i = +b.dataset.ordRel; orders[i].status = 'released'; orders[i].escrow = 'released'; save(K_ORD, orders); logAudit('Déblocage Escrow QR', orders[i].id); render(root); });
      panel.querySelectorAll('[data-ord-disp]').forEach(b => b.onclick = () => { const i = +b.dataset.ordDisp; orders[i].status = 'dispute'; save(K_ORD, orders); logAudit('Litige ouvert', orders[i].id); render(root); });
      panel.querySelectorAll('[data-ord-del]').forEach(b => b.onclick = () => { const i = +b.dataset.ordDel; const id = orders[i].id; orders.splice(i,1); save(K_ORD, orders); logAudit('Suppression Commande', id); render(root); });
    }

    else if (activeTab === 'moderation') {
      panel.innerHTML = mods.map((m, i) => `
        <div class="sa-card">
          <div style="min-width:220px;flex:1;">
            <span class="sa-pill sa-pill-${m.status}">${m.status==='pending'?'En attente':m.status==='approved'?'Validé':'Refusé'}</span>
            <strong style="margin-left:6px;">${esc(m.title)}</strong>
            <div style="font-size:12px;color:#64748B;margin-top:3px;">${esc(m.type)} · ${esc(m.country)} · <strong>${esc(m.amount)}</strong>${m.note ? ' · ' + esc(m.note) : ''}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="sa-btn sa-btn-ok" data-mod-ok="${i}">✓ Valider</button>
            <button class="sa-btn sa-btn-warn" data-mod-no="${i}">✕ Refuser</button>
            <button class="sa-btn sa-btn-del" data-mod-del="${i}">Supprimer</button>
          </div>
        </div>
      `).join('');
      panel.querySelectorAll('[data-mod-ok]').forEach(b => b.onclick = () => { const i = +b.dataset.modOk; mods[i].status = 'approved'; mods[i].note = 'Validé Super Admin'; save(K_MOD, mods); logAudit('Validation', mods[i].title); render(root); });
      panel.querySelectorAll('[data-mod-no]').forEach(b => b.onclick = () => { const i = +b.dataset.modNo; const r = prompt('Motif du refus :', 'Dossier incomplet') || 'Refusé'; mods[i].status = 'rejected'; mods[i].note = r; save(K_MOD, mods); logAudit('Refus', `${mods[i].title} (${r})`); render(root); });
      panel.querySelectorAll('[data-mod-del]').forEach(b => b.onclick = () => { const i = +b.dataset.modDel; const t = mods[i].title; mods.splice(i,1); save(K_MOD, mods); logAudit('Suppression Modération', t); render(root); });
    }

    else if (activeTab === 'admins') {
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-adm">
          <input name="name" placeholder="Nom complet" required />
          <input name="email" type="email" placeholder="Email" required />
          <select name="role"><option>Admin Pays</option><option>Modérateur Catalogue</option><option>Finance &amp; Escrow</option><option>Support &amp; Litiges</option><option>Super Admin</option></select>
          <input name="country" placeholder="Pays / Zone" value="Togo" required />
          <button type="submit" class="sa-btn sa-btn-pri">+ Ajouter Admin</button>
        </form>
        ${admins.map((a, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:210px;">
              <span class="sa-pill ${a.active!==false?'sa-pill-active':'sa-pill-suspended'}">${a.active!==false?'Actif':'Suspendu'}</span>
              <strong style="margin-left:6px;">${esc(a.name)}</strong> <span style="font-size:12px;color:#4F46E5;font-weight:700;">(${esc(a.role)})</span>
              <div style="font-size:12px;color:#64748B;">${esc(a.email)} · ${esc(a.country || 'Global')}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${a.protected || a.email === 'fondateur@horizonxpert.com'
                ? '<span style="font-size:11.5px;color:#4F46E5;font-weight:800;">🔒 Fondateur protégé</span>'
                : `<select data-adm-role="${i}" style="padding:5px;border-radius:8px;border:1px solid #CBD5E1;font-size:12px;">${['Admin Pays','Modérateur Catalogue','Finance & Escrow','Support & Litiges','Super Admin'].map(r=>`<option ${a.role===r?'selected':''}>${r}</option>`).join('')}</select>
                   <button class="sa-btn ${a.active!==false?'sa-btn-warn':'sa-btn-ok'}" data-adm-tog="${i}">${a.active!==false?'Suspendre':'Réactiver'}</button>
                   <button class="sa-btn sa-btn-del" data-adm-del="${i}">Supprimer</button>`}
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-adm').onsubmit = (e) => { e.preventDefault(); const fd = new FormData(e.target); admins.push({ name: fd.get('name').trim(), email: fd.get('email').trim(), role: fd.get('role'), country: fd.get('country').trim(), active: true, protected: false }); save(K_ADM, admins); logAudit('Ajout Admin', fd.get('name')); render(root); };
      panel.querySelectorAll('[data-adm-role]').forEach(s => s.onchange = () => { const i = +s.dataset.admRole; admins[i].role = s.value; save(K_ADM, admins); logAudit('Rôle Admin', `${admins[i].name} → ${s.value}`); render(root); });
      panel.querySelectorAll('[data-adm-tog]').forEach(b => b.onclick = () => { const i = +b.dataset.admTog; admins[i].active = !(admins[i].active !== false); save(K_ADM, admins); logAudit('Statut Admin', admins[i].name); render(root); });
      panel.querySelectorAll('[data-adm-del]').forEach(b => b.onclick = () => { const i = +b.dataset.admDel; const n = admins[i].name; admins.splice(i,1); save(K_ADM, admins); logAudit('Suppression Admin', n); render(root); });
    }

    else if (activeTab === 'marketplaces') {
      panel.innerHTML = mkts.map((m, i) => `
        <div class="sa-card">
          <div style="flex:1;min-width:220px;">
            <span class="sa-pill ${m.active?'sa-pill-active':'sa-pill-suspended'}">${m.active?'Active':'En pause'}</span>
            <strong style="margin-left:6px;">${esc(m.name)}</strong>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12px;">
              <label>Comm. % <input type="number" step="0.5" value="${m.commission}" data-mk-comm="${i}" style="width:62px;padding:4px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
              <label>Escrow % <input type="number" step="0.5" value="${m.escrow}" data-mk-esc="${i}" style="width:62px;padding:4px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
              <label>Autocar % <input type="number" step="1" value="${m.autocar}" data-mk-auto="${i}" style="width:62px;padding:4px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="sa-btn sa-btn-pri" data-mk-save="${i}">Enregistrer</button>
            <button class="sa-btn ${m.active?'sa-btn-warn':'sa-btn-ok'}" data-mk-tog="${i}">${m.active?'Pause':'Activer'}</button>
          </div>
        </div>
      `).join('');
      panel.querySelectorAll('[data-mk-save]').forEach(b => b.onclick = () => { const i = +b.dataset.mkSave; mkts[i].commission = +panel.querySelector(`[data-mk-comm="${i}"]`).value; mkts[i].escrow = +panel.querySelector(`[data-mk-esc="${i}"]`).value; mkts[i].autocar = +panel.querySelector(`[data-mk-auto="${i}"]`).value; save(K_MKT, mkts); logAudit('Tarifs Marketplace', mkts[i].name); render(root); });
      panel.querySelectorAll('[data-mk-tog]').forEach(b => b.onclick = () => { const i = +b.dataset.mkTog; mkts[i].active = !mkts[i].active; save(K_MKT, mkts); logAudit('Statut Marketplace', mkts[i].name); render(root); });
    }

    else if (activeTab === 'partners') {
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-prt">
          <select name="type"><option>Assurance</option><option>Banque / Financement</option><option>Technicien Certifié</option><option>Transporteur / Autocar</option></select>
          <input name="name" placeholder="Nom du partenaire" required />
          <input name="country" placeholder="Pays / Zone" value="Togo" required />
          <input name="rate" placeholder="Tarif / Commission (ex: 1.5 %)" required />
          <button type="submit" class="sa-btn sa-btn-pri">+ Ajouter Partenaire</button>
        </form>
        ${partners.map((pt, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:210px;">
              <span class="sa-pill ${pt.active?'sa-pill-active':'sa-pill-suspended'}">${esc(pt.type)}</span>
              <strong style="margin-left:6px;">${esc(pt.name)}</strong>
              <div style="font-size:12px;color:#64748B;">${esc(pt.country)} · <strong>${esc(pt.rate)}</strong></div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn ${pt.active?'sa-btn-warn':'sa-btn-ok'}" data-pt-tog="${i}">${pt.active?'Pause':'Activer'}</button>
              <button class="sa-btn sa-btn-del" data-pt-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-prt').onsubmit = (e) => { e.preventDefault(); const fd = new FormData(e.target); partners.push({ id: 'PRT-' + Date.now(), type: fd.get('type'), name: fd.get('name').trim(), country: fd.get('country').trim(), rate: fd.get('rate').trim(), active: true }); save(K_PRT, partners); logAudit('Ajout Partenaire', fd.get('name')); render(root); };
      panel.querySelectorAll('[data-pt-tog]').forEach(b => b.onclick = () => { const i = +b.dataset.ptTog; partners[i].active = !partners[i].active; save(K_PRT, partners); render(root); });
      panel.querySelectorAll('[data-pt-del]').forEach(b => b.onclick = () => { const i = +b.dataset.ptDel; const n = partners[i].name; partners.splice(i,1); save(K_PRT, partners); logAudit('Suppression Partenaire', n); render(root); });
    }

    else if (activeTab === 'ads') {
      const eng = window.EQM_R76_ENGINE || { K_SLOTS: 'eqm_r76_ad_slots', DEFAULT_SLOTS: [] };
      const slots = load(eng.K_SLOTS, eng.DEFAULT_SLOTS);
      const zoneLabels = { top: 'Haut · Billboard', body: 'Corps · Entre sections', left: 'Latéral Gauche · Vertical', right: 'Latéral Droit · Vertical', bottom: 'Bas · Avant footer' };
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-slot">
          <select name="zone">
            <option value="top">Position : Haut · Billboard</option>
            <option value="body">Position : Corps · Entre sections</option>
            <option value="left">Position : Latéral Gauche (Vertical)</option>
            <option value="right">Position : Latéral Droit (Vertical)</option>
            <option value="bottom">Position : Bas · Avant footer</option>
          </select>
          <select name="mediaType">
            <option value="image">Format : Image HD / Visuel</option>
            <option value="video">Format : Vidéo (MP4 / YouTube)</option>
          </select>
          <input name="title" placeholder="Titre publicitaire" required />
          <input name="desc" placeholder="Description courte" required />
          <input name="mediaUrl" placeholder="URL Image HD ou Vidéo MP4 / YouTube" />
          <input name="mediaFile" type="file" accept="image/*" title="Ou importer une image depuis votre appareil" />
          <input name="url" placeholder="Lien cible (ex: #/catalog)" value="#/catalog" />
          <button type="submit" class="sa-btn sa-btn-pri">+ Créer Emplacement</button>
        </form>
        ${slots.map((s, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:220px;">
              <span class="sa-pill ${s.active!==false?'sa-pill-active':'sa-pill-suspended'}">${zoneLabels[s.zone] || s.zone} · ${s.mediaType==='video'?'🎬 Vidéo':'🖼️ Image'}</span>
              <strong style="margin-left:6px;">${esc(s.title)}</strong>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">${esc(s.desc)}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="sa-btn sa-btn-sec" data-sl-media="${i}">Remplacer Image/Vidéo</button>
              <button class="sa-btn ${s.active!==false?'sa-btn-warn':'sa-btn-ok'}" data-sl-tog="${i}">${s.active!==false?'Pause':'Activer'}</button>
              <button class="sa-btn sa-btn-del" data-sl-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-slot').onsubmit = (e) => {
        e.preventDefault();
        const f = e.target;
        const fd = new FormData(f);
        const pushSlot = (mediaDataUrl) => {
          slots.unshift({
            id: 'slot-' + Date.now(), zone: fd.get('zone'), mediaType: fd.get('mediaType'), active: true,
            badge: 'SPONSORISÉ · EQUIPMALL', title: fd.get('title').trim(), desc: fd.get('desc').trim(),
            cta: 'Découvrir →', url: fd.get('url').trim() || '#/catalog',
            mediaUrl: mediaDataUrl || fd.get('mediaUrl').trim() || '/assets/ad-container-freight.jpg?v=76'
          });
          save(eng.K_SLOTS, slots); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); logAudit('Emplacement Pub créé', fd.get('title')); render(root);
        };
        const fileInp = f.querySelector('input[name="mediaFile"]');
        if (fileInp && fileInp.files && fileInp.files[0]) {
          const reader = new FileReader();
          reader.onload = () => pushSlot(reader.result);
          reader.readAsDataURL(fileInp.files[0]);
        } else pushSlot('');
      };
      panel.querySelectorAll('[data-sl-media]').forEach(b => b.onclick = () => {
        const i = +b.dataset.slMedia;
        const nu = prompt('Collez la nouvelle URL d’image HD, de vidéo MP4 ou YouTube :', slots[i].mediaUrl || '');
        if (nu !== null) { slots[i].mediaUrl = nu.trim(); save(eng.K_SLOTS, slots); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); logAudit('Visuel Pub remplacé', slots[i].title); render(root); }
      });
      panel.querySelectorAll('[data-sl-tog]').forEach(b => b.onclick = () => { const i = +b.dataset.slTog; slots[i].active = !(slots[i].active !== false); save(eng.K_SLOTS, slots); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); render(root); });
      panel.querySelectorAll('[data-sl-del]').forEach(b => b.onclick = () => { const i = +b.dataset.slDel; const t = slots[i].title; slots.splice(i,1); save(eng.K_SLOTS, slots); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); logAudit('Emplacement Pub supprimé', t); render(root); });
    }

    else if (activeTab === 'theme') {
      const eng = window.EQM_R76_ENGINE || { K_THEME: 'eqm_r76_theme_palette', THEME_PRESETS: {} };
      const cur = load(eng.K_THEME, { primary: '#4F46E5', accent: '#F59E0B', dark: '#0F172A' });
      panel.innerHTML = `
        <h4 style="margin:0 0 8px;">Palettes professionnelles en 1 clic</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          ${Object.entries(eng.THEME_PRESETS || {}).map(([k, v]) => `
            <button type="button" class="sa-btn sa-btn-sec" data-th-preset="${k}" style="display:flex;align-items:center;gap:6px;border:1px solid #CBD5E1;background:#fff;">
              <span style="width:14px;height:14px;border-radius:50%;background:${v.primary};display:inline-block;"></span>
              <span style="width:14px;height:14px;border-radius:50%;background:${v.accent};display:inline-block;"></span>
              ${esc(v.name)}
            </button>
          `).join('')}
        </div>
        <div class="sa-card" style="flex-direction:column;align-items:stretch;">
          <strong style="margin-bottom:8px;">Personnalisation libre des couleurs du portail</strong>
          <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:12.5px;">
            <label>Primaire <input type="color" id="th-c-pri" value="${cur.primary}" /></label>
            <label>Accent / Boutons Pub <input type="color" id="th-c-acc" value="${cur.accent}" /></label>
            <label>En-tête &amp; Footer <input type="color" id="th-c-drk" value="${cur.dark}" /></label>
            <button type="button" class="sa-btn sa-btn-pri" id="th-save-btn">🎨 Appliquer sur tout le site</button>
          </div>
        </div>
      `;
      panel.querySelectorAll('[data-th-preset]').forEach(b => b.onclick = () => {
        const p = eng.THEME_PRESETS[b.dataset.thPreset];
        if (!p) return;
        save(eng.K_THEME, p); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); logAudit('Palette Couleurs', p.name); render(root);
      });
      panel.querySelector('#th-save-btn').onclick = () => {
        const next = { name: 'Personnalisée', primary: panel.querySelector('#th-c-pri').value, accent: panel.querySelector('#th-c-acc').value, dark: panel.querySelector('#th-c-drk').value };
        save(eng.K_THEME, next); window.dispatchEvent(new CustomEvent('eqm:r76-refresh')); logAudit('Palette Personnalisée', `${next.primary} / ${next.accent}`); render(root);
      };
    }

    else if (activeTab === 'subscriptions') {
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-plan">
          <input name="name" placeholder="Nouveau plan" required />
          <input name="price" type="number" min="0" placeholder="Tarif FCFA/mois" required />
          <input name="perks" placeholder="Avantages" required />
          <button type="submit" class="sa-btn sa-btn-pri">+ Créer Plan</button>
        </form>
        ${(subs.plans || []).map((pl, i) => `
          <div class="sa-card">
            <div style="flex:1;"><strong>${esc(pl.name)}</strong> — <strong style="color:#4F46E5;">${Number(pl.price).toLocaleString('fr-FR')} FCFA/mois</strong><div style="font-size:12px;color:#64748B;">${esc(pl.perks)}</div></div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-sec" data-pl-edit="${i}">Tarif</button>
              <button class="sa-btn sa-btn-del" data-pl-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
        <h4 style="margin:14px 0 8px;">Abonnés actifs</h4>
        ${(subs.members || []).map((mb, i) => `
          <div class="sa-card">
            <div style="flex:1;"><span class="sa-pill sa-pill-${mb.status}">${mb.status}</span> <strong style="margin-left:6px;">${esc(mb.org)}</strong> — ${esc(mb.plan)}</div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-ok" data-mb-ok="${i}">Activer</button>
              <button class="sa-btn sa-btn-warn" data-mb-sus="${i}">Suspendre</button>
              <button class="sa-btn sa-btn-del" data-mb-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-plan').onsubmit = (e) => { e.preventDefault(); const fd = new FormData(e.target); subs.plans.push({ id:'PL-'+Date.now(), name:fd.get('name').trim(), price:+fd.get('price')||0, period:'mois', active:true, perks:fd.get('perks').trim() }); save(K_SUB, subs); render(root); };
      panel.querySelectorAll('[data-pl-edit]').forEach(b => b.onclick = () => { const i=+b.dataset.plEdit; const np=prompt('Nouveau tarif FCFA :', String(subs.plans[i].price)); if(np!==null&&!isNaN(+np)){ subs.plans[i].price=+np; save(K_SUB,subs); render(root); } });
      panel.querySelectorAll('[data-pl-del]').forEach(b => b.onclick = () => { subs.plans.splice(+b.dataset.plDel,1); save(K_SUB,subs); render(root); });
      panel.querySelectorAll('[data-mb-ok]').forEach(b => b.onclick = () => { subs.members[+b.dataset.mbOk].status='active'; save(K_SUB,subs); render(root); });
      panel.querySelectorAll('[data-mb-sus]').forEach(b => b.onclick = () => { subs.members[+b.dataset.mbSus].status='suspended'; save(K_SUB,subs); render(root); });
      panel.querySelectorAll('[data-mb-del]').forEach(b => b.onclick = () => { subs.members.splice(+b.dataset.mbDel,1); save(K_SUB,subs); render(root); });
    }

    else if (activeTab === 'ai_products') {
      panel.innerHTML = `
        <div class="sa-card" style="background:#EEF2FF;border-color:#C7D2FE;flex-direction:column;align-items:stretch;">
          <strong style="color:#3730A3;">🤖 Copilote IA Commercial &amp; Anti-Fraude</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <input id="ai-raw-inp" placeholder="Collez un titre brut WhatsApp (ex: Frigo Sharp 2 portes 275000 Lomé)" style="flex:1;min-width:220px;padding:8px 10px;border:1px solid #A5B4FC;border-radius:8px;" />
            <button type="button" class="sa-btn sa-btn-pri" id="ai-gen-btn">✨ Générer fiche optimisée</button>
          </div>
          <div id="ai-gen-out" style="margin-top:8px;font-size:12.5px;color:#1E293B;"></div>
        </div>
        <div class="sa-card" style="background:#F8FAFC;border-color:#CBD5E1;flex-direction:column;align-items:stretch;">
          <strong style="color:#0F172A;">📸 Studio Galeries Multi-Photos Produits (Dimensions Commerciales Uniformes + Zoom HD)</strong>
          <div style="font-size:12px;color:#475569;margin:4px 0 8px;">Sélectionnez n’importe quel produit du catalogue pour lui ajouter plusieurs photos (angles, détails, emballage) depuis votre téléphone/PC ou par URL.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="sa-gal-search" placeholder="Rechercher un produit (ex: Roch, Sharp, Solaire...)" style="flex:1;min-width:190px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;font-size:12.5px;" />
            <select id="sa-gal-select" style="flex:1.4;min-width:220px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;font-size:12.5px;"></select>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px;">
            <label class="sa-btn sa-btn-pri" style="cursor:pointer;">
              📁 Importer photos (multiple)
              <input type="file" id="sa-gal-files" accept="image/*" multiple style="display:none;" />
            </label>
            <input id="sa-gal-url" placeholder="Ou coller une URL d’image https://..." style="flex:1;min-width:180px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;font-size:12px;" />
            <button type="button" class="sa-btn sa-btn-ok" id="sa-gal-add-url">+ Ajouter URL</button>
          </div>
          <div id="sa-gal-thumbs" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;"></div>
        </div>
        <form class="sa-form" id="sa-add-prod">
          <input name="title" id="sa-pr-title" placeholder="Titre du produit" required />
          <input name="price" id="sa-pr-price" type="number" min="0" placeholder="Prix (FCFA)" required />
          <input name="country" id="sa-pr-country" placeholder="Pays" value="Togo" required />
          <button type="submit" class="sa-btn sa-btn-ok">+ Publier</button>
        </form>
        ${prods.map((p, i) => `
          <div class="sa-card">
            <div style="flex:1;"><strong>${esc(p.title)}</strong> — ${esc(p.country || 'Togo')} · <strong style="color:#4F46E5;">${Number(p.price||0).toLocaleString('fr-FR')} FCFA</strong></div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-sec" data-pr-edit="${i}">Prix</button>
              <button class="sa-btn sa-btn-del" data-pr-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#ai-gen-btn').onclick = () => {
        const raw = (panel.querySelector('#ai-raw-inp').value || '').trim();
        if (!raw) return;
        const mPrice = raw.match(/(\d[\d\s.]{3,})/);
        const priceNum = mPrice ? Number(mPrice[1].replace(/[^\d]/g, '')) : 0;
        const cleanTitle = raw.replace(/(\d[\d\s.]{3,})/, '').replace(/fcfa|xof/gi, '').trim();
        const sector = /clim|split/i.test(raw) ? 'Climatisation & Froid' : /frigo|congél|congel/i.test(raw) ? 'Froid & Électroménager' : /solaire|batt|groupe/i.test(raw) ? 'Énergie & Solaire' : 'Équipements Pro';
        panel.querySelector('#sa-pr-title').value = `${cleanTitle} — Certifié EQUIPMALL`;
        if (priceNum > 0) panel.querySelector('#sa-pr-price').value = priceNum;
        panel.querySelector('#ai-gen-out').innerHTML = `✅ <strong>Secteur détecté :</strong> ${sector} · <strong>Contrôle anti-fraude :</strong> ${priceNum > 0 && priceNum < 2000 ? '⚠️ Prix anormalement bas à vérifier' : 'Tarif cohérent ✓'} · Pré-rempli dans le formulaire ci-dessous.`;
      };
      panel.querySelector('#sa-add-prod').onsubmit = (e) => { e.preventDefault(); const fd = new FormData(e.target); prods.unshift({ id:'PRD-'+Date.now(), title:fd.get('title').trim(), price:+fd.get('price')||0, country:fd.get('country').trim(), marketplace:'Marketplace Produits', moq:1 }); save(K_PRO, prods); logAudit('Publication Produit', fd.get('title')); render(root); };
      panel.querySelectorAll('[data-pr-edit]').forEach(b => b.onclick = () => { const i=+b.dataset.prEdit; const np=prompt('Nouveau prix FCFA :', String(prods[i].price||0)); if(np!==null&&!isNaN(+np)){ prods[i].price=+np; save(K_PRO,prods); render(root); } });
      panel.querySelectorAll('[data-pr-del]').forEach(b => b.onclick = () => { prods.splice(+b.dataset.prDel,1); save(K_PRO,prods); render(root); });
      /* R78 Multi-Photo Gallery Manager wiring */
      const galSearch = panel.querySelector('#sa-gal-search');
      const galSel = panel.querySelector('#sa-gal-select');
      const galThumbs = panel.querySelector('#sa-gal-thumbs');
      const allCatProds = (window.EQM_REGIONAL && typeof window.EQM_REGIONAL.getCountryProducts === 'function')
        ? window.EQM_REGIONAL.getCountryProducts('ALL') : [];
      function populateGalSelect(q) {
        const ql = (q || '').trim().toLowerCase();
        const list = allCatProds.filter(x => !ql || String(x.title || '').toLowerCase().includes(ql)).slice(0, 80);
        galSel.innerHTML = list.length
          ? list.map(x => `<option value="${esc(window.EQM_GALLERIES ? window.EQM_GALLERIES.getProductKey(x) : x.id)}">${esc(x.title)} (${esc(x.country || 'TG')})</option>`).join('')
          : '<option value="">Aucun produit trouvé</option>';
        renderGalThumbs();
      }
      function renderGalThumbs() {
        const key = galSel.value;
        if (!key || !window.EQM_GALLERIES) { galThumbs.innerHTML = ''; return; }
        const prod = allCatProds.find(x => window.EQM_GALLERIES.getProductKey(x) === key);
        const imgs = prod ? window.EQM_GALLERIES.getPhotos(prod) : [];
        galThumbs.innerHTML = imgs.length ? imgs.map((u, idx) => `
          <div style="width:92px;border:1px solid ${idx===0?'#4F46E5':'#E2E8F0'};border-radius:10px;padding:6px;background:#fff;text-align:center;">
            <img src="${esc(u)}" style="width:76px;height:58px;object-fit:contain;display:block;margin:0 auto 5px;background:#F8FAFC;border-radius:6px;" />
            <div style="display:flex;gap:4px;justify-content:center;">
              <button type="button" class="sa-btn sa-btn-sec" data-g-pri="${esc(u)}" style="padding:2px 5px;font-size:10px;" title="Définir comme photo principale">${idx===0?'★':'☆'}</button>
              <button type="button" class="sa-btn sa-btn-del" data-g-del="${esc(u)}" style="padding:2px 5px;font-size:10px;" title="Retirer">✕</button>
            </div>
          </div>
        `).join('') : '<span style="font-size:12px;color:#64748B;">Aucune photo personnalisée pour ce produit.</span>';
        galThumbs.querySelectorAll('[data-g-pri]').forEach(b => b.onclick = () => {
          window.EQM_GALLERIES.setPrimary(key, b.dataset.gPri); renderGalThumbs();
        });
        galThumbs.querySelectorAll('[data-g-del]').forEach(b => b.onclick = () => {
          window.EQM_GALLERIES.removePhoto(key, b.dataset.gDel); renderGalThumbs();
        });
      }
      if (galSearch && galSel) {
        populateGalSelect('');
        galSearch.oninput = () => populateGalSelect(galSearch.value);
        galSel.onchange = renderGalThumbs;
        panel.querySelector('#sa-gal-files').onchange = async (ev) => {
          const key = galSel.value;
          const files = Array.from(ev.target.files || []);
          if (!key || !files.length || !window.EQM_GALLERIES) return;
          const out = [];
          for (const f of files) { try { out.push(await window.EQM_GALLERIES.compressImageFile(f)); } catch (_) {} }
          if (out.length) {
            window.EQM_GALLERIES.addPhotos(key, out);
            logAudit('Galerie Multi-Photos', `${out.length} photo(s) ajoutée(s)`);
            renderGalThumbs();
          }
        };
        panel.querySelector('#sa-gal-add-url').onclick = () => {
          const key = galSel.value;
          const u = (panel.querySelector('#sa-gal-url').value || '').trim();
          if (!key || !u || !window.EQM_GALLERIES) return;
          window.EQM_GALLERIES.addPhotos(key, [u]);
          panel.querySelector('#sa-gal-url').value = '';
          logAudit('Galerie Multi-Photos URL', u);
          renderGalThumbs();
        };
      }
    }

    else if (activeTab === 'system') {
      panel.innerHTML = `
        <div class="sa-card" style="flex-direction:column;align-items:stretch;">
          <strong style="margin-bottom:6px;">⚙️ Sécurité Super Admin, Délégation &amp; Politique Globale</strong>
          <label style="font-size:12.5px;margin:4px 0;"><input type="checkbox" id="sa-sys-ov" ${sys.superOverride?'checked':''}/> <strong>Veto absolu Super Admin</strong> (contrôle total sur toutes les actions déléguées)</label>
          <label style="font-size:12.5px;margin:4px 0;"><input type="checkbox" id="sa-sys-del" ${sys.requireSuperApprovalForDelete?'checked':''}/> Approbation Super Admin requise avant suppression par un sous-admin</label>
          <label style="font-size:12.5px;margin:4px 0;"><input type="checkbox" id="sa-sys-cod" ${sys.allowCodCapitalOnly?'checked':''}/> Paiement à la livraison (COD) strictement limité aux capitales</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;align-items:center;">
            <label>Code PIN Super Admin <input id="sa-sys-pin" type="text" value="${esc(sys.pin || '2026')}" style="width:90px;padding:5px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
            <label>Autocar hors capitale (%) <input id="sa-sys-auto" type="number" value="${sys.nonCapitalAutocarPct}" style="width:65px;padding:5px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
            <label>Mode PSP <select id="sa-sys-psp" style="padding:5px;border:1px solid #CBD5E1;border-radius:6px;"><option value="sandbox" ${sys.fedapayMode==='sandbox'?'selected':''}>Sandbox</option><option value="live" ${sys.fedapayMode==='live'?'selected':''}>Production Live</option></select></label>
            <button type="button" class="sa-btn sa-btn-pri" id="sa-sys-save">💾 Enregistrer</button>
          </div>
        </div>
      `;
      panel.querySelector('#sa-sys-save').onclick = () => {
        const next = {
          pin: (panel.querySelector('#sa-sys-pin').value || '2026').trim(),
          superOverride: panel.querySelector('#sa-sys-ov').checked,
          requireSuperApprovalForDelete: panel.querySelector('#sa-sys-del').checked,
          allowCodCapitalOnly: panel.querySelector('#sa-sys-cod').checked,
          nonCapitalAutocarPct: +panel.querySelector('#sa-sys-auto').value || 10,
          fedapayMode: panel.querySelector('#sa-sys-psp').value
        };
        save(K_SYS, next); logAudit('Politique Globale & PIN', `Autocar=${next.nonCapitalAutocarPct}%, PSP=${next.fedapayMode}`); render(root);
      };
    }

    else if (activeTab === 'audit') {
      panel.innerHTML = `<div style="text-align:right;margin-bottom:8px;"><button class="sa-btn sa-btn-sec" id="sa-exp-log">⬇️ Exporter JSON</button></div>` +
        logs.map(l => `<div class="sa-card" style="padding:8px 12px;"><div><strong>${esc(l.action)}</strong> — ${esc(l.detail)}</div><div style="font-size:11.5px;color:#64748B;">${esc(l.ts)}</div></div>`).join('');
      panel.querySelector('#sa-exp-log').onclick = () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(logs,null,2)],{type:'application/json'})); a.download='equipmall-audit-r75.json'; a.click();
      };
    }
  }

  function init() {
    mountSuperAdmin();
    window.addEventListener('hashchange', () => setTimeout(mountSuperAdmin, 80));
    setTimeout(mountSuperAdmin, 450);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
