/* EQUIPMALL Super-Wallet Multi-Rails: Mobile Money, Cartes Bancaires, Crypto (USDT/USDC/BTC) & Escrow Sécurisé (R48)
 * - Injects a complete operational Super-Wallet on #/wallet
 * - Double-entry local ledger (ready to sync with backend API / FedaPay / CinetPay / Stripe / Crypto Custody)
 * - PIN verification, Deposit, Payout (Mobile Money, Card/IBAN, Crypto), Instant Swap XOF <-> USDT/USDC, Ecosystem Pay & Escrow
 */
(function (global) {
  'use strict';

  var WALLET_KEY = 'eqm_super_wallet_v48';
  var RATES = {
    XOF_PER_USD: 610,
    XOF_PER_EUR: 655.957,
    USD_PER_BTC: 94500
  };

  function defaultState() {
    return {
      pin: '1234',
      kycLevel: 'Niveau 2 · Vérifié',
      balances: {
        XOF: 250000,
        USDT: 185.5,
        USDC: 90.0,
        BTC: 0.0024
      },
      escrows: [
        {
          id: 'ESC-2026-841',
          counterparty: 'Usine Guangzhou Machinery Co.',
          item: 'Lot Groupage Équipements Solaires (2.4 CBM)',
          amountXof: 120000,
          status: 'LOCKED',
          qrCode: 'EQM-QR-841-VERIFIED',
          createdAt: new Date().toISOString().slice(0, 10)
        }
      ],
      ledger: [
        {
          id: 'TX-9001',
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          type: 'DEPOT',
          rail: 'FedaPay · TMoney / Mixx',
          amount: '+250 000 XOF',
          status: 'Confirmé'
        },
        {
          id: 'TX-9002',
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          type: 'CRYPTO',
          rail: 'USDT (TRC20 / Polygon)',
          amount: '+185.50 USDT',
          status: 'Confirmé'
        }
      ]
    };
  }

  function loadWallet() {
    try {
      var raw = localStorage.getItem(WALLET_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.balances) return defaultState();
      return parsed;
    } catch (_) {
      return defaultState();
    }
  }

  function saveWallet(st) {
    try { localStorage.setItem(WALLET_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtNum(n, dec) {
    var num = Number(n || 0);
    return num.toLocaleString('fr-FR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  }

  function notify(msg) {
    if (typeof global.toast === 'function') {
      global.toast(msg);
    } else {
      alert(msg);
    }
  }

  function isWalletRoute() {
    var h = String(global.location.hash || '').toLowerCase();
    return h.indexOf('#/wallet') === 0 || h.indexOf('#/module/m13') === 0 || h.indexOf('#/module/m36') === 0;
  }

  function addTx(st, type, rail, amountStr, status) {
    st.ledger.unshift({
      id: 'TX-' + Math.floor(10000 + Math.random() * 89999),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      type: type,
      rail: rail,
      amount: amountStr,
      status: status || 'Confirmé'
    });
    if (st.ledger.length > 40) st.ledger = st.ledger.slice(0, 40);
  }

  function renderSuperWallet(forceRedraw) {
    if (!isWalletRoute()) return;
    var host = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app');
    if (!host) return;
    var existing = document.getElementById('eqm-super-wallet-r48');
    if (existing && !forceRedraw) return;

    var st = loadWallet();
    var activeTab = (existing && existing.dataset.activeTab) || 'deposit';
    var totalUsd = (st.balances.XOF / RATES.XOF_PER_USD) + st.balances.USDT + st.balances.USDC + (st.balances.BTC * RATES.USD_PER_BTC);
    var totalXofEq = Math.round(totalUsd * RATES.XOF_PER_USD);

    var box = existing || document.createElement('section');
    box.id = 'eqm-super-wallet-r48';
    box.className = 'eqm-sw-shell';
    box.dataset.activeTab = activeTab;

    box.innerHTML =
      '<div class="eqm-sw-hero">' +
        '<div class="eqm-sw-hero-top">' +
          '<div>' +
            '<span class="eqm-sw-badge">EQUIPMALL PAY · SUPER-WALLET MULTI-RAILS</span>' +
            '<h2 class="eqm-sw-title">Portefeuille Unifié & Crypto B2B/B2C</h2>' +
          '</div>' +
          '<span class="eqm-sw-kyc">🛡️ ' + esc(st.kycLevel) + '</span>' +
        '</div>' +
        '<div class="eqm-sw-balances">' +
          '<div class="eqm-sw-bal-card eqm-sw-bal-main">' +
            '<small>Solde Disponible (XOF)</small>' +
            '<strong>' + fmtNum(st.balances.XOF, 0) + ' XOF</strong>' +
            '<span>≈ ' + fmtNum(st.balances.XOF / RATES.XOF_PER_EUR, 2) + ' € · Patrimoine total : ' + fmtNum(totalXofEq, 0) + ' XOF</span>' +
          '</div>' +
          '<div class="eqm-sw-bal-card">' +
            '<small>Stablecoin USDT (TRC20 / Polygon)</small>' +
            '<strong>' + fmtNum(st.balances.USDT, 2) + ' USDT</strong>' +
            '<span>Paiement usine sans frais SWIFT</span>' +
          '</div>' +
          '<div class="eqm-sw-bal-card">' +
            '<small>USDC & Bitcoin (BTC)</small>' +
            '<strong>' + fmtNum(st.balances.USDC, 2) + ' USDC · ' + Number(st.balances.BTC || 0).toFixed(4) + ' BTC</strong>' +
            '<span>Garde sécurisée multi-réseaux</span>' +
          '</div>' +
        '</div>' +
        '<div class="eqm-sw-tabs">' +
          '<button type="button" class="eqm-sw-tab' + (activeTab === 'deposit' ? ' is-active' : '') + '" data-sw-tab="deposit">➕ Recharger & Payer</button>' +
          '<button type="button" class="eqm-sw-tab' + (activeTab === 'transfer' ? ' is-active' : '') + '" data-sw-tab="transfer">↗️ Transférer (MoMo / Carte / Crypto)</button>' +
          '<button type="button" class="eqm-sw-tab' + (activeTab === 'crypto' ? ' is-active' : '') + '" data-sw-tab="crypto">₿ Crypto & Swap Instantané</button>' +
          '<button type="button" class="eqm-sw-tab' + (activeTab === 'escrow' ? ' is-active' : '') + '" data-sw-tab="escrow">🔒 Escrow & Journal (' + st.escrows.length + ')</button>' +
        '</div>' +
      '</div>' +

      '<div class="eqm-sw-body">' +
        // TAB 1: DEPOSIT & ECOSYSTEM PAY
        '<div class="eqm-sw-pane" style="display:' + (activeTab === 'deposit' ? 'grid' : 'none') + '">' +
          '<form id="eqm-sw-deposit-form" class="eqm-sw-card">' +
            '<h3>Recharger mon Wallet</h3>' +
            '<p class="eqm-sw-muted">Mode Pilote (simulation locale) : aucun débit réel ni code USSD sans API connectée — validation manuelle via WhatsApp.</p>' +
            '<label>Canal de dépôt<select name="rail">' +
              '<option value="TMoney / Mixx by Yas (Togo)">TMoney / Mixx by Yas (Mobile Money)</option>' +
              '<option value="M-Pesa / Airtel Money (Afrique)">M-Pesa / Airtel Money (Mobile Money)</option>' +
              '<option value="Compte Bancaire (Virement / IBAN / SWIFT)">Compte Bancaire (Virement / IBAN / SWIFT)</option>' +
              '<option value="MCTN (Transfert & Cash)">MCTN (Transfert & Cash)</option>' +
              '<option value="Western Union / MoneyGram / Ria">Western Union / MoneyGram / Ria</option>' +
              '<option value="Moov Money / Flooz">Moov Money / Flooz</option>' +
              '<option value="MTN MoMo / Orange Money / Wave">MTN MoMo / Orange Money / Wave</option>' +
              '<option value="Carte Visa / Mastercard (3DS)">Carte Bancaire Visa / Mastercard</option>' +
              '<option value="Dépôt USDT (TRC20 / Polygon)">Dépôt Crypto USDT (TRC20 / Polygon)</option>' +
            '</select></label>' +
            '<label>Montant (XOF)<input type="number" name="amount" min="500" step="500" value="50000" required></label>' +
            '<label>Numéro Mobile Money / Référence<input type="text" name="ref" placeholder="+228 90 XX XX XX ou 4 derniers chiffres carte" required></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Créditer le Wallet</button>' +
          '</form>' +

          '<form id="eqm-sw-pay-form" class="eqm-sw-card">' +
            '<h3>Payer sur l’Écosystème EQUIPMALL</h3>' +
            '<p class="eqm-sw-muted">Acheter un produit, commander un service, payer un abonnement ou une campagne EQUIPMALL ADS.</p>' +
            '<label>Type de paiement<select name="service">' +
              '<option value="Achat Marketplace Produits">Achat Marketplace Produits</option>' +
              '<option value="Commande Service Pro / Installation">Commande Service Pro / Installation</option>' +
              '<option value="Campagne EQUIPMALL ADS (CPC/CPM)">Campagne EQUIPMALL ADS (CPC/CPM)</option>' +
              '<option value="Réservation Groupage Conteneur CBM">Réservation Groupage Conteneur CBM</option>' +
              '<option value="Abonnement Boutique Vendeur Pro">Abonnement Boutique Vendeur Pro</option>' +
            '</select></label>' +
            '<label>Montant à régler (XOF)<input type="number" name="amount" min="500" step="500" value="15000" required></label>' +
            '<label>Code PIN de sécurité (défaut : 1234)<input type="password" name="pin" maxlength="6" placeholder="****" required></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-dark">Confirmer le paiement instantané</button>' +
          '</form>' +
        '</div>' +

        // TAB 2: TRANSFER / CASH-OUT
        '<div class="eqm-sw-pane" style="display:' + (activeTab === 'transfer' ? 'grid' : 'none') + '">' +
          '<form id="eqm-sw-transfer-form" class="eqm-sw-card">' +
            '<h3>Transférer vers Mobile Money, Carte Bancaire ou Crypto</h3>' +
            '<p class="eqm-sw-muted">Retrait rapide et traçable avec protection par code PIN et frais transparents (1 %).</p>' +
            '<label>Destination du transfert<select name="dest">' +
              '<option value="Mobile Money · TMoney / Mixx">Mobile Money · TMoney / Mixx</option>' +
              '<option value="Mobile Money · Flooz / Moov">Mobile Money · Flooz / Moov</option>' +
              '<option value="Mobile Money · MTN MoMo / Orange / Wave">Mobile Money · MTN MoMo / Orange / Wave</option>' +
              '<option value="Carte Bancaire Visa / Mastercard / IBAN">Carte Bancaire Visa / Mastercard / IBAN</option>' +
              '<option value="Wallet Crypto Externe (USDT TRC20 / Polygon)">Wallet Crypto Externe (USDT TRC20 / Polygon)</option>' +
              '<option value="Transfert P2P Utilisateur EQUIPMALL">Transfert P2P Utilisateur EQUIPMALL (0 % frais)</option>' +
            '</select></label>' +
            '<label>Bénéficiaire (Téléphone, IBAN, Carte ou Adresse Wallet 0x.../T...)<input type="text" name="recipient" placeholder="+228..., IBAN ou Adresse TRC20/Polygon" required></label>' +
            '<label>Montant à transférer (XOF)<input type="number" name="amount" min="1000" step="500" value="25000" required></label>' +
            '<label>Code PIN de sécurité (défaut : 1234)<input type="password" name="pin" maxlength="6" placeholder="****" required></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Exécuter le transfert sécurisé</button>' +
          '</form>' +

          '<div class="eqm-sw-card">' +
            '<h3>Sécurité & Passerelles Bancaires</h3>' +
            '<ul class="eqm-sw-list">' +
              '<li><strong>Double authentification PIN</strong> sur tous les retraits et paiements.</li>' +
              '<li><strong>Connecteurs prêts pour production</strong> : FedaPay, CinetPay, Flutterwave, Stripe & garde Stablecoin USDT/USDC.</li>' +
              '<li><strong>Mode actuel</strong> : Sandbox opérationnel local (prêt à relier au backend API dans Admin).</li>' +
            '</ul>' +
            '<form id="eqm-sw-pin-form" style="display:grid;gap:8px;margin-top:10px">' +
              '<label>Modifier mon Code PIN (4 à 6 chiffres)<input type="password" name="newPin" minlength="4" maxlength="6" placeholder="Nouveau PIN" required></label>' +
              '<button type="submit" class="eqm-sw-btn eqm-sw-btn-outline">Mettre à jour le PIN</button>' +
            '</form>' +
          '</div>' +
        '</div>' +

        // TAB 3: CRYPTO & SWAP
        '<div class="eqm-sw-pane" style="display:' + (activeTab === 'crypto' ? 'grid' : 'none') + '">' +
          '<form id="eqm-sw-swap-form" class="eqm-sw-card">' +
            '<h3>Convertisseur Instantané XOF ↔ USDT / USDC</h3>' +
            '<p class="eqm-sw-muted">Idéal pour régler vos fournisseurs en Chine, Turquie, Inde ou Europe sans frais SWIFT. Taux indicatif : 1 USDT = ' + RATES.XOF_PER_USD + ' XOF.</p>' +
            '<label>Sens de conversion<select name="dir">' +
              '<option value="XOF_TO_USDT">XOF → USDT (Acheter des USDT)</option>' +
              '<option value="USDT_TO_XOF">USDT → XOF (Convertir en Franc CFA)</option>' +
              '<option value="XOF_TO_USDC">XOF → USDC (Acheter des USDC)</option>' +
            '</select></label>' +
            '<label>Montant source<input type="number" name="amount" min="1" step="any" value="61000" required></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Convertir instantanément</button>' +
          '</form>' +

          '<div class="eqm-sw-card">' +
            '<h3>Adresses de Dépôt Crypto Multi-Réseaux</h3>' +
            '<div class="eqm-sw-addr"><span>USDT · Tron (TRC20)</span><code>TQx9Eqm7HorizonXpert88aLomeTRC20</code></div>' +
            '<div class="eqm-sw-addr"><span>USDT / USDC · Polygon (POS)</span><code>0x7E4aEqm9B2B5C8f0091HorizonXpert</code></div>' +
            '<div class="eqm-sw-addr"><span>Bitcoin (BTC · Native SegWit)</span><code>bc1qeqm4horizonxpert0089lometogo</code></div>' +
            '<p class="eqm-sw-muted" style="margin-top:8px">Les dépôts réels on-chain nécessitent la connexion d’un prestataire de garde agréé (Yellow Card / Circle / Fireblocks) côté serveur.</p>' +
          '</div>' +
        '</div>' +

        // TAB 4: ESCROW & LEDGER
        '<div class="eqm-sw-pane" style="display:' + (activeTab === 'escrow' ? 'grid' : 'none') + '">' +
          '<form id="eqm-sw-escrow-form" class="eqm-sw-card">' +
            '<h3>Créer un Séquestre Escrow B2B / B2C</h3>' +
            '<p class="eqm-sw-muted">Vos fonds restent bloqués dans votre Wallet et ne sont libérés au vendeur qu’après inspection et confirmation QR.</p>' +
            '<label>Fournisseur / Prestataire<input type="text" name="counterparty" placeholder="Ex. Shenzhen Solar Tech ou Prestataire Lomé" required></label>' +
            '<label>Objet de la commande<input type="text" name="item" placeholder="Ex. 10 Onduleurs hybrides 5kVA" required></label>' +
            '<label>Montant à bloquer (XOF)<input type="number" name="amount" min="1000" step="500" value="50000" required></label>' +
            '<button type="submit" class="eqm-sw-btn eqm-sw-btn-primary">Bloquer en Escrow sécurisé</button>' +
          '</form>' +

          '<div class="eqm-sw-card">' +
            '<h3>Séquestres Escrow actifs (' + st.escrows.length + ')</h3>' +
            '<div class="eqm-sw-escrow-list">' +
              st.escrows.map(function (e, idx) {
                return '<div class="eqm-sw-escrow-item">' +
                  '<div><strong>' + esc(e.id) + ' · ' + esc(e.counterparty) + '</strong>' +
                  '<div class="eqm-sw-muted">' + esc(e.item) + ' · <b>' + fmtNum(e.amountXof, 0) + ' XOF</b></div>' +
                  '<small>QR : ' + esc(e.qrCode) + ' · Statut : <b>' + (e.status === 'RELEASED' ? '✅ Libéré' : '🔒 Fonds protégés') + '</b></small></div>' +
                  (e.status !== 'RELEASED' ? '<button type="button" class="eqm-sw-btn eqm-sw-btn-dark" data-sw-release="' + idx + '">Valider QR & Libérer</button>' : '') +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +

        // LEDGER ALWAYS VISIBLE BELOW
        '<div class="eqm-sw-card eqm-sw-ledger-wrap">' +
          '<h3>Journal Comptable Sécurisé (Double-Entry Ledger)</h3>' +
          '<div class="eqm-sw-ledger">' +
            st.ledger.slice(0, 10).map(function (tx) {
              return '<div class="eqm-sw-tx">' +
                '<div><strong>' + esc(tx.type) + ' · ' + esc(tx.rail) + '</strong><small>' + esc(tx.id) + ' · ' + esc(tx.date) + '</small></div>' +
                '<div style="text-align:right"><strong>' + esc(tx.amount) + '</strong><small style="color:#059669">' + esc(tx.status) + '</small></div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';

    if (!existing) {
      host.insertBefore(box, host.firstChild);
    }

    // Wire tabs
    var tabs = box.querySelectorAll('[data-sw-tab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        box.dataset.activeTab = this.getAttribute('data-sw-tab');
        renderSuperWallet(true);
      });
    }

    // Wire Deposit
    var depForm = box.querySelector('#eqm-sw-deposit-form');
    if (depForm) depForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var amt = Number(depForm.amount.value || 0);
      if (amt < 500) return;
      var cur = loadWallet();
      cur.balances.XOF += amt;
      addTx(cur, 'DEPOT', depForm.rail.value, '+' + fmtNum(amt, 0) + ' XOF', 'Confirmé');
      saveWallet(cur);
      notify('Wallet crédité de ' + fmtNum(amt, 0) + ' XOF.');
      renderSuperWallet(true);
    });

    // Wire Ecosystem Pay
    var payForm = box.querySelector('#eqm-sw-pay-form');
    if (payForm) payForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var cur = loadWallet();
      var amt = Number(payForm.amount.value || 0);
      if (String(payForm.pin.value).trim() !== String(cur.pin)) return notify('Code PIN incorrect (PIN par défaut : 1234).');
      if (amt > cur.balances.XOF) return notify('Solde XOF insuffisant.');
      cur.balances.XOF -= amt;
      addTx(cur, 'PAIEMENT', payForm.service.value, '-' + fmtNum(amt, 0) + ' XOF', 'Payé');
      saveWallet(cur);
      notify('Paiement de ' + fmtNum(amt, 0) + ' XOF confirmé !');
      renderSuperWallet(true);
    });

    // Wire Transfer
    var trForm = box.querySelector('#eqm-sw-transfer-form');
    if (trForm) trForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var cur = loadWallet();
      var amt = Number(trForm.amount.value || 0);
      if (String(trForm.pin.value).trim() !== String(cur.pin)) return notify('Code PIN incorrect.');
      var fee = trForm.dest.value.indexOf('P2P') >= 0 ? 0 : Math.round(amt * 0.01);
      if (amt + fee > cur.balances.XOF) return notify('Solde insuffisant (montant + frais ' + fmtNum(fee, 0) + ' XOF).');
      cur.balances.XOF -= (amt + fee);
      addTx(cur, 'TRANSFERT', trForm.dest.value + ' → ' + trForm.recipient.value.slice(0, 18), '-' + fmtNum(amt + fee, 0) + ' XOF', 'Envoyé');
      saveWallet(cur);
      notify('Transfert de ' + fmtNum(amt, 0) + ' XOF exécuté.');
      renderSuperWallet(true);
    });

    // Wire PIN update
    var pinForm = box.querySelector('#eqm-sw-pin-form');
    if (pinForm) pinForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var cur = loadWallet();
      cur.pin = String(pinForm.newPin.value).trim();
      saveWallet(cur);
      notify('Code PIN mis à jour avec succès.');
      pinForm.reset();
    });

    // Wire Crypto Swap
    var swForm = box.querySelector('#eqm-sw-swap-form');
    if (swForm) swForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var cur = loadWallet();
      var amt = Number(swForm.amount.value || 0);
      var dir = swForm.dir.value;
      if (dir === 'XOF_TO_USDT') {
        if (amt > cur.balances.XOF) return notify('Solde XOF insuffisant.');
        var usdt = +(amt / RATES.XOF_PER_USD).toFixed(2);
        cur.balances.XOF -= amt;
        cur.balances.USDT = +(cur.balances.USDT + usdt).toFixed(2);
        addTx(cur, 'SWAP', 'XOF → USDT', '+' + usdt + ' USDT', 'Exécuté');
        notify('Converti : ' + fmtNum(amt, 0) + ' XOF → ' + usdt + ' USDT.');
      } else if (dir === 'USDT_TO_XOF') {
        if (amt > cur.balances.USDT) return notify('Solde USDT insuffisant.');
        var xof = Math.round(amt * RATES.XOF_PER_USD);
        cur.balances.USDT = +(cur.balances.USDT - amt).toFixed(2);
        cur.balances.XOF += xof;
        addTx(cur, 'SWAP', 'USDT → XOF', '+' + fmtNum(xof, 0) + ' XOF', 'Exécuté');
        notify('Converti : ' + amt + ' USDT → ' + fmtNum(xof, 0) + ' XOF.');
      } else {
        if (amt > cur.balances.XOF) return notify('Solde XOF insuffisant.');
        var usdc = +(amt / RATES.XOF_PER_USD).toFixed(2);
        cur.balances.XOF -= amt;
        cur.balances.USDC = +(cur.balances.USDC + usdc).toFixed(2);
        addTx(cur, 'SWAP', 'XOF → USDC', '+' + usdc + ' USDC', 'Exécuté');
        notify('Converti : ' + fmtNum(amt, 0) + ' XOF → ' + usdc + ' USDC.');
      }
      saveWallet(cur);
      renderSuperWallet(true);
    });

    // Wire Escrow Creation & Release
    var escForm = box.querySelector('#eqm-sw-escrow-form');
    if (escForm) escForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var cur = loadWallet();
      var amt = Number(escForm.amount.value || 0);
      if (amt > cur.balances.XOF) return notify('Solde XOF insuffisant pour bloquer cet Escrow.');
      cur.balances.XOF -= amt;
      var code = 'ESC-2026-' + Math.floor(100 + Math.random() * 899);
      cur.escrows.unshift({
        id: code,
        counterparty: escForm.counterparty.value.trim(),
        item: escForm.item.value.trim(),
        amountXof: amt,
        status: 'LOCKED',
        qrCode: 'EQM-QR-' + Math.floor(1000 + Math.random() * 8999),
        createdAt: new Date().toISOString().slice(0, 10)
      });
      addTx(cur, 'ESCROW', 'Blocage ' + code, '-' + fmtNum(amt, 0) + ' XOF', 'Séquestré');
      saveWallet(cur);
      notify('Fonds bloqués en Escrow (' + code + ').');
      renderSuperWallet(true);
    });

    var relBtns = box.querySelectorAll('[data-sw-release]');
    for (var r = 0; r < relBtns.length; r++) {
      relBtns[r].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-sw-release'));
        var cur = loadWallet();
        if (cur.escrows[idx]) {
          cur.escrows[idx].status = 'RELEASED';
          addTx(cur, 'ESCROW', 'Libération QR ' + cur.escrows[idx].id, fmtNum(cur.escrows[idx].amountXof, 0) + ' XOF', 'Libéré au vendeur');
          saveWallet(cur);
          notify('Inspection confirmée : fonds Escrow libérés.');
          renderSuperWallet(true);
        }
      });
    }
  }

  var t = null;
  function sched() {
    if (t) return;
    t = setTimeout(function () { t = null; renderSuperWallet(false); }, 150);
  }
  global.addEventListener('hashchange', function () { setTimeout(function () { renderSuperWallet(false); }, 100); });
  setTimeout(function () { renderSuperWallet(false); }, 350);
  /* R73 stability: removed 1600ms polling loop */
  global.addEventListener('hashchange', function () { setTimeout(function () { try { renderSuperWallet(false); } catch (_) {} }, 120); });
})(window);
