/* EQUIPMALL R74 — Super Admin Control Center (#/admin)
 * - Validations & Modération (Valider / Refuser avec motif / Supprimer)
 * - Contrôle des Administrateurs (Ajouter, Changer rôle RBAC, Suspendre/Réactiver, Supprimer)
 * - Pilotage des 5 Marketplaces & Tarifs (Activer/Désactiver, Commission %, Escrow %, Autocar %)
 * - Gestion des Abonnements & Plans (Créer, Modifier tarif, Activer/Suspendre, Supprimer)
 * - Gestion rapide des Produits publiés (Modifier prix/statut, Supprimer)
 * - Journal d'Audit Super Admin horodaté + Export JSON
 */
(function () {
  'use strict';

  const K_MOD = 'eqm_sa_moderation_v72';
  const K_ADM = 'eqm_multi_admins_v48';
  const K_MKT = 'eqm_sa_marketplaces_v72';
  const K_SUB = 'eqm_sa_subscriptions_v72';
  const K_PRO = 'eqm_admin_products_v48';
  const K_LOG = 'eqm_sa_audit_v72';

  const DEFAULT_MOD = [
    { id: 'MOD-101', type: 'Fournisseur KYC', title: 'Éts. Togo Froid & Clim SARL (Lomé)', country: 'Togo', amount: 'KYC Niveau 2', status: 'pending', note: '' },
    { id: 'MOD-102', type: 'Produit Vendeur', title: 'Groupe Électrogène Diesel 30 kVA Insonorisé', country: 'Sénégal', amount: '4 850 000 FCFA', status: 'pending', note: '' },
    { id: 'MOD-103', type: 'LOI Import', title: 'Ligne Boulangerie Rotative 16 Plateaux (Turquie → Cotonou)', country: 'Bénin', amount: '12 400 000 FCFA', status: 'pending', note: '' },
    { id: 'MOD-104', type: 'Campagne Pub IAB', title: 'Bannière Promo Solaire Hybride 10 kVA', country: 'Mali', amount: '150 000 FCFA / mois', status: 'approved', note: 'Conforme' }
  ];

  const DEFAULT_ADM = [
    { name: 'Séfa Kossi ATTAH', email: 'fondateur@horizonxpert.com', role: 'Super Admin', country: 'Tous (Global)', active: true, protected: true },
    { name: 'Admin Pays Togo', email: 'togo@equipmall.com', role: 'Admin Pays', country: 'Togo', active: true, protected: false },
    { name: 'Modérateur Sénégal', email: 'senegal@equipmall.com', role: 'Modérateur Catalogue', country: 'Sénégal', active: true, protected: false },
    { name: 'Contrôleur Finance & Escrow', email: 'finance@equipmall.com', role: 'Finance & Escrow', country: 'UEMOA / CEDEAO', active: true, protected: false }
  ];

  const DEFAULT_MKT = [
    { id: 'MKT-1', name: 'Équipements & Machines (B2B/B2C)', active: true, commission: 8, escrow: 2.5, autocar: 10 },
    { id: 'MKT-2', name: 'Matériaux, Mobilier & Intrants', active: true, commission: 7, escrow: 2.0, autocar: 10 },
    { id: 'MKT-3', name: 'Commerce International & Import Sourcing', active: true, commission: 6, escrow: 2.5, autocar: 12 },
    { id: 'MKT-4', name: 'Services, Techniciens & Installation', active: true, commission: 12, escrow: 2.0, autocar: 0 },
    { id: 'MKT-5', name: 'FinTech, Assurances, Financement & B2G', active: true, commission: 5, escrow: 1.5, autocar: 0 }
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
      { id: 'SUB-03', org: 'Ezone Retails (Dakar)', plan: 'Pro Import & Multi-Pays', status: 'active', renew: '2027-02-01' },
      { id: 'SUB-04', org: 'Cotonou Agro-Machines', plan: 'Business Distributeur', status: 'pending', renew: 'En attente paiement' }
    ]
  };

  function load(k, fb) {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) return JSON.parse(JSON.stringify(fb));
      const parsed = JSON.parse(raw);
      return parsed != null ? parsed : JSON.parse(JSON.stringify(fb));
    } catch (e) { return JSON.parse(JSON.stringify(fb)); }
  }
  function save(k, val) {
    try { localStorage.setItem(k, JSON.stringify(val)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function logAudit(action, detail) {
    const logs = load(K_LOG, []);
    logs.unshift({ ts: new Date().toLocaleString('fr-FR'), actor: 'Super Admin', action, detail });
    save(K_LOG, logs.slice(0, 100));
  }
  function isAdminRoute() {
    const h = String(location.hash || '').toLowerCase();
    return h.startsWith('#/admin');
  }

  function injectStyles() {
    if (document.getElementById('eqm-sa-r74-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-sa-r74-css';
    st.textContent = `
      #eqm-super-admin-r74 {
        max-width: 1220px; margin: 16px auto 24px; padding: 18px;
        background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 18px;
        box-shadow: 0 10px 30px rgba(15, 23, 42, .06); font-family: system-ui, -apple-system, sans-serif;
        color: #0F172A; box-sizing: border-box;
      }
      .sa-hdr { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; border-bottom:1px solid #E2E8F0; padding-bottom:12px; margin-bottom:14px; }
      .sa-badge { display:inline-block; background:#4F46E5; color:#fff; font-size:11px; font-weight:800; padding:3px 10px; border-radius:999px; letter-spacing:.04em; }
      .sa-kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:10px; margin-bottom:14px; }
      .sa-kpi { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:10px 12px; }
      .sa-kpi b { display:block; font-size:20px; color:#0F172A; }
      .sa-kpi span { font-size:11.5px; color:#64748B; font-weight:600; }
      .sa-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px; }
      .sa-tab { padding:8px 13px; border-radius:10px; border:1px solid #CBD5E1; background:#F8FAFC; color:#334155; font-size:12.5px; font-weight:700; cursor:pointer; }
      .sa-tab.active { background:#0F172A; color:#fff; border-color:#0F172A; }
      .sa-card { border:1px solid #E2E8F0; border-radius:12px; padding:12px; margin-bottom:10px; background:#fff; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; }
      .sa-btn { padding:6px 11px; border-radius:8px; border:none; font-size:12px; font-weight:700; cursor:pointer; }
      .sa-btn-ok { background:#059669; color:#fff; }
      .sa-btn-warn { background:#D97706; color:#fff; }
      .sa-btn-del { background:#DC2626; color:#fff; }
      .sa-btn-pri { background:#4F46E5; color:#fff; }
      .sa-btn-sec { background:#E2E8F0; color:#0F172A; }
      .sa-form { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:8px; background:#F8FAFC; padding:12px; border-radius:12px; border:1px solid #E2E8F0; margin-bottom:12px; }
      .sa-form input, .sa-form select { width:100%; padding:8px 10px; border:1px solid #CBD5E1; border-radius:8px; font-size:12.5px; box-sizing:border-box; }
      .sa-pill { font-size:11px; font-weight:800; padding:3px 8px; border-radius:999px; display:inline-block; }
      .sa-pill-pending { background:#FEF3C7; color:#92400E; }
      .sa-pill-approved, .sa-pill-active { background:#DCFCE7; color:#166534; }
      .sa-pill-rejected, .sa-pill-suspended { background:#FEE2E2; color:#991B1B; }
    `;
    document.head.appendChild(st);
  }

  let activeTab = 'moderation';

  function mountSuperAdmin() {
    const existing = document.getElementById('eqm-super-admin-r74');
    if (!isAdminRoute()) {
      if (existing) existing.style.display = 'none';
      return;
    }
    injectStyles();
    let root = existing;
    if (!root) {
      root = document.createElement('section');
      root.id = 'eqm-super-admin-r74';
      const host = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app') || document.body;
      host.insertBefore(root, host.firstChild);
    }
    root.style.display = '';
    if (root.dataset.saRendered === '1') return;
    root.dataset.saRendered = '1';
    render(root);
  }

  function render(root) {
    const mods = load(K_MOD, DEFAULT_MOD);
    const admins = load(K_ADM, DEFAULT_ADM);
    const mkts = load(K_MKT, DEFAULT_MKT);
    const subs = load(K_SUB, DEFAULT_SUB);
    const prods = load(K_PRO, []);
    const logs = load(K_LOG, []);

    const pendingCount = mods.filter(m => m.status === 'pending').length;
    const activeAdmins = admins.filter(a => a.active !== false).length;
    const activeMkts = mkts.filter(m => m.active).length;
    const activeSubs = (subs.members || []).filter(s => s.status === 'active').length;

    root.innerHTML = `
      <div class="sa-hdr">
        <div>
          <span class="sa-badge">👑 SUPER ADMIN · CONTRÔLE TOTAL EQUIPMALL</span>
          <h2 style="margin:6px 0 2px;font-size:20px;font-weight:900;">Console Super Administrateur</h2>
          <div style="font-size:12.5px;color:#64748B;">Validez, refusez, modifiez ou supprimez — contrôlez les administrateurs, les 5 Marketplaces et les abonnements.</div>
        </div>
        <a href="/" class="sa-btn sa-btn-sec" style="text-decoration:none;">← Retour Boutique</a>
      </div>

      <div class="sa-kpis">
        <div class="sa-kpi"><b>${pendingCount}</b><span>Demandes à valider</span></div>
        <div class="sa-kpi"><b>${activeAdmins} / ${admins.length}</b><span>Admins actifs</span></div>
        <div class="sa-kpi"><b>${activeMkts} / ${mkts.length}</b><span>Marketplaces actives</span></div>
        <div class="sa-kpi"><b>${activeSubs}</b><span>Abonnements actifs</span></div>
      </div>

      <div class="sa-tabs">
        <button class="sa-tab ${activeTab==='moderation'?'active':''}" data-sa-tab="moderation">✅ Validations (${pendingCount})</button>
        <button class="sa-tab ${activeTab==='admins'?'active':''}" data-sa-tab="admins">👥 Administrateurs (${admins.length})</button>
        <button class="sa-tab ${activeTab==='marketplaces'?'active':''}" data-sa-tab="marketplaces">🏪 5 Marketplaces</button>
        <button class="sa-tab ${activeTab==='subscriptions'?'active':''}" data-sa-tab="subscriptions">💳 Abonnements</button>
        <button class="sa-tab ${activeTab==='products'?'active':''}" data-sa-tab="products">📦 Produits publiés (${prods.length})</button>
        <button class="sa-tab ${activeTab==='delegation'?'active':''}" data-sa-tab="delegation">⚙️ Délégation &amp; Système</button>
        <button class="sa-tab ${activeTab==='audit'?'active':''}" data-sa-tab="audit">📜 Audit (${logs.length})</button>
      </div>

      <div id="sa-panel"></div>
    `;

    root.querySelectorAll('[data-sa-tab]').forEach(btn => {
      btn.onclick = () => { activeTab = btn.dataset.saTab; render(root); };
    });

    const panel = root.querySelector('#sa-panel');

    if (activeTab === 'moderation') {
      panel.innerHTML = mods.length ? mods.map((m, i) => `
        <div class="sa-card">
          <div style="min-width:220px;flex:1;">
            <span class="sa-pill sa-pill-${m.status}">${m.status==='pending'?'En attente':m.status==='approved'?'Validé':'Refusé'}</span>
            <strong style="margin-left:6px;font-size:13.5px;">${esc(m.title)}</strong>
            <div style="font-size:12px;color:#64748B;margin-top:3px;">${esc(m.type)} · ${esc(m.country)} · <strong>${esc(m.amount)}</strong>${m.note ? ' · Motif : ' + esc(m.note) : ''}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="sa-btn sa-btn-ok" data-mod-ok="${i}">✓ Valider</button>
            <button class="sa-btn sa-btn-warn" data-mod-no="${i}">✕ Refuser</button>
            <button class="sa-btn sa-btn-del" data-mod-del="${i}">🗑️ Supprimer</button>
          </div>
        </div>
      `).join('') : '<div style="padding:18px;color:#64748B;">Aucune demande dans la file de modération.</div>';

      panel.querySelectorAll('[data-mod-ok]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.modOk);
        mods[i].status = 'approved'; mods[i].note = 'Validé par Super Admin';
        save(K_MOD, mods); logAudit('Validation', mods[i].title); render(root);
      });
      panel.querySelectorAll('[data-mod-no]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.modNo);
        const reason = prompt('Motif du refus (visible dans le journal) :', 'Dossier incomplet') || 'Refusé par Super Admin';
        mods[i].status = 'rejected'; mods[i].note = reason;
        save(K_MOD, mods); logAudit('Refus', `${mods[i].title} (${reason})`); render(root);
      });
      panel.querySelectorAll('[data-mod-del]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.modDel);
        const title = mods[i].title;
        mods.splice(i, 1);
        save(K_MOD, mods); logAudit('Suppression demande', title); render(root);
      });
    }

    else if (activeTab === 'admins') {
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-adm">
          <input name="name" placeholder="Nom complet de l'admin" required />
          <input name="email" type="email" placeholder="Email professionnel" required />
          <select name="role">
            <option>Admin Pays</option><option>Modérateur Catalogue</option><option>Finance &amp; Escrow</option><option>Support &amp; Litiges</option><option>Super Admin</option>
          </select>
          <input name="country" placeholder="Pays / Zone (ex: Togo, Bénin, Global)" value="Togo" required />
          <button type="submit" class="sa-btn sa-btn-pri">+ Ajouter Admin</button>
        </form>
        ${admins.map((a, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:220px;">
              <span class="sa-pill ${a.active!==false?'sa-pill-active':'sa-pill-suspended'}">${a.active!==false?'Actif':'Suspendu'}</span>
              <strong style="margin-left:6px;">${esc(a.name)}</strong> <span style="font-size:12px;color:#4F46E5;font-weight:700;">(${esc(a.role)})</span>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">${esc(a.email)} · Zone : ${esc(a.country || 'Global')}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${a.protected || a.email === 'fondateur@horizonxpert.com'
                ? '<span style="font-size:11.5px;color:#4F46E5;font-weight:800;">🔒 Compte Fondateur protégé</span>'
                : `
                  <select data-adm-role="${i}" style="padding:5px 8px;border-radius:8px;border:1px solid #CBD5E1;font-size:12px;">
                    ${['Admin Pays','Modérateur Catalogue','Finance & Escrow','Support & Litiges','Super Admin'].map(r => `<option ${a.role===r?'selected':''}>${r}</option>`).join('')}
                  </select>
                  <button class="sa-btn ${a.active!==false?'sa-btn-warn':'sa-btn-ok'}" data-adm-tog="${i}">${a.active!==false?'Suspendre':'Réactiver'}</button>
                  <button class="sa-btn sa-btn-del" data-adm-del="${i}">Supprimer</button>
                `}
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-adm').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const item = { name: fd.get('name').trim(), email: fd.get('email').trim(), role: fd.get('role'), country: fd.get('country').trim(), active: true, protected: false };
        admins.push(item); save(K_ADM, admins); logAudit('Ajout Admin', `${item.name} (${item.role})`); render(root);
      };
      panel.querySelectorAll('[data-adm-role]').forEach(sel => sel.onchange = () => {
        const i = Number(sel.dataset.admRole);
        admins[i].role = sel.value; save(K_ADM, admins); logAudit('Modification Rôle', `${admins[i].name} → ${sel.value}`); render(root);
      });
      panel.querySelectorAll('[data-adm-tog]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.admTog);
        admins[i].active = !(admins[i].active !== false);
        save(K_ADM, admins); logAudit(admins[i].active ? 'Réactivation Admin' : 'Suspension Admin', admins[i].name); render(root);
      });
      panel.querySelectorAll('[data-adm-del]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.admDel);
        const nm = admins[i].name;
        admins.splice(i, 1); save(K_ADM, admins); logAudit('Suppression Admin', nm); render(root);
      });
    }

    else if (activeTab === 'marketplaces') {
      panel.innerHTML = mkts.map((m, i) => `
        <div class="sa-card">
          <div style="flex:1;min-width:220px;">
            <span class="sa-pill ${m.active?'sa-pill-active':'sa-pill-suspended'}">${m.active?'Active':'En pause'}</span>
            <strong style="margin-left:6px;font-size:14px;">${esc(m.name)}</strong>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12px;">
              <label>Commission (%) <input type="number" step="0.5" min="0" max="30" value="${m.commission}" data-mk-comm="${i}" style="width:68px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
              <label>Escrow (%) <input type="number" step="0.5" min="0" max="15" value="${m.escrow}" data-mk-esc="${i}" style="width:68px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
              <label>Autocar hors cap. (%) <input type="number" step="1" min="0" max="30" value="${m.autocar}" data-mk-auto="${i}" style="width:68px;padding:4px 6px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="sa-btn sa-btn-pri" data-mk-save="${i}">Enregistrer</button>
            <button class="sa-btn ${m.active?'sa-btn-warn':'sa-btn-ok'}" data-mk-tog="${i}">${m.active?'Mettre en pause':'Activer'}</button>
          </div>
        </div>
      `).join('');
      panel.querySelectorAll('[data-mk-save]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.mkSave);
        mkts[i].commission = Number(panel.querySelector(`[data-mk-comm="${i}"]`).value) || 0;
        mkts[i].escrow = Number(panel.querySelector(`[data-mk-esc="${i}"]`).value) || 0;
        mkts[i].autocar = Number(panel.querySelector(`[data-mk-auto="${i}"]`).value) || 0;
        save(K_MKT, mkts); logAudit('Tarifs Marketplace', `${mkts[i].name}: comm ${mkts[i].commission}%, escrow ${mkts[i].escrow}%`); render(root);
      });
      panel.querySelectorAll('[data-mk-tog]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.mkTog);
        mkts[i].active = !mkts[i].active; save(K_MKT, mkts); logAudit('Statut Marketplace', `${mkts[i].name} → ${mkts[i].active?'Active':'Pause'}`); render(root);
      });
    }

    else if (activeTab === 'subscriptions') {
      panel.innerHTML = `
        <h4 style="margin:0 0 8px;">Plans d'abonnement vendeurs &amp; partenaires</h4>
        <form class="sa-form" id="sa-add-plan">
          <input name="name" placeholder="Nom du plan (ex: Gold Import)" required />
          <input name="price" type="number" min="0" placeholder="Tarif mensuel (FCFA)" required />
          <input name="perks" placeholder="Avantages inclus" required />
          <button type="submit" class="sa-btn sa-btn-pri">+ Créer un plan</button>
        </form>
        ${(subs.plans || []).map((pl, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:220px;">
              <span class="sa-pill ${pl.active?'sa-pill-active':'sa-pill-suspended'}">${pl.active?'Actif':'Masqué'}</span>
              <strong style="margin-left:6px;">${esc(pl.name)}</strong> — <strong style="color:#4F46E5;">${Number(pl.price).toLocaleString('fr-FR')} FCFA / ${esc(pl.period || 'mois')}</strong>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">${esc(pl.perks)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-sec" data-pl-edit="${i}">Modifier tarif</button>
              <button class="sa-btn ${pl.active?'sa-btn-warn':'sa-btn-ok'}" data-pl-tog="${i}">${pl.active?'Masquer':'Activer'}</button>
              <button class="sa-btn sa-btn-del" data-pl-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}

        <h4 style="margin:16px 0 8px;">Abonnés &amp; Boutiques souscrites</h4>
        ${(subs.members || []).map((mb, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:200px;">
              <span class="sa-pill sa-pill-${mb.status}">${mb.status==='active'?'Actif':mb.status==='pending'?'En attente':'Suspendu'}</span>
              <strong style="margin-left:6px;">${esc(mb.org)}</strong>
              <div style="font-size:12px;color:#64748B;margin-top:2px;">Plan : <strong>${esc(mb.plan)}</strong> · Échéance : ${esc(mb.renew)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-ok" data-mb-ok="${i}">Valider / Activer</button>
              <button class="sa-btn sa-btn-warn" data-mb-sus="${i}">Suspendre</button>
              <button class="sa-btn sa-btn-del" data-mb-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('')}
      `;
      panel.querySelector('#sa-add-plan').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        subs.plans.push({ id: 'PL-' + Date.now(), name: fd.get('name').trim(), price: Number(fd.get('price')) || 0, period: 'mois', active: true, perks: fd.get('perks').trim() });
        save(K_SUB, subs); logAudit('Création Plan', fd.get('name')); render(root);
      };
      panel.querySelectorAll('[data-pl-edit]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.plEdit);
        const np = prompt(`Nouveau tarif mensuel (FCFA) pour "${subs.plans[i].name}" :`, String(subs.plans[i].price));
        if (np !== null && !isNaN(Number(np))) { subs.plans[i].price = Number(np); save(K_SUB, subs); logAudit('Tarif Plan', `${subs.plans[i].name} → ${np} FCFA`); render(root); }
      });
      panel.querySelectorAll('[data-pl-tog]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.plTog);
        subs.plans[i].active = !subs.plans[i].active; save(K_SUB, subs); render(root);
      });
      panel.querySelectorAll('[data-pl-del]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.plDel);
        const nm = subs.plans[i].name; subs.plans.splice(i, 1); save(K_SUB, subs); logAudit('Suppression Plan', nm); render(root);
      });
      panel.querySelectorAll('[data-mb-ok]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.mbOk); subs.members[i].status = 'active'; save(K_SUB, subs); logAudit('Validation Abonné', subs.members[i].org); render(root);
      });
      panel.querySelectorAll('[data-mb-sus]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.mbSus); subs.members[i].status = 'suspended'; save(K_SUB, subs); logAudit('Suspension Abonné', subs.members[i].org); render(root);
      });
      panel.querySelectorAll('[data-mb-del]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.mbDel); const nm = subs.members[i].org; subs.members.splice(i, 1); save(K_SUB, subs); logAudit('Suppression Abonné', nm); render(root);
      });
    }

    else if (activeTab === 'products') {
      panel.innerHTML = `
        <form class="sa-form" id="sa-add-prod">
          <input name="title" placeholder="Titre du produit / équipement" required />
          <input name="price" type="number" min="0" placeholder="Prix (FCFA)" required />
          <input name="country" placeholder="Pays (ex: Togo, Sénégal, Mali)" value="Togo" required />
          <select name="marketplace"><option>Équipements &amp; Machines</option><option>Matériaux &amp; Intrants</option><option>Import Sourcing</option><option>Services &amp; Techniciens</option></select>
          <button type="submit" class="sa-btn sa-btn-pri">+ Publier Produit</button>
        </form>
        ${prods.length ? prods.map((p, i) => `
          <div class="sa-card">
            <div style="flex:1;min-width:200px;">
              <strong>${esc(p.title)}</strong>
              <div style="font-size:12px;color:#64748B;">${esc(p.marketplace || 'Catalogue')} · ${esc(p.country || 'Togo')} · <strong style="color:#4F46E5;">${Number(p.price || 0).toLocaleString('fr-FR')} FCFA</strong></div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="sa-btn sa-btn-sec" data-pr-edit="${i}">Modifier prix</button>
              <button class="sa-btn sa-btn-del" data-pr-del="${i}">Supprimer</button>
            </div>
          </div>
        `).join('') : '<div style="padding:12px;color:#64748B;font-size:13px;">Aucun produit publié manuellement ici pour le moment. Utilisez le formulaire ci-dessus pour publier, modifier ou supprimer un produit en direct.</div>'}
      `;
      panel.querySelector('#sa-add-prod').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        prods.unshift({ id: 'PRD-' + Date.now(), title: fd.get('title').trim(), price: Number(fd.get('price')) || 0, country: fd.get('country').trim(), marketplace: fd.get('marketplace'), moq: 1 });
        save(K_PRO, prods); logAudit('Publication Produit', fd.get('title')); render(root);
      };
      panel.querySelectorAll('[data-pr-edit]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.prEdit);
        const np = prompt(`Nouveau prix (FCFA) pour "${prods[i].title}" :`, String(prods[i].price || 0));
        if (np !== null && !isNaN(Number(np))) { prods[i].price = Number(np); save(K_PRO, prods); logAudit('Modification Prix', `${prods[i].title} → ${np} FCFA`); render(root); }
      });
      panel.querySelectorAll('[data-pr-del]').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.prDel); const nm = prods[i].title; prods.splice(i, 1); save(K_PRO, prods); logAudit('Suppression Produit', nm); render(root);
      });
    }

    else if (activeTab === 'delegation') {
      const cfg = load('eqm_sa_sys_v73', {
        superOverride: true,
        requireSuperApprovalForDelete: true,
        allowAdminCountryEdit: true,
        allowCodCapitalOnly: true,
        nonCapitalAutocarPct: 10,
        fedapayMode: 'sandbox',
        supabaseConnected: false
      });
      panel.innerHTML = `
        <div class="sa-card" style="flex-direction:column;align-items:stretch;">
          <strong style="font-size:14.5px;margin-bottom:6px;">👑 Contrôle Absolu Super Admin &amp; Règles de Délégation</strong>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0;">
            <input type="checkbox" id="sa-sys-override" ${cfg.superOverride ? 'checked' : ''} />
            <strong>Droit de veto &amp; contrôle total Super Admin</strong> (peut annuler, modifier ou supprimer toute action d'un admin délégué)
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0;">
            <input type="checkbox" id="sa-sys-del" ${cfg.requireSuperApprovalForDelete ? 'checked' : ''} />
            Exiger l'approbation du Super Admin avant suppression définitive par un sous-admin
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0;">
            <input type="checkbox" id="sa-sys-cod" ${cfg.allowCodCapitalOnly ? 'checked' : ''} />
            Appliquer strictement : Paiement à la livraison uniquement en capitale (prépaiement obligatoire hors capitale &amp; transfrontalier)
          </label>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;align-items:center;">
            <label>Taux autocar hors capitale (%) <input id="sa-sys-auto" type="number" min="0" max="30" value="${cfg.nonCapitalAutocarPct}" style="width:68px;padding:5px;border:1px solid #CBD5E1;border-radius:6px;" /></label>
            <label>Mode PSP (FedaPay / CinetPay)
              <select id="sa-sys-psp" style="padding:5px 8px;border:1px solid #CBD5E1;border-radius:6px;">
                <option value="sandbox" ${cfg.fedapayMode==='sandbox'?'selected':''}>Test / Sandbox</option>
                <option value="live" ${cfg.fedapayMode==='live'?'selected':''}>Production Live</option>
              </select>
            </label>
            <button type="button" class="sa-btn sa-btn-pri" id="sa-sys-save">💾 Enregistrer la politique globale</button>
          </div>
        </div>
      `;
      panel.querySelector('#sa-sys-save').onclick = () => {
        const next = {
          superOverride: panel.querySelector('#sa-sys-override').checked,
          requireSuperApprovalForDelete: panel.querySelector('#sa-sys-del').checked,
          allowAdminCountryEdit: true,
          allowCodCapitalOnly: panel.querySelector('#sa-sys-cod').checked,
          nonCapitalAutocarPct: Number(panel.querySelector('#sa-sys-auto').value) || 10,
          fedapayMode: panel.querySelector('#sa-sys-psp').value,
          supabaseConnected: cfg.supabaseConnected
        };
        save('eqm_sa_sys_v73', next);
        logAudit('Politique Globale Super Admin', `Veto=${next.superOverride}, Autocar=${next.nonCapitalAutocarPct}%, PSP=${next.fedapayMode}`);
        render(root);
      };
    }

    else if (activeTab === 'audit') {
      panel.innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
          <button class="sa-btn sa-btn-sec" id="sa-export-log">⬇️ Exporter le journal (JSON)</button>
        </div>
        ${logs.length ? logs.map(l => `
          <div class="sa-card" style="padding:9px 12px;">
            <div><strong>${esc(l.action)}</strong> — ${esc(l.detail)}</div>
            <div style="font-size:11.5px;color:#64748B;">${esc(l.ts)} · ${esc(l.actor)}</div>
          </div>
        `).join('') : '<div style="padding:12px;color:#64748B;">Aucune action enregistrée pour le moment.</div>'}
      `;
      panel.querySelector('#sa-export-log').onclick = () => {
        const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'equipmall-audit-super-admin.json';
        a.click();
      };
    }
  }

  function init() {
    mountSuperAdmin();
    window.addEventListener('hashchange', () => setTimeout(mountSuperAdmin, 80));
    [300, 1200].forEach(ms => setTimeout(mountSuperAdmin, ms));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
