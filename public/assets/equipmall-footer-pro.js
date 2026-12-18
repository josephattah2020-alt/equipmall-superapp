/* EQUIPMALL Footer Pro R39 — Currency Flags, Exact Country <-> Currency <-> Language Sync + Compact Footer */
(function (global) {
  'use strict';

  var CURRENCY_FLAGS = {
    XOF: '🇸🇳', XAF: '🇨🇲', GNF: '🇬🇳', USD: '🇺🇸', EUR: '🇪🇺', NGN: '🇳🇬', GHS: '🇬🇭',
    MAD: '🇲🇦', TND: '🇹🇳', EGP: '🇪🇬', DZD: '🇩🇿', GBP: '🇬🇧', CAD: '🇨🇦', BRL: '🇧🇷',
    TRY: '🇹🇷', CNY: '🇨🇳', INR: '🇮🇳', JPY: '🇯🇵', RUB: '🇷🇺', AED: '🇦🇪', SAR: '🇸🇦',
    ILS: '🇮🇱', DKK: '🇩🇰', CHF: '🇨🇭', MWK: '🇲🇼', TZS: '🇹🇿', KES: '🇰🇪', UGX: '🇺🇬',
    RWF: '🇷🇼', ETB: '🇪🇹', ZAR: '🇿🇦', ZMW: '🇿🇲', ZWG: '🇿🇼', BWP: '🇧🇼', NAD: '🇳🇦',
    MZN: '🇲🇿', AOA: '🇦🇴', CDF: '🇨🇩', MGA: '🇲🇬', MUR: '🇲🇺', SCR: '🇸🇨', SLL: '🇸🇱',
    LRD: '🇱🇷', GMD: '🇬🇲', CVE: '🇨🇻', MRU: '🇲🇷', SDG: '🇸🇩', LYD: '🇱🇾', AUD: '🇦🇺',
    NZD: '🇳🇿', SGD: '🇸🇬', HKD: '🇭🇰', KRW: '🇰🇷', THB: '🇹🇭', MYR: '🇲🇾', IDR: '🇮🇩',
    PHP: '🇵🇭', VND: '🇻🇳', PKR: '🇵🇰', BDT: '🇧🇩', LKR: '🇱🇰', QAR: '🇶🇦', KWD: '🇰🇼',
    BHD: '🇧🇭', OMR: '🇴🇲', JOD: '🇯🇴', LBP: '🇱🇧', PLN: '🇵🇱', SEK: '🇸🇪', NOK: '🇳🇴',
    CZK: '🇨🇿', HUF: '🇭🇺', RON: '🇷🇴', MXN: '🇲🇽', ARS: '🇦🇷', CLP: '🇨🇱', COP: '🇨🇴',
    PEN: '🇵🇪', VUV: '🇻🇺', WST: '🇼🇸', XCD: '🇦🇬', XCG: '🇨🇼', XPF: '🇵🇫', YER: '🇾🇪'
  };

  var CURRENCY_LABELS = {
    XOF: '🇸🇳 XOF · Franc CFA (UEMOA)',
    XAF: '🇨🇲 XAF · Franc CFA (CEMAC)',
    GNF: '🇬🇳 GNF · Franc guinéen',
    MWK: '🇲🇼 MWK · Kwacha malawite',
    TZS: '🇹🇿 TZS · Shilling tanzanien',
    USD: '🇺🇸 USD · Dollar US',
    EUR: '🇪🇺 EUR · Euro',
    NGN: '🇳🇬 NGN · Naira nigérian',
    GHS: '🇬🇭 GHS · Cedi ghanéen',
    MAD: '🇲🇦 MAD · Dirham marocain',
    TND: '🇹🇳 TND · Dinar tunisien',
    EGP: '🇪🇬 EGP · Livre égyptienne',
    GBP: '🇬🇧 GBP · Livre sterling',
    CAD: '🇨🇦 CAD · Dollar canadien',
    BRL: '🇧🇷 BRL · Réal brésilien',
    TRY: '🇹🇷 TRY · Livre turque',
    CNY: '🇨🇳 CNY · Yuan chinois',
    INR: '🇮🇳 INR · Roupie indienne',
    JPY: '🇯🇵 JPY · Yen japonais',
    RUB: '🇷🇺 RUB · Rouble russe',
    AED: '🇦🇪 AED · Dirham ÉAU',
    SAR: '🇸🇦 SAR · Riyal saoudien',
    ILS: '🇮🇱 ILS · Shekel israélien',
    DKK: '🇩🇰 DKK · Couronne danoise',
    CHF: '🇨🇭 CHF · Franc suisse'
  };

  var COUNTRY_CURRENCY_MAP = [
    [/guinée|guinea/i, 'GNF'],
    [/malawi/i, 'MWK'],
    [/tanzanie|tanzania/i, 'TZS'],
    [/togo|bénin|benin|mali|burkina|sénégal|senegal|côte d|ivory|niger(?!ia)/i, 'XOF'],
    [/cameroun|cameroon|gabon|congo|tchad|chad/i, 'XAF'],
    [/nigeria/i, 'NGN'],
    [/ghana/i, 'GHS'],
    [/maroc|morocco/i, 'MAD'],
    [/tunisie|tunisia/i, 'TND'],
    [/égypte|egypt/i, 'EGP'],
    [/france|allemagne|germany|espagne|spain|portugal|italie|belgique/i, 'EUR'],
    [/turquie|turkey|türkiye/i, 'TRY'],
    [/royaume-uni|united kingdom|\buk\b/i, 'GBP'],
    [/états-unis|united states|\busa\b/i, 'USD'],
    [/canada/i, 'CAD'],
    [/brésil|brazil/i, 'BRL'],
    [/chine|china/i, 'CNY'],
    [/inde|india/i, 'INR'],
    [/japon|japan/i, 'JPY'],
    [/russie|russia/i, 'RUB'],
    [/émirats|emirates|\buae\b/i, 'AED'],
    [/arabie|saudi/i, 'SAR'],
    [/israël|israel/i, 'ILS'],
    [/groenland|greenland|danemark|denmark/i, 'DKK']
  ];

  function extractCountryFlag(mktSel) {
    if (!mktSel || !mktSel.selectedOptions || !mktSel.selectedOptions[0]) return '';
    var txt = (mktSel.selectedOptions[0].textContent || '').trim();
    var m = txt.match(/^([\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF])/);
    return m ? m[1] : '';
  }

  function flagForCurrency(code, activeCountryFlag, activeMarketCode) {
    var upper = String(code || '').toUpperCase().slice(0, 3);
    if (activeCountryFlag && activeMarketCode && upper === activeMarketCode) {
      return activeCountryFlag;
    }
    return CURRENCY_FLAGS[upper] || '🌐';
  }

  function formatCurrencyOptionText(rawTxt, code, activeCountryFlag, activeMarketCode) {
    var clean = String(rawTxt || code || '').replace(/💱/g, '').trim();
    var hasFlag = /^[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/.test(clean);
    if (hasFlag) return clean;
    var fl = flagForCurrency(code || clean, activeCountryFlag, activeMarketCode);
    return fl + ' ' + clean;
  }

  function findHeaderCurrencySelect() {
    var sels = document.querySelectorAll('.topline-right select, header select');
    for (var i = 0; i < sels.length; i++) {
      var s = sels[i];
      if (s.id === 'market-select' || s.id === 'language-select' || s.id === 'search-scope' || s.id === 'eqm-footer-currency-select') continue;
      if (s.options && s.options.length > 1) return s;
    }
    return null;
  }

  function detectCurrencyFromMarket(mktSel) {
    if (!mktSel || !mktSel.selectedOptions || !mktSel.selectedOptions[0]) return '';
    var opt = mktSel.selectedOptions[0];
    var txt = (opt.textContent || '') + ' ' + (opt.value || '');
    var isoMatch = txt.match(/\b([A-Z]{3})\b/);
    if (isoMatch) return isoMatch[1].toUpperCase();
    for (var i = 0; i < COUNTRY_CURRENCY_MAP.length; i++) {
      if (COUNTRY_CURRENCY_MAP[i][0].test(txt)) return COUNTRY_CURRENCY_MAP[i][1];
    }
    return '';
  }

  function selectMatchingOption(sel, code) {
    if (!sel || !code) return false;
    var upper = code.toUpperCase();
    for (var i = 0; i < sel.options.length; i++) {
      var o = sel.options[i];
      var val = String(o.value || '').toUpperCase();
      var txt = String(o.textContent || '').toUpperCase();
      if (val === upper || txt.indexOf(upper) >= 0) {
        if (sel.selectedIndex !== i) {
          sel.selectedIndex = i;
          return true;
        }
        return false;
      }
    }
    return false;
  }

  function ensureFooterCurrencyOption(fCurr, code, activeCountryFlag, activeMarketCode) {
    if (!fCurr || !code) return;
    var upper = code.toUpperCase();
    for (var i = 0; i < fCurr.options.length; i++) {
      var o = fCurr.options[i];
      if (String(o.value || '').toUpperCase() === upper || String(o.textContent || '').toUpperCase().indexOf(upper) >= 0) {
        var nextLabel = formatCurrencyOptionText(o.textContent, upper, activeCountryFlag, activeMarketCode);
        if (o.textContent !== nextLabel) o.textContent = nextLabel;
        if (fCurr.selectedIndex !== i) fCurr.selectedIndex = i;
        return;
      }
    }
    var opt = document.createElement('option');
    opt.value = upper;
    opt.textContent = CURRENCY_LABELS[upper] || (flagForCurrency(upper, activeCountryFlag, activeMarketCode) + ' ' + upper);
    fCurr.appendChild(opt);
    fCurr.value = upper;
  }

  function syncCurrencyAndMetaFromCountry(forceFromMarket) {
    var langSel = document.getElementById('language-select');
    var mktSel = document.getElementById('market-select');
    var headerCurr = findHeaderCurrencySelect();
    var fCurr = document.getElementById('eqm-footer-currency-select');

    var lp = document.getElementById('eqm-footer-lang-pill');
    if (lp && langSel && langSel.selectedOptions && langSel.selectedOptions[0]) {
      var nextLang = '🌐 ' + langSel.selectedOptions[0].textContent.trim();
      if (lp.textContent !== nextLang) lp.textContent = nextLang;
    }
    var mp = document.getElementById('eqm-footer-mkt-pill');
    if (mp && mktSel && mktSel.selectedOptions && mktSel.selectedOptions[0]) {
      var nextMkt = '📍 ' + mktSel.selectedOptions[0].textContent.trim();
      if (mp.textContent !== nextMkt) mp.textContent = nextMkt;
    }

    var marketCode = detectCurrencyFromMarket(mktSel);
    var countryFlag = extractCountryFlag(mktSel);
    if (forceFromMarket && marketCode) {
      if (headerCurr && selectMatchingOption(headerCurr, marketCode)) {
        headerCurr.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (fCurr) ensureFooterCurrencyOption(fCurr, marketCode, countryFlag, marketCode);
      return;
    }

    if (headerCurr && fCurr) {
      var hVal = String(headerCurr.value || '').trim();
      var hTxt = headerCurr.selectedOptions && headerCurr.selectedOptions[0]
        ? (headerCurr.selectedOptions[0].textContent || '').trim() : '';
      var isPlaceholder = !hVal || /^devise$|^currency$/i.test(hTxt.replace(/💱/g, '').trim());
      if (isPlaceholder && marketCode) {
        if (selectMatchingOption(headerCurr, marketCode)) {
          headerCurr.dispatchEvent(new Event('change', { bubbles: true }));
        }
        ensureFooterCurrencyOption(fCurr, marketCode, countryFlag, marketCode);
      } else if (hVal) {
        ensureFooterCurrencyOption(fCurr, hVal, countryFlag, marketCode);
      } else if (marketCode) {
        ensureFooterCurrencyOption(fCurr, marketCode, countryFlag, marketCode);
      }
    } else if (fCurr && marketCode) {
      ensureFooterCurrencyOption(fCurr, marketCode, countryFlag, marketCode);
    }
  }

  function buildCurrencyOptions(headerCurr, marketCode, countryFlag) {
    if (headerCurr && headerCurr.options && headerCurr.options.length > 1) {
      var opts = [];
      for (var i = 0; i < headerCurr.options.length; i++) {
        var o = headerCurr.options[i];
        var val = o.value;
        var txt = (o.textContent || '').trim();
        if (i === 0 && /devise|currency/i.test(txt) && !val) continue;
        var code = (val || txt).toUpperCase().slice(0, 3);
        txt = formatCurrencyOptionText(txt, code, countryFlag, marketCode);
        var selAttr = o.selected ? ' selected' : '';
        opts.push('<option value="' + val.replace(/"/g, '&quot;') + '"' + selAttr + '>' + txt.replace(/</g, '&lt;') + '</option>');
      }
      return opts.join('');
    }
    return Object.keys(CURRENCY_LABELS).map(function (code) {
      var sel = (marketCode && code === marketCode) ? ' selected' : '';
      return '<option value="' + code + '"' + sel + '>' + CURRENCY_LABELS[code] + '</option>';
    }).join('');
  }

  function enhanceFooter() {
    var footer = document.querySelector('footer.footer, #app footer, footer');
    if (!footer || footer.dataset.eqmFooterPro === '39') return;
    footer.dataset.eqmFooterPro = '39';

    var oldBar = footer.querySelector('.eqm-footer-pro-bar');
    if (oldBar) oldBar.remove();

    var langSel = document.getElementById('language-select');
    var mktSel = document.getElementById('market-select');
    var headerCurr = findHeaderCurrencySelect();
    var marketCode = detectCurrencyFromMarket(mktSel);
    var countryFlag = extractCountryFlag(mktSel);

    var langLabel = langSel && langSel.selectedOptions && langSel.selectedOptions[0]
      ? langSel.selectedOptions[0].textContent.trim() : 'Français';
    var mktLabel = mktSel && mktSel.selectedOptions && mktSel.selectedOptions[0]
      ? mktSel.selectedOptions[0].textContent.trim() : 'Togo · XOF';

    footer.innerHTML =
      '<button type="button" class="eqm-top-of-page" id="eqm-back-to-top">▲ Haut de page</button>' +
      '<div class="wrap" style="padding:18px 16px 8px">' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.1)">' +
          '<a href="/" data-route="home" style="display:inline-flex;align-items:center"><img src="/assets/logo-light.svg?v=39" alt="EQUIPMALL — HORIZONXPERT" style="height:34px;width:auto"></a>' +
          '<p style="margin:0;font-size:12.5px;color:#d8d0ec;max-width:540px">Écosystème commercial multi-pays B2C, B2B, B2G & B2E : stock local vérifié, import usine, services et paiement sécurisé.</p>' +
        '</div>' +
        '<div class="eqm-footer-compact-grid">' +
          '<div class="eqm-footer-col">' +
            '<h4>Marketplaces</h4>' +
            '<a href="#/marketplace" data-route="marketplace">Marketplace Produits</a>' +
            '<a href="#/services" data-route="services">Marketplace Services</a>' +
            '<a href="#/jobs" data-route="jobs">Emplois & Missions</a>' +
            '<a href="#/digital" data-route="digital">Numérique & SaaS</a>' +
            '<a href="#/companies" data-route="companies">Annuaire Entreprises</a>' +
          '</div>' +
          '<div class="eqm-footer-col">' +
            '<h4>Commerce & Logistique</h4>' +
            '<a href="#/global-trade" data-route="global-trade">Global Trade & Import</a>' +
            '<a href="#/catalog" data-eqm-scope="Matières premières">Matières premières</a>' +
            '<a href="#/rfq" data-route="rfq">Demande de devis (RFQ)</a>' +
            '<a href="#/module/M36">Escrow Mobile Money</a>' +
            '<a href="#/module/M37">Groupage Conteneur</a>' +
            '<a href="#/module/M38">Marchés Publics B2G</a>' +
          '</div>' +
          '<div class="eqm-footer-col">' +
            '<h4>Professionnels</h4>' +
            '<a href="#/seller" data-route="seller">Vendre sur EQUIPMALL</a>' +
            '<a href="#/plans" data-route="plans">Abonnements Boutiques</a>' +
            '<a href="#/ads" data-route="ads">Publicité & Showroom</a>' +
            '<a href="#/intelligence" data-route="intelligence">Copilote IA Business</a>' +
            '<a href="#/wallet" data-route="wallet">Wallet & Épargne</a>' +
          '</div>' +
          '<div class="eqm-footer-col">' +
            '<h4>Confiance & Aide</h4>' +
            '<a href="#/dashboard" data-route="dashboard">Suivre mes commandes</a>' +
            '<a href="#/help" data-route="help">Centre d’aide & FAQ</a>' +
            '<a href="#/contact" data-route="contact">Support & WhatsApp</a>' +
            '<a href="#/investor" data-route="investor">Investisseurs & Partenaires</a>' +
            '<a href="#/about" data-route="about">À propos d’HORIZONXPERT</a>' +
          '</div>' +
        '</div>' +
        '<div class="eqm-footer-meta-bar">' +
          '<a href="#language-select" class="eqm-footer-pill" id="eqm-footer-lang-pill">🌐 ' + langLabel + '</a>' +
          '<a href="#market-select" class="eqm-footer-pill" id="eqm-footer-mkt-pill">📍 ' + mktLabel + '</a>' +
          '<select id="eqm-footer-currency-select" class="eqm-footer-pill" aria-label="Devise">' +
            buildCurrencyOptions(headerCurr, marketCode, countryFlag) +
          '</select>' +
        '</div>' +
        '<div style="text-align:center;padding:10px 0 4px;font-size:12.5px">' +
          '<a href="#/login" data-action="auth" data-mode="signin" style="color:#fbbf24;font-weight:700;text-decoration:none">Déjà client ? Se connecter</a>' +
        '</div>' +
        '<div style="text-align:center;padding:6px 0 10px;font-size:11.5px;color:#a79bc9;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px">' +
          '<a href="#/terms" data-route="terms" style="color:#c4b5fd;text-decoration:none">Conditions d’utilisation</a>' +
          '<a href="#/privacy" data-route="privacy" style="color:#c4b5fd;text-decoration:none">Confidentialité</a>' +
          '<a href="#/cookies" data-route="cookies" style="color:#c4b5fd;text-decoration:none">Gérer les cookies</a>' +
          '<span>© HORIZONXPERT · EQUIPMALL</span>' +
        '</div>' +
      '</div>';

    var topBtn = document.getElementById('eqm-back-to-top');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var lp = document.getElementById('eqm-footer-lang-pill');
    if (lp && langSel) {
      lp.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () { langSel.focus(); }, 250);
      });
    }

    var mp = document.getElementById('eqm-footer-mkt-pill');
    if (mp && mktSel) {
      mp.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () { mktSel.focus(); }, 250);
      });
    }

    syncCurrencyAndMetaFromCountry(false);

    if (global.EQM_I18N && typeof global.EQM_I18N.schedule === 'function') {
      global.EQM_I18N.schedule(footer);
    }
  }

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'market-select') {
      setTimeout(function () { syncCurrencyAndMetaFromCountry(true); }, 30);
    } else if (t.id === 'language-select') {
      setTimeout(function () { syncCurrencyAndMetaFromCountry(false); }, 30);
    } else if (t.id === 'eqm-footer-currency-select') {
      var hc = findHeaderCurrencySelect();
      if (hc && hc.value !== t.value) {
        if (!selectMatchingOption(hc, t.value)) hc.value = t.value;
        hc.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (t.matches && t.matches('.topline-right select, header select') && t.id !== 'search-scope') {
      var fc = document.getElementById('eqm-footer-currency-select');
      var mktSel = document.getElementById('market-select');
      if (fc && t.value) {
        ensureFooterCurrencyOption(fc, t.value, extractCountryFlag(mktSel), detectCurrencyFromMarket(mktSel));
      }
    }
  });

  var footerTimer = null;
  function scheduleFooter() {
    if (footerTimer) return;
    footerTimer = setTimeout(function () { footerTimer = null; enhanceFooter(); }, 100);
  }
  setTimeout(enhanceFooter, 250);
  setTimeout(enhanceFooter, 900);
  setTimeout(function(){ try { enhanceFooter(); } catch(_){} }, 900); /* R73 stability: no 1200ms polling */

  global.addEventListener('hashchange', function () { setTimeout(function () { try { enhanceFooter(); } catch (_) {} }, 150); }); /* R74: no body MutationObserver */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceFooter, { once: true });
  } else {
    enhanceFooter();
  }
})(window);
