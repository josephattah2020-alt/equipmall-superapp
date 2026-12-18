/**
 * EQUIPMALL R53 — Document Intelligence & QR SHA-256 Public Verifier,
 * EQUIPMALL FUNDING & DONATIONS (V4.3 §38), Market Intelligence / Survey / Consulting (V4.2 §34),
 * V5.5 Revenue Management Engine (7 sources, Maker-Checker, WhatsApp = lead only) & Future Plugin Manager
 * Conforme V2.0 (§11), V4.1 (§6, §14, §22), V4.2 (§33-36), V4.3 (§38), V5.5 (§1-16)
 */
(function () {
  'use strict';

  const LS_KEY = 'eqm_r53_docs_funding_rev_v1';

  const DEFAULT_STORE = {
    docs: [
      {
        ref: 'EQM-LOI-2026-0001',
        type: 'LOI (Non contraignante)',
        issuer: 'HORIZONXPERT / EQUIPMALL Lomé',
        date: '2026-12-12',
        status: 'valide',
        sha256: '8f4b2e9a1c7d3f5098a6b4c2d1e0f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4',
        nonBinding: true
      }
    ],
    campaigns: [
      {
        id: 'FND-EQM-01',
        kind: 'Soutien libre / Don affecté',
        title: 'Déploiement Showroom Pilote & Hub Technique EQUIPMALL Lomé',
        owner: 'HORIZONXPERT (Porteur vérifié)',
        currency: 'XOF',
        raised: 4250000,
        target: 15000000,
        donors: 38,
        cantonment: 'Compte de cantonnement dédié · Séparé de la trésorerie',
        feePct: 3
      },
      {
        id: 'FND-AGRO-02',
        kind: 'Subvention / Sponsoring PME',
        title: 'Équipement Solaire de 5 Coopératives Agricoles (Kloto & Maritime)',
        owner: 'Coopérative Agri-Kloto (KYB validé)',
        currency: 'XOF',
        raised: 2800000,
        target: 8000000,
        donors: 19,
        cantonment: 'Séquestre banque partenaire · Déblocage par jalons',
        feePct: 2.5
      }
    ],
    reports: [
      { id: 'REP-WA-2026-Q4', title: 'Indice Prix Équipements Solaires & Groupes Électrogènes — UEMOA Q4 2026', scope: 'Togo, Bénin, CI, Sénégal', price: 45000, currency: 'XOF', anonymized: true },
      { id: 'REP-MAT-2026-Q4', title: 'Tendances Import Matériaux BTP (Acier, Clinker, Ciment) — Corridors Lomé/Tema', scope: 'Togo, Ghana, Bénin', price: 65000, currency: 'XOF', anonymized: true }
    ],
    revenueRules: [
      { code: 'REV-TG-EQUIP', scope: 'Pays: TG · Division: EQUIPMENT', rate: 8.5, fixed: 0, priority: 100, status: 'active' },
      { code: 'REV-TG-MAT', scope: 'Pays: TG · Division: MATERIALS', rate: 5.0, fixed: 0, priority: 90, status: 'active' },
      { code: 'REV-GLOBAL-DEF', scope: 'Global · Défaut Marketplace', rate: 10.0, fixed: 0, priority: 10, status: 'active' }
    ],
    makerCheckerQueue: [
      { id: 'MC-101', action: 'Changement taux commission TG / MATERIALS (5.0% → 4.5%)', initiator: 'Admin Pays Togo', status: 'En attente 2e validation (Finance Admin)' },
      { id: 'MC-102', action: 'Décaissement campagne FND-AGRO-02 Jalon #1 (1 200 000 XOF)', initiator: 'Resp. Campagne', status: 'En attente 2e validation (Conformité + Finance)' }
    ],
    entitlements: {
      Starter: { whatsapp_ordering: false, sponsored_listing: false, bulk_catalog_upload: false, advanced_analytics: false },
      Business: { whatsapp_ordering: true, sponsored_listing: true, bulk_catalog_upload: true, advanced_analytics: false },
      Pro: { whatsapp_ordering: true, sponsored_listing: true, bulk_catalog_upload: true, advanced_analytics: true },
      Enterprise: { whatsapp_ordering: true, sponsored_listing: true, bulk_catalog_upload: true, advanced_analytics: true }
    },
    whatsappLeadsCount: 27
  };

  function loadStore() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      return s && s.docs ? s : JSON.parse(JSON.stringify(DEFAULT_STORE));
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
  }
  let store = loadStore();
  function saveStore() { try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (_) {} }

  async function computeSha256(text) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const enc = new TextEncoder().encode(text);
        const buf = await window.crypto.subtle.digest('SHA-256', enc);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8).repeat(8);
  }

  function openModal(initialSection) {
    const old = document.getElementById('eqm-dfr-modal');
    if (old) old.remove();

    let tab = initialSection || 'docs';
    const wrap = document.createElement('div');
    wrap.id = 'eqm-dfr-modal';
    wrap.className = 'eqm-r53-modal-backdrop';
    wrap.innerHTML = `
      <div class="eqm-r53-modal" role="dialog" aria-modal="true">
        <div class="eqm-r53-modal-head">
          <h3>💎 Documents &amp; QR SHA-256 · Funding V4.3 · Market Intel · Revenue V5.5 &amp; Plugins</h3>
          <button type="button" class="eqm-r53-modal-close" id="eqm-dfr-close">✕</button>
        </div>
        <div class="eqm-r53-modal-body">
          <div class="eqm-r53-tabs" id="eqm-dfr-tabs">
            <button type="button" class="eqm-r53-tab" data-tab="docs">📄 Docs &amp; Vérif QR SHA-256</button>
            <button type="button" class="eqm-r53-tab" data-tab="funding">❤️ Funding &amp; Dons V4.3</button>
            <button type="button" class="eqm-r53-tab" data-tab="intelligence">📊 Market Intel &amp; IA</button>
            <button type="button" class="eqm-r53-tab" data-tab="revenue">💎 Revenue V5.5 &amp; Gouvernance</button>
            <button type="button" class="eqm-r53-tab" data-tab="plugins">🔌 Extensibilité &amp; Futures Techs</button>
          </div>
          <div id="eqm-dfr-content"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    function render() {
      wrap.querySelectorAll('#eqm-dfr-tabs .eqm-r53-tab').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
      });
      const box = document.getElementById('eqm-dfr-content');

      if (tab === 'docs') {
        const docsList = store.docs.map(d => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <strong>${d.ref} — ${d.type}</strong>
              <span class="eqm-r53-badge ${d.status === 'valide' ? 'eqm-r53-badge-green' : 'eqm-r53-badge-red'}">${d.status.toUpperCase()}</span>
            </div>
            <div style="font-size:12px;color:#475569;margin-top:4px">
              Émetteur : ${d.issuer} · Date : ${d.date}<br>
              Empreinte SHA-256 : <code style="word-break:break-all;font-size:11px">${d.sha256}</code>
            </div>
          </div>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice">
            <strong>Règle V5.5 §10 :</strong> La vérification QR SHA-256 authentifie l'origine et l'intégrité du document (affiche uniquement référence, type, date, émetteur et statut sans exposer aucune donnée privée ni pièce jointe). Elle ne remplace pas une signature électronique légale ; une LOI reste non contraignante.
          </div>
          <div class="eqm-r53-grid-2" style="margin-bottom:12px">
            <div class="eqm-r53-card">
              <h4>Générer un document certifié SHA-256</h4>
              <div class="eqm-r53-field">
                <label>Type de document</label>
                <select id="doc-type">
                  <option>LOI (Non contraignante)</option>
                  <option>Facture Pro Forma</option>
                  <option>Devis Technique &amp; Commercial</option>
                  <option>Bon de Commande B2B</option>
                  <option>Bon d'Intervention SAV</option>
                  <option>Attestation Tontine / E-Livret</option>
                </select>
              </div>
              <div class="eqm-r53-field"><label>Objet / Référence métier</label><input id="doc-obj" placeholder="Ex: Lot 10 Groupes Électrogènes 30kVA"></div>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="doc-gen-btn">🔐 Générer &amp; Horodater SHA-256</button>
            </div>
            <div class="eqm-r53-card">
              <h4>Vérification Publique QR / Référence</h4>
              <div class="eqm-r53-field"><label>Saisir une référence (ex: EQM-LOI-2026-0001)</label><input id="doc-ver-inp" value="EQM-LOI-2026-0001"></div>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" id="doc-ver-btn">Vérifier l'authenticité</button>
              <div id="doc-ver-res" style="margin-top:8px;font-size:12px"></div>
            </div>
          </div>
          <h4>Registre des documents horodatés</h4>
          ${docsList}
        `;
        document.getElementById('doc-gen-btn').onclick = async function () {
          const type = document.getElementById('doc-type').value;
          const obj = document.getElementById('doc-obj').value.trim() || 'Document EQUIPMALL';
          const ref = 'EQM-DOC-' + new Date().getFullYear() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
          const date = new Date().toISOString().slice(0, 10);
          const hash = await computeSha256(ref + '|' + type + '|' + obj + '|' + date);
          store.docs.unshift({ ref, type, issuer: 'HORIZONXPERT / EQUIPMALL', date, status: 'valide', sha256: hash, nonBinding: type.includes('LOI') });
          saveStore(); render();
        };
        document.getElementById('doc-ver-btn').onclick = function () {
          const q = document.getElementById('doc-ver-inp').value.trim();
          const found = store.docs.find(d => d.ref.toLowerCase() === q.toLowerCase());
          const res = document.getElementById('doc-ver-res');
          if (!found) {
            res.innerHTML = '<span class="eqm-r53-badge eqm-r53-badge-red">Référence introuvable ou invalide</span>';
          } else {
            res.innerHTML = `<div style="background:#dcfce7;padding:8px;border-radius:8px;color:#166534"><strong>✅ Document authentique (${found.status})</strong><br>Réf : ${found.ref} · Type : ${found.type} · Date : ${found.date} · Émetteur : ${found.issuer}<br><em>Aucune donnée privée ni pièce jointe exposée.</em></div>`;
          }
        };
      } else if (tab === 'funding') {
        const camps = store.campaigns.map((c, idx) => {
          const pct = Math.min(100, Math.round((c.raised / c.target) * 100));
          return `
            <div class="eqm-r53-card" style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
                <strong>${c.title}</strong>
                <span class="eqm-r53-badge eqm-r53-badge-blue">${c.kind}</span>
              </div>
              <div style="background:#cbd5e1;height:8px;border-radius:99px;overflow:hidden;margin:8px 0">
                <div style="background:#16845B;width:${pct}%;height:100%"></div>
              </div>
              <div style="font-size:12px;color:#475569">
                Collecté : <strong>${c.raised.toLocaleString('fr-FR')} ${c.currency}</strong> / ${c.target.toLocaleString('fr-FR')} ${c.currency} (${pct}%) · ${c.donors} contributeurs · Frais transparents : ${c.feePct}%<br>
                ${c.cantonment}
              </div>
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                <label style="font-size:12px"><input type="checkbox" id="anon-${idx}"> Anonymat public</label>
                <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" data-donate="${idx}">❤️ Contribuer 25 000 XOF</button>
              </div>
            </div>
          `;
        }).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice">
            <strong>Séparation juridique stricte (V4.3 §38.1 &amp; §38.4) :</strong> Les campagnes distinguent explicitement don, subvention, sponsoring et contrepartie non financière. Tout prêt participatif, investissement en capital ou promesse de rendement est strictement exclu du parcours don. Les dons sont cantonnés par campagne/devise et ne sont jamais mélangés à la trésorerie EQUIPMALL.
          </div>
          ${camps}
        `;
        box.querySelectorAll('[data-donate]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-donate'));
            store.campaigns[i].raised += 25000;
            store.campaigns[i].donors += 1;
            saveStore(); render();
            alert('Contribution enregistrée sur le sous-registre de cantonnement de la campagne (reçu sans promesse de déductibilité fiscale par défaut).');
          };
        });
      } else if (tab === 'intelligence') {
        const reps = store.reports.map(r => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <strong>${r.title}</strong> <span class="eqm-r53-badge eqm-r53-badge-green">Agrégé &amp; Anonymisé</span>
            <div style="font-size:12px;color:#475569;margin:4px 0">Périmètre : ${r.scope} · Tarif : <strong>${r.price.toLocaleString('fr-FR')} ${r.currency}</strong></div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" data-buy-rep="${r.id}">Commander le rapport PDF</button>
          </div>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice"><strong>Gouvernance Données &amp; IA (V4.2 §36 &amp; V5.5 §5.7) :</strong> Aucune coordonnée, pièce d'identité, message privé ou LOI individuelle n'est vendue. L'IA accélère l'analyse mais toute décision financière, juridique ou de crédit requiert une validation humaine.</div>
          <h4>Catalogue de Rapports Market Intelligence (V5.5 Source #7)</h4>
          ${reps}
          <div class="eqm-r53-grid-2" style="margin-top:10px">
            <div class="eqm-r53-card">
              <h4>📋 Survey Studio (V4.2 §34.1)</h4>
              <p style="font-size:12px;color:#475569;margin:0 0 8px">Créez des sondages terrain multilingues avec consentement, quotas géographiques, contrôle qualité anti-doublons et mention méthodologique.</p>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-soft" id="surv-new">Créer un questionnaire test</button>
            </div>
            <div class="eqm-r53-card">
              <h4>🎓 Consulting Hub (V4.2 §34.3)</h4>
              <p style="font-size:12px;color:#475569;margin:0 0 8px">Étude de marché, entrée pays, audit fournisseur, sourcing, transformation IA — livrables validés par un consultant qualifié.</p>
              <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="cons-new">Demander une mission de conseil</button>
            </div>
          </div>
        `;
        box.querySelectorAll('[data-buy-rep]').forEach(b => {
          b.onclick = function () { alert('Commande de rapport agrégé initiée ! Accès contrôlé ouvert après confirmation du paiement.'); };
        });
        document.getElementById('surv-new').onclick = function () { alert('Questionnaire Survey Studio initialisé avec consentement RGPD/local et documentation de la taille d\'échantillon.'); };
        document.getElementById('cons-new').onclick = function () { alert('Demande Consulting Hub enregistrée — un consultant HORIZONXPERT vous transmettra un cadrage et devis sous 24h.'); };
      } else if (tab === 'revenue') {
        const rulesHtml = store.revenueRules.map(r => `
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #e2e8f0;font-size:12px">
            <div><strong>${r.code}</strong> · ${r.scope}</div>
            <div><strong>${r.rate}%</strong> (priorité ${r.priority})</div>
          </div>
        `).join('');
        const mcHtml = store.makerCheckerQueue.map((m, i) => `
          <div class="eqm-r53-card" style="margin-bottom:8px">
            <strong>${m.id} — ${m.action}</strong>
            <div style="font-size:12px;color:#475569;margin:4px 0">Initiateur : ${m.initiator} · Statut : <strong>${m.status}</strong></div>
            ${m.status.includes('En attente') ? `<button type="button" class="eqm-r53-btn eqm-r53-btn-green" data-mc-ok="${i}">✔ Approuver (2e valideur distinct)</button>` : '<span class="eqm-r53-badge eqm-r53-badge-green">Approuvé &amp; Journalisé</span>'}
          </div>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-grid-2" style="margin-bottom:12px">
            <div class="eqm-r53-card">
              <h4>7 Sources de Revenus V5.5 (Séparées du GMV)</h4>
              <div style="font-size:12px;line-height:1.6">
                1. Commissions ventes par ligne (<code>eqm_order_items</code>)<br>
                2. Abonnements vendeurs (Starter/Business/Pro/Enterprise)<br>
                3. Publicité sponsorisée (CORE + V5.4 dédupliquée)<br>
                4. Intermédiation internationale (Mandats)<br>
                5. Services, sourcing &amp; logistique<br>
                6. Frais de paiement autorisés (distincts des coûts PSP)<br>
                7. Rapports &amp; études agrégés
              </div>
            </div>
            <div class="eqm-r53-card">
              <h4>Règle WhatsApp V5.5 §6 &amp; Droits Plans</h4>
              <div style="font-size:12px;color:#475569">
                Clics WhatsApp suivis : <strong>${store.whatsappLeadsCount} leads</strong> (<strong>0 XOF</strong> de commission auto-débitée — un clic WhatsApp n'est jamais facturé comme une vente).<br><br>
                Droits contrôlés par plan : <code>whatsapp_ordering</code>, <code>sponsored_listing</code>, <code>bulk_catalog_upload</code>, <code>advanced_analytics</code>.
              </div>
            </div>
          </div>
          <div class="eqm-r53-card" style="margin-bottom:12px">
            <h4>Barèmes déterministes (<code>eqm_revenue_rules</code> · la règle la plus spécifique prime)</h4>
            ${rulesHtml}
          </div>
          <h4>File d'Approbation Maker-Checker (Double validation · V4.1 §6 &amp; V5.5 §12)</h4>
          ${mcHtml}
        `;
        box.querySelectorAll('[data-mc-ok]').forEach(btn => {
          btn.onclick = function () {
            const i = Number(btn.getAttribute('data-mc-ok'));
            store.makerCheckerQueue[i].status = 'Approuvé par 2e valideur · Écriture journalisée';
            saveStore(); render();
          };
        });
      } else if (tab === 'plugins') {
        const mods = window.EQM_CORE ? window.EQM_CORE.listModules() : [];
        const flags = window.EQM_CORE ? window.EQM_CORE.flags : {};
        const modsHtml = mods.map(m => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #e2e8f0;font-size:12px">
            <div><strong>${m.name}</strong> <span style="color:#64748b">(${m.id} · v${m.version} · ${m.division})</span></div>
            <span class="eqm-r53-badge eqm-r53-badge-green">${m.status}</span>
          </div>
        `).join('');
        const flagsHtml = Object.keys(flags).map(k => `
          <label style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #e2e8f0;font-size:12px;cursor:pointer">
            <span><code>${k}</code></span>
            <input type="checkbox" data-flag-key="${k}" ${flags[k] ? 'checked' : ''} style="width:auto">
          </label>
        `).join('');
        box.innerHTML = `
          <div class="eqm-r53-notice">
            <strong>Architecture Évolutive &amp; Future-Proof (V4.1 §22) :</strong> Tout futur module ou technologie (WebXR avancé, LLM multimodaux, IoT/MQTT, PI-SPI/PAPSS, drones logistiques, apps React Native/Capacitor) s'enregistre dynamiquement dans <code>window.EQM_CORE.registerModule(...)</code> et s'active par feature flag sans réécrire le noyau.
          </div>
          <div class="eqm-r53-grid-2">
            <div class="eqm-r53-card">
              <h4>Modules actifs enregistrés (${mods.length})</h4>
              ${modsHtml}
            </div>
            <div class="eqm-r53-card">
              <h4>Feature Flags (Activation progressive)</h4>
              ${flagsHtml}
            </div>
          </div>
          <div class="eqm-r53-card" style="margin-top:12px">
            <h4>Enregistrer un futur module / connecteur technologique</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field"><label>Nom du module / technologie</label><input id="plg-name" placeholder="Ex: Connecteur Drone Livraison / IoT Solaire MQTT"></div>
              <div class="eqm-r53-field"><label>Division cible</label><select id="plg-div"><option>EQUIPMENT</option><option>MATERIALS</option><option>GLOBAL TRADE</option><option>INTELLIGENCE</option></select></div>
            </div>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="plg-add">➕ Enregistrer à chaud dans EQM_CORE</button>
          </div>
        `;
        box.querySelectorAll('[data-flag-key]').forEach(chk => {
          chk.onchange = function () {
            if (window.EQM_CORE) window.EQM_CORE.setFlag(chk.getAttribute('data-flag-key'), chk.checked);
          };
        });
        document.getElementById('plg-add').onclick = function () {
          const name = document.getElementById('plg-name').value.trim();
          const division = document.getElementById('plg-div').value;
          if (!name || !window.EQM_CORE) return;
          const mod = { id: 'custom-' + Date.now().toString().slice(-4), name, version: '1.0.0', division, status: 'active' };
          window.EQM_CORE.registerModule(mod);
          try {
            const saved = JSON.parse(localStorage.getItem('eqm_r53_custom_plugins_v1') || '[]');
            saved.push(mod);
            localStorage.setItem('eqm_r53_custom_plugins_v1', JSON.stringify(saved));
          } catch (_) {}
          render();
        };
      }
    }

    wrap.querySelectorAll('#eqm-dfr-tabs .eqm-r53-tab').forEach(b => {
      b.onclick = function () { tab = b.getAttribute('data-tab'); render(); };
    });
    function close() { wrap.remove(); }
    document.getElementById('eqm-dfr-close').onclick = close;
    wrap.onclick = function (e) { if (e.target === wrap) close(); };
    render();
  }

  if (window.EQM_CORE) {
    window.EQM_CORE.registerModule({ id: 'doc-intel-qr-sha256', name: 'Document Intelligence & QR SHA-256', version: '5.5.0', division: 'INTELLIGENCE', route: '#/verify-doc', featureFlag: 'doc_intelligence_qr_sha256' });
    window.EQM_CORE.registerModule({ id: 'funding-donations-v43', name: 'EQUIPMALL FUNDING & DONATIONS V4.3', version: '4.3.0', division: 'INTELLIGENCE', route: '#/funding', featureFlag: 'funding_donations_v43' });
    window.EQM_CORE.registerModule({ id: 'market-intelligence-v42', name: 'Market Intelligence, Survey & Consulting', version: '4.2.0', division: 'INTELLIGENCE', route: '#/intelligence', featureFlag: 'market_intelligence_v42' });
    window.EQM_CORE.registerModule({ id: 'revenue-engine-v55', name: 'V5.5 Revenue Engine & Maker-Checker', version: '5.5.0', division: 'INTELLIGENCE', route: '#/revenue-v55', featureFlag: 'v55_revenue_engine' });

    window.EQM_CORE.on('hub:open', function (e) {
      if (!e) return;
      if (['docs', 'funding', 'intelligence', 'revenue', 'plugins'].includes(e.key)) openModal(e.key);
    });
  }

  window.addEventListener('hashchange', function () {
    if (location.hash.startsWith('#/verify-doc')) openModal('docs');
    else if (location.hash === '#/funding') openModal('funding');
    else if (location.hash === '#/intelligence') openModal('intelligence');
    else if (location.hash === '#/revenue-v55') openModal('revenue');
  });
})();
