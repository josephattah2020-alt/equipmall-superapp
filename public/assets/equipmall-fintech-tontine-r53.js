/**
 * EQUIPMALL R53 — Fintech 6 Compartiments (BCEAO), E-Livret, Tontines (Acquisition & Rotative), Layaway & COD OTP/QR
 * Conforme V2.0 (§7), V3.1 (§5-6, §16.3, §19.2), V4.0 (§9-11, §21.3, §30), V4.1 (§15), V5.5 (§1.1, §7)
 */
(function () {
  'use strict';

  const LS_KEY = 'eqm_r53_fintech_state_v1';

  const DEFAULT_STATE = {
    compartments: {
      partner_wallet: { label: 'Wallet Paiement Partenaire', holder: 'PSP / Banque / EME agréé', balance: 485000, currency: 'XOF', revenue: false },
      earn_revenue: { label: 'Revenus EARN (Commissions dues)', holder: 'Registre EQUIPMALL · Payout partenaire', balance: 127500, currency: 'XOF', revenue: false },
      elivret_savings: { label: 'E-Livret Épargne Individuelle', holder: 'Banque / SFD partenaire (fonds ségrégués)', balance: 620000, currency: 'XOF', revenue: false },
      tontine_pool: { label: 'Tontines (Acquisition & Rotative)', holder: 'Compte partenaire dédié', balance: 1450000, currency: 'XOF', revenue: false },
      platform_credits: { label: 'Crédits d\'Usage Plateforme', holder: 'Unités non monétaires EQUIPMALL', balance: 45, currency: 'CR', revenue: false },
      escrow_partner: { label: 'Séquestre Partenaire', holder: 'Prestataire habilité (libération sur preuve)', balance: 890000, currency: 'XOF', revenue: false }
    },
    elivrets: [
      { id: 'EL-2026-01', title: 'Kit Solaire Hybride 5 kVA + Batteries', target: 1250000, saved: 620000, freq: 'Hebdomadaire', nextDate: '2026-12-19', partner: 'SFD Partenaire UEMOA' }
    ],
    tontines: [
      { id: 'TN-ACQ-01', type: 'Acquisition d\'actif', asset: 'Motopompe Solaire Agricole 3HP (Lot de 2)', members: 8, target: 1600000, collected: 1450000, freq: 'Mensuelle', rfqReady: false },
      { id: 'TN-ROT-02', type: 'Tontine Rotative Pro', asset: 'Fonds de roulement Équipementiers Lomé', members: 10, target: 2000000, collected: 2000000, freq: 'Mensuelle', nextBeneficiary: 'Atelier K. Mensah (Tour #4)', rfqReady: true }
    ],
    layaways: [
      { id: 'LAY-2026-09', product: 'Groupe Électrogène Insonorisé 15 kVA', total: 2400000, depositPct: 25, paid: 1200000, installments: 4, paidCount: 2, reserveDays: 90, status: 'En cours (Stock réservé)' }
    ],
    codOrders: [
      { id: 'COD-8841', city: 'Lomé', amount: 185000, otp: '492718', status: 'En livraison · En attente OTP/QR' }
    ]
  };

  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      return s && s.compartments ? s : JSON.parse(JSON.stringify(DEFAULT_STATE));
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function fmt(n, cur) {
    return Number(n || 0).toLocaleString('fr-FR') + ' ' + (cur || 'XOF');
  }

  function openFintechModal(initialTab) {
    const old = document.getElementById('eqm-fintech-modal');
    if (old) old.remove();

    let activeTab = initialTab || 'compartments';
    const wrap = document.createElement('div');
    wrap.id = 'eqm-fintech-modal';
    wrap.className = 'eqm-r53-modal-backdrop';
    wrap.innerHTML = `
      <div class="eqm-r53-modal" role="dialog" aria-modal="true" aria-label="Fintech BCEAO, E-Livret, Tontines, Layaway et COD">
        <div class="eqm-r53-modal-head">
          <h3>🏦 EQUIPMALL PAY · 6 Compartiments BCEAO, E-Livret, Tontines, Layaway &amp; COD</h3>
          <button type="button" class="eqm-r53-modal-close" id="eqm-fin-close">✕</button>
        </div>
        <div class="eqm-r53-modal-body">
          <div class="eqm-r53-notice">
            <strong>Conformité BCEAO (Instruction n°001-01-2024) :</strong> EQUIPMALL est un orchestrateur numérique, jamais une banque ni un EME. Les 6 compartiments ci-dessous sont strictement séparés dans les registres et la comptabilité : aucun dépôt client, cotisation de tontine ou séquestre n'est comptabilisé en chiffre d'affaires EQUIPMALL.
          </div>
          <div class="eqm-r53-tabs" id="eqm-fin-tabs">
            <button type="button" class="eqm-r53-tab" data-tab="compartments">6 Compartiments</button>
            <button type="button" class="eqm-r53-tab" data-tab="elivret">E-Livret Individuel</button>
            <button type="button" class="eqm-r53-tab" data-tab="tontine">Tontines (Acq. &amp; Rotative)</button>
            <button type="button" class="eqm-r53-tab" data-tab="layaway">Achat Échelonné (Layaway)</button>
            <button type="button" class="eqm-r53-tab" data-tab="cod">COD (OTP / QR) &amp; Rails</button>
          </div>
          <div id="eqm-fin-content"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    function render() {
      wrap.querySelectorAll('#eqm-fin-tabs .eqm-r53-tab').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tab') === activeTab);
      });
      const box = document.getElementById('eqm-fin-content');
      if (activeTab === 'compartments') {
        const cards = Object.keys(state.compartments).map(k => {
          const c = state.compartments[k];
          return `
            <div class="eqm-r53-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <h4>${c.label}</h4>
                <span class="eqm-r53-badge eqm-r53-badge-blue">Hors CA</span>
              </div>
              <div style="font-size:20px;font-weight:800;color:#092E5C;margin:6px 0">${fmt(c.balance, c.currency)}</div>
              <div style="font-size:12px;color:#475569">${c.holder}</div>
            </div>
          `;
        }).join('');
        const cryptoOn = window.EQM_CORE && window.EQM_CORE.isEnabled('crypto_blockchain_beta');
        box.innerHTML = `
          <div class="eqm-r53-grid-2">${cards}</div>
          <div class="eqm-r53-card" style="margin-top:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
            <div>
              <strong>Feature Flag Crypto / Blockchain (V3.1 §19.2 &amp; V4.0 §21.3)</strong>
              <div style="font-size:12px;color:#475569">Désactivé par défaut au socle tant que la validation réglementaire locale n'est pas finalisée.</div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;cursor:pointer">
              <input type="checkbox" id="eqm-crypto-flag-toggle" ${cryptoOn ? 'checked' : ''}>
              <span>${cryptoOn ? 'Activé (Beta)' : 'Désactivé (Conforme)'}</span>
            </label>
          </div>
        `;
        const tog = document.getElementById('eqm-crypto-flag-toggle');
        if (tog && window.EQM_CORE) {
          tog.onchange = function () {
            window.EQM_CORE.setFlag('crypto_blockchain_beta', tog.checked);
            render();
          };
        }
      } else if (activeTab === 'elivret') {
        const list = state.elivrets.map((el, idx) => {
          const pct = Math.min(100, Math.round((el.saved / el.target) * 100));
          return `
            <div class="eqm-r53-card" style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
                <strong>${el.title}</strong>
                <span class="eqm-r53-badge ${pct >= 100 ? 'eqm-r53-badge-green' : 'eqm-r53-badge-orange'}">${pct}% atteint</span>
              </div>
              <div style="background:#cbd5e1;height:8px;border-radius:99px;overflow:hidden;margin:8px 0">
                <div style="background:#16845B;width:${pct}%;height:100%"></div>
              </div>
              <div style="font-size:12px;color:#475569">${fmt(el.saved)} / ${fmt(el.target)} · Fréquence : ${el.freq} · ${el.partner}</div>
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="eqm-r53-btn eqm-r53-btn-green" data-el-add="${idx}">+ Simuler versement 50 000 XOF</button>
                ${pct >= 100 ? `<button type="button" class="eqm-r53-btn eqm-r53-btn-primary" data-el-buy="${idx}">🛒 Acheter avec mon épargne</button>` : ''}
              </div>
            </div>
          `;
        }).join('');
        box.innerHTML = `
          ${list}
          <div class="eqm-r53-card">
            <h4>Ouvrir un nouvel objectif E-Livret</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Équipement / Projet cible</label><input id="el-new-title" placeholder="Ex: Broyeur Maïs 500kg/h"></div>
              <div class="eqm-r53-field"><label>Montant cible (XOF)</label><input id="el-new-target" type="number" value="750000"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" id="el-create-btn">Créer mon E-Livret</button>
          </div>
        `;
        box.querySelectorAll('[data-el-add]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-el-add'));
            state.elivrets[i].saved += 50000;
            state.compartments.elivret_savings.balance += 50000;
            saveState(); render();
          };
        });
        box.querySelectorAll('[data-el-buy]').forEach(btn => {
          btn.onclick = function () {
            alert('Demande d\'achat transmise au partenaire financier SFD pour déblocage direct vers le fournisseur vérifié.');
          };
        });
        document.getElementById('el-create-btn').onclick = function () {
          const t = document.getElementById('el-new-title').value.trim();
          const m = Number(document.getElementById('el-new-target').value) || 500000;
          if (!t) return;
          state.elivrets.unshift({ id: 'EL-' + Date.now().toString().slice(-4), title: t, target: m, saved: 0, freq: 'Mensuelle', nextDate: '2027-01-05', partner: 'Banque / SFD Partenaire' });
          saveState(); render();
        };
      } else if (activeTab === 'tontine') {
        const list = state.tontines.map((tn, idx) => {
          const pct = Math.min(100, Math.round((tn.collected / tn.target) * 100));
          return `
            <div class="eqm-r53-card" style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
                <strong>${tn.asset}</strong>
                <span class="eqm-r53-badge eqm-r53-badge-blue">${tn.type} · ${tn.members} membres</span>
              </div>
              <div style="background:#cbd5e1;height:8px;border-radius:99px;overflow:hidden;margin:8px 0">
                <div style="background:#E85B12;width:${pct}%;height:100%"></div>
              </div>
              <div style="font-size:12px;color:#475569">
                Collecté : <strong>${fmt(tn.collected)}</strong> / ${fmt(tn.target)} (${pct}%) · Règlement accepté et historisé
                ${tn.nextBeneficiary ? ' · Prochain bénéficiaire : <strong>' + tn.nextBeneficiary + '</strong>' : ''}
              </div>
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="eqm-r53-btn eqm-r53-btn-green" data-tn-pay="${idx}">+ Cotiser 100 000 XOF</button>
                ${pct >= 100 ? `<button type="button" class="eqm-r53-btn eqm-r53-btn-primary" data-tn-rfq="${idx}">⚡ Lancer RFQ Collective Fournisseurs</button>` : ''}
              </div>
            </div>
          `;
        }).join('');
        box.innerHTML = `
          ${list}
          <div class="eqm-r53-card">
            <h4>Créer un groupe de Tontine d'Acquisition ou Rotative</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Actif / Objet du groupe</label><input id="tn-new-asset" placeholder="Ex: Tracteur Agricole 50CV Coopérative"></div>
              <div class="eqm-r53-field"><label>Type</label><select id="tn-new-type"><option>Acquisition d'actif</option><option>Tontine Rotative Pro</option></select></div>
              <div class="eqm-r53-field"><label>Nombre de membres</label><input id="tn-new-mem" type="number" value="6"></div>
              <div class="eqm-r53-field"><label>Seuil d'achat cible (XOF)</label><input id="tn-new-target" type="number" value="3000000"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" id="tn-create-btn">Créer le groupe Tontine</button>
          </div>
        `;
        box.querySelectorAll('[data-tn-pay]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-tn-pay'));
            state.tontines[i].collected += 100000;
            state.compartments.tontine_pool.balance += 100000;
            saveState(); render();
          };
        });
        box.querySelectorAll('[data-tn-rfq]').forEach(btn => {
          btn.onclick = function () {
            alert('RFQ collective générée ! Les devis fournisseurs comparés seront soumis au vote du groupe avant paiement direct par le partenaire financier.');
          };
        });
        document.getElementById('tn-create-btn').onclick = function () {
          const a = document.getElementById('tn-new-asset').value.trim();
          if (!a) return;
          state.tontines.unshift({
            id: 'TN-' + Date.now().toString().slice(-4),
            type: document.getElementById('tn-new-type').value,
            asset: a,
            members: Number(document.getElementById('tn-new-mem').value) || 6,
            target: Number(document.getElementById('tn-new-target').value) || 2000000,
            collected: 0, freq: 'Mensuelle', rfqReady: false
          });
          saveState(); render();
        };
      } else if (activeTab === 'layaway') {
        const list = state.layaways.map(l => `
          <div class="eqm-r53-card" style="margin-bottom:10px">
            <strong>${l.product}</strong> <span class="eqm-r53-badge eqm-r53-badge-green">${l.status}</span>
            <div style="font-size:12px;color:#475569;margin-top:4px">
              Total : <strong>${fmt(l.total)}</strong> · Payé : <strong>${fmt(l.paid)}</strong> (${l.paidCount}/${l.installments} échéances) · Stock réservé : ${l.reserveDays} jours · Remise après paiement intégral (V4.0 §11.2).
            </div>
          </div>
        `).join('');
        box.innerHTML = `
          ${list}
          <div class="eqm-r53-card">
            <h4>Simuler un Achat Échelonné (Layaway)</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Produit choisi</label><input id="lay-prod" value="Chambre Froide Modulaire 12m³"></div>
              <div class="eqm-r53-field"><label>Prix total (XOF)</label><input id="lay-price" type="number" value="3200000"></div>
              <div class="eqm-r53-field"><label>Acompte initial (%)</label><input id="lay-dep" type="number" value="30"></div>
              <div class="eqm-r53-field"><label>Nombre de versements</label><input id="lay-cnt" type="number" value="4"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="lay-add-btn">Créer mon échéancier &amp; réserver le stock</button>
          </div>
        `;
        document.getElementById('lay-add-btn').onclick = function () {
          const prod = document.getElementById('lay-prod').value.trim();
          const price = Number(document.getElementById('lay-price').value) || 1000000;
          const dep = Number(document.getElementById('lay-dep').value) || 25;
          const cnt = Number(document.getElementById('lay-cnt').value) || 4;
          if (!prod) return;
          state.layaways.unshift({
            id: 'LAY-' + Date.now().toString().slice(-4),
            product: prod, total: price, depositPct: dep,
            paid: Math.round(price * dep / 100), installments: cnt, paidCount: 1,
            reserveDays: 60, status: 'Acompte enregistré · Stock réservé'
          });
          saveState(); render();
        };
      } else if (activeTab === 'cod') {
        const adapters = (window.EQM_CORE ? window.EQM_CORE.listPaymentAdapters() : []).map(a => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:12px">
            <div><strong>${a.name}</strong></div>
            <span class="eqm-r53-badge ${a.status === 'en_preparation' ? 'eqm-r53-badge-red' : 'eqm-r53-badge-green'}">
              ${a.status === 'en_preparation' ? 'En préparation / Non actif' : 'Actif / Sandbox'}
            </span>
          </div>
        `).join('');
        const codList = state.codOrders.map((c, i) => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <strong>Commande ${c.id}</strong> (${c.city}) — <strong>${fmt(c.amount)}</strong>
            <div style="font-size:12px;color:#475569;margin:4px 0">Code OTP de remise livreur : <code style="font-weight:800;font-size:14px;color:#092E5C">${c.otp}</code> · Statut : <strong>${c.status}</strong></div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-green" data-cod-ok="${i}">✅ Confirmer remise OTP/QR</button>
          </div>
        `).join('');
        box.innerHTML = `
          <h4>Paiement à la Livraison (COD + Preuve OTP/QR · V4.0 §9.2)</h4>
          ${codList}
          <div class="eqm-r53-card" style="margin-top:12px">
            <h4>État réel des rails de paiement par marché (V5.5 §1.1 &amp; §7)</h4>
            <div style="font-size:11px;color:#64748b;margin-bottom:6px">Aucun moyen non contractualisé n'est affiché comme checkout actif. Aucun numéro de carte, CVV ou PIN Mobile Money n'est stocké par EQUIPMALL.</div>
            ${adapters}
          </div>
        `;
        box.querySelectorAll('[data-cod-ok]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-cod-ok'));
            state.codOrders[i].status = 'Livré & Encaissé · Preuve OTP horodatée';
            saveState(); render();
          };
        });
      }
    }

    wrap.querySelectorAll('#eqm-fin-tabs .eqm-r53-tab').forEach(b => {
      b.onclick = function () { activeTab = b.getAttribute('data-tab'); render(); };
    });
    function close() { wrap.remove(); }
    document.getElementById('eqm-fin-close').onclick = close;
    wrap.onclick = function (e) { if (e.target === wrap) close(); };
    render();
  }

  if (window.EQM_CORE) {
    window.EQM_CORE.registerModule({
      id: 'fintech-bceao-tontine',
      name: 'Fintech 6 Compartiments, E-Livret, Tontines, Layaway & COD',
      version: '5.5.0',
      division: 'INTELLIGENCE',
      route: '#/fintech-hub',
      featureFlag: 'elivret_tontine_layaway'
    });
    window.EQM_CORE.on('hub:open', function (e) {
      if (e && e.key === 'fintech') openFintechModal('compartments');
    });
  }

  window.addEventListener('hashchange', function () {
    if (location.hash === '#/fintech-hub') openFintechModal('compartments');
  });
  window.EQM_OPEN_FINTECH = openFintechModal;
})();
