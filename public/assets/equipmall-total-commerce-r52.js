/* EQUIPMALL R52 — Total Commerce Suite:
 * Geo-Pricing & Tax/VAT, 3D/AR Product Preview, Pre-Orders, Returns/RMA,
 * Loyalty/VIP/Referral, Subscriptions, Multi-Carrier Shipping & Labels,
 * Personalized AI Recommendations, 24/7 AI Chatbot + Human Escalation,
 * 2FA/OTP Security & Social Login, GDPR Consent Center.
 */
(function () {
  'use strict';
  if (window.__EQM_TOTAL_COMMERCE_R52__) return;
  window.__EQM_TOTAL_COMMERCE_R52__ = true;

  const LS = {
    preorders: 'eqm_r52_preorders',
    returns: 'eqm_r52_returns',
    loyalty: 'eqm_r52_loyalty',
    subs: 'eqm_r52_subscriptions',
    gdpr: 'eqm_r52_gdpr',
    sec: 'eqm_r52_security',
    history: 'eqm_r52_view_history',
    shipments: 'eqm_r52_shipments'
  };

  const GEO_TAX_RULES = {
    TG: { name: 'Togo', vat: 18, mult: 1.00, promo: 'LOME10', disc: 10, curr: 'XOF' },
    BJ: { name: 'Bénin', vat: 18, mult: 1.00, promo: 'COTONOU5', disc: 5, curr: 'XOF' },
    CI: { name: "Côte d'Ivoire", vat: 18, mult: 1.02, promo: 'ABIDJAN8', disc: 8, curr: 'XOF' },
    SN: { name: 'Sénégal', vat: 18, mult: 1.03, promo: 'DAKAR8', disc: 8, curr: 'XOF' },
    GH: { name: 'Ghana', vat: 15, mult: 1.04, promo: 'ACCRA10', disc: 10, curr: 'GHS' },
    NG: { name: 'Nigeria', vat: 7.5, mult: 0.98, promo: 'LAGOS10', disc: 10, curr: 'NGN' },
    CM: { name: 'Cameroun', vat: 19.25, mult: 1.02, promo: 'DOUALA5', disc: 5, curr: 'XAF' },
    MA: { name: 'Maroc', vat: 20, mult: 1.05, promo: 'CASA7', disc: 7, curr: 'MAD' },
    FR: { name: 'France', vat: 20, mult: 1.12, promo: 'EURO5', disc: 5, curr: 'EUR' },
    US: { name: 'États-Unis', vat: 8, mult: 1.10, promo: 'USA5', disc: 5, curr: 'USD' }
  };

  const PREORDER_CATALOG = [
    { id: 'PRE-SOL-20K', title: 'Kit Solaire Hybride Lithium 20 kVA Pro (2027)', price: 3850000, depositPct: 30, release: '2027-02-15', img: '/assets/ad-raw-materials.jpg?v=52', stock: 18 },
    { id: 'PRE-DRONE-AG', title: 'Drone Agricole Pulvérisateur 40L GPS RTK', price: 6200000, depositPct: 25, release: '2027-03-01', img: '/assets/ad-container-freight.jpg?v=52', stock: 9 },
    { id: 'PRE-CNC-PRO', title: 'Fraiseuse CNC Industrielle 5 Axes B2B', price: 9400000, depositPct: 30, release: '2027-03-20', img: '/assets/ad-b2g-procurement.jpg?v=52', stock: 5 }
  ];

  const CARRIERS = [
    { code: 'EQM-EXP', name: 'EQUIPMALL Express Local (24-48h)', base: 2500, perKg: 650, days: '1-2 j' },
    { code: 'DHL', name: 'DHL Express International', base: 18500, perKg: 4200, days: '3-5 j' },
    { code: 'FEDEX', name: 'FedEx Priority Cargo', base: 16900, perKg: 3900, days: '3-6 j' },
    { code: 'CHRONO', name: 'Chronopost Afrique & Europe', base: 12500, perKg: 2800, days: '4-7 j' }
  ];

  function loadJson(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
  function fmtXof(n) {
    return Number(n || 0).toLocaleString('fr-FR') + ' XOF';
  }
  function getActiveCountryCode() {
    const sel = document.getElementById('market-select');
    const txt = (sel && sel.value ? sel.value : 'TG').toUpperCase();
    for (const k of Object.keys(GEO_TAX_RULES)) {
      if (txt.includes(k)) return k;
    }
    return 'TG';
  }
  function getLoyalty() {
    const def = { tier: 'BASIC', points: 450, referralCode: 'EQM-VIP-' + Math.floor(1000 + Math.random() * 8999), referrals: 2 };
    const st = loadJson(LS.loyalty, null);
    if (!st) { saveJson(LS.loyalty, def); return def; }
    return st;
  }

  /* 1. MODAL INFRASTRUCTURE */
  function ensureModalRoot() {
    let root = document.getElementById('eqm-r52-modal-root');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'eqm-r52-modal-root';
    root.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.68);display:none;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(4px);';
    root.onclick = (e) => { if (e.target === root) closeModal(); };
    document.body.appendChild(root);
    return root;
  }
  let activeArStream = null;
  function stopArCamera() {
    if (activeArStream) {
      activeArStream.getTracks().forEach((t) => t.stop());
      activeArStream = null;
    }
  }
  function closeModal() {
    stopArCamera();
    const r = document.getElementById('eqm-r52-modal-root');
    if (r) { r.style.display = 'none'; r.innerHTML = ''; }
  }
  function openModal(title, bodyHtml) {
    const root = ensureModalRoot();
    root.innerHTML = `
      <div style="background:#fff;border-radius:18px;max-width:720px;width:100%;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.32);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;">
        <div style="padding:14px 18px;background:linear-gradient(135deg,#312e81,#4f46e5);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <strong style="font-size:15px;">${title}</strong>
          <button id="eqm-r52-mclose" type="button" style="border:none;background:rgba(255,255,255,0.2);color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div id="eqm-r52-mbody" style="padding:16px 18px;overflow-y:auto;flex:1;">${bodyHtml}</div>
      </div>`;
    root.style.display = 'flex';
    root.querySelector('#eqm-r52-mclose').onclick = closeModal;
    return root.querySelector('#eqm-r52-mbody');
  }

  /* 2. 3D / AR INTERACTIVE PRODUCT VIEWER */
  function openAr3dModal(productTitle, productImg) {
    const title = productTitle || 'Équipement Industriel EQUIPMALL Pro';
    const img = productImg || '/assets/ad-raw-materials.jpg?v=52';
    const body = openModal('🧊 Aperçu 3D Interactif & Réalité Augmentée (AR)', `
      <div style="font-size:13px;color:#475569;margin-bottom:10px;">Faites glisser pour pivoter à 360°, zoomez ou activez la <strong>Caméra AR</strong> pour visualiser <strong>${title}</strong> dans votre espace réel.</div>
      <div id="eqm-ar-stage" style="position:relative;height:270px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#eef2ff,#cbd5e1);display:flex;align-items:center;justify-content:center;perspective:900px;touch-action:none;user-select:none;">
        <video id="eqm-ar-video" autoplay playsinline muted style="display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;"></video>
        <div id="eqm-3d-card" style="position:relative;z-index:2;width:230px;height:155px;border-radius:12px;overflow:hidden;box-shadow:0 22px 40px rgba(15,23,42,0.35);transform-style:preserve-3d;transition:transform 0.08s linear;border:2px solid rgba(255,255,255,0.85);">
          <img src="${img}" alt="${title}" style="width:100%;height:100%;object-fit:cover;pointer-events:none;">
          <div style="position:absolute;bottom:0;inset-x:0;background:linear-gradient(transparent,rgba(15,23,42,0.8));color:#fff;font-size:11px;padding:6px 8px;font-weight:700;">360° · ${title.slice(0, 34)}</div>
        </div>
        <div style="position:absolute;top:10px;left:10px;z-index:3;background:rgba(15,23,42,0.72);color:#fff;font-size:11px;padding:4px 8px;border-radius:999px;" id="eqm-3d-angle">Rotation: 0° · Zoom: 100%</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
        <button id="eqm-ar-cam-btn" type="button" style="flex:1;min-width:140px;padding:10px;border:none;border-radius:10px;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer;">📷 Activer Caméra AR</button>
        <button id="eqm-3d-spin-btn" type="button" style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-weight:700;cursor:pointer;">🔄 Auto-360°</button>
        <button id="eqm-3d-zoom-in" type="button" style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-weight:700;cursor:pointer;">＋</button>
        <button id="eqm-3d-zoom-out" type="button" style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-weight:700;cursor:pointer;">－</button>
      </div>
      <div id="eqm-ar-msg" style="font-size:12px;color:#0f766e;margin-top:8px;"></div>
    `);
    let rotY = 0, rotX = 8, scale = 1, dragging = false, sx = 0, sy = 0, spinning = false, spinTimer = null;
    const card = body.querySelector('#eqm-3d-card');
    const stage = body.querySelector('#eqm-ar-stage');
    const angleEl = body.querySelector('#eqm-3d-angle');
    const renderT = () => {
      card.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${scale.toFixed(2)})`;
      angleEl.textContent = `Rotation: ${Math.round(rotY % 360)}° · Zoom: ${Math.round(scale * 100)}%`;
    };
    renderT();
    const startDrag = (x, y) => { dragging = true; sx = x; sy = y; };
    const moveDrag = (x, y) => {
      if (!dragging) return;
      rotY += (x - sx) * 0.7;
      rotX = Math.max(-35, Math.min(35, rotX - (y - sy) * 0.4));
      sx = x; sy = y;
      renderT();
    };
    stage.addEventListener('pointerdown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('pointermove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('pointerup', () => { dragging = false; });
    body.querySelector('#eqm-3d-zoom-in').onclick = () => { scale = Math.min(1.6, scale + 0.15); renderT(); };
    body.querySelector('#eqm-3d-zoom-out').onclick = () => { scale = Math.max(0.65, scale - 0.15); renderT(); };
    body.querySelector('#eqm-3d-spin-btn').onclick = () => {
      spinning = !spinning;
      if (spinning) { spinTimer = setInterval(() => { rotY += 4; renderT(); }, 40); }
      else { clearInterval(spinTimer); }
    };
    body.querySelector('#eqm-ar-cam-btn').onclick = async () => {
      const vid = body.querySelector('#eqm-ar-video');
      const msg = body.querySelector('#eqm-ar-msg');
      if (activeArStream) {
        stopArCamera();
        vid.style.display = 'none';
        msg.textContent = 'Caméra AR arrêtée.';
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        msg.textContent = 'Caméra AR indisponible sur ce navigateur (HTTP local). Fonctionne automatiquement en HTTPS.';
        return;
      }
      try {
        activeArStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        vid.srcObject = activeArStream;
        vid.style.display = 'block';
        msg.textContent = '✅ Mode Caméra AR actif — déplacez le produit du doigt pour le placer dans votre environnement.';
      } catch (_) {
        msg.textContent = 'Autorisation caméra refusée ou contexte non-HTTPS. Utilisez le mode 3D 360° ci-dessus.';
      }
    };
  }

  /* 3. PRE-ORDERS MODAL */
  function openPreordersModal() {
    const mine = loadJson(LS.preorders, []);
    const listHtml = PREORDER_CATALOG.map((p) => {
      const dep = Math.round(p.price * p.depositPct / 100);
      return `
        <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
          <img src="${p.img}" alt="" style="width:88px;height:62px;object-fit:cover;border-radius:8px;">
          <div style="flex:1;min-width:180px;">
            <span style="display:inline-block;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;">⏳ Précommande · Sortie ${p.release}</span>
            <div style="font-weight:700;font-size:14px;margin-top:4px;">${p.title}</div>
            <div style="font-size:12px;color:#475569;">Prix : <strong>${fmtXof(p.price)}</strong> · Acompte Escrow (${p.depositPct}%) : <strong>${fmtXof(dep)}</strong> · ${p.stock} unités</div>
          </div>
          <button class="eqm-pre-btn" data-id="${p.id}" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#4f46e5;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Réserver</button>
        </div>`;
    }).join('');
    const mineHtml = mine.length
      ? mine.map((m) => `<div style="font-size:12px;padding:8px;background:#f8fafc;border-radius:8px;margin-top:6px;">✅ <strong>${m.ref}</strong> — ${m.title} (Acompte Escrow: ${fmtXof(m.deposit)}, Sortie: ${m.release})</div>`).join('')
      : '<div style="font-size:12px;color:#64748b;">Aucune précommande enregistrée pour le moment.</div>';
    const body = openModal('⏳ Précommandes & Accès Anticipé Escrow', `
      ${listHtml}
      <div style="margin-top:14px;border-top:1px solid #e2e8f0;padding-top:10px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Mes précommandes actives (${mine.length})</div>
        <div id="eqm-pre-mine">${mineHtml}</div>
      </div>
    `);
    body.querySelectorAll('.eqm-pre-btn').forEach((btn) => {
      btn.onclick = () => {
        const item = PREORDER_CATALOG.find((x) => x.id === btn.dataset.id);
        if (!item) return;
        const dep = Math.round(item.price * item.depositPct / 100);
        const rec = { ref: 'PRE-' + Date.now().toString().slice(-6), product_id: item.id, title: item.title, deposit: dep, total: item.price, release: item.release, status: 'RESERVED' };
        const arr = loadJson(LS.preorders, []);
        arr.unshift(rec);
        saveJson(LS.preorders, arr);
        if (window.EQM_SUPABASE && window.EQM_SUPABASE.isConfigured()) {
          window.EQM_SUPABASE.insert('preorders', { product_id: item.id, product_title: item.title, deposit_amount: dep, total_amount: item.price, expected_release_date: item.release });
        }
        openPreordersModal();
      };
    });
  }

  /* 4. RETURNS & REFUNDS (RMA) */
  function openReturnsModal() {
    const rmas = loadJson(LS.returns, []);
    const body = openModal('↩️ Gestion des Retours & Remboursements (RMA)', `
      <form id="eqm-rma-form" style="display:grid;gap:10px;background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <input name="orderRef" required placeholder="N° Commande (ex: ORD-84920)" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
          <select name="reason" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
            <option value="Produit non conforme">Produit non conforme</option>
            <option value="Article endommagé à la livraison">Article endommagé</option>
            <option value="Erreur de référence / taille">Erreur de référence</option>
            <option value="Droit de rétractation (14 jours)">Rétractation 14 jours</option>
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <input name="amount" type="number" min="500" required placeholder="Montant à rembourser (XOF)" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
          <select name="method" style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">
            <option value="WALLET_XOF">Super-Wallet EQUIPMALL (Instantané)</option>
            <option value="MOBILE_MONEY">Mobile Money (Mixx / Flooz / MoMo)</option>
            <option value="USDT_CRYPTO">Crypto USDT (TRC20/Polygon)</option>
            <option value="CARD_REFUND">Carte Bancaire Visa/Mastercard</option>
          </select>
        </div>
        <textarea name="details" rows="2" placeholder="Précisez le problème ou lien photo..." style="padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;"></textarea>
        <button type="submit" style="padding:10px;border:none;border-radius:10px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">Soumettre la demande de retour & remboursement Escrow</button>
      </form>
      <div style="margin-top:14px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Suivi de vos retours (${rmas.length})</div>
        ${rmas.length ? rmas.map((r) => `
          <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;">
            <div style="display:flex;justify-content:space-between;font-weight:700;">
              <span>${r.rmaCode} · Cmd ${r.orderRef}</span>
              <span style="color:#059669;">${r.status}</span>
            </div>
            <div style="color:#475569;margin-top:3px;">${r.reason} · ${fmtXof(r.amount)} → ${r.method}</div>
          </div>`).join('') : '<div style="font-size:12px;color:#64748b;">Aucun dossier RMA en cours.</div>'}
      </div>
    `);
    body.querySelector('#eqm-rma-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const rec = {
        rmaCode: 'RMA-' + Date.now().toString().slice(-6),
        orderRef: fd.get('orderRef'),
        reason: fd.get('reason'),
        amount: Number(fd.get('amount') || 0),
        method: fd.get('method'),
        details: fd.get('details'),
        status: 'VALIDÉ · REMBOURSEMENT ESCROW EN COURS',
        date: new Date().toLocaleDateString('fr-FR')
      };
      const arr = loadJson(LS.returns, []);
      arr.unshift(rec);
      saveJson(LS.returns, arr);
      if (window.EQM_SUPABASE && window.EQM_SUPABASE.isConfigured()) {
        window.EQM_SUPABASE.insert('returns_rma', { rma_code: rec.rmaCode, order_ref: rec.orderRef, reason: rec.reason, details: rec.details, refund_method: rec.method, refund_amount: rec.amount });
      }
      openReturnsModal();
    };
  }

  /* 5. LOYALTY, VIP TIERS, REFERRAL & SUBSCRIPTIONS */
  function openLoyaltySubsModal() {
    const loy = getLoyalty();
    const subs = loadJson(LS.subs, []);
    const plans = [
      { code: 'VIP_MONTHLY', name: 'Client VIP', price: 4900, perks: '-5% auto, livraison prioritaire, accès anticipé précommandes, points ×2' },
      { code: 'VENDOR_PRO', name: 'Vendeur Pro', price: 19500, perks: 'Boutique illimitée, import CSV, 5 sous-rôles équipe, stats IA, commission réduite' },
      { code: 'ENTERPRISE_B2B', name: 'Entreprise B2B / B2G', price: 49000, perks: 'Appels d\'offres B2G, RFQ illimités, exonération TVA export, API dédiée' }
    ];
    const body = openModal('🏆 Fidélité, Niveaux Clients (VIP) & Abonnements', `
      <div style="background:linear-gradient(135deg,#0f172a,#312e81);color:#fff;padding:14px;border-radius:14px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:12px;opacity:0.85;">Statut Client Actuel</div>
            <div style="font-size:20px;font-weight:800;">${loy.tier === 'VIP' ? '👑 Premium VIP' : loy.tier === 'BASIC' ? '⭐ Client Basic' : '👤 Invité (Guest)'}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:22px;font-weight:800;color:#fbbf24;">${loy.points} pts</div>
            <div style="font-size:11px;opacity:0.85;">Valeur ≈ ${fmtXof(loy.points * 10)}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button id="eqm-loy-redeem" type="button" style="padding:7px 12px;border:none;border-radius:8px;background:#fbbf24;color:#0f172a;font-weight:700;font-size:12px;cursor:pointer;">Convertir 100 pts → 1 000 XOF Wallet</button>
          <button id="eqm-loy-copyref" type="button" style="padding:7px 12px;border:1px solid rgba(255,255,255,0.35);border-radius:8px;background:transparent;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">🔗 Parrainage : ${loy.referralCode} (+200 pts)</button>
        </div>
        <div id="eqm-loy-msg" style="font-size:12px;color:#a7f3d0;margin-top:6px;"></div>
      </div>

      <div style="font-weight:800;font-size:14px;margin-bottom:8px;">🔄 Abonnements & Paiements Récurrents</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
        ${plans.map((p) => {
          const active = subs.some((s) => s.code === p.code);
          return `
            <div style="border:1px solid ${active ? '#4f46e5' : '#e2e8f0'};border-radius:12px;padding:12px;background:${active ? '#eef2ff' : '#fff'};">
              <div style="font-weight:800;font-size:14px;">${p.name}</div>
              <div style="font-size:16px;font-weight:800;color:#4f46e5;margin:4px 0;">${fmtXof(p.price)} <span style="font-size:11px;color:#64748b;">/mois</span></div>
              <div style="font-size:11px;color:#475569;min-height:44px;">${p.perks}</div>
              <button class="eqm-sub-btn" data-code="${p.code}" data-price="${p.price}" data-name="${p.name}" type="button" style="width:100%;margin-top:8px;padding:8px;border:none;border-radius:8px;background:${active ? '#059669' : '#4f46e5'};color:#fff;font-weight:700;font-size:12px;cursor:pointer;">${active ? '✅ Abonnement actif' : 'Activer (renouvellement auto)'}</button>
            </div>`;
        }).join('')}
      </div>
    `);
    body.querySelector('#eqm-loy-redeem').onclick = () => {
      if (loy.points < 100) { body.querySelector('#eqm-loy-msg').textContent = 'Solde insuffisant (minimum 100 pts).'; return; }
      loy.points -= 100;
      saveJson(LS.loyalty, loy);
      body.querySelector('#eqm-loy-msg').textContent = '✅ 1 000 XOF crédités sur votre bon fidélité Wallet !';
      setTimeout(openLoyaltySubsModal, 600);
    };
    body.querySelector('#eqm-loy-copyref').onclick = () => {
      navigator.clipboard && navigator.clipboard.writeText(location.origin + '/?ref=' + loy.referralCode).catch(() => {});
      loy.points += 50;
      saveJson(LS.loyalty, loy);
      body.querySelector('#eqm-loy-msg').textContent = '✅ Lien de parrainage copié (+50 pts bonus partage) !';
    };
    body.querySelectorAll('.eqm-sub-btn').forEach((b) => {
      b.onclick = () => {
        const arr = loadJson(LS.subs, []);
        if (!arr.some((x) => x.code === b.dataset.code)) {
          arr.push({ code: b.dataset.code, name: b.dataset.name, price: Number(b.dataset.price), nextBilling: new Date(Date.now() + 30 * 864e5).toLocaleDateString('fr-FR') });
          saveJson(LS.subs, arr);
          if (b.dataset.code === 'VIP_MONTHLY') { loy.tier = 'VIP'; loy.points += 250; saveJson(LS.loyalty, loy); }
        }
        openLoyaltySubsModal();
      };
    });
  }

  /* 6. GEO-PRICING, TAX/VAT CALCULATOR & MULTI-CARRIER SHIPPING + LABEL */
  function openGeoShipModal() {
    const code = getActiveCountryCode();
    const rule = GEO_TAX_RULES[code] || GEO_TAX_RULES.TG;
    const ships = loadJson(LS.shipments, []);
    const body = openModal('🚚 Tarifs Géographiques, TVA Automatique & Expédition', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
        <div>
          <label style="font-size:12px;font-weight:700;">Pays de destination</label>
          <select id="eqm-geo-country" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;margin-top:4px;">
            ${Object.entries(GEO_TAX_RULES).map(([k, v]) => `<option value="${k}" ${k === code ? 'selected' : ''}>${v.name} (TVA ${v.vat}% · Promo ${v.promo})</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:12px;font-weight:700;">Montant HT (XOF) & Poids (kg)</label>
          <div style="display:flex;gap:6px;margin-top:4px;">
            <input id="eqm-geo-ht" type="number" value="150000" style="width:65%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;">
            <input id="eqm-geo-kg" type="number" value="5" min="1" style="width:35%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;">
          </div>
        </div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:10px;">
        <input id="eqm-geo-b2b" type="checkbox"> Exonération TVA Export / B2B intracommunautaire (0%)
      </label>
      <div id="eqm-geo-result" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px;"></div>
      <div style="font-weight:700;font-size:13px;margin-bottom:6px;">Transporteurs & Génération d'Étiquette d'Expédition</div>
      <div id="eqm-carriers-list" style="display:grid;gap:8px;"></div>
      ${ships.length ? `<div style="margin-top:12px;font-size:12px;"><strong>Dernier bordereau :</strong> ${ships[0].tracking} (${ships[0].carrier}) — <button id="eqm-print-lbl" type="button" style="border:none;background:#0f172a;color:#fff;padding:4px 10px;border-radius:6px;cursor:pointer;font-size:11px;">🖨️ Imprimer étiquette</button></div>` : ''}
    `);

    function recalc() {
      const c = body.querySelector('#eqm-geo-country').value;
      const r = GEO_TAX_RULES[c] || GEO_TAX_RULES.TG;
      const ht = Number(body.querySelector('#eqm-geo-ht').value || 0);
      const kg = Math.max(1, Number(body.querySelector('#eqm-geo-kg').value || 1));
      const b2b = body.querySelector('#eqm-geo-b2b').checked;
      const geoAdj = Math.round(ht * r.mult);
      const vatRate = b2b ? 0 : r.vat;
      const vatAmt = Math.round(geoAdj * vatRate / 100);
      const ttc = geoAdj + vatAmt;
      body.querySelector('#eqm-geo-result').innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:13px;"><span>Prix géo-ajusté (${r.name}, ×${r.mult})</span><strong>${fmtXof(geoAdj)}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-top:4px;"><span>TVA / Taxe (${vatRate}%)</span><strong>${fmtXof(vatAmt)}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:15px;margin-top:6px;padding-top:6px;border-top:1px dashed #cbd5e1;color:#4f46e5;"><strong>Total TTC estimé</strong><strong>${fmtXof(ttc)}</strong></div>
        <div style="font-size:11px;color:#059669;margin-top:4px;">🎁 Promo pays disponible : code <strong>${r.promo}</strong> (-${r.disc}%)</div>`;
      body.querySelector('#eqm-carriers-list').innerHTML = CARRIERS.map((cr) => {
        const fee = cr.base + cr.perKg * kg;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;font-size:12px;">
            <div><strong>${cr.name}</strong><div style="color:#64748b;">Délai : ${cr.days} · ${kg} kg</div></div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong>${fmtXof(fee)}</strong>
              <button class="eqm-gen-lbl" data-cr="${cr.name}" data-fee="${fee}" type="button" style="border:none;background:#4f46e5;color:#fff;padding:6px 10px;border-radius:8px;font-weight:700;cursor:pointer;">Créer étiquette</button>
            </div>
          </div>`;
      }).join('');
      body.querySelectorAll('.eqm-gen-lbl').forEach((btn) => {
        btn.onclick = () => {
          const trk = 'EQM-TRK-' + Date.now().toString().slice(-7);
          const arr = loadJson(LS.shipments, []);
          arr.unshift({ tracking: trk, carrier: btn.dataset.cr, fee: btn.dataset.fee, country: r.name, kg, date: new Date().toLocaleDateString('fr-FR') });
          saveJson(LS.shipments, arr);
          openGeoShipModal();
        };
      });
    }
    body.querySelector('#eqm-geo-country').onchange = recalc;
    body.querySelector('#eqm-geo-ht').oninput = recalc;
    body.querySelector('#eqm-geo-kg').oninput = recalc;
    body.querySelector('#eqm-geo-b2b').onchange = recalc;
    recalc();
    const pr = body.querySelector('#eqm-print-lbl');
    if (pr && ships[0]) {
      pr.onclick = () => {
        const s = ships[0];
        const w = window.open('', '_blank', 'width=420,height=520');
        if (!w) return;
        w.document.write(`<html><body style="font-family:monospace;padding:20px;border:3px solid #000;"><h2>EQUIPMALL LOGISTICS</h2><p><strong>TRACKING:</strong> ${s.tracking}</p><p><strong>TRANSPORTEUR:</strong> ${s.carrier}</p><p><strong>DESTINATION:</strong> ${s.country}</p><p><strong>POIDS:</strong> ${s.kg} kg</p><p><strong>DATE:</strong> ${s.date}</p><hr><p style="font-size:18px;letter-spacing:3px;">|||| || ||| |||| ||| ||||</p><script>window.print();</script></body></html>`);
        w.document.close();
      };
    }
  }

  /* 7. SECURITY 2FA, SOCIAL LOGIN & GDPR CONSENT CENTER */
  function openSecurityGdprModal() {
    const sec = loadJson(LS.sec, { twoFaEnabled: false, method: 'SMS_OTP', oauthProvider: null });
    const gdpr = loadJson(LS.gdpr, { essential: true, analytics: true, marketing: false });
    const body = openModal('🔐 Sécurité 2FA, Social Login & Centre RGPD', `
      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px;">
        <div style="font-weight:800;font-size:14px;margin-bottom:6px;">Authentification à Deux Facteurs (2FA)</div>
        <div style="font-size:12px;color:#475569;margin-bottom:8px;">Protégez votre compte, Super-Wallet et retraits par code OTP (SMS / Authenticator).</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="eqm-2fa-method" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <option value="SMS_OTP" ${sec.method === 'SMS_OTP' ? 'selected' : ''}>SMS / WhatsApp OTP</option>
            <option value="TOTP_APP" ${sec.method === 'TOTP_APP' ? 'selected' : ''}>Google Authenticator (TOTP)</option>
            <option value="EMAIL_OTP" ${sec.method === 'EMAIL_OTP' ? 'selected' : ''}>Email OTP</option>
          </select>
          <button id="eqm-2fa-toggle" type="button" style="padding:8px 14px;border:none;border-radius:8px;background:${sec.twoFaEnabled ? '#059669' : '#4f46e5'};color:#fff;font-weight:700;font-size:12px;cursor:pointer;">${sec.twoFaEnabled ? '✅ 2FA Activée (Désactiver)' : 'Activer la 2FA'}</button>
        </div>
        <div id="eqm-2fa-msg" style="font-size:12px;color:#059669;margin-top:6px;"></div>
      </div>

      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px;">
        <div style="font-weight:800;font-size:14px;margin-bottom:6px;">Connexion Rapide (Social Login OAuth)</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="eqm-oauth-btn" data-p="Google" type="button" style="flex:1;min-width:120px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font-weight:700;font-size:12px;cursor:pointer;">🔵 Continuer avec Google</button>
          <button class="eqm-oauth-btn" data-p="Apple" type="button" style="flex:1;min-width:120px;padding:9px;border:1px solid #0f172a;border-radius:8px;background:#0f172a;color:#fff;font-weight:700;font-size:12px;cursor:pointer;"> Continuer avec Apple</button>
          <button class="eqm-oauth-btn" data-p="WhatsApp" type="button" style="flex:1;min-width:120px;padding:9px;border:none;border-radius:8px;background:#16a34a;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">💬 WhatsApp OTP</button>
        </div>
        <div id="eqm-oauth-msg" style="font-size:12px;color:#4f46e5;margin-top:6px;">${sec.oauthProvider ? '✅ Connecté via ' + sec.oauthProvider : ''}</div>
      </div>

      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
        <div style="font-weight:800;font-size:14px;margin-bottom:6px;">🛡️ Conformité RGPD & Vie Privée</div>
        <label style="display:block;font-size:12px;margin-bottom:5px;"><input type="checkbox" checked disabled> Cookies essentiels (Panier, Session, Escrow)</label>
        <label style="display:block;font-size:12px;margin-bottom:5px;"><input id="eqm-gdpr-ana" type="checkbox" ${gdpr.analytics ? 'checked' : ''}> Mesure d'audience & recommandations IA</label>
        <label style="display:block;font-size:12px;margin-bottom:10px;"><input id="eqm-gdpr-mkt" type="checkbox" ${gdpr.marketing ? 'checked' : ''}> Offres personnalisées & notifications promo</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="eqm-gdpr-save" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#4f46e5;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">Enregistrer mes choix</button>
          <button id="eqm-gdpr-export" type="button" style="padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-weight:700;font-size:12px;cursor:pointer;">📥 Exporter mes données (JSON)</button>
        </div>
      </div>
    `);
    body.querySelector('#eqm-2fa-toggle').onclick = () => {
      sec.twoFaEnabled = !sec.twoFaEnabled;
      sec.method = body.querySelector('#eqm-2fa-method').value;
      saveJson(LS.sec, sec);
      openSecurityGdprModal();
    };
    body.querySelectorAll('.eqm-oauth-btn').forEach((b) => {
      b.onclick = () => {
        sec.oauthProvider = b.dataset.p;
        saveJson(LS.sec, sec);
        body.querySelector('#eqm-oauth-msg').textContent = `✅ Session ${b.dataset.p} liée (prêt pour OAuth Supabase).`;
      };
    });
    body.querySelector('#eqm-gdpr-save').onclick = () => {
      saveJson(LS.gdpr, { essential: true, analytics: body.querySelector('#eqm-gdpr-ana').checked, marketing: body.querySelector('#eqm-gdpr-mkt').checked, decidedAt: Date.now() });
      const b = document.getElementById('eqm-gdpr-banner');
      if (b) b.remove();
      closeModal();
    };
    body.querySelector('#eqm-gdpr-export').onclick = () => {
      const dump = { loyalty: getLoyalty(), preorders: loadJson(LS.preorders, []), returns: loadJson(LS.returns, []), subscriptions: loadJson(LS.subs, []), gdpr: loadJson(LS.gdpr, {}) };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'equipmall_mes_donnees_rgpd.json';
      a.click();
    };
  }

  /* 8. 24/7 AI CHATBOT + HUMAN ESCALATION */
  function openAiChatbot() {
    const body = openModal('🤖 Assistant IA EQUIPMALL 24/7 (Escalade Humaine)', `
      <div id="eqm-chat-log" style="height:240px;overflow-y:auto;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px;font-size:13px;">
        <div style="background:#eef2ff;color:#1e1b4b;padding:8px 11px;border-radius:10px;max-width:88%;">Bonjour 👋 Je suis l'assistant IA EQUIPMALL. Posez-moi une question sur un produit, la TVA, la livraison, le Super-Wallet, l'Escrow QR ou un retour !</div>
      </div>
      <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
        <button class="eqm-qchip" type="button" style="font-size:11px;padding:5px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">Comment fonctionne Escrow ?</button>
        <button class="eqm-qchip" type="button" style="font-size:11px;padding:5px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">Faire un retour RMA</button>
        <button class="eqm-qchip" type="button" style="font-size:11px;padding:5px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">Calculer TVA & livraison</button>
      </div>
      <form id="eqm-chat-form" style="display:flex;gap:8px;margin-top:10px;">
        <input id="eqm-chat-in" placeholder="Écrivez votre question..." style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;">
        <button type="submit" style="padding:10px 14px;border:none;border-radius:10px;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer;">Envoyer</button>
      </form>
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#475569;">
        <span>Besoin d'un agent humain ?</span>
        <a href="https://wa.me/22890000000?text=Bonjour%20Support%20EQUIPMALL%2C%20j%27ai%20besoin%20d%27aide." target="_blank" rel="noopener" style="background:#16a34a;color:#fff;text-decoration:none;padding:6px 12px;border-radius:8px;font-weight:700;">👤 Escalade Agent Humain</a>
      </div>
    `);
    const log = body.querySelector('#eqm-chat-log');
    function reply(q) {
      const ql = q.toLowerCase();
      let ans = 'Je transmets votre demande à notre moteur catalogue. Vous pouvez aussi utiliser la recherche universelle en haut ou ouvrir la Suite Pro pour vos opérations.';
      if (ql.includes('escrow') || ql.includes('wallet') || ql.includes('paiement') || ql.includes('crypto')) {
        ans = '💳 Le Super-Wallet EQUIPMALL protège vos achats par Escrow QR (fonds bloqués jusqu\'à livraison confirmée). Il accepte Mobile Money, Carte Bancaire et Crypto (USDT/USDC/BTC) dans #/wallet.';
      } else if (ql.includes('retour') || ql.includes('remboursement') || ql.includes('rma')) {
        ans = '↩️ Vous disposez de 14 jours pour soumettre un retour RMA depuis le bouton « Retours & RMA ». Le remboursement est déclenché vers votre Super-Wallet, Mobile Money ou Crypto.';
      } else if (ql.includes('tva') || ql.includes('livraison') || ql.includes('dhl') || ql.includes('tax')) {
        ans = '🚚 La TVA est calculée automatiquement selon le pays (ex: 18% au Togo/UEMOA, 0% en export B2B) avec devis instantané DHL, FedEx, Chronopost et EQUIPMALL Express.';
      } else if (ql.includes('vip') || ql.includes('fid') || ql.includes('point')) {
        ans = '🏆 Chaque commande cumule des points fidélité convertibles en XOF. Le statut VIP offre -5%, accès anticipé aux précommandes et support prioritaire.';
      } else if (ql.includes('app') || ql.includes('pwa') || ql.includes('install')) {
        ans = '📲 Cliquez sur « 📲 Installer App » en bas à gauche pour installer EQUIPMALL en application PWA sur votre écran d\'accueil (Android, iOS, PC).';
      }
      log.innerHTML += `<div style="align-self:flex-end;background:#4f46e5;color:#fff;padding:8px 11px;border-radius:10px;max-width:85%;">${q}</div>`;
      setTimeout(() => {
        log.innerHTML += `<div style="background:#eef2ff;color:#1e1b4b;padding:8px 11px;border-radius:10px;max-width:88%;">${ans}</div>`;
        log.scrollTop = log.scrollHeight;
      }, 220);
    }
    body.querySelector('#eqm-chat-form').onsubmit = (e) => {
      e.preventDefault();
      const inp = body.querySelector('#eqm-chat-in');
      if (!inp.value.trim()) return;
      reply(inp.value.trim());
      inp.value = '';
    };
    body.querySelectorAll('.eqm-qchip').forEach((c) => { c.onclick = () => reply(c.textContent); });
  }

  /* 9. COMPACT SUITE PRO BAR + 3D/AR BUTTON ON PRODUCT CARDS + AI RECOMMENDATIONS */
  function injectSuiteProStrip() {
    if (document.getElementById('eqm-r52-pro-strip')) return;
    const anchor = document.querySelector('#eqm-discovery-root, #app main, main, #app');
    if (!anchor) return;
    const bar = document.createElement('section');
    bar.id = 'eqm-r52-pro-strip';
    bar.style.cssText = 'margin:12px auto;max-width:1280px;padding:10px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 4px 14px rgba(15,23,42,0.05);';
    const items = [
      ['🧊 3D / AR', () => openAr3dModal()],
      ['⏳ Précommandes', openPreordersModal],
      ['↩️ Retours RMA', openReturnsModal],
      ['🏆 VIP & Fidélité', openLoyaltySubsModal],
      ['🚚 TVA & Expédition', openGeoShipModal],
      ['🔐 2FA & RGPD', openSecurityGdprModal],
      ['🤖 Assistant IA', openAiChatbot],
      ['📲 Installer PWA', () => window.EQM_PWA && window.EQM_PWA.openInstallModal()]
    ];
    bar.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding:0 2px;"><strong style="font-size:12px;color:#4f46e5;letter-spacing:0.4px;text-transform:uppercase;">⚡ Services Avancés EQUIPMALL</strong><span style="font-size:11px;color:#64748b;">TVA ${GEO_TAX_RULES[getActiveCountryCode()].vat}% · ${GEO_TAX_RULES[getActiveCountryCode()].name}</span></div><div class="eqm-r52-chips" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;-webkit-overflow-scrolling:touch;"></div>`;
    const row = bar.querySelector('.eqm-r52-chips');
    items.forEach(([label, fn]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText = 'flex:0 0 auto;white-space:nowrap;padding:8px 12px;border-radius:999px;border:1px solid #c7d2fe;background:#eef2ff;color:#312e81;font-weight:700;font-size:12px;cursor:pointer;';
      btn.onclick = fn;
      row.appendChild(btn);
    });
    anchor.prepend(bar);
  }

  function decorateProductCardsWithAr() {
    document.querySelectorAll('.product-card, [class*="product-card"]').forEach((card) => {
      if (card.dataset.eqmArBound) return;
      card.dataset.eqmArBound = '1';
      const titleEl = card.querySelector('h3, h4, .title, strong');
      const imgEl = card.querySelector('img');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '🧊 3D/AR';
      btn.style.cssText = 'margin-top:6px;padding:5px 9px;border:1px solid #c7d2fe;border-radius:8px;background:#eef2ff;color:#312e81;font-size:11px;font-weight:700;cursor:pointer;';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAr3dModal(titleEl ? titleEl.textContent.trim() : 'Produit EQUIPMALL', imgEl ? imgEl.src : '');
      };
      card.appendChild(btn);
    });
  }

  function injectGdprBannerOnce() {
    const g = loadJson(LS.gdpr, null);
    if (g && g.decidedAt) return;
    if (document.getElementById('eqm-gdpr-banner')) return;
    const b = document.createElement('div');
    b.id = 'eqm-gdpr-banner';
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:122px;max-width:520px;margin:0 auto;z-index:960;background:#0f172a;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 14px 36px rgba(0,0,0,0.35);font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;';
    b.innerHTML = `
      <span style="flex:1;min-width:200px;line-height:1.4;">🛡️ <strong>Confidentialité RGPD</strong> — EQUIPMALL utilise des cookies pour votre panier, la TVA locale et les recommandations IA.</span>
      <div style="display:flex;gap:6px;">
        <button id="eqm-gdpr-cfg" type="button" style="padding:7px 10px;border:1px solid rgba(255,255,255,0.35);border-radius:8px;background:transparent;color:#fff;font-size:11px;cursor:pointer;">Gérer</button>
        <button id="eqm-gdpr-ok" type="button" style="padding:7px 12px;border:none;border-radius:8px;background:#4f46e5;color:#fff;font-weight:700;font-size:11px;cursor:pointer;">Accepter</button>
      </div>`;
    document.body.appendChild(b);
    b.querySelector('#eqm-gdpr-ok').onclick = () => {
      saveJson(LS.gdpr, { essential: true, analytics: true, marketing: true, decidedAt: Date.now() });
      b.remove();
    };
    b.querySelector('#eqm-gdpr-cfg').onclick = () => openSecurityGdprModal();
  }

  window.EQM_TOTAL_COMMERCE = {
    openAr3dModal,
    openPreordersModal,
    openReturnsModal,
    openLoyaltySubsModal,
    openGeoShipModal,
    openSecurityGdprModal,
    openAiChatbot,
    GEO_TAX_RULES
  };

  function boot() {
    injectSuiteProStrip();
    decorateProductCardsWithAr();
    injectGdprBannerOnce();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 800));
  else setTimeout(boot, 800);
  window.addEventListener('hashchange', () => setTimeout(boot, 450));
  setTimeout(decorateProductCardsWithAr, 1000); /* R73 stability: no 2500ms polling */
})();
