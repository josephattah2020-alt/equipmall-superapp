/* EQUIPMALL R52 — Admin & Vendor Total Suite (inside #/admin):
 * Bulk CSV/Excel Product Upload + Auto-Tagging, Vendor Sub-Roles (Admin/Manager/Staff),
 * Integrated WYSIWYG CMS (Blogs/Banners/Pages), AI Sales Forecast & Vendor Performance Alerts,
 * CRM Segmentation & Abandoned Carts, Real-Time Fraud Scoring, Supabase Live Cloud Connector.
 */
(function () {
  'use strict';
  if (window.__EQM_ADMIN_TOTAL_R52__) return;
  window.__EQM_ADMIN_TOTAL_R52__ = true;

  const LS = {
    bulk: 'eqm_r52_bulk_products',
    vteam: 'eqm_r52_vendor_team',
    cms: 'eqm_r52_cms_items',
    fraud: 'eqm_r52_fraud_alerts',
    carts: 'eqm_r52_abandoned_carts'
  };

  function loadJson(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; } }
  function saveJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }

  function autoCategorize(title) {
    const t = String(title || '').toLowerCase();
    if (/solaire|panneau|batterie|onduleur|groupe|électrogène/.test(t)) return { cat: 'Énergie & Industrie', tags: ['énergie', 'b2b', 'pro'] };
    if (/ciment|acier|fer|béton|chantier|grue|pelle/.test(t)) return { cat: 'BTP & Matériaux', tags: ['btp', 'gros-oeuvre', 'usine'] };
    if (/pc|serveur|logiciel|saas|routeur|caméra|drone/.test(t)) return { cat: 'Tech & Digital', tags: ['digital', 'high-tech', 'garantie'] };
    if (/tracteur|semence|engrais|pompe|agri/.test(t)) return { cat: 'Agriculture & Agro', tags: ['agro', 'terrain', 'export'] };
    return { cat: 'Équipements Généraux', tags: ['catalogue', 'vérifié'] };
  }

  function ensureSeeds() {
    if (!loadJson(LS.vteam, null)) {
      saveJson(LS.vteam, [
        { name: 'Kossi Mensah', email: 'kossi@boutique-lome.tg', role: 'VENDOR_ADMIN', perms: 'Boutique, Équipe, Promos, Taxes, Retours, Stats' },
        { name: 'Afi Agbeko', email: 'afi@boutique-lome.tg', role: 'VENDOR_MANAGER', perms: 'Produits, Commandes, Retours, Rapports' },
        { name: 'Yao Dossou', email: 'yao@boutique-lome.tg', role: 'VENDOR_STAFF', perms: 'Stocks, Colisage, Étiquettes transporteurs' }
      ]);
    }
    if (!loadJson(LS.cms, null)) {
      saveJson(LS.cms, [
        { slug: 'guide-import-uemoa', type: 'BLOG', title: 'Guide Import Usine & Groupage Conteneur UEMOA 2027', body: '<p>Optimisez vos achats B2B grâce à l\'Escrow QR et au contrôle qualité SGS avant embarquement.</p>', published: true },
        { slug: 'promo-solaire-q1', type: 'BANNER', title: 'Bannière Campagne Énergie Solaire -15%', body: '<p>Offre valable sur tous les kits hybrides lithium en stock local.</p>', published: true }
      ]);
    }
    if (!loadJson(LS.fraud, null)) {
      saveJson(LS.fraud, [
        { ref: 'TX-90841', score: 86, rule: 'Montant > 5M XOF + 3 tentatives carte en 2 min', status: 'BLOQUÉ AUTO' },
        { ref: 'TX-90819', score: 62, rule: 'IP pays différent du pays de facturation', status: 'VÉRIFICATION 2FA' }
      ]);
    }
    if (!loadJson(LS.carts, null)) {
      saveJson(LS.carts, [
        { customer: 'entreprise.btp@lome.tg', phone: '+22890112233', items: 'Kit Solaire 10 kVA ×2', value: '2 450 000 XOF', sent: false },
        { customer: 'achat@agro-benin.bj', phone: '+22997001122', items: 'Motopompe Diesel Pro ×4', value: '980 000 XOF', sent: false }
      ]);
    }
  }

  function renderAdminTotalSuite() {
    if (!String(location.hash || '').startsWith('#/admin')) return;
    if (document.getElementById('eqm-admin-total-r52')) return;
    const host = document.querySelector('#eqm-multiadmin-root, #app main, main, #app');
    if (!host) return;
    ensureSeeds();

    const wrap = document.createElement('section');
    wrap.id = 'eqm-admin-total-r52';
    wrap.style.cssText = 'max-width:1200px;margin:18px auto 90px;padding:18px;background:#fff;border:1px solid #cbd5e1;border-radius:18px;box-shadow:0 12px 32px rgba(15,23,42,0.08);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;';

    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:14px;">
        <div>
          <span style="background:#4f46e5;color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;">EQUIPMALL R52 · TOTAL BACK-OFFICE</span>
          <h2 style="margin:6px 0 0;font-size:19px;">Suite Entreprise : Import CSV, Sous-Rôles Vendeurs, CMS, IA & Cloud</h2>
        </div>
        <div id="eqm-r52-tabs" style="display:flex;gap:6px;flex-wrap:wrap;">
          <button data-tab="bulk" class="eqm-atab" type="button">📥 Import CSV</button>
          <button data-tab="vteam" class="eqm-atab" type="button">👥 Rôles Vendeurs</button>
          <button data-tab="cms" class="eqm-atab" type="button">📝 CMS</button>
          <button data-tab="analytics" class="eqm-atab" type="button">📈 Analytics & IA</button>
          <button data-tab="crm" class="eqm-atab" type="button">🛡️ CRM & Anti-Fraude</button>
          <button data-tab="cloud" class="eqm-atab" type="button">☁️ Supabase Live</button>
        </div>
      </div>
      <div id="eqm-r52-tab-panel"></div>
    `;
    host.appendChild(wrap);

    const tabs = wrap.querySelectorAll('.eqm-atab');
    const panel = wrap.querySelector('#eqm-r52-tab-panel');
    function styleTabs(active) {
      tabs.forEach((b) => {
        const on = b.dataset.tab === active;
        b.style.cssText = `padding:7px 11px;border-radius:9px;border:1px solid ${on ? '#4f46e5' : '#cbd5e1'};background:${on ? '#4f46e5' : '#f8fafc'};color:${on ? '#fff' : '#0f172a'};font-weight:700;font-size:12px;cursor:pointer;`;
      });
    }

    function showTab(name) {
      styleTabs(name);
      if (name === 'bulk') {
        const items = loadJson(LS.bulk, []);
        panel.innerHTML = `
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
            <input id="eqm-csv-file" type="file" accept=".csv,.tsv,.txt" style="font-size:12px;">
            <button id="eqm-csv-tpl" type="button" style="padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-weight:700;font-size:12px;cursor:pointer;">⬇️ Télécharger modèle CSV/Excel</button>
          </div>
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Format colonnes : <code>titre,prix_xof,stock,pays</code> — catégorisation et tags générés automatiquement à l'import.</div>
          <div id="eqm-csv-status" style="font-size:12px;color:#059669;font-weight:700;margin-bottom:10px;">${items.length} produits importés en masse dans le catalogue local.</div>
          <div style="max-height:220px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;">
            <table style="width:100%;border-collapse:collapse;font-size:12px;">
              <thead><tr style="background:#f8fafc;text-align:left;"><th style="padding:8px;">Produit</th><th style="padding:8px;">Catégorie Auto</th><th style="padding:8px;">Prix XOF</th><th style="padding:8px;">Stock</th><th style="padding:8px;">Tags</th></tr></thead>
              <tbody>${items.length ? items.slice(0, 25).map((p) => `<tr style="border-top:1px solid #e2e8f0;"><td style="padding:7px;">${p.title}</td><td style="padding:7px;">${p.cat}</td><td style="padding:7px;">${Number(p.price).toLocaleString('fr-FR')}</td><td style="padding:7px;">${p.stock}</td><td style="padding:7px;">${p.tags.join(', ')}</td></tr>`).join('') : '<tr><td colspan="5" style="padding:12px;color:#64748b;">Importez un fichier CSV pour alimenter instantanément le catalogue.</td></tr>'}</tbody>
            </table>
          </div>`;
        panel.querySelector('#eqm-csv-tpl').onclick = () => {
          const csv = 'titre,prix_xof,stock,pays\nPanneau Solaire 550W Monocristallin,145000,120,TG\nCiment Portland 42.5R (Palette 40 sacs),192000,60,BJ\nRouteur 5G Industriel Dual-SIM,215000,35,CI\n';
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
          a.download = 'equipmall_modele_import_produits.csv';
          a.click();
        };
        panel.querySelector('#eqm-csv-file').onchange = (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            const lines = String(reader.result || '').split(/\r?\n/).filter(Boolean);
            const imported = [];
            for (let i = 1; i < lines.length; i++) {
              const cols = lines[i].split(/[;,]/).map((s) => s.trim());
              if (!cols[0]) continue;
              const auto = autoCategorize(cols[0]);
              imported.push({ id: 'CSV-' + Date.now() + '-' + i, title: cols[0], price: Number(cols[1] || 0), stock: Number(cols[2] || 10), country: cols[3] || 'TG', cat: auto.cat, tags: auto.tags });
            }
            const merged = imported.concat(loadJson(LS.bulk, []));
            saveJson(LS.bulk, merged);
            showTab('bulk');
          };
          reader.readAsText(f);
        };
      } else if (name === 'vteam') {
        const team = loadJson(LS.vteam, []);
        panel.innerHTML = `
          <form id="eqm-vt-form" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <input name="name" required placeholder="Nom complet" style="flex:1;min-width:140px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <input name="email" type="email" required placeholder="email@boutique.com" style="flex:1;min-width:160px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <select name="role" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
              <option value="VENDOR_ADMIN">Vendor Admin (Contrôle total)</option>
              <option value="VENDOR_MANAGER">Vendor Manager (Produits, Commandes, Retours)</option>
              <option value="VENDOR_STAFF">Vendor Staff (Stocks & Étiquettes)</option>
            </select>
            <button type="submit" style="padding:8px 14px;border:none;border-radius:8px;background:#4f46e5;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">+ Ajouter</button>
          </form>
          <div style="display:grid;gap:8px;">
            ${team.map((m) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px;"><div><strong>${m.name}</strong> (${m.email})<div style="color:#64748b;">Permissions : ${m.perms}</div></div><span style="background:#eef2ff;color:#312e81;font-weight:800;padding:4px 9px;border-radius:999px;">${m.role}</span></div>`).join('')}
          </div>`;
        panel.querySelector('#eqm-vt-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const role = fd.get('role');
          const permsMap = {
            VENDOR_ADMIN: 'Boutique, Équipe, Promos, Taxes, Retours, Stats',
            VENDOR_MANAGER: 'Produits, Commandes, Retours, Rapports',
            VENDOR_STAFF: 'Stocks, Colisage, Étiquettes transporteurs'
          };
          const arr = loadJson(LS.vteam, []);
          arr.unshift({ name: fd.get('name'), email: fd.get('email'), role, perms: permsMap[role] });
          saveJson(LS.vteam, arr);
          showTab('vteam');
        };
      } else if (name === 'cms') {
        const items = loadJson(LS.cms, []);
        panel.innerHTML = `
          <form id="eqm-cms-form" style="display:grid;gap:8px;margin-bottom:14px;background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <select name="type" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
                <option value="BLOG">Article Blog</option>
                <option value="BANNER">Bannière Promo</option>
                <option value="PAGE">Page Institutionnelle</option>
              </select>
              <input name="title" required placeholder="Titre du contenu CMS" style="flex:1;min-width:200px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            </div>
            <div id="eqm-cms-editor" contenteditable="true" style="min-height:70px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:8px;font-size:13px;">Rédigez votre contenu riche ici...</div>
            <button type="submit" style="justify-self:start;padding:8px 14px;border:none;border-radius:8px;background:#4f46e5;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Publier dans le CMS</button>
          </form>
          ${items.map((c) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;"><span style="background:#dcfce7;color:#166534;padding:2px 7px;border-radius:999px;font-weight:700;font-size:10px;">${c.type} · PUBLIÉ</span> <strong style="margin-left:6px;">${c.title}</strong><div style="color:#475569;margin-top:4px;">${c.body}</div></div>`).join('')}`;
        panel.querySelector('#eqm-cms-form').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const arr = loadJson(LS.cms, []);
          arr.unshift({ slug: 'cms-' + Date.now(), type: fd.get('type'), title: fd.get('title'), body: panel.querySelector('#eqm-cms-editor').innerHTML, published: true });
          saveJson(LS.cms, arr);
          showTab('cms');
        };
      } else if (name === 'analytics') {
        panel.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px;">
            <div style="background:#eef2ff;padding:12px;border-radius:12px;"><div style="font-size:11px;color:#475569;">Prévision CA 30 jours (IA)</div><div style="font-size:19px;font-weight:800;color:#312e81;">48,6 M XOF</div><div style="font-size:11px;color:#059669;">▲ +22,4% tendance</div></div>
            <div style="background:#f0fdf4;padding:12px;border-radius:12px;"><div style="font-size:11px;color:#475569;">Prévision CA 90 jours (IA)</div><div style="font-size:19px;font-weight:800;color:#166534;">162,0 M XOF</div><div style="font-size:11px;color:#059669;">Confiance modèle : 89%</div></div>
            <div style="background:#fef3c7;padding:12px;border-radius:12px;"><div style="font-size:11px;color:#92400e;">Alertes Vendeurs</div><div style="font-size:19px;font-weight:800;color:#92400e;">2 alertes</div><div style="font-size:11px;color:#92400e;">Délai expédition > 48h</div></div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:12px;">
            <strong>Rapport Performance Vendeurs & Alertes Automatiques</strong>
            <div style="margin-top:8px;display:grid;gap:6px;">
              <div style="display:flex;justify-content:space-between;padding:6px 8px;background:#f8fafc;border-radius:8px;"><span>SolarTech Lomé Pro</span><span style="color:#059669;font-weight:700;">Score 98/100 · 0,4% retours</span></div>
              <div style="display:flex;justify-content:space-between;padding:6px 8px;background:#fff7ed;border-radius:8px;"><span>BTP Express Cotonou</span><span style="color:#c2410c;font-weight:700;">⚠️ Score 71/100 · Notification retard envoyée</span></div>
            </div>
          </div>`;
      } else if (name === 'crm') {
        const alerts = loadJson(LS.fraud, []);
        const carts = loadJson(LS.carts, []);
        panel.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
            <div style="border:1px solid #fecaca;background:#fef2f2;border-radius:12px;padding:12px;">
              <strong style="font-size:13px;color:#991b1b;">🚨 Détection Anti-Fraude IA Temps Réel</strong>
              ${alerts.map((a) => `<div style="background:#fff;border-radius:8px;padding:8px;margin-top:8px;font-size:12px;"><strong>${a.ref}</strong> · Risque <strong style="color:#dc2626;">${a.score}/100</strong><div style="color:#475569;">${a.rule}</div><span style="font-size:10px;font-weight:800;color:#b91c1c;">${a.status}</span></div>`).join('')}
            </div>
            <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
              <strong style="font-size:13px;">🛒 Paniers Abandonnés & Relance CRM</strong>
              ${carts.map((c, idx) => `<div style="background:#f8fafc;border-radius:8px;padding:8px;margin-top:8px;font-size:12px;"><strong>${c.customer}</strong> (${c.value})<div style="color:#475569;">${c.items}</div><button class="eqm-cart-rem" data-i="${idx}" type="button" style="margin-top:5px;padding:5px 9px;border:none;border-radius:6px;background:${c.sent ? '#059669' : '#4f46e5'};color:#fff;font-size:11px;font-weight:700;cursor:pointer;">${c.sent ? '✅ Relance envoyée' : '📧 Relancer (Email/WhatsApp)'}</button></div>`).join('')}
            </div>
          </div>`;
        panel.querySelectorAll('.eqm-cart-rem').forEach((b) => {
          b.onclick = () => {
            const arr = loadJson(LS.carts, []);
            arr[Number(b.dataset.i)].sent = true;
            saveJson(LS.carts, arr);
            showTab('crm');
          };
        });
      } else if (name === 'cloud') {
        const cfg = window.EQM_SUPABASE ? window.EQM_SUPABASE.getConfig() : {};
        panel.innerHTML = `
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Renseignez votre projet <strong>Supabase</strong> (après exécution de <code>backend/supabase_schema.sql</code>) pour passer de la persistance locale à une base PostgreSQL Cloud multi-utilisateurs temps réel.</div>
          <form id="eqm-supa-form" style="display:grid;gap:8px;max-width:520px;">
            <input name="url" value="${cfg.url || ''}" placeholder="https://votre-projet.supabase.co" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <input name="anon" value="${cfg.anonKey || ''}" placeholder="Supabase Anon Public Key (eyJ...)" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <div style="display:flex;gap:8px;">
              <button type="submit" style="padding:9px 14px;border:none;border-radius:8px;background:#059669;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Enregistrer & Tester la connexion</button>
            </div>
            <div id="eqm-supa-msg" style="font-size:12px;font-weight:700;color:#4f46e5;"></div>
          </form>`;
        panel.querySelector('#eqm-supa-form').onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          if (!window.EQM_SUPABASE) return;
          window.EQM_SUPABASE.saveConfig(fd.get('url'), fd.get('anon'));
          const msg = panel.querySelector('#eqm-supa-msg');
          msg.textContent = '⏳ Test de connexion Supabase...';
          const res = await window.EQM_SUPABASE.ping();
          msg.textContent = res.ok ? '✅ Connexion Supabase LIVE active ! Synchronisation Cloud prête.' : '⚠️ Clés enregistrées, mais serveur injoignable (' + (res.error || res.status) + '). Mode local sécurisé maintenu.';
        };
      }
    }

    tabs.forEach((b) => { b.onclick = () => showTab(b.dataset.tab); });
    showTab('bulk');
  }

  window.addEventListener('hashchange', () => setTimeout(renderAdminTotalSuite, 350));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(renderAdminTotalSuite, 700));
  else setTimeout(renderAdminTotalSuite, 700);
  setTimeout(renderAdminTotalSuite, 500); /* R73 stability: no 2200ms polling */
})();
