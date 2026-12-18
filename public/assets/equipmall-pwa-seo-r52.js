/* EQUIPMALL R52 — PWA Installer, SEO JSON-LD & Supabase Live REST Connector */
(function () {
  'use strict';
  if (window.__EQM_PWA_SEO_R52__) return;
  window.__EQM_PWA_SEO_R52__ = true;

  const SUPA_KEY = 'eqm_r52_supabase_cfg';
  let deferredPrompt = null;

  /* 1. SUPABASE LIVE REST CONNECTOR (zero external dependency) */
  function getSupaConfig() {
    try { return JSON.parse(localStorage.getItem(SUPA_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveSupaConfig(url, anonKey) {
    const clean = { url: String(url || '').trim().replace(/\/+$/, ''), anonKey: String(anonKey || '').trim() };
    localStorage.setItem(SUPA_KEY, JSON.stringify(clean));
    return clean;
  }
  async function supaRequest(table, method, body, query) {
    const cfg = getSupaConfig();
    if (!cfg.url || !cfg.anonKey) return { ok: false, offline: true, error: 'Supabase non configuré (mode local actif)' };
    try {
      const url = `${cfg.url}/rest/v1/${table}${query ? '?' + query : ''}`;
      const res = await fetch(url, {
        method: method || 'GET',
        headers: {
          'apikey': cfg.anonKey,
          'Authorization': 'Bearer ' + cfg.anonKey,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await res.json().catch(() => null);
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      return { ok: false, error: err.message || 'Erreur réseau Supabase' };
    }
  }
  window.EQM_SUPABASE = {
    getConfig: getSupaConfig,
    saveConfig: saveSupaConfig,
    isConfigured: () => { const c = getSupaConfig(); return !!(c.url && c.anonKey); },
    select: (table, query) => supaRequest(table, 'GET', null, query || 'select=*&limit=50'),
    insert: (table, payload) => supaRequest(table, 'POST', payload),
    ping: async () => {
      const cfg = getSupaConfig();
      if (!cfg.url || !cfg.anonKey) return { ok: false, error: 'URL ou clé Anon manquante' };
      try {
        const res = await fetch(`${cfg.url}/rest/v1/`, { headers: { apikey: cfg.anonKey } });
        return { ok: res.ok, status: res.status };
      } catch (e) { return { ok: false, error: e.message }; }
    }
  };

  /* 2. SEO META + JSON-LD STRUCTURED DATA */
  function injectSEO() {
    const head = document.head;
    if (!head) return;
    if (!document.querySelector('link[rel="manifest"]')) {
      const ml = document.createElement('link');
      ml.rel = 'manifest';
      ml.href = '/manifest.webmanifest?v=52';
      head.appendChild(ml);
    }
    const metas = [
      ['name', 'theme-color', '#4f46e5'],
      ['name', 'apple-mobile-web-app-capable', 'yes'],
      ['name', 'apple-mobile-web-app-status-bar-style', 'black-translucent'],
      ['name', 'apple-mobile-web-app-title', 'EQUIPMALL'],
      ['property', 'og:site_name', 'EQUIPMALL by HORIZONXPERT'],
      ['property', 'og:type', 'website'],
      ['property', 'og:title', 'EQUIPMALL — 5 Marketplaces B2C · B2B · B2G, Super-Wallet & Escrow'],
      ['property', 'og:description', 'Écosystème commercial multi-pays : produits, services, emplois, digital, entreprises, Super-Wallet Mobile Money & Crypto.'],
      ['name', 'twitter:card', 'summary_large_image']
    ];
    metas.forEach(([attr, key, val]) => {
      if (!document.querySelector(`meta[${attr}="${key}"]`)) {
        const m = document.createElement('meta');
        m.setAttribute(attr, key);
        m.content = val;
        head.appendChild(m);
      }
    });
    if (!document.getElementById('eqm-jsonld-seo')) {
      const ld = document.createElement('script');
      ld.id = 'eqm-jsonld-seo';
      ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            'name': 'EQUIPMALL — HORIZONXPERT',
            'url': location.origin,
            'logo': location.origin + '/assets/pwa-512.png',
            'address': { '@type': 'PostalAddress', 'addressLocality': 'Lomé', 'addressCountry': 'TG' }
          },
          {
            '@type': 'WebSite',
            'name': 'EQUIPMALL',
            'url': location.origin,
            'potentialAction': {
              '@type': 'SearchAction',
              'target': location.origin + '/#/marketplace?q={search_term_string}',
              'query-input': 'required name=search_term_string'
            }
          }
        ]
      });
      head.appendChild(ld);
    }
  }

  /* 3. SERVICE WORKER REGISTRATION & PWA INSTALL BANNER */
  function registerSW() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              nw.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      }).catch(() => {});
    }
  }

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  function showInstallModal() {
    let modal = document.getElementById('eqm-pwa-modal');
    if (modal) { modal.style.display = 'flex'; return; }
    modal = document.createElement('div');
    modal.id = 'eqm-pwa-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(4px);';
    const iosHtml = `
      <p style="margin:8px 0 12px;color:#334155;font-size:14px;line-height:1.5;">
        Sur iPhone / iPad (Safari) :<br>
        1. Appuyez sur le bouton <strong>Partager</strong> (carré avec flèche vers le haut).<br>
        2. Sélectionnez <strong>« Sur l'écran d'accueil »</strong>.<br>
        3. Appuyez sur <strong>Ajouter</strong> pour lancer EQUIPMALL comme une application native.
      </p>`;
    const androidHtml = `
      <p style="margin:8px 0 12px;color:#334155;font-size:14px;line-height:1.5;">
        Installez <strong>EQUIPMALL</strong> directement sur votre téléphone ou ordinateur (accès hors-ligne, chargement instantané, raccourcis Catalogue, Super-Wallet & Admin).
      </p>
      ${deferredPrompt ? '<button id="eqm-pwa-trigger-native" style="width:100%;padding:12px;border:none;border-radius:10px;background:#4f46e5;color:#fff;font-weight:700;font-size:14px;cursor:pointer;margin-bottom:8px;">📲 Installer maintenant</button>' : '<p style="font-size:13px;color:#475569;background:#f1f5f9;padding:10px;border-radius:8px;">Menu navigateur (⋮) → <strong>Installer l\'application</strong> ou <strong>Ajouter à l\'écran d\'accueil</strong>.</p>'}`;
    modal.innerHTML = `
      <div style="background:#fff;border-radius:16px;max-width:410px;width:100%;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.28);font-family:system-ui,-apple-system,sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="/assets/pwa-192.png?v=52" alt="EQUIPMALL" style="width:42px;height:42px;border-radius:10px;">
            <div>
              <div style="font-weight:800;font-size:16px;color:#0f172a;">Application EQUIPMALL</div>
              <div style="font-size:12px;color:#4f46e5;font-weight:600;">PWA Native · Hors-ligne · 12 langues</div>
            </div>
          </div>
          <button id="eqm-pwa-close" style="border:none;background:#f1f5f9;width:30px;height:30px;border-radius:8px;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div style="margin-top:12px;">${isStandalone() ? '<p style="color:#059669;font-weight:700;">✅ EQUIPMALL est déjà installé en mode Application !</p>' : (isIOS() ? iosHtml : androidHtml)}</div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('#eqm-pwa-close').onclick = () => { modal.style.display = 'none'; };
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    const btn = modal.querySelector('#eqm-pwa-trigger-native');
    if (btn) {
      btn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredPrompt = null;
          modal.style.display = 'none';
          const pill = document.getElementById('eqm-pwa-install-pill');
          if (pill) pill.textContent = '✅ App installée';
        }
      };
    }
  }

  function injectPwaPill() {
    if (document.getElementById('eqm-pwa-install-pill')) return;
    const pill = document.createElement('button');
    pill.id = 'eqm-pwa-install-pill';
    pill.type = 'button';
    pill.textContent = isStandalone() ? '✅ App PWA' : '📲 Installer App';
    pill.title = 'Installer EQUIPMALL sur votre appareil';
    pill.style.cssText = 'background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;border:none;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0;';
    pill.onclick = () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((c) => {
          if (c && c.outcome === 'accepted') {
            deferredPrompt = null;
            pill.textContent = '✅ App installée';
          }
        }).catch(() => showInstallModal());
      } else {
        showInstallModal();
      }
    };
    const bar = document.getElementById('eqm-r53-launcher-bar');
    if (bar) { bar.appendChild(pill); }
    else { pill.style.display = 'none'; document.body.appendChild(pill); }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    injectPwaPill();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const pill = document.getElementById('eqm-pwa-install-pill');
    if (pill) pill.textContent = '✅ App installée';
  });

  window.EQM_PWA = { openInstallModal: showInstallModal, isStandalone };

  function init() {
    injectSEO();
    registerSW();
    setTimeout(injectPwaPill, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
