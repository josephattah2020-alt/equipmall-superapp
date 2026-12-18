/* EQUIPMALL i18n CORE R7 — Single Central Multilingual Engine (12 Languages, 100% Offline, Full RTL)
 * Policy: FR source of truth | 12 languages: fr, en, es, pt, ar, de, tr, zh-CN, hi, ru, ja, he
 * Zero external runtime translation APIs. Zero competing engines.
 */
(function (global) {
  'use strict';

  var LANGS = ['fr', 'en', 'es', 'pt', 'ar', 'de', 'tr', 'zh-CN', 'hi', 'ru', 'ja', 'he'];
  var RTL = { ar: true, he: true };
  var LOCALE_MAP = {
    fr: 'fr-FR', en: 'en-US', es: 'es-ES', pt: 'pt-PT', ar: 'ar-SA',
    de: 'de-DE', tr: 'tr-TR', 'zh-CN': 'zh-CN', hi: 'hi-IN', ru: 'ru-RU',
    ja: 'ja-JP', he: 'he-IL'
  };
  var SKIP_SELECTOR = 'script,style,noscript,code,pre,svg,textarea,[contenteditable="true"],[data-no-translate],.eqm-no-translate';
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  // Dynamic phrase patterns with numbers/variables (Policy Rule 5)
  var DYNAMIC_RULES = [
    { rx: /^(\d[\d\s.,]*)\s+articles disponibles sur\s+(.+)$/i, fn: function (m, d) { return m[1] + ' ' + (d['articles disponibles sur'] || 'articles disponibles sur') + ' ' + m[2]; } },
    { rx: /^Offres populaires\s*([·•\-–])\s*(.+)$/i, fn: function (m, d) { return (d['offres populaires'] || 'Offres populaires') + ' ' + m[1] + ' ' + m[2]; } },
    { rx: /^Explorer? tout le catalogue\s*\((\d[\d\s.,]*)\s+offres?\)$/i, fn: function (m, d) { return (d['explorer le catalogue'] || d['explore tout le catalogue'] || 'Explore the catalog') + ' (' + m[1] + ' ' + (d['offres'] || 'offers') + ')'; } },
    { rx: /^Afficher plus\s*\((\d[\d\s.,]*)\s+offres?\)$/i, fn: function (m, d) { return (d['voir plus'] || 'Show more') + ' (' + m[1] + ' ' + (d['offres'] || 'offers') + ')'; } },
    { rx: /^Tous les pays\s*\((\d[\d\s.,]*)\)$/i, fn: function (m, d) { return (d['tous les pays'] || 'All countries') + ' (' + m[1] + ')'; } },
    { rx: /^Voir plus\s*\((\d[\d\s.,]*)\)$/i, fn: function (m, d) { return (d['voir plus'] || 'Voir plus') + ' (' + m[1] + ')'; } },
    { rx: /^Tous\s*\((\d[\d\s.,]*)\)$/i, fn: function (m, d) { return (d['tous'] || 'Tous') + ' (' + m[1] + ')'; } },
    { rx: /^(\d[\d\s.,]*)\s+offres?\s+sur\s+(\d[\d\s.,]*)\s+pays actifs$/i, fn: function (m, d) { return m[1] + ' ' + (d['offres sur'] || 'offres sur') + ' ' + m[2] + ' ' + (d['pays actifs'] || 'pays actifs'); } },
    { rx: /^(\d[\d\s.,]*)\s+offres?$/i, fn: function (m, d) { return m[1] + ' ' + (d['offres'] || 'offres'); } },
    { rx: /^(\d[\d\s.,]*)\s+secteurs?$/i, fn: function (m, d) { return m[1] + ' ' + (d['secteurs'] || 'secteurs'); } },
    { rx: /^Marché modifié\s*:\s*(.+)$/i, fn: function (m, d) { return (d['marché modifié :'] || 'Marché modifié :') + ' ' + m[1]; } },
    { rx: /^Devise d['’]affichage\s*:\s*(.+)$/i, fn: function (m, d) { return (d["devise d'affichage :"] || "Devise d'affichage :") + ' ' + m[1]; } },
    { rx: /^Langue\s*:\s*(.+)$/i, fn: function (m, d) { return (d['langue :'] || 'Langue :') + ' ' + m[1]; } }
  ,{ rx: /^(\d[\d\s.,]*)\s+fiche\(s\)\s+publiée\(s\)\s+dans\s+le\s+marché\s+sélectionné$/i, fn: function(m,d){return m[1]+' '+(d['fiche(s) publiée(s) dans le marché sélectionné']||'published listings in selected market');} }
  ,{ rx: /^Jusqu['’]à\s+([\d\s.,]+)\s+fiches?\s+produits?$/i, fn: function(m,d){return (d["jusqu'à"]||'Up to')+' '+m[1]+' '+(d['fiches produits']||'product listings');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+utilisateurs?$/i, fn: function(m,d){return m[1]+' '+(d['utilisateurs']||'users');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+réponses\s+RFQ\s*\/\s*mois$/i, fn: function(m,d){return m[1]+' '+(d['réponses rfq / mois']||'RFQ replies / month');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+demandes\s+RFQ\s*\/\s*mois$/i, fn: function(m,d){return m[1]+' '+(d['demandes rfq / mois']||'RFQ requests / month');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+crédit\s+de\s+mise\s+en\s+avant$/i, fn: function(m,d){return m[1]+' '+(d['crédit de mise en avant']||'featured ad credit');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+offres?\s+sur\s+(\d[\d\s.,]*)\s*·\s*(\d[\d\s.,]*)\s+pays actifs\s*·\s*(\d[\d\s.,]*)\s+Divisions?$/i, fn: function(m,d){return m[1]+' '+(d['offres sur']||'offers of')+' '+m[2]+' · '+m[3]+' '+(d['pays actifs']||'active countries')+' · '+m[4]+' '+(d['divisions']||'Divisions');} }
  ,{ rx: /^(\d[\d\s.,]*)\s+secteurs?\s*([›>→])?$/i, fn: function(m,d){return m[1]+' '+(d['secteurs']||'sectors')+(m[2]?' '+m[2]:'');} }
  ,{ rx: /^Dès\s+([\d\s.,]+)\s*(FCFA|XOF|XAF|EUR|USD)$/i, fn: function(m,d){return (d['dès']||'From')+' '+m[1]+' '+m[2];} }
  ,{ rx: /^(\d[\d\s.,]*)\s+offres?\s*·\s*(.+)$/i, fn: function(m,d){return m[1]+' '+(d['offres']||'offers')+' · '+m[2];} }
  ];

  var db = null;
  var activeLang = 'fr';
  var loadingPromise = null;
  var productPacksLoaded = {};
  function loadProductPack(lang) {
    if (!lang || lang === 'fr' || !db || productPacksLoaded[lang]) return Promise.resolve();
    productPacksLoaded[lang] = 'loading';
    return fetchFirst(['/data/i18n_products_' + lang + '.json', 'data/i18n_products_' + lang + '.json']).then(function (pd) {
      if (pd && typeof pd === 'object') {
        if (!db[lang]) db[lang] = {};
        Object.keys(pd).forEach(function (k) { if (pd[k]) db[lang][k] = pd[k]; });
        productPacksLoaded[lang] = 'ready';
        if (activeLang === lang) apply(document.body);
      }
    }).catch(function () { productPacksLoaded[lang] = 'err'; });
  }
  var origText = new WeakMap();
  var origAttrs = new WeakMap();
  var origTitle = null;
  var observer = null;
  var isApplying = false;
  var rafScheduled = false;

  function norm(value) {
    return String(value == null ? '' : value)
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .toLowerCase();
  }

  function validLang(lang) {
    return LANGS.indexOf(lang) >= 0 ? lang : 'fr';
  }

  function detectLang() {
    var sel = document.getElementById('language-select');
    if (sel && LANGS.indexOf(sel.value) >= 0) return sel.value;
    try {
      var saved = (localStorage.getItem('eqm_language') || localStorage.getItem('eqm_lang'));
      if (saved && LANGS.indexOf(saved) >= 0) return saved;
    } catch (_) {}
    var htmlLang = document.documentElement && document.documentElement.lang;
    if (htmlLang && LANGS.indexOf(htmlLang) >= 0) return htmlLang;
    return activeLang || 'fr';
  }

  function applyDirection(lang) {
    var rtl = !!RTL[lang];
    if (document.documentElement) {
      document.documentElement.lang = lang;
      document.documentElement.dir = rtl ? 'rtl' : 'ltr';
      document.documentElement.classList.toggle('eqm-rtl', rtl);
    }
    if (document.body) {
      document.body.classList.toggle('eqm-rtl', rtl);
    }
  }

  function lookupCore(trimmed, dict, lang) {
    var key = norm(trimmed);
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];

    if ((trimmed.endsWith('...') || trimmed.endsWith('…')) && trimmed.length > 10) {
      var stem = norm(trimmed.replace(/(\.\.\.|…)$/, ''));
      var ks = Object.keys(dict);
      for (var ei = 0; ei < ks.length; ei++) {
        if (ks[ei].indexOf(stem) === 0 && dict[ks[ei]]) return dict[ks[ei]].slice(0, trimmed.length) + '…';
      }
    }
    // Leading emoji / symbol / arrow prefix (e.g. "✅ Disponible localement")
    var leadSym = trimmed.match(/^([^\p{L}\d(]+\s+)(.+)$/u);
    if (leadSym) {
      var subVal = lookupCore(leadSym[2], dict, lang);
      if (subVal !== leadSym[2]) return leadSym[1] + subVal;
    }

    // Trailing required asterisk (e.g. "Nom complet *")
    var starMatch = trimmed.match(/^(.*?)\s*\*\s*$/);
    if (starMatch) {
      var sk = norm(starMatch[1]);
      if (Object.prototype.hasOwnProperty.call(dict, sk)) return dict[sk] + ' *';
    }

    // Trailing arrow (e.g. "Tout voir →")
    var arrowMatch = trimmed.match(/^(.*?)\s*([→←»])\s*$/);
    if (arrowMatch) {
      var baseKey = norm(arrowMatch[1]);
      if (Object.prototype.hasOwnProperty.call(dict, baseKey)) {
        var arrow = RTL[lang] && arrowMatch[2] === '→' ? '←' : arrowMatch[2];
        return dict[baseKey] + ' ' + arrow;
      }
    }

    // Numbered heading prefix (e.g. "2. Les cinq marketplaces de l'écosystème")
    var numMatch = trimmed.match(/^(\d+\.\s+)(.+)$/);
    if (numMatch) {
      var restKey = norm(numMatch[2]);
      if (Object.prototype.hasOwnProperty.call(dict, restKey)) {
        return numMatch[1] + dict[restKey];
      }
    }

    // Dynamic regex rules
    for (var i = 0; i < DYNAMIC_RULES.length; i++) {
      var m = trimmed.match(DYNAMIC_RULES[i].rx);
      if (m) return DYNAMIC_RULES[i].fn(m, dict);
    }

    // Segment translation around " · " separator
    if (trimmed.indexOf(' · ') > 0) {
      var parts = trimmed.split(' · ');
      var changed = false;
      var mapped = parts.map(function (part) {
        var pk = norm(part);
        if (Object.prototype.hasOwnProperty.call(dict, pk)) {
          changed = true;
          return dict[pk];
        }
        return part;
      });
      if (changed) return mapped.join(' · ');
    }

    return trimmed;
  }

  function translate(value, lang) {
    var target = validLang(lang || activeLang);
    if (value == null || target === 'fr' || !db || !db[target]) return value;
    var raw = String(value);
    var trimmed = raw.trim();
    if (trimmed.length < 2 || !/[\p{L}]/u.test(trimmed)) return raw;
    var dict = db[target];
    var translated = lookupCore(trimmed, dict, target);
    if (translated === trimmed) return raw;
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    return lead + translated + trail;
  }

  function t(key, vars, lang) {
    var out = translate(key, lang || activeLang);
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(function (k) {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return out;
  }

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return true;
    return !!el.closest(SKIP_SELECTOR);
  }

  function sortCountrySelects(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var selects = scope.querySelectorAll('select');
    for (var i = 0; i < selects.length; i++) {
      var sel = selects[i];
      if (sel.options.length < 50 || sel.dataset.eqmSorted) continue;
      var currentVal = sel.value;
      var opts = Array.prototype.slice.call(sel.options);
      var clean = function (s) { return String(s || '').replace(/^[^\p{L}]+/u, '').trim(); };
      opts.sort(function (a, b) {
        return clean(a.text).localeCompare(clean(b.text), LOCALE_MAP[activeLang] || 'fr', { sensitivity: 'base' });
      });
      opts.forEach(function (o) { sel.appendChild(o); });
      sel.value = currentVal;
      sel.dataset.eqmSorted = '1';
    }
  }

  function translateAttributes(root, lang) {
    if (!root) return;
    var selector = '[placeholder],[aria-label],[title],[alt]';
    var list = [];
    if (root.nodeType === 1 && root.matches && root.matches(selector)) list.push(root);
    if (root.querySelectorAll) {
      var found = root.querySelectorAll(selector);
      for (var i = 0; i < found.length; i++) list.push(found[i]);
    }
    for (var j = 0; j < list.length; j++) {
      var el = list[j];
      if (shouldSkipElement(el)) continue;
      var saved = origAttrs.get(el);
      if (!saved) { saved = {}; origAttrs.set(el, saved); }
      for (var a = 0; a < ATTRS.length; a++) {
        var name = ATTRS[a];
        var cur = el.getAttribute(name);
        if (cur === null) continue;
        if (!Object.prototype.hasOwnProperty.call(saved, name)) saved[name] = cur;
        var next = lang === 'fr' ? saved[name] : translate(saved[name], lang);
        if (next !== cur) el.setAttribute(name, next);
      }
    }
  }

  function translateRoot(root, lang) {
    if (!root || !db) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || shouldSkipElement(parent)) continue;
      var raw = node.nodeValue || '';
      if (raw.trim().length < 2 || !/[\p{L}]/u.test(raw)) continue;
      nodes.push(node);
    }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n.isConnected) continue;
      if (!origText.has(n)) origText.set(n, n.nodeValue);
      var source = origText.get(n);
      var next = lang === 'fr' ? source : translate(source, lang);
      if (next !== n.nodeValue) n.nodeValue = next;
    }
    translateAttributes(root, lang);
    sortCountrySelects(root);
  }

  function apply(root) {
    if (!db || isApplying) return;
    var targetRoot = root || document.body;
    if (!targetRoot) return;
    isApplying = true;
    try {
      applyDirection(activeLang);
      var langSel = document.getElementById("language-select");
      if (langSel && langSel.value !== activeLang) langSel.value = activeLang;
      if (origTitle === null && document.title) origTitle = document.title;
      if (origTitle) {
        var nextTitle = activeLang === 'fr' ? origTitle : translate(origTitle, activeLang);
        if (document.title !== nextTitle) document.title = nextTitle;
      }
      translateRoot(targetRoot, activeLang);
    } finally {
      isApplying = false;
    }
  }

  function schedule(root) {
    if (rafScheduled) return;
    rafScheduled = true;
    (global.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); })(function () {
      rafScheduled = false;
      apply(root || document.body);
    });
  }

  function setLanguage(lang) {
    activeLang = validLang(lang || detectLang());
    try { localStorage.setItem('eqm_language', activeLang); localStorage.setItem('eqm_lang', activeLang); } catch (_) {}
    if (global.state && typeof global.state === "object") global.state.language = activeLang;
    applyDirection(activeLang);
    if (db) { loadProductPack(activeLang); apply(document.body); setTimeout(function () { apply(document.body); }, 120); setTimeout(function () { schedule(document.body); }, 450); }
    else loadDictionary().then(function () { apply(document.body); });
  }

  function startObserver() {
    if (observer || !global.MutationObserver || !document.body) return;
    observer = new MutationObserver(function (records) {
      if (isApplying || !db) return;
      if (activeLang === 'fr') {
        sortCountrySelects(document.body);
        return;
      }
      var hasMutation = false;
      for (var i = 0; i < records.length; i++) {
        if (records[i].addedNodes && records[i].addedNodes.length) { hasMutation = true; break; }
        if (records[i].type === 'characterData') { hasMutation = true; break; }
      }
      if (hasMutation) schedule(document.body);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function fetchFirst(urls) {
    var idx = 0;
    function attempt() {
      if (idx >= urls.length) return Promise.reject(new Error('i18n dictionary not found'));
      var url = urls[idx++];
      return fetch(url, { cache: 'no-cache' }).then(function (res) {
        if (!res.ok) return attempt();
        return res.json();
      }).catch(function () { return attempt(); });
    }
    return attempt();
  }

  function loadDictionary() {
    if (loadingPromise) return loadingPromise;
    loadingPromise = fetchFirst(['/data/i18n_12langs.json', 'data/i18n_12langs.json', '../data/i18n_12langs.json'])
      .then(function (data) {
        db = data || {};
        LANGS.forEach(function (l) { if (!db[l]) db[l] = {}; });
        activeLang = detectLang();
        loadProductPack(activeLang);
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () { startObserver(); apply(document.body); }, { once: true });
        } else {
          startObserver();
          apply(document.body);
          setTimeout(function () { apply(document.body); }, 500);
        }
        return db;
      })
      .catch(function (err) {
        console.error('[EQUIPMALL i18n] Local dictionary unavailable:', err);
        return null;
      });
    return loadingPromise;
  }

  // Listen to language-select changes even on standalone subpages (admin/marketplaces)
  var COUNTRY_LANG = {
    ghana:'en', gh:'en', nigeria:'en', ng:'en', kenya:'en', ke:'en', 'afrique du sud':'en', za:'en',
    ouganda:'en', ug:'en', 'sierra leone':'en', sl:'en', liberia:'en', lr:'en', gambie:'en', gm:'en',
    tanzanie:'en', tz:'en', rwanda:'en', rw:'en', 'royaume-uni':'en', uk:'en', gb:'en', 'états-unis':'en', us:'en',
    angola:'pt', ao:'pt', mozambique:'pt', mz:'pt', 'cap-vert':'pt', cv:'pt', 'brésil':'pt', br:'pt', portugal:'pt', pt:'pt',
    espagne:'es', es:'es', mexique:'es', mx:'es', colombie:'es', co:'es', argentine:'es',
    maroc:'ar', ma:'ar', 'algérie':'ar', dz:'ar', tunisie:'tn', tn:'ar', 'égypte':'ar', eg:'ar',
    mauritanie:'ar', mr:'ar', 'émirats arabes unis':'ar', ae:'ar', 'arabie saoudite':'ar', sa:'ar',
    allemagne:'de', de:'de', turquie:'tr', tr:'tr', chine:'zh-CN', cn:'zh-CN',
    inde:'hi', 'in':'hi', russie:'ru', ru:'ru', japon:'ja', jp:'ja', 'israël':'he', il:'he',
    togo:'fr', tg:'fr', 'bénin':'fr', bj:'fr', "côte d'ivoire":'fr', ci:'fr', 'sénégal':'fr', sn:'fr',
    mali:'fr', ml:'fr', 'burkina faso':'fr', bf:'fr', cameroun:'fr', cm:'fr', france:'fr', fr:'fr', belgique:'fr', be:'fr'
  };
  function langForCountry(val) {
    var k = norm(String(val || '').split('(')[0].split('·')[0]);
    if (COUNTRY_LANG[k]) return COUNTRY_LANG[k];
    var keys = Object.keys(COUNTRY_LANG);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].length > 2 && k.indexOf(keys[i]) >= 0) return COUNTRY_LANG[keys[i]];
    }
    return null;
  }
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'market-select') {
      var mapped = langForCountry(e.target.value);
      if (mapped && mapped !== activeLang) {
        setTimeout(function () { setLanguage(mapped); }, 40);
      }
    }
    if (e.target && e.target.id === 'language-select') {
      setLanguage(e.target.value);
    }
  }, false);

  global.EQM_I18N = {
    LANGS: LANGS,
    RTL: RTL,
    getLang: function () { return activeLang; },
    setLanguage: setLanguage,
    translate: translate,
    t: t,
    apply: apply,
    schedule: schedule,
    isReady: function () { return !!db; },
    getDB: function () { return db; },
    formatNumber: function (n, opts) {
      try { return new Intl.NumberFormat(LOCALE_MAP[activeLang] || 'fr-FR', opts).format(n); }
      catch (_) { return String(n); }
    },
    formatCurrency: function (n, currency) {
      try { return new Intl.NumberFormat(LOCALE_MAP[activeLang] || 'fr-FR', { style: 'currency', currency: currency || 'XOF', maximumFractionDigits: 0 }).format(n); }
      catch (_) { return String(n) + ' ' + (currency || ''); }
    },
    formatDate: function (d, opts) {
      try { return new Intl.DateTimeFormat(LOCALE_MAP[activeLang] || 'fr-FR', opts || { dateStyle: 'medium' }).format(d instanceof Date ? d : new Date(d)); }
      catch (_) { return String(d); }
    }
  };

  loadDictionary();
  if (!window.__EQM_MUT_I18N__ && window.MutationObserver) {
    window.__EQM_MUT_I18N__ = true;
    var mt = null, busy = false;
    new MutationObserver(function () {
      if (busy || !db || activeLang === 'fr') return;
      clearTimeout(mt);
      mt = setTimeout(function () { busy = true; try { apply(document.body); } finally { busy = false; } }, 120);
    }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () {
      setTimeout(function () { if (db && activeLang !== 'fr') apply(document.body); }, 100);
    });
  }
})(window);
