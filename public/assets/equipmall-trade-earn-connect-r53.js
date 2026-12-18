/**
 * EQUIPMALL R53 — Global Trade (« Importer pour moi » + Coût Rendu), EQUIPMALL EARN (6 profils),
 * EQUIPMALL CONNECT (Réseau B2B), Passeport Équipement, Circular Market, Rental Hub & SaaS PME
 * Conforme V3.1 (§7-12), V4.0 (§12-18), V4.1 (§9, §16), V4.2 (§35)
 */
(function () {
  'use strict';

  const LS_KEY = 'eqm_r53_trade_earn_connect_v1';
  const SOURCING_STATES = [
    'Nouveau', 'À qualifier', 'Recherche en cours', 'Offres reçues',
    'Proposition envoyée', 'Accepté / mandaté', 'Approvisionnement', 'Transport / douane', 'Livré / clôturé'
  ];
  const INCOTERMS = ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];

  const DEFAULT_DATA = {
    sourcing: [
      { id: 'IMP-2026-104', item: 'Ligne complète de décorticage riz 2T/h', origin: 'Chine / Inde', dest: 'Togo (Lomé)', qty: 1, budget: '18 500 000 XOF', stateIdx: 3, services: 'Inspection SGS + Fret + Douane + Installation' }
    ],
    earnProfile: 'Affilié social',
    earnLinks: [
      { code: 'EQM-AFF-SOLAR5', product: 'Kit Solaire Hybride 5 kVA', clicks: 48, orders: 3, commRate: '6%', due: 225000 }
    ],
    connectPosts: [
      { id: 'P1', org: 'HORIZONXPERT EQUIPMENT', badge: 'Entreprise vérifiée · Fabricant', sector: 'Énergie & Industrie', text: 'Arrivage de 20 groupes électrogènes insonorisés 15 à 100 kVA disponibles au Showroom de Lomé avec installation certifiée.', likes: 34, rfqCount: 7 },
      { id: 'P2', org: 'WestAfrica Steel & Clinker', badge: 'Fournisseur contrôlé KYB', sector: 'Matériaux', text: 'Capacité disponible : 500 tonnes fer à béton HA12 / HA16 livrables Lomé, Cotonou et Accra sous 72h.', likes: 19, rfqCount: 4 }
    ],
    passports: [
      { serial: 'EQM-SN-2026-88412', model: 'Groupe Électrogène Perkins 30 kVA', condition: 'Neuf', warranty: '24 mois', owner: 'Clinique Espoir Lomé', lastService: 'Mise en service certifiée · 02/12/2026' },
      { serial: 'EQM-SN-2024-51009', model: 'Chariot Élévateur Toyota 3T', condition: 'Reconditionné vérifié', warranty: '12 mois', owner: 'Transit Port Lomé', lastService: 'Révision hydraulique + pièces remplacées · 18/11/2026' }
    ],
    saasInvoices: [
      { num: 'FAC-PME-001', client: 'BTP Atlantique SARL', total: 840000, status: 'Payée' }
    ]
  };

  function loadData() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      return s && s.sourcing ? s : JSON.parse(JSON.stringify(DEFAULT_DATA));
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }
  let data = loadData();
  function saveData() { try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch (_) {} }

  function openHub(section) {
    const old = document.getElementById('eqm-trade-modal');
    if (old) old.remove();

    let tab = section || 'trade';
    const wrap = document.createElement('div');
    wrap.id = 'eqm-trade-modal';
    wrap.className = 'eqm-r53-modal-backdrop';
    wrap.innerHTML = `
      <div class="eqm-r53-modal" role="dialog" aria-modal="true">
        <div class="eqm-r53-modal-head">
          <h3>🌍 Global Trade · EQUIPMALL EARN · CONNECT B2B · Passeport &amp; SaaS PME</h3>
          <button type="button" class="eqm-r53-modal-close" id="eqm-tr-close">✕</button>
        </div>
        <div class="eqm-r53-modal-body">
          <div class="eqm-r53-tabs" id="eqm-tr-tabs">
            <button type="button" class="eqm-r53-tab" data-tab="trade">🚢 Importer pour moi</button>
            <button type="button" class="eqm-r53-tab" data-tab="landed">🧮 Coût Rendu (Incoterms)</button>
            <button type="button" class="eqm-r53-tab" data-tab="earn">💼 EARN (6 profils)</button>
            <button type="button" class="eqm-r53-tab" data-tab="connect">🤝 CONNECT B2B</button>
            <button type="button" class="eqm-r53-tab" data-tab="assets">⚙️ Passeport · Circulaire · Location · SaaS</button>
          </div>
          <div id="eqm-tr-content"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    function render() {
      wrap.querySelectorAll('#eqm-tr-tabs .eqm-r53-tab').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
      });
      const box = document.getElementById('eqm-tr-content');

      if (tab === 'trade') {
        const list = data.sourcing.map((s, idx) => `
          <div class="eqm-r53-card" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <strong>${s.id} — ${s.item}</strong>
              <span class="eqm-r53-badge eqm-r53-badge-orange">Étape ${s.stateIdx + 1}/9 : ${SOURCING_STATES[s.stateIdx]}</span>
            </div>
            <div style="font-size:12px;color:#475569;margin:4px 0">Origine : ${s.origin} → Destination : ${s.dest} · Budget : ${s.budget} · ${s.services}</div>
            ${s.stateIdx < 8 ? `<button type="button" class="eqm-r53-btn eqm-r53-btn-navy" data-adv-src="${idx}">Avancer vers : ${SOURCING_STATES[s.stateIdx + 1]} →</button>` : '<span class="eqm-r53-badge eqm-r53-badge-green">✅ Livré &amp; Clôturé</span>'}
          </div>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice"><strong>Produit introuvable dans le catalogue local ?</strong> Demandez-nous de l'importer (V4.0 §12) : sourcing usines vérifiées, inspection, transit, douane et livraison clé en main.</div>
          ${list}
          <div class="eqm-r53-card">
            <h4>Nouvelle demande « Importer ce produit pour moi »</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Produit / Machine / Référence ou lien</label><input id="imp-item" placeholder="Ex: Presse à briques hydraulique QT4-25"></div>
              <div class="eqm-r53-field"><label>Pays &amp; ville de destination</label><input id="imp-dest" value="${window.EQM_CORE ? window.EQM_CORE.getMarketByCode(window.EQM_CORE.geo.deliveryCountry).name + ' (' + window.EQM_CORE.geo.deliveryCity + ')' : 'Togo (Lomé)'}"></div>
              <div class="eqm-r53-field"><label>Budget indicatif</label><input id="imp-budget" placeholder="Ex: 12 000 000 XOF"></div>
              <div class="eqm-r53-field"><label>Services souhaités</label><input id="imp-srv" value="Inspection + Fret maritime + Douane + Installation"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="imp-submit">Créer le dossier d'importation</button>
          </div>
        `;
        box.querySelectorAll('[data-adv-src]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-adv-src'));
            if (data.sourcing[i].stateIdx < 8) data.sourcing[i].stateIdx++;
            saveData(); render();
          };
        });
        document.getElementById('imp-submit').onclick = function () {
          const item = document.getElementById('imp-item').value.trim();
          if (!item) return;
          data.sourcing.unshift({
            id: 'IMP-' + Date.now().toString().slice(-5),
            item, origin: 'Sourcing International',
            dest: document.getElementById('imp-dest').value.trim() || 'Togo (Lomé)',
            qty: 1, budget: document.getElementById('imp-budget').value.trim() || 'Sur devis',
            stateIdx: 0, services: document.getElementById('imp-srv').value.trim()
          });
          saveData(); render();
        };
      } else if (tab === 'landed') {
        box.innerHTML = `
          <div class="eqm-r53-card">
            <h4>Calculateur de Coût Rendu (Landed Cost · V3.1 §10.2 &amp; V4.0 §13.3)</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Incoterm 2020</label><select id="lc-inco">${INCOTERMS.map(i => `<option value="${i}" ${i === 'CIF' ? 'selected' : ''}>${i}</option>`).join('')}</select></div>
              <div class="eqm-r53-field"><label>Prix fournisseur (USD)</label><input id="lc-price" type="number" value="10000"></div>
              <div class="eqm-r53-field"><label>Fret international + origine (USD)</label><input id="lc-freight" type="number" value="1800"></div>
              <div class="eqm-r53-field"><label>Assurance cargo (%)</label><input id="lc-ins" type="number" step="0.1" value="1.5"></div>
              <div class="eqm-r53-field"><label>Droits de douane + TVA estimés (%)</label><input id="lc-tax" type="number" value="28"></div>
              <div class="eqm-r53-field"><label>Transit, port &amp; livraison locale (USD)</label><input id="lc-dest" type="number" value="650"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="lc-calc-btn">Calculer le Coût Rendu Estimatif</button>
            <div id="lc-result" style="margin-top:12px"></div>
          </div>
        `;
        function calcLC() {
          const inco = document.getElementById('lc-inco').value;
          const p = Number(document.getElementById('lc-price').value) || 0;
          const f = Number(document.getElementById('lc-freight').value) || 0;
          const ins = (p + f) * ((Number(document.getElementById('lc-ins').value) || 0) / 100);
          const cif = p + f + ins;
          const tax = cif * ((Number(document.getElementById('lc-tax').value) || 0) / 100);
          const dest = Number(document.getElementById('lc-dest').value) || 0;
          const bank = (p + f) * 0.015;
          const totalUsd = cif + tax + dest + bank;
          const fx = 615;
          const totalXof = Math.round(totalUsd * fx);
          document.getElementById('lc-result').innerHTML = `
            <div class="eqm-r53-notice">
              <strong>Coût Rendu Estimatif (${inco}) : ${totalUsd.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} USD ≈ ${totalXof.toLocaleString('fr-FR')} XOF</strong><br>
              Détail : Valeur CIF ${Math.round(cif).toLocaleString('fr-FR')} USD · Douane/TVA estimée ${Math.round(tax).toLocaleString('fr-FR')} USD · Transit/local ${dest} USD · Change/banque ${Math.round(bank)} USD (taux indicatif 1 USD = ${fx} XOF verrouillé 24h).<br>
              <em>Simulation indicative distincte du coût réel définitif confirmé par déclarant en douane (V4.0 §13.2).</em>
            </div>
          `;
        }
        document.getElementById('lc-calc-btn').onclick = calcLC;
        calcLC();
      } else if (tab === 'earn') {
        const profiles = ['Affilié social', 'E-vendeur', 'Revendeur', 'Agent B2B', 'Prescripteur technique', 'Distributeur local'];
        const linksHtml = data.earnLinks.map(l => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <strong>${l.product}</strong> · Code : <code>${l.code}</code> · Commission : <span class="eqm-r53-badge eqm-r53-badge-green">${l.commRate}</span>
            <div style="font-size:12px;color:#475569;margin-top:4px">Clics : ${l.clicks} · Commandes validées : ${l.orders} · Solde dû (registre EARN séparé) : <strong>${l.due.toLocaleString('fr-FR')} XOF</strong></div>
          </div>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice"><strong>Règle anti-fraude EARN (V3.1 §7.2 &amp; V4.0 §16.4) :</strong> Aucune commission n'est versée pour le seul recrutement d'un autre affilié. Toute rémunération repose sur une vente ou prestation réelle, validée après période de retour.</div>
          <div class="eqm-r53-field">
            <label>Votre profil commercial EQUIPMALL EARN (6 profils officiels)</label>
            <select id="earn-prof">${profiles.map(p => `<option ${data.earnProfile === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
          </div>
          ${linksHtml}
          <div class="eqm-r53-card">
            <h4>Générer un lien traçable / Mini-boutique partageable</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Produit / Offre à promouvoir</label><input id="earn-prod" placeholder="Ex: Tracteur Agricole 50CV"></div>
              <div class="eqm-r53-field"><label>Canal (WhatsApp, Facebook, TikTok, CRM B2B)</label><input id="earn-chan" value="WhatsApp Business"></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="earn-gen">Générer Lien + QR Partageable</button>
          </div>
        `;
        document.getElementById('earn-prof').onchange = function (e) { data.earnProfile = e.target.value; saveData(); };
        document.getElementById('earn-gen').onclick = function () {
          const prod = document.getElementById('earn-prod').value.trim();
          if (!prod) return;
          const code = 'EQM-' + Math.random().toString(36).slice(2, 7).toUpperCase();
          data.earnLinks.unshift({ code, product: prod, clicks: 1, orders: 0, commRate: '5%', due: 0 });
          saveData(); render();
        };
      } else if (tab === 'connect') {
        const postsHtml = data.connectPosts.map((p, i) => `
          <div class="eqm-r53-card" style="margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <strong>${p.org}</strong>
              <span class="eqm-r53-badge eqm-r53-badge-blue">✔ ${p.badge}</span>
            </div>
            <div style="font-size:11px;color:#64748b;margin:2px 0 6px">Secteur : ${p.sector} · Badges vérifiés non achetables (V4.1 §9.1)</div>
            <p style="margin:0 0 8px;font-size:13px">${p.text}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="eqm-r53-btn eqm-r53-btn-soft" data-like="${i}">👍 Intéressé (${p.likes})</button>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" data-rfq="${i}">📩 Ouvrir négociation / RFQ (${p.rfqCount})</button>
            </div>
          </div>
        `).join('');
        box.innerHTML = `
          ${postsHtml}
          <div class="eqm-r53-card">
            <h4>Publier sur le fil professionnel EQUIPMALL CONNECT</h4>
            <div class="eqm-r53-field"><label>Annonce B2B (capacité, arrivage, besoin d'achat collectif)</label><textarea id="conn-txt" rows="2" placeholder="Ex: Recherche 300 panneaux solaires 550W pour projet rural Togo..."></textarea></div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="conn-pub">Publier sur CONNECT</button>
          </div>
        `;
        box.querySelectorAll('[data-like]').forEach(b => {
          b.onclick = function () { data.connectPosts[Number(b.getAttribute('data-like'))].likes++; saveData(); render(); };
        });
        box.querySelectorAll('[data-rfq]').forEach(b => {
          b.onclick = function () {
            const idx = Number(b.getAttribute('data-rfq'));
            data.connectPosts[idx].rfqCount++;
            saveData(); render();
            alert('Espace de négociation privé lié à cette offre ouvert ! Les coordonnées restent protégées selon la règle du marché.');
          };
        });
        document.getElementById('conn-pub').onclick = function () {
          const txt = document.getElementById('conn-txt').value.trim();
          if (!txt) return;
          data.connectPosts.unshift({ id: 'P' + Date.now(), org: 'Mon Organisation B2B', badge: 'Identité vérifiée', sector: 'Multi-secteurs', text: txt, likes: 1, rfqCount: 0 });
          saveData(); render();
        };
      } else if (tab === 'assets') {
        const passHtml = data.passports.map(p => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <strong>${p.model}</strong> <span class="eqm-r53-badge eqm-r53-badge-green">${p.condition}</span>
            <div style="font-size:12px;color:#475569;margin-top:4px">
              N° Série / QR-NFC : <code>${p.serial}</code> · Garantie : ${p.warranty} · Propriétaire : ${p.owner}<br>
              Historique SAV : ${p.lastService}
            </div>
          </div>
        `).join('');
        box.innerHTML = `
          <h4>Passeport Numérique d'Équipement &amp; Économie Circulaire (V3.1 §8.5 &amp; §12, V4.1 §16)</h4>
          ${passHtml}
          <div class="eqm-r53-grid-2" style="margin-top:10px">
            <div class="eqm-r53-card">
              <h4>🔧 Rental Hub &amp; Asset Finance / PAYGo</h4>
              <p style="font-size:12px;color:#475569;margin:0 0 8px">Location courte/longue durée avec état des lieux + dossier crédit/leasing/PAYGo transmis aux banques/SFD partenaires. <strong>Mode sûr IoT :</strong> aucun arrêt distant automatique sur équipement critique (V3.1 §8.4).</p>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" id="asset-fin-btn">Déposer un dossier Asset Finance / Location</button>
            </div>
            <div class="eqm-r53-card">
              <h4>🏢 SaaS EQUIPMALL BUSINESS (Mini-ERP PME)</h4>
              <p style="font-size:12px;color:#475569;margin:0 0 8px">Plans <strong>Starter, Business, Pro, Enterprise</strong> : CRM, stocks multi-dépôts, devis/factures, SAV, export réversible sans verrouillage (V3.1 §9.2).</p>
              <div style="font-size:12px;margin-bottom:8px">Factures PME suivies : <strong>${data.saasInvoices.length}</strong> (${data.saasInvoices[0].num} · ${data.saasInvoices[0].total.toLocaleString('fr-FR')} XOF)</div>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-green" id="saas-exp-btn">Exporter mes données PME (CSV réversible)</button>
            </div>
          </div>
        `;
        document.getElementById('asset-fin-btn').onclick = function () {
          alert('Dossier Asset Finance / Location créé ! Consentement enregistré — décision de crédit portée exclusivement par la banque / SFD partenaire.');
        };
        document.getElementById('saas-exp-btn').onclick = function () {
          const csv = 'Numero,Client,Total_XOF,Statut\n' + data.saasInvoices.map(i => `${i.num},"${i.client}",${i.total},${i.status}`).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'equipmall_saas_pme_export.csv';
          a.click();
        };
      }
    }

    wrap.querySelectorAll('#eqm-tr-tabs .eqm-r53-tab').forEach(b => {
      b.onclick = function () { tab = b.getAttribute('data-tab'); render(); };
    });
    function close() { wrap.remove(); }
    document.getElementById('eqm-tr-close').onclick = close;
    wrap.onclick = function (e) { if (e.target === wrap) close(); };
    render();
  }

  if (window.EQM_CORE) {
    window.EQM_CORE.registerModule({ id: 'global-trade-landed', name: 'Importer pour moi & Coût Rendu Incoterms', version: '5.5.0', division: 'GLOBAL TRADE', route: '#/trade-hub', featureFlag: 'import_for_me_9states' });
    window.EQM_CORE.registerModule({ id: 'equipmall-earn', name: 'EQUIPMALL EARN (6 profils)', version: '5.5.0', division: 'INTELLIGENCE', route: '#/earn', featureFlag: 'equipmall_earn_6profiles' });
    window.EQM_CORE.registerModule({ id: 'equipmall-connect', name: 'EQUIPMALL CONNECT B2B', version: '5.5.0', division: 'INTELLIGENCE', route: '#/connect', featureFlag: 'equipmall_connect_b2b' });
    window.EQM_CORE.registerModule({ id: 'assets-circular-saas', name: 'Passeport Équipement, Circulaire, Rental & SaaS PME', version: '5.5.0', division: 'EQUIPMENT', route: '#/assets-saas', featureFlag: 'equipment_passport_circular' });

    window.EQM_CORE.on('hub:open', function (e) {
      if (!e) return;
      if (['trade', 'earn', 'connect', 'assets'].includes(e.key)) openHub(e.key);
    });
  }

  window.addEventListener('hashchange', function () {
    if (location.hash === '#/trade-hub') openHub('trade');
    else if (location.hash === '#/earn') openHub('earn');
    else if (location.hash === '#/connect') openHub('connect');
    else if (location.hash === '#/assets-saas') openHub('assets');
  });
})();
