/* EQUIPMALL Partners Marquee & Pro/IAB Ads CRUD R25
 * - Renders scrolling Partner Logos + Pro Ad Banners + Pre-configured IAB/Rich Media/Native Ads
 * - Full CRUD (Add / Edit / Toggle Pause / Delete) directly inside #/admin and /admin/
 * - Persists in localStorage (eqm_partners_v16 & eqm_pro_ads_v16) and dispatches eqm:ads-updated
 */
(function (global) {
  'use strict';

  var PARTNERS_KEY = 'eqm_partners_v65';
  var ADS_KEY = 'eqm_pro_ads_v16';

  function makeBrandSvg(innerSvg, bg) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="48" viewBox="0 0 160 48">' +
      '<rect width="160" height="48" rx="10" fill="' + bg + '"/>' + innerSvg + '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makeSvgBadge(label, bg, fg) {
    var txt = String(label || 'PARTNER').slice(0, 18).replace(/[<>&"]/g, '');
    return makeBrandSvg(
      '<path d="M16 24l7-9h7l-7 9 7 9h-7z" fill="' + fg + '"/>' +
      '<text x="36" y="29" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="800" fill="' + fg + '">' + txt + '</text>',
      bg
    );
  }

  var DEFAULT_PARTNERS = [
    { id: 'p_lg', name: 'LG Electronics', role: 'Électroménager & TV', url: '#eqm-regional-hub', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7c/LG_logo_%282008%E2%80%932014%29.svg' },
    { id: 'p_sharp', name: 'Sharp', role: 'Froid & Climatisation', url: '#eqm-regional-hub', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo_of_the_Sharp_Corporation.svg' },
    { id: 'p_samsung', name: 'Samsung', role: 'Électronique & Mobile', url: '#eqm-regional-hub', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Samsung_logo.svg' },
    { id: 'p_hyundai', name: 'Hyundai', role: 'Équipements & Électro', url: '#eqm-regional-hub', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Hyundai_Motor_Company_logo.svg' },
    { id: 'p_tecno', name: 'Tecno', role: 'Smartphones & Tech', url: '#eqm-regional-hub', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tecno_Mobile_logo.svg' },
    { id: 'p_apple', name: 'Apple', role: 'High-Tech & Pro', url: '#eqm-regional-hub', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg' },
    { id: 'p_wave', name: 'Wave', role: 'Mobile Money Afrique', url: '#/wallet', logo: 'https://play-lh.googleusercontent.com/Ww3DM3gzdtQM-NW_fvF_T3Qx9b3ibO_xS6me6N1zr3kV3nwqtkLNiTZ9mPuNU76mFYIxapl2jF5sJRaTQy_GbQ' },
    { id: 'p_orange', name: 'Orange Money', role: 'Opérateur Mobile Money', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_logo.svg' },
    { id: 'p_mtn', name: 'MTN MoMo', role: 'Opérateur Mobile Money', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/MTN_Logo.svg' },
    { id: 'p_moov', name: 'Moov Money (Flooz)', role: 'Opérateur Mobile Money', url: '#/wallet', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Moov_Money_Flooz.png' },
    { id: 'p_mixx', name: 'Mixx by Yas', role: 'Mobile Money (ex-TMoney)', url: '#/wallet', logo: 'https://play-lh.googleusercontent.com/OPMkOUH2zRXVuyDwVxgf6WMK5TPQ12c8GdUX9TkmVt7_PIej2uKfxmQnpr4YnzMfhD0Jm91Gin43zYPVm0T_6Q=w240-h480-rw' },
    { id: 'p_airtel', name: 'Airtel Money', role: 'Opérateur Mobile Money', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Airtel_logo.svg' },
    { id: 'p_paypal', name: 'PayPal', role: 'Paiement International', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/PayPal.svg' },
    { id: 'p_wu', name: 'Western Union', role: 'Transfert International', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Western_Union_current_logo.svg' },
    { id: 'p_mg', name: 'MoneyGram', role: 'Transfert International', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/MoneyGram_Logo.svg' },
    { id: 'p_visa', name: 'Visa', role: 'Cartes Internationales', url: '#/wallet', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Visa_Inc._logo.svg' },
    { id: 'p_mc', name: 'Mastercard', role: 'Cartes Internationales', url: '#/wallet', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg' },
    { id: 'p_ria', name: 'Ria Money Transfer', role: 'Transfert International', url: '#/wallet', logo: 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/9b/Ria_Money_Transfer_logo.svg/330px-Ria_Money_Transfer_logo.svg.png' },
    { id: 'p_wb', name: 'World Bank Group', role: 'Institution Internationale', url: '#/b2g', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/World_Bank_Group_logo.svg' },
    { id: 'p_afrexim', name: 'Afreximbank', role: 'Commerce & Financement Afrique', url: '#/b2g', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Afreximbank_Logo_RGB.jpg' },
    { id: 'p_afdb', name: 'Banque Africaine de Développement', role: 'Institution Panafricaine', url: '#/b2g', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Afrikanische_Entwicklungsbank.svg' },
    { id: 'p_boad', name: 'BOAD', role: 'Développement Afrique de l’Ouest', url: '#/b2g', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo-West-African-Development-Bank.svg' },
    { id: 'p_exim', name: 'EXIM Bank', role: 'Crédit Export-Import', url: '#/b2g', logo: 'https://commons.wikimedia.org/wiki/Special:FilePath/EXIM_Bank_Logo.svg' },
    { id: 'p_sikacash', name: 'SikaCash', role: 'Transfert Diaspora Afrique', url: '#/wallet', logo: makeBrandSvg('<text x="80" y="29" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="900" fill="#059669">SikaCash</text>', '#ECFDF5') },
    { id: 'p_wari', name: 'Wari', role: 'Transfert & Services', url: '#/wallet', logo: makeBrandSvg('<text x="80" y="29" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="18" font-weight="900" fill="#16A34A">Wari</text>', '#F0FDF4') }
  ];

  var DEFAULT_ADS = [
    { id: 'iab_bb_1', format: 'billboard', badge: 'Sponsorisé · Billboard IAB', title: 'Import Usine Direct & Groupage Conteneur (-40 % fret)', desc: 'Turquie, Chine & Inde vers Lomé, Abidjan, Cotonou, Dakar et Conakry · Paiement sécurisé Escrow.', cta: 'Réserver un conteneur →', url: '#/module/M37', active: true },
    { id: 'iab_pave_1', format: 'pave', badge: 'Pavé 300×250 · Finance', title: 'Escrow Mobile Money & FedaPay', desc: 'Vos fonds sont protégés jusqu’à l’inspection et la livraison confirmée par QR.', cta: 'Activer l’Escrow →', url: '#/module/M36', active: true },
    { id: 'iab_native_1', format: 'native', badge: 'Native Ad · Matières Premières', title: 'Acier, Clinker & Intrants en Gros', desc: 'Tarifs usine garantis avec contrôle qualité SGS avant embarquement.', cta: 'Voir les lots bruts →', url: '#/catalog', scope: 'Matières premières', active: true },
    { id: 'iab_brand_1', format: 'brand', badge: 'Brand Content · B2G', title: 'Appels d’Offres & Institutions', desc: 'Répondez aux marchés publics et ONG avec dossiers conformes UEMOA.', cta: 'Ouvrir l’espace B2G →', url: '#/module/M38', active: true },
    { id: 'iab_slide_1', format: 'slidein', badge: 'EQUIPMALL ADS · Push-up', title: 'Boostez vos offres en Afrique et à l’international', desc: 'Formats IAB, Native Ads et Vidéo B2B disponibles dès maintenant.', cta: 'Lancer une campagne →', url: '#/ads', active: true },
    { id: 'ad1', format: 'pro_card', badge: 'Sponsorisé · Logistique', title: 'Groupage Conteneur Turquie & Chine (-40 % fret)', desc: 'Réservez votre volume CBM partagé vers Lomé, Abidjan, Cotonou, Dakar et Lagos avec dédouanement suivi.', cta: 'Réserver un espace conteneur', url: '#/module/M37', active: true },
    { id: 'ad2', format: 'pro_card', badge: 'Protection Financière', title: 'Escrow Mobile Money & FedaPay Multi-Paliers', desc: 'Sécurisez vos achats B2B : fonds libérés uniquement après inspection et réception vérifiée par QR.', cta: 'Activer l’Escrow', url: '#/module/M36', active: true }
  ];

  global.EQM_DEFAULT_ADS = DEFAULT_ADS;

  function loadList(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null) return fallback.slice();
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback.slice();
    } catch (_) { return fallback.slice(); }
  }

  function saveList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
      if (key === ADS_KEY) {
        global.dispatchEvent(new CustomEvent('eqm:ads-updated'));
      }
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function injectStyles() {
    if (document.getElementById('eqm-r16-styles')) return;
    var st = document.createElement('style');
    st.id = 'eqm-r16-styles';
    st.textContent =
      '@keyframes eqmMarquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}' +
      '.eqm-partners-strip{margin:20px auto;max-width:1220px;padding:14px 16px;background:#fff;border:1px solid #e5dff5;border-radius:16px;overflow:hidden}' +
      '.eqm-marquee-track{display:flex;gap:18px;width:max-content;animation:eqmMarquee 28s linear infinite}' +
      '.eqm-marquee-track:hover{animation-play-state:paused}' +
      '.eqm-partner-pill{display:flex;align-items:center;gap:10px;padding:6px 12px;border-radius:12px;border:1px solid #ede9fe;background:#faf8ff;text-decoration:none;color:#1e133a;flex-shrink:0}' +
      '.eqm-partner-pill img{height:36px;width:auto;max-width:130px;border-radius:8px;object-fit:contain}' +
      '.eqm-ads-strip{margin:16px auto;max-width:1220px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;padding:0 16px}';
    document.head.appendChild(st);
  }

  function renderHomeShowcase() {
    var main = document.querySelector('#app main');
    if (!main || document.getElementById('eqm-ecosystem-40-hub')) return;
    var hash = String(global.location.hash || '');
    if (hash && hash !== '#' && hash !== '#/' && hash !== '#/home' && hash.indexOf('#/home') !== 0) return;

    injectStyles();
    var partners = loadList(PARTNERS_KEY, DEFAULT_PARTNERS);
    var ads = loadList(ADS_KEY, DEFAULT_ADS).filter(function (a) {
      return a.active !== false && (!a.format || a.format === 'pro_card');
    });

    var legacyStrips = main.querySelectorAll('.partners-strip, .partner-marquee, [data-partners-marquee]');
    for (var ls = 0; ls < legacyStrips.length; ls++) {
      if (legacyStrips[ls].id !== 'eqm-partners-marquee') legacyStrips[ls].remove();
    }
    if (false && !document.getElementById('eqm-partners-marquee') && partners.length) { // R66: unified into #eqm-regional-hub
      var doubled = partners.concat(partners);
      var strip = document.createElement('section');
      strip.id = 'eqm-partners-marquee';
      strip.className = 'eqm-partners-strip';
      strip.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
          '<strong style="font-size:13px;color:#3b0764">Partenaires officiels & réseaux de confiance</strong>' +
          '<a href="#/partner" data-route="partner" style="font-size:12px;color:#6d28d9;font-weight:700">Devenir partenaire →</a>' +
        '</div>' +
        '<div style="overflow:hidden"><div class="eqm-marquee-track">' +
          doubled.map(function (p) {
            return '<a class="eqm-partner-pill" href="' + esc(p.url || '#/partner') + '">' +
              '<img src="' + esc(p.logo || makeSvgBadge(p.name, '#4C1D95', '#FFFFFF')) + '" alt="' + esc(p.name) + '">' +
              '<span style="font-size:12px;font-weight:700">' + esc(p.name) + '<br><small style="font-weight:500;color:#6b5e8c">' + esc(p.role || '') + '</small></span>' +
            '</a>';
          }).join('') +
        '</div></div>';
      main.appendChild(strip);
    }

    if (ads.length && !document.getElementById('eqm-pro-ads-strip')) {
      var adSec = document.createElement('section');
      adSec.id = 'eqm-pro-ads-strip';
      adSec.className = 'eqm-ads-strip';
      adSec.innerHTML = ads.map(function (a) {
        return '<article style="background:linear-gradient(135deg,#f5f3ff,#ffffff);border:1px solid #ddd6fe;border-radius:16px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px">' +
          '<div>' +
            '<span style="display:inline-block;padding:3px 9px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700">' + esc(a.badge || 'Sponsorisé') + '</span>' +
            '<h3 style="margin:8px 0 4px;font-size:16px;color:#1e133a">' + esc(a.title) + '</h3>' +
            '<p style="margin:0;font-size:13px;color:#564b75">' + esc(a.desc) + '</p>' +
          '</div>' +
          '<a href="' + esc(a.url || '#/ads') + '" style="display:inline-block;padding:8px 14px;border-radius:10px;background:#5b21b6;color:#fff;font-size:12.5px;font-weight:700;text-decoration:none;width:fit-content">' + esc(a.cta || 'Découvrir') + ' →</a>' +
        '</article>';
      }).join('');
      main.appendChild(adSec);
    }
  }

  function renderAdminManager() {
    var isAdminRoute = String(global.location.hash || '').indexOf('#/admin') === 0 || String(global.location.pathname || '').indexOf('/admin') === 0;
    if (!isAdminRoute) return;
    var host = document.querySelector('#app main') || document.body;
    if (!host || document.getElementById('eqm-admin-partners-crud')) return;

    var partners = loadList(PARTNERS_KEY, DEFAULT_PARTNERS);
    var ads = loadList(ADS_KEY, DEFAULT_ADS);

    var box = document.createElement('section');
    box.id = 'eqm-admin-partners-crud';
    box.style.cssText = 'max-width:1100px;margin:20px auto;padding:20px;background:#fff;border:1px solid #ddd6fe;border-radius:18px;box-shadow:0 8px 24px rgba(45,27,105,.06)';
    box.innerHTML =
      '<h2 style="margin:0 0 6px;color:#2e1065">Gestionnaire Partenaires & Publicités IAB / Pro</h2>' +
      '<p style="margin:0 0 16px;font-size:13px;color:#564b75">Ajoutez, modifiez, mettez en pause ou supprimez les partenaires et les publicités (Billboard IAB, Pavé 300×250, Native Ad, Brand Content, Push-up).</p>' +

      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px">' +
        '<div style="padding:14px;border:1px solid #e9e4f5;border-radius:14px;background:#faf8ff">' +
          '<h3 style="margin:0 0 10px;font-size:15px">Partenaires actifs (' + partners.length + ')</h3>' +
          '<form id="eqm-add-partner-form" style="display:grid;gap:8px;margin-bottom:14px">' +
            '<input name="name" required placeholder="Nom du partenaire (ex. Bolloré)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="role" placeholder="Secteur / Rôle (ex. Logistique)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="url" placeholder="Lien cible (ex. https://... ou #/partner)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="logoUrl" placeholder="URL du logo (ou choisissez une image ci-dessous)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input type="file" name="logoFile" accept="image/*" style="font-size:12px">' +
            '<button type="submit" style="padding:9px 12px;border:none;border-radius:8px;background:#5b21b6;color:#fff;font-weight:700;cursor:pointer">Ajouter le partenaire</button>' +
          '</form>' +
          '<div id="eqm-admin-partner-list" style="display:grid;gap:8px">' +
            partners.map(function (p, idx) {
              return '<div style="display:flex;align-items:center;gap:8px;padding:8px;background:#fff;border:1px solid #e5e7eb;border-radius:10px">' +
                '<img src="' + esc(p.logo) + '" style="height:28px;width:54px;object-fit:contain;border-radius:6px">' +
                '<div style="flex:1;min-width:0"><strong style="font-size:13px">' + esc(p.name) + '</strong><div style="font-size:11px;color:#6b7280">' + esc(p.role) + '</div></div>' +
                '<button type="button" data-eqm-edit-partner="' + idx + '" style="padding:4px 8px;border-radius:6px;border:1px solid #c4b5fd;background:#f5f3ff;font-size:11px;cursor:pointer">Modifier</button>' +
                '<button type="button" data-eqm-del-partner="' + idx + '" style="padding:4px 8px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:11px;cursor:pointer">Supprimer</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div style="padding:14px;border:1px solid #e9e4f5;border-radius:14px;background:#faf8ff">' +
          '<h3 style="margin:0 0 10px;font-size:15px">Publicités IAB & Pro (' + ads.length + ')</h3>' +
          '<form id="eqm-add-ad-form" style="display:grid;gap:8px;margin-bottom:14px">' +
            '<select name="format" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
              '<option value="billboard">Format : Méga Bannière / Billboard IAB</option>' +
              '<option value="pave">Format : Pavé (300×250)</option>' +
              '<option value="native">Format : Native Ad (Intégré)</option>' +
              '<option value="brand">Format : Brand Content</option>' +
              '<option value="slidein">Format : Push-up / Slide-in</option>' +
              '<option value="pro_card">Format : Carte Pro Bas de Page</option>' +
            '</select>' +
            '<input name="badge" placeholder="Badge (ex. Sponsorisé · Finance)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="title" required placeholder="Titre de la publicité" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="desc" required placeholder="Description courte" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="cta" placeholder="Texte du bouton (ex. En savoir plus)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<input name="url" placeholder="Lien cible (ex. #/module/M36)" style="padding:8px 10px;border-radius:8px;border:1px solid #d1d5db">' +
            '<button type="submit" style="padding:9px 12px;border:none;border-radius:8px;background:#d97706;color:#fff;font-weight:700;cursor:pointer">Publier la publicité</button>' +
          '</form>' +
          '<div id="eqm-admin-ad-list" style="display:grid;gap:8px">' +
            ads.map(function (a, idx) {
              var isPaused = a.active === false;
              return '<div style="display:flex;align-items:center;gap:6px;padding:8px;background:#fff;border:1px solid #e5e7eb;border-radius:10px;opacity:' + (isPaused ? '0.6' : '1') + '">' +
                '<div style="flex:1;min-width:0"><strong style="font-size:13px">' + esc(a.title) + '</strong><div style="font-size:11px;color:#6b7280">' + esc(a.format || 'pro_card') + ' · ' + esc(a.badge) + '</div></div>' +
                '<button type="button" data-eqm-toggle-ad="' + idx + '" style="padding:4px 7px;border-radius:6px;border:1px solid #d1d5db;background:#f9fafb;font-size:11px;cursor:pointer">' + (isPaused ? 'Activer' : 'Pause') + '</button>' +
                '<button type="button" data-eqm-edit-ad="' + idx + '" style="padding:4px 7px;border-radius:6px;border:1px solid #c4b5fd;background:#f5f3ff;font-size:11px;cursor:pointer">Modifier</button>' +
                '<button type="button" data-eqm-del-ad="' + idx + '" style="padding:4px 7px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:11px;cursor:pointer">Supprimer</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';

    host.appendChild(box);
  }

  function refreshAdmin() {
    var old = document.getElementById('eqm-admin-partners-crud');
    if (old) old.remove();
    renderAdminManager();
  }

  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'eqm-add-partner-form') {
      e.preventDefault();
      var f = e.target;
      var list = loadList(PARTNERS_KEY, DEFAULT_PARTNERS);
      var name = f.name.value.trim();
      var role = f.role.value.trim() || 'Partenaire officiel';
      var url = f.url.value.trim() || '#/partner';
      var logoUrl = f.logoUrl.value.trim();
      var file = f.logoFile && f.logoFile.files && f.logoFile.files[0];

      var finish = function (logoData) {
        list.push({ id: 'p' + Date.now(), name: name, role: role, url: url, logo: logoData || makeSvgBadge(name, '#4C1D95', '#FFFFFF') });
        saveList(PARTNERS_KEY, list);
        refreshAdmin();
        if (typeof global.toast === 'function') global.toast('Partenaire ajouté : ' + name);
      };

      if (file) {
        var reader = new FileReader();
        reader.onload = function () { finish(reader.result); };
        reader.readAsDataURL(file);
      } else {
        finish(logoUrl);
      }
      return;
    }

    if (e.target && e.target.id === 'eqm-add-ad-form') {
      e.preventDefault();
      var fa = e.target;
      var ads = loadList(ADS_KEY, DEFAULT_ADS);
      ads.unshift({
        id: 'ad' + Date.now(),
        format: fa.format ? fa.format.value : 'pro_card',
        badge: fa.badge.value.trim() || 'Sponsorisé',
        title: fa.title.value.trim(),
        desc: fa.desc.value.trim(),
        cta: fa.cta.value.trim() || 'Découvrir',
        url: fa.url.value.trim() || '#/ads',
        active: true
      });
      saveList(ADS_KEY, ads);
      refreshAdmin();
      if (typeof global.toast === 'function') global.toast('Publicité publiée');
    }
  });

  document.addEventListener('click', function (e) {
    var delP = e.target.closest('[data-eqm-del-partner]');
    if (delP) {
      var list = loadList(PARTNERS_KEY, DEFAULT_PARTNERS);
      list.splice(parseInt(delP.getAttribute('data-eqm-del-partner'), 10), 1);
      saveList(PARTNERS_KEY, list);
      refreshAdmin();
      return;
    }
    var editP = e.target.closest('[data-eqm-edit-partner]');
    if (editP) {
      var idx = parseInt(editP.getAttribute('data-eqm-edit-partner'), 10);
      var list2 = loadList(PARTNERS_KEY, DEFAULT_PARTNERS);
      var item = list2[idx];
      if (!item) return;
      var nextName = global.prompt ? global.prompt('Nouveau nom du partenaire :', item.name) : item.name;
      if (nextName !== null && nextName.trim()) {
        item.name = nextName.trim();
        var nextLogo = global.prompt ? global.prompt('Nouvelle URL du logo (laisser tel quel pour conserver) :', item.logo) : item.logo;
        if (nextLogo !== null && nextLogo.trim()) item.logo = nextLogo.trim();
        saveList(PARTNERS_KEY, list2);
        refreshAdmin();
      }
      return;
    }
    var togAd = e.target.closest('[data-eqm-toggle-ad]');
    if (togAd) {
      var adsT = loadList(ADS_KEY, DEFAULT_ADS);
      var idxT = parseInt(togAd.getAttribute('data-eqm-toggle-ad'), 10);
      if (adsT[idxT]) {
        adsT[idxT].active = adsT[idxT].active === false;
        saveList(ADS_KEY, adsT);
        refreshAdmin();
      }
      return;
    }
    var editAd = e.target.closest('[data-eqm-edit-ad]');
    if (editAd) {
      var adsE = loadList(ADS_KEY, DEFAULT_ADS);
      var idxE = parseInt(editAd.getAttribute('data-eqm-edit-ad'), 10);
      var adItem = adsE[idxE];
      if (!adItem) return;
      var newTitle = global.prompt ? global.prompt('Nouveau titre de la publicité :', adItem.title) : adItem.title;
      if (newTitle !== null && newTitle.trim()) {
        adItem.title = newTitle.trim();
        var newDesc = global.prompt ? global.prompt('Nouvelle description :', adItem.desc) : adItem.desc;
        if (newDesc !== null && newDesc.trim()) adItem.desc = newDesc.trim();
        var newUrl = global.prompt ? global.prompt('Nouveau lien cible :', adItem.url || '#/ads') : adItem.url;
        if (newUrl !== null && newUrl.trim()) adItem.url = newUrl.trim();
        saveList(ADS_KEY, adsE);
        refreshAdmin();
      }
      return;
    }
    var delAd = e.target.closest('[data-eqm-del-ad]');
    if (delAd) {
      var ads = loadList(ADS_KEY, DEFAULT_ADS);
      ads.splice(parseInt(delAd.getAttribute('data-eqm-del-ad'), 10), 1);
      saveList(ADS_KEY, ads);
      refreshAdmin();
    }
  });

  function tick() {
    renderHomeShowcase();
    renderAdminManager();
  }

  var _t=null; function schedTick(){ if(_t) clearTimeout(_t); _t=setTimeout(tick, 80); }
  /* R73 stability: removed body MutationObserver */
  global.addEventListener('hashchange', function () { setTimeout(tick, 60); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, { once: true });
  else tick();
})(window);
