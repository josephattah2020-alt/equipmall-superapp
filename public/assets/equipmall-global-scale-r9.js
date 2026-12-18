/* EQUIPMALL Global Scale R9 — Modules M41-M50, Social OAuth (Google/Facebook/Microsoft/Yahoo),
 * Social Share, Meta/Google Catalog Sync, Interest-Based Recommendations & SYSCOHADA Accounting.
 * Source language: FR (100% compatible with central equipmall-i18n-core.js across 12 languages).
 */
(function (global) {
  'use strict';

  var LEDGER_KEY = 'eqm_syscohada_ledger_v9';
  var INTEREST_KEY = 'eqm_user_interests_v9';

  var EXTRA_MODULES = [
    { id: 'M41', cat: 'Croissance Mondiale', title: 'Social Commerce & Sync Meta / Google', tag: 'Flux Facebook', desc: 'Synchronisation automatique du catalogue vers Facebook Shops, Instagram Shopping, Google Merchant et liens affiliés.', fields: ['Canal cible (Facebook/Instagram/Google/TikTok)', 'Pays du flux', 'Devise d’export'], action: 'Générer l’aperçu du flux XML', metric: 'Flux XML/CSV prêt' },
    { id: 'M42', cat: 'Croissance Mondiale', title: 'Recommandation IA par Centres d’Intérêt', tag: 'Ciblage Smart', desc: 'Scoring comportemental selon les secteurs consultés, recherches et budget pour proposer les offres les plus pertinentes.', fields: ['Secteurs favoris (Solaire/BTP/Agro)', 'Budget moyen', 'Mode (Local/Import)'], action: 'Recalculer les intérêts', metric: 'Pertinence temps réel' },
    { id: 'M43', cat: 'Croissance Mondiale', title: 'Comptabilité SYSCOHADA & Revenus Divers', tag: 'Grand Livre', desc: 'Comptabilité multi-revenus (ventes, commissions, Escrow, Ads, SaaS, groupage), TVA par pays et export CSV comptable.', fields: ['Type de revenu (Vente/Commission/Escrow/SaaS/Ads)', 'Montant brut', 'Taux TVA (%)'], action: 'Enregistrer écriture + Exporter', metric: 'SYSCOHADA & IFRS' },
    { id: 'M44', cat: 'Croissance Mondiale', title: 'Mode PWA Hors-Ligne & Passerelle WhatsApp/USSD', tag: 'Résilience 2G', desc: 'Consultation du catalogue en cache local, file d’attente des commandes hors connexion et confirmation par WhatsApp/SMS.', fields: ['Numéro WhatsApp / Téléphone', 'Action hors ligne (Devis/Commande)', 'Pays'], action: 'Tester la file hors-ligne', metric: 'Fonctionne en zone faible' },
    { id: 'M45', cat: 'Croissance Mondiale', title: 'Trust Score & Passeport Anti-Contrefaçon QR', tag: 'Confiance Afrique', desc: 'Indice de fiabilité vendeur (KYC RCCM/NIF, taux de livraison conforme, litiges Escrow) et vérification de numéro de série.', fields: ['Nom vendeur / N° Série', 'N° RCCM / Registre', 'Score livraison (%)'], action: 'Calculer le Trust Score', metric: 'Vendeurs audités' },
    { id: 'M46', cat: 'Croissance Mondiale', title: 'Enchères Inversées B2B/B2G & Achats Groupés', tag: 'Prix Compétitif', desc: 'Mise en concurrence descendante des fournisseurs sur un volume donné pour obtenir le meilleur tarif usine.', fields: ['Article / Lot demandé', 'Quantité totale', 'Prix plafond unitaire'], action: 'Lancer une enchère inversée', metric: 'Économie volume' },
    { id: 'M47', cat: 'Croissance Mondiale', title: 'Micro-Crédit Équipement, BNPL & Assurance Cargo', tag: 'Financement', desc: 'Simulation de financement échelonné pour PME/artisans et couverture assurance transport contre casse ou perte.', fields: ['Valeur équipement', 'Apport initial (%)', 'Durée (mois)'], action: 'Simuler crédit + assurance', metric: 'Accès facilité' },
    { id: 'M48', cat: 'Croissance Mondiale', title: 'Douanes, Codes SH (HS) & Conformité Export', tag: 'Dédouanement', desc: 'Identification des codes SH, estimation des droits de douane par pays africain et liste de documents obligatoires.', fields: ['Code SH ou Produit', 'Pays d’importation', 'Valeur CIF'], action: 'Estimer droits & pièces', metric: 'Zéro surprise douane' },
    { id: 'M49', cat: 'Croissance Mondiale', title: 'Signature Électronique & Coffre-Fort Contrats', tag: 'Preuve Juridique', desc: 'Empreinte cryptographique horodatée des contrats B2B, bons de commande et procès-verbaux de réception.', fields: ['Signataire 1 / Signataire 2', 'Référence document', 'Objet'], action: 'Sceller le document', metric: 'Horodatage SHA-256' },
    { id: 'M50', cat: 'Croissance Mondiale', title: 'Centre d’Expansion Mondiale & Hubs Régionaux', tag: 'Échelle Globale', desc: 'Pilotage des corridors Afrique–Turquie–Chine–Inde–Europe–Amériques, recrutement de hubs locaux et objectifs millions d’utilisateurs.', fields: ['Zone d’expansion', 'Hub logistique cible', 'Objectif vendeurs actifs'], action: 'Planifier l’ouverture hub', metric: '50 modules unifiés' }
  ];

  // Register M41-M50 into EQM_ECOSYSTEM_SUITE if present
  function registerModules() {
    if (!global.EQM_ECOSYSTEM_SUITE || !Array.isArray(global.EQM_ECOSYSTEM_SUITE.MODULES)) return;
    var existing = {};
    global.EQM_ECOSYSTEM_SUITE.MODULES.forEach(function (m) { existing[m.id] = true; });
    EXTRA_MODULES.forEach(function (m) {
      if (!existing[m.id]) global.EQM_ECOSYSTEM_SUITE.MODULES.push(m);
    });
  }

  // 1. Social Login (Google, Facebook, Microsoft/Hotmail, Yahoo)
  function startSocialAuth(provider) {
    var sb = global.eqmSupabase;
    var map = { google: 'google', facebook: 'facebook', microsoft: 'azure', yahoo: 'yahoo' };
    var p = map[provider] || provider;

    if (provider === 'yahoo') {
      var email = global.prompt ? global.prompt('Entrez votre adresse Yahoo (@yahoo.com / @yahoo.fr) pour recevoir votre lien de connexion instantanée :') : '';
      if (!email) return;
      if (sb && sb.auth && typeof sb.auth.signInWithOtp === 'function') {
        sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: global.location.origin } })
          .then(function (res) {
            if (res.error) throw res.error;
            if (typeof global.toast === 'function') global.toast('Lien de connexion envoyé à ' + email);
          })
          .catch(function (err) {
            if (typeof global.toast === 'function') global.toast('Connexion Yahoo : ' + (err.message || 'Vérifiez la configuration Supabase'));
          });
      } else if (typeof global.toast === 'function') {
        global.toast('Connexion Yahoo prête : activez OTP Email dans Supabase Auth.');
      }
      return;
    }

    if (sb && sb.auth && typeof sb.auth.signInWithOAuth === 'function') {
      sb.auth.signInWithOAuth({
        provider: p,
        options: { redirectTo: global.location.origin + global.location.pathname }
      }).catch(function (err) {
        if (typeof global.toast === 'function') global.toast('OAuth ' + provider + ' : ' + (err.message || 'Activez le fournisseur dans Supabase Auth'));
      });
    } else if (typeof global.toast === 'function') {
      global.toast('Connexion ' + provider + ' : configurez le fournisseur dans Supabase Auth.');
    }
  }

  function injectSocialButtonsIntoModal() {
    var modal = document.getElementById('modal-root');
    if (!modal || !modal.innerHTML.trim() || modal.querySelector('.eqm-social-auth-box')) return;
    var form = modal.querySelector('form');
    if (!form) return;
    var txt = (modal.textContent || '').toLowerCase();
    if (txt.indexOf('connexion') < 0 && txt.indexOf('inscription') < 0 && txt.indexOf('compte') < 0) return;

    var box = document.createElement('div');
    box.className = 'eqm-social-auth-box';
    box.style.cssText = 'margin-top:14px;padding-top:14px;border-top:1px solid #e5e7eb';
    box.innerHTML =
      '<div style="font-size:12px;font-weight:700;color:#4c1d95;margin-bottom:8px;text-align:center">Connexion rapide en 1 clic</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        '<button type="button" data-eqm-oauth="google" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db;background:#fff;font-weight:600;font-size:12px;cursor:pointer">Google</button>' +
        '<button type="button" data-eqm-oauth="facebook" style="padding:8px 10px;border-radius:8px;border:1px solid #1877f2;background:#1877f2;color:#fff;font-weight:600;font-size:12px;cursor:pointer">Facebook</button>' +
        '<button type="button" data-eqm-oauth="microsoft" style="padding:8px 10px;border-radius:8px;border:1px solid #2563eb;background:#eff6ff;color:#1e40af;font-weight:600;font-size:12px;cursor:pointer">Hotmail / Outlook</button>' +
        '<button type="button" data-eqm-oauth="yahoo" style="padding:8px 10px;border-radius:8px;border:1px solid #7e22ce;background:#faf5ff;color:#6b21a8;font-weight:600;font-size:12px;cursor:pointer">Yahoo</button>' +
      '</div>';
    form.parentNode.insertBefore(box, form.nextSibling);
  }

  // 2. Social Share Helper (Web Share API + WhatsApp / Facebook / LinkedIn / X)
  function shareOffer(title, url) {
    var shareUrl = url || global.location.href;
    var shareTitle = title || 'EQUIPMALL — Offre vérifiée';
    if (navigator.share) {
      navigator.share({ title: shareTitle, text: shareTitle, url: shareUrl }).catch(function () {});
      return;
    }
    var wa = 'https://wa.me/?text=' + encodeURIComponent(shareTitle + ' ' + shareUrl);
    global.open(wa, '_blank', 'noopener');
  }

  // 3. Interest-Based Recommendation Engine (M42)
  function loadInterests() {
    try { return JSON.parse(localStorage.getItem(INTEREST_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }

  function recordInterest(cat) {
    if (!cat || cat === 'Tous') return;
    var map = loadInterests();
    map[cat] = (map[cat] || 0) + 1;
    try { localStorage.setItem(INTEREST_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function topInterests() {
    var map = loadInterests();
    return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).slice(0, 3);
  }

  // 4. SYSCOHADA Multi-Revenue Accounting Ledger (M43)
  function loadLedger() {
    try { return JSON.parse(localStorage.getItem(LEDGER_KEY) || '[]') || []; }
    catch (_) { return []; }
  }

  function addLedgerEntry(type, gross, vatPct) {
    var list = loadLedger();
    var g = parseFloat(String(gross || '0').replace(/[^\d.]/g, '')) || 0;
    var v = parseFloat(String(vatPct || '18').replace(/[^\d.]/g, '')) || 0;
    var ht = Math.round(g / (1 + v / 100));
    var tva = g - ht;
    var entry = {
      id: 'ECR-' + String(list.length + 1).padStart(4, '0'),
      date: new Date().toISOString().slice(0, 10),
      compte: type === 'Commission' ? '7061' : type === 'Escrow' ? '7062' : type === 'SaaS' ? '7063' : '7011',
      type: type || 'Vente',
      brut: g,
      ht: ht,
      tva: tva
    };
    list.unshift(entry);
    try { localStorage.setItem(LEDGER_KEY, JSON.stringify(list.slice(0, 200))); } catch (_) {}
    return entry;
  }

  function exportLedgerCsv() {
    var rows = [['Reference', 'Date', 'Compte_SYSCOHADA', 'Type_Revenu', 'Montant_Brut', 'Hors_Taxes', 'TVA']];
    loadLedger().forEach(function (e) {
      rows.push([e.id, e.date, e.compte, e.type, e.brut, e.ht, e.tva]);
    });
    var csv = rows.map(function (r) { return r.join(';'); }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'equipmall-comptabilite-syscohada.csv';
    a.click();
  }

  // Event wiring
  document.addEventListener('click', function (e) {
    var oauthBtn = e.target.closest('[data-eqm-oauth]');
    if (oauthBtn) {
      e.preventDefault();
      startSocialAuth(oauthBtn.getAttribute('data-eqm-oauth'));
      return;
    }
    var catEl = e.target.closest('[data-cat]');
    if (catEl) {
      recordInterest(catEl.getAttribute('data-cat'));
    }
    var shareBtn = e.target.closest('[data-eqm-share]');
    if (shareBtn) {
      e.preventDefault();
      shareOffer(shareBtn.getAttribute('data-eqm-share'), global.location.href);
    }
  });

  if (global.MutationObserver && document.body) {
    new MutationObserver(injectSocialButtonsIntoModal).observe(document.getElementById('modal-root'), { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerModules, { once: true });
  } else {
    registerModules();
  }

  global.EQM_GLOBAL_R9 = {
    EXTRA_MODULES: EXTRA_MODULES,
    startSocialAuth: startSocialAuth,
    shareOffer: shareOffer,
    recordInterest: recordInterest,
    topInterests: topInterests,
    addLedgerEntry: addLedgerEntry,
    exportLedgerCsv: exportLedgerCsv
  };
})(window);
