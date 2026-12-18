/* EQUIPMALL R77 — Stabilité Totale (Zéro Cascade / Zéro Espaces Vides), Footer Horizontal Mobile Réel,
   Régie Publicitaire & Vidéo Multi-Zones 100% Éditable, Palettes Couleurs Live & Animations GPU 60fps */
(function () {
  'use strict';

  const K_THEME = 'eqm_r76_theme_palette';
  const K_SLOTS = 'eqm_r76_ad_slots';

  const THEME_PRESETS = {
    indigo:  { name: 'Royal Indigo (EQUIPMALL)', primary: '#3730A3', accent: '#E54D0E', dark: '#0B1120' },
    emerald: { name: 'Émeraude Business',        primary: '#059669', accent: '#E54D0E', dark: '#064E3B' },
    gold:    { name: 'Or & Obsidienne Luxe',     primary: '#B45309', accent: '#EAB308', dark: '#111827' },
    ocean:   { name: 'Océan Corporate',          primary: '#0284C7', accent: '#38BDF8', dark: '#0C4A6E' },
    copper:  { name: 'Terre & Cuivre BTP',       primary: '#C2410C', accent: '#E54D0E', dark: '#1C1917' }
  };

  const DEFAULT_SLOTS = [
    {
      id: 'slot-top-1', zone: 'top', mediaType: 'image', active: true,
      badge: 'BILLBOARD PREMIUM · IMPORT DIRECT',
      title: 'Sourcing Usine & Groupage Conteneur (-40 % Fret)',
      desc: 'Chine, Turquie, Europe & Dubaï vers Lomé, Dakar, Bamako, Cotonou et Abidjan — Paiement sécurisé Escrow.',
      cta: 'Demander une cotation →', url: '#/catalog',
      mediaUrl: '/assets/ad-container-freight.jpg?v=79'
    },
    {
      id: 'slot-body-video', zone: 'body', mediaType: 'video', active: true,
      badge: 'SPOT VIDÉO · ÉCOSYSTÈME EQUIPMALL',
      title: 'Équipements, Froid, Solaire & BTP — Livraison Capitale & Autocar',
      desc: 'Équipements vérifiés, paiement Escrow BCEAO et livraison sécurisée sur 10 pays.',
      cta: 'Explorer le catalogue →', url: '#/catalog',
      mediaUrl: '',
      posterUrl: '/assets/ad-b2g-procurement.jpg?v=79'
    },
    {
      id: 'slot-left-1', zone: 'left', mediaType: 'image', active: true,
      badge: 'PARTENAIRE ASSURANCE & ESCROW',
      title: 'Protection Cargo & Paiement Sécurisé',
      desc: 'Vos fonds sont protégés jusqu’à la réception confirmée par QR Code.',
      cta: 'Activer →', url: '#/module/M36',
      mediaUrl: '/assets/ad-escrow-fintech.jpg?v=79'
    },
    {
      id: 'slot-right-1', zone: 'right', mediaType: 'image', active: true,
      badge: 'B2G & APPELS D’OFFRES',
      title: 'Fournisseurs Vérifiés & Marchés Publics',
      desc: 'Dossiers techniques conformes UEMOA / CEDEAO avec contrôle qualité SGS.',
      cta: 'Espace B2G →', url: '#/module/M38',
      mediaUrl: '/assets/ad-b2g-procurement.jpg?v=79'
    },
    {
      id: 'slot-bottom-1', zone: 'bottom', mediaType: 'image', active: true,
      badge: 'MATIÈRES PREMIÈRES & GROS',
      title: 'Acier, Clinker, Ciment & Intrants Industriels',
      desc: 'Tarifs usine garantis avec livraison portuaire ou sur chantier.',
      cta: 'Voir les lots →', url: '#/catalog',
      mediaUrl: '/assets/ad-raw-materials.jpg?v=79'
    }
  ];

  function loadJson(k, fb) {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : JSON.parse(JSON.stringify(fb)); }
    catch (_) { return JSON.parse(JSON.stringify(fb)); }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function isHome() {
    const h = String(location.hash || '').trim().toLowerCase();
    return !h || h === '#' || h === '#/' || h === '#/home' || h === '#/home/';
  }

  function applyTheme(themeObj) {
    const th = themeObj || loadJson(K_THEME, THEME_PRESETS.indigo);
    const root = document.documentElement;
    root.style.setProperty('--eqm-primary', th.primary || '#4F46E5');
    root.style.setProperty('--eqm-accent', th.accent || '#E54D0E');
    root.style.setProperty('--eqm-dark', th.dark || '#0F172A');
  }

  function injectGlobalStyles() {
    if (document.getElementById('eqm-r77-global-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-r77-global-css';
    st.textContent = `
      :root { --eqm-primary: #4F46E5; --eqm-accent: #E54D0E; --eqm-dark: #0F172A; }

      /* 1. Anti-saccade & stabilité stricte (zéro saut vertical) */
      .hero-layout, .hero-carousel, [class*="hero-slide"], [class*="hero-card"] {
        contain: layout style;
      }
      @media (max-width: 768px) {
        .hero-layout > div:first-child { min-height: 290px; }
      }
      [data-eqm-r77-hidden="1"] { display: none !important; height: 0 !important; margin: 0 !important; padding: 0 !important; }

      /* 2. Palettes de couleurs dynamiques Super Admin */
      #eqm-r53-launcher-bar, footer.footer, #app footer { background: var(--eqm-dark) !important; }
      .eqm-r63-btn-cart, .eqm-pd-btn-primary, .sa-btn-pri, .sa-badge { background: var(--eqm-primary) !important; }
      .eqm-r63-eyebrow, .eqm-r63-brands-label, #eqm-r70-footer-partners .eqm-r70-fp-title { color: var(--eqm-primary) !important; }

      /* 3. Animations fluides GPU 60fps */
      @keyframes eqmFadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes eqmPulseSoft { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }
      .eqm-r76-ad-box {  contain: layout style; }
      .eqm-r63-card, .eqm-r76-ad-box { transition: transform .2s ease, box-shadow .2s ease; }
      .eqm-r63-card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,.08); }

      /* 4. Pied de page HORIZONTAL gauche ↔ droite sur mobile (sélecteur profond garanti) */
      @media (max-width: 900px) {
        .eqm-r77-footer-hscroll {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          grid-template-columns: none !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
          gap: 12px !important;
          padding: 8px 4px 16px !important;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          width: 100% !important;
          box-sizing: border-box !important;
        }
        .eqm-r77-footer-hscroll > * {
          flex: 0 0 210px !important;
          width: 210px !important;
          min-width: 210px !important;
          max-width: 210px !important;
          scroll-snap-align: start;
          background: rgba(255,255,255,.05) !important;
          border: 1px solid rgba(255,255,255,.1) !important;
          border-radius: 12px !important;
          padding: 12px !important;
          box-sizing: border-box !important;
        }
      }
      .eqm-r77-footer-hint {
        display: none; font-size: 11px; color: #CBD5E1; text-align: right;
        margin: 0 0 6px; letter-spacing: .03em; font-weight: 600;
      }
      @media (max-width: 900px) { .eqm-r77-footer-hint { display: block; } }

      /* 5. Emplacements Publicitaires & Vidéo harmonieux (Haut, Corps, Bas + Latéraux G/D >= 1440px) */
      .eqm-r76-ad-box {
        width: calc(100% - 24px); max-width: 1220px; margin: 18px auto; padding: 18px; border-radius: 16px;
        background: linear-gradient(135deg, #0B1120 0%, #111827 55%, #1E293B 100%);
        border: 1px solid rgba(148,163,184,.2);
        color: #F8FAFC; box-shadow: 0 12px 30px rgba(15,23,42,.14);
        display: grid; grid-template-columns: 1.15fr 1fr; gap: 20px; align-items: center;
        overflow: hidden; box-sizing: border-box;
      }
      @media (max-width: 768px) { .eqm-r76-ad-box { width: calc(100% - 20px); grid-template-columns: 1fr; padding: 14px; gap: 14px; margin: 14px auto; } }
      .eqm-r76-ad-media {
        position: relative; border-radius: 12px; overflow: hidden; aspect-ratio: 16/9;
        background: #0B1120; width: 100%;
      }
      .eqm-r76-ad-media img, .eqm-r76-ad-media video, .eqm-r76-ad-media iframe {
        width: 100%; height: 100%; object-fit: cover; display: block; border: 0;
      }
      .eqm-r76-ad-badge {
        display: inline-block; background: rgba(251,191,36,.14); color: #FDE68A; border: 1px solid rgba(251,191,36,.35);
        font-size: 10.5px; font-weight: 900; padding: 3px 9px; border-radius: 999px;
        letter-spacing: .05em; margin-bottom: 8px;
      }
      .eqm-r76-ad-cta {
        display: inline-block; margin-top: 10px; padding: 9px 16px; border-radius: 10px;
        background: linear-gradient(135deg, #E54D0E 0%, #E54D0E 100%); color: #0B1120; font-size: 12.5px; font-weight: 800; box-shadow: 0 4px 12px rgba(217,119,6,.28);
        text-decoration: none;
      }

      /* Skyscrapers verticaux Gauche & Droite (grand écran >= 1440px) */
      .eqm-r76-side {
        display: none; position: fixed; top: 96px; width: 152px; z-index: 40;
        background: #fff; border: 1px solid #E2E8F0; border-radius: 14px;
        box-shadow: 0 10px 26px rgba(15,23,42,.1); padding: 10px; box-sizing: border-box;
      }
      .eqm-r76-side-left { left: 10px; }
      .eqm-r76-side-right { right: 10px; }
      @media (min-width: 1440px) { .eqm-r76-side { display: block; } }
      .eqm-r76-side img { width: 100%; height: 150px; object-fit: cover; border-radius: 9px; display: block; }
      .eqm-r76-side h4 { margin: 7px 0 4px; font-size: 12px; color: #0F172A; line-height: 1.25; }
      .eqm-r76-side p { margin: 0 0 8px; font-size: 11px; color: #64748B; line-height: 1.35; }
      .eqm-r76-side a { display: block; text-align: center; padding: 6px 8px; border-radius: 8px; background: var(--eqm-primary); color: #fff; font-size: 11px; font-weight: 800; text-decoration: none; }
            /* LOT E7: Bandeau publicitaire auto-defilant produits du catalogue */
      .eqm-r79-ticker-wrap { width: calc(100% - 24px); max-width: 1220px; margin: 14px auto; padding: 12px 14px; border-radius: 16px; background: #fff; border: 1px solid #E2E8F0; box-shadow: 0 6px 20px rgba(15,23,42,.06); overflow: hidden; box-sizing: border-box; }
      .eqm-r79-ticker-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 11px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: #3730A3; }
      .eqm-r79-ticker-track { display: flex; gap: 12px; width: max-content; animation: eqmTickerScroll 42s linear infinite; }
      .eqm-r79-ticker-wrap:hover .eqm-r79-ticker-track { animation-play-state: paused; }
      @keyframes eqmTickerScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      .eqm-r79-ticker-card { flex: 0 0 185px; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 12px; border: 1px solid #E2E8F0; background: #F8FAFC; text-decoration: none; color: #0F172A; cursor: pointer; box-sizing: border-box; }
      .eqm-r79-ticker-card img { width: 46px; height: 46px; object-fit: contain; border-radius: 8px; background: #fff; padding: 3px; flex-shrink: 0; }
      .eqm-r79-ticker-title { font-size: 11.5px; font-weight: 700; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .eqm-r79-ticker-price { font-size: 11px; font-weight: 800; color: #3730A3; margin-top: 2px; }

            /* LOT E14: Footer compact sans espace vide */
      footer .footer-grid, footer .eqm-footer-compact-grid { align-items: start !important; gap: 10px !important; }
      footer .footer-col, footer .eqm-footer-col { min-height: 0 !important; height: auto !important; padding: 12px 14px !important; align-self: start !important; }
      footer .footer-bottom { margin-top: 12px !important; padding-top: 12px !important; }
      footer { padding-bottom: 18px !important; }
      /* LOT E9: Lisibilite logo-light + bouton cookies footer */
      
      /* LOT E15: Footer compact + fond sombre logo-light */
      footer a[data-route="home"], footer a[data-route="home"] img { background: #0F172A !important; background-color: #0F172A !important; padding: 6px 12px !important; border-radius: 10px !important; }
      footer .eqm-footer-compact-grid { display: flex !important; align-items: flex-start !important; }
      footer .eqm-footer-col { height: auto !important; min-height: 0 !important; align-self: flex-start !important; }
      footer .eqm-footer-col button { white-space: normal !important; max-width: 100% !important; }
      footer img[src*="logo-light"], footer .footer-col img[src*="logo-light"] { background: #0F172A !important; padding: 6px 12px !important; border-radius: 10px !important; box-shadow: none !important; }
      footer button[data-action="eqm-consent-settings"] { display: block !important; width: 100% !important; box-sizing: border-box !important; background: rgba(255,255,255,.08) !important; color: #E2E8F0 !important; border: 1px solid rgba(255,255,255,.22) !important; border-radius: 8px !important; padding: 6px 10px !important; font-size: 11.5px !important; white-space: normal !important; word-break: break-word !important; text-align: left !important; }

      /* LOT E4: carousels mobiles 100% CSS (toutes langues/devises), footer compact, logo HorizonXpert pro, banniere executive */
      @media (max-width: 900px) {
        .product-grid, .r2-source-grid, .r2-channel-grid, .r2-model-grid {
          display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important;
          grid-template-columns: none !important; overflow-x: auto !important; overflow-y: hidden !important;
          gap: 12px !important; padding: 4px 4px 12px !important; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch;
        }
        .product-grid > *, .r2-source-grid > *, .r2-channel-grid > *, .r2-model-grid > * {
          flex: 0 0 225px !important; min-width: 225px !important; max-width: 225px !important; scroll-snap-align: start; box-sizing: border-box !important;
        }
      }
      footer.footer, #app footer { padding-top: 18px !important; padding-bottom: 18px !important; }
      footer img[src*="horizonxpert" i], footer img[alt*="horizonxpert" i] {
        max-height: 36px !important; width: auto !important; max-width: 175px !important;
        object-fit: contain !important; background: #fff !important; padding: 6px 12px !important;
        border-radius: 10px !important; box-shadow: 0 2px 8px rgba(0,0,0,.18) !important; display: inline-block !important;
      }
      .page-banner {
        background: linear-gradient(135deg, #0F172A 0%, #1E293B 58%, #312E81 100%) !important;
        border: 1px solid rgba(255,255,255,.12) !important; border-radius: 18px !important;
        padding: 20px 18px !important; box-shadow: 0 10px 28px rgba(15,23,42,.14) !important;
      }
      .page-banner > span:first-child, .page-banner > div:first-child, .page-banner .eyebrow, .page-banner .badge, .page-banner .pill {
        background: rgba(245,158,11,.15) !important; color: #FDE68A !important;
        border: 1px solid rgba(245,158,11,.35) !important; font-size: 10.5px !important;
        letter-spacing: .05em !important; padding: 5px 11px !important; border-radius: 999px !important;
      }
      .page-banner h1, .page-banner h2 { font-size: 22px !important; line-height: 1.24 !important; margin: 10px 0 8px !important; }
      .page-banner a, .page-banner button { padding: 10px 16px !important; font-size: 13.5px !important; border-radius: 11px !important; }

    `;
    document.head.appendChild(st);
  }

  function renderMediaHtml(slot) {
    const url = (slot.mediaUrl || '').trim();
    const poster = slot.posterUrl || '/assets/ad-raw-materials.jpg?v=79';
    if (slot.mediaType === 'video') {
      if (/youtube\.com|youtu\.be/i.test(url)) {
        const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
        const vid = m ? m[1] : '';
        if (vid) return `<iframe src="https://www.youtube.com/embed/${vid}?rel=0&mute=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      }
      if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
        return `<video src="${esc(url)}" poster="${esc(poster)}" controls muted playsinline loop preload="metadata"></video>`;
      }
      return `
        <img src="${esc(poster)}" alt="${esc(slot.title)}" style="animation:eqmPulseSoft 9s ease-in-out infinite;" />
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,23,42,.15),rgba(15,23,42,.72));display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;text-align:center;">
          <div style="width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.92);color:#0F172A;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 8px 20px rgba(0,0,0,.3);">▶</div>
          <span style="margin-top:8px;font-size:11px;font-weight:800;background:rgba(15,23,42,.82);padding:4px 10px;border-radius:999px;">Présentation Écosystème EQUIPMALL · B2C · B2B · B2G</span>
        </div>`;
    }
    const imgSrc = url || poster;
    return `<img src="${esc(imgSrc)}" alt="${esc(slot.title)}" loading="eager" onerror="if(!this.dataset.r){this.dataset.r='1';this.src=this.src.replace(/^\\/assets\\//,'assets/');}" />`;
  }

  function makeBannerEl(slot) {
    const el = document.createElement('section');
    el.className = 'eqm-r76-ad-box';
    el.dataset.eqmSlotId = slot.id;
    el.innerHTML = `
      <div class="eqm-r76-ad-media">${renderMediaHtml(slot)}</div>
      <div>
        <span class="eqm-r76-ad-badge">${esc(slot.badge || 'SPONSORISÉ · EQUIPMALL')}</span>
        <h3 style="margin:0 0 6px;font-size:18px;font-weight:900;line-height:1.25;color:#fff;">${esc(slot.title)}</h3>
        <p style="margin:0;font-size:13px;color:#CBD5E1;line-height:1.5;">${esc(slot.desc)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <a class="eqm-r76-ad-cta" href="${esc(slot.url || '#/catalog')}">${esc(slot.cta || 'Découvrir →')}</a>
          
        </div>
      </div>
    `;
    return el;
  }

  function makeSideEl(slot, side) {
    const el = document.createElement('aside');
    el.className = `eqm-r76-side eqm-r76-side-${side}`;
    el.dataset.eqmSlotId = slot.id;
    el.innerHTML = `
      <div style="font-size:9.5px;font-weight:900;color:var(--eqm-primary);letter-spacing:.05em;margin-bottom:5px;">${esc(slot.badge || 'PUB')}</div>
      <img src="${esc(slot.mediaUrl || '/assets/ad-escrow-fintech.jpg?v=79')}" alt="${esc(slot.title)}" />
      <h4>${esc(slot.title)}</h4>
      <p>${esc(slot.desc)}</p>
      <a href="${esc(slot.url || '#/catalog')}">${esc(slot.cta || 'Voir →')}</a>
    `;
    return el;
  }

  /* Fix R77: trouver la grille la PLUS PROFONDE contenant les colonnes du footer (jamais le conteneur global) */
  function getDepth(el) {
    let d = 0, cur = el;
    while (cur && cur.parentNode) { d++; cur = cur.parentNode; }
    return d;
  }

  function enhanceMobileHorizontalFooter() {
    const footer = document.querySelector('footer.footer, #app footer, footer');
    if (!footer) return;
    // Remove stale class from wrong outer container if any
    footer.querySelectorAll('.eqm-r76-footer-hscroll').forEach(n => n.classList.remove('eqm-r76-footer-hscroll'));

    const colKeywords = /(Explorer|Écosystème|Professionnels|Aide\s*&\s*informations|Nous\s*contacter|Confidentialité)/i;
    const candidates = footer.querySelectorAll('div, nav, section');
    let best = null;
    let bestDepth = -1;

    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      const kids = Array.from(el.children || []).filter(c => c.nodeType === 1);
      if (kids.length < 3 || kids.length > 8) continue;
      let matchingKids = 0;
      for (const k of kids) {
        if (colKeywords.test(k.textContent || '')) matchingKids++;
      }
      if (matchingKids >= 3) {
        const d = getDepth(el);
        if (d > bestDepth) {
          bestDepth = d;
          best = el;
        }
      }
    }

    if (best === null) { const fc = footer.querySelector(".footer-col"); if (fc && fc.parentElement) best = fc.parentElement; }
    if (best) {
      best.classList.add('eqm-r77-footer-hscroll');
      const isMob = window.innerWidth <= 900;
      if (isMob) {
        best.style.setProperty('display', 'flex', 'important');
        best.style.setProperty('flex-direction', 'row', 'important');
        best.style.setProperty('flex-wrap', 'nowrap', 'important');
        best.style.setProperty('grid-template-columns', 'none', 'important');
        best.style.setProperty('overflow-x', 'auto', 'important');
        best.style.setProperty('overflow-y', 'hidden', 'important');
        best.style.setProperty('gap', '12px', 'important');
        best.style.setProperty('scroll-snap-type', 'x mandatory', 'important');
        best.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
        Array.from(best.children).forEach(col => {
          if (col.nodeType !== 1) return;
          col.style.setProperty('flex', '0 0 215px', 'important');
          col.style.setProperty('min-width', '215px', 'important');
          col.style.setProperty('max-width', '215px', 'important');
          col.style.setProperty('scroll-snap-align', 'start', 'important');
          col.style.setProperty('background', 'rgba(255,255,255,0.05)', 'important');
          col.style.setProperty('border', '1px solid rgba(255,255,255,0.1)', 'important');
          col.style.setProperty('border-radius', '12px', 'important');
          col.style.setProperty('padding', '12px', 'important');
        });
      } else {
        ['display','flex-direction','flex-wrap','grid-template-columns','overflow-x','overflow-y','gap'].forEach(p => best.style.removeProperty(p));
        Array.from(best.children).forEach(col => {
          if (col.nodeType !== 1) return;
          ['flex','min-width','max-width','background','border','border-radius','padding'].forEach(p => col.style.removeProperty(p));
        });
      }
      if (!footer.querySelector('.eqm-r77-footer-hint')) {
        const hint = document.createElement('div');
        hint.className = 'eqm-r77-footer-hint';
        hint.textContent = '← Glisser horizontalement pour voir toutes les rubriques →';
        best.parentNode.insertBefore(hint, best);
      }
    }
  }

  /* Fix R77: supprimer les espaces blancs vides, la barre violette vide, les vieilles pubs empilées et corriger "314 offres" */
  function cleanEmptySpacesAndLegacyClutter() {
    if (!isHome()) return;
    const app = document.getElementById('app') || document.body;

    // 1. Corriger les textes dépassés ("314 offres" -> "945+ offres")
    const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /Offres\s+v[eé]rifi[eé]es\s+publiables\s*:\s*0/i.test(node.nodeValue)) { node.nodeValue = node.nodeValue.replace(/[·•]?\s*Offres\s+v[eé]rifi[eé]es\s+publiables\s*:\s*0/gi, " · Catalogue actif"); }
      if (node.nodeValue && /314\s+offres/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/314\s+offres/gi, '945+ offres');
      }
      if (node.nodeValue && /V6\.0\s*R2\s*[·•-]/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/V6\.0\s*R2\s*[·•-]\s*Pr[eé]sentation et qualification commerciale/gi, 'EQUIPMALL · ÉCOSYSTÈME MULTI-PAYS (B2C · B2B · B2G)');
      }
    }

    // 2. Masquer les anciennes pubs natives empilées (PUBLICITÉ VIDÉO SPOT B2B + SPONSORISÉ NICELIA)
    //    et la barre violette vide "EQUIPMALL · B2C · B2B · B2G · B2E"
    const blocks = app.querySelectorAll('section, article, div');
    for (let i = 0; i < blocks.length; i++) {
      const el = blocks[i];
      if (el.closest('#eqm-regional-hub, #eqm-r70-footer-partners, .eqm-r76-ad-box, footer, #eqm-r53-launcher-bar')) continue;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) continue;

      // Barre violette décorative vide "EQUIPMALL · B2C · B2B · B2G · B2E" sans lien ni bouton
      if (/^EQUIPMALL\s*[·•-]\s*B2C\s*[·•-]\s*B2B\s*[·•-]\s*B2G(\s*[·•-]\s*B2E)?$/i.test(txt) && !el.querySelector('a, button, img')) {
        el.setAttribute('data-eqm-r77-hidden', '1');
        continue;
      }

      // Ancien bloc "PUBLICITÉ VIDÉO · SPOT B2B" (bordures grises + timer instable)
      if (txt.length < 360 && /^PUBLICIT[ÉE]\s+VID[ÉE]O\s*[·•-]\s*SPOT\s+B2B/i.test(txt)) {
        el.setAttribute('data-eqm-r77-hidden', '1');
        continue;
      }

      // Ancien bloc "SPONSORISÉ · NICELIA.COM" empilé en haut
      if (txt.length < 360 && /^SPONSORIS[ÉE]\s*[·•-]\s*NICELIA\.COM/i.test(txt)) {
        el.setAttribute('data-eqm-r77-hidden', '1');
        continue;
      }
    }

    // 3. Réduire à 0 les sections vides (cause du grand espace blanc avant Partenaires)
    const sections = app.querySelectorAll('main > section, main > div, #app > div > section');
    for (let i = 0; i < sections.length; i++) {
      const s = sections[i];
      if (s.id === 'eqm-regional-hub' || s.id === 'eqm-r70-footer-partners' || s.classList.contains('eqm-r76-ad-box')) continue;
      if (s.getAttribute('data-eqm-r77-hidden') === '1') continue;
      const visibleChildren = Array.from(s.children || []).filter(c => {
        const cs = window.getComputedStyle(c);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && c.getAttribute('data-eqm-r77-hidden') !== '1';
      });
      const textLeft = visibleChildren.map(c => (c.textContent || '').trim()).join('');
      const hasMedia = visibleChildren.some(c => c.querySelector('img, video, iframe, canvas, svg'));
      if (visibleChildren.length === 0 || (!textLeft && !hasMedia)) {
        s.setAttribute('data-eqm-r77-hidden', '1');
      }
    }
  }


  /* R79: Forcer le défilement horizontal mobile (inline !important) sur TOUTES les grilles produits natives & Marketplaces
     + uniformiser les dimensions studio commerciales 4:3 + clic zoom sur toutes les photos produits natives */
  function enhanceAllMobileCarouselsAndNativePhotos() {
    if (!isHome()) return;
    const app = document.getElementById('app') || document.body;
    const isMob = window.innerWidth <= 900;

    // 1. Détecter les grilles multi-cartes (produits natifs + Panier/WhatsApp, Marketplaces, Écosystème)
    const containers = app.querySelectorAll('div, section, ul');
    for (let i = 0; i < containers.length; i++) {
      const el = containers[i];
      if (el.closest('#eqm-regional-hub, #eqm-r70-footer-partners, footer, .eqm-r76-ad-box, #eqm-r53-launcher-bar')) continue;
      if (el.getAttribute('data-eqm-r77-hidden') === '1') continue;
      const kids = Array.from(el.children || []).filter(c => c.nodeType === 1 && c.getAttribute('data-eqm-r77-hidden') !== '1');
      if (kids.length < 3 || kids.length > 60) continue;

      let productCards = 0;
      let marketCards = 0;
      for (const k of kids) {
        const t = (k.textContent || '');
        if ((/\+\s*Panier/i.test(t) || /WhatsApp/i.test(t)) && (/XOF|FCFA|En stock|Sur devis/i.test(t))) productCards++;
        if (/Marketplace\s+(Produits|Services|Emploi|Num[eé]rique)/i.test(t) || /Acc[eé]der [àa] cet espace/i.test(t)) marketCards++;
      }

      if (productCards >= 3 || marketCards >= 3) {
        const cardW = productCards >= 3 ? '220px' : '250px';
        if (isMob) {
          el.style.setProperty('display', 'flex', 'important');
          el.style.setProperty('flex-direction', 'row', 'important');
          el.style.setProperty('flex-wrap', 'nowrap', 'important');
          el.style.setProperty('grid-template-columns', 'none', 'important');
          el.style.setProperty('overflow-x', 'auto', 'important');
          el.style.setProperty('overflow-y', 'hidden', 'important');
          el.style.setProperty('gap', '12px', 'important');
          el.style.setProperty('padding', '4px 4px 12px', 'important');
          el.style.setProperty('scroll-snap-type', 'x mandatory', 'important');
          el.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
          kids.forEach(k => {
            k.style.setProperty('flex', `0 0 ${cardW}`, 'important');
            k.style.setProperty('min-width', cardW, 'important');
            k.style.setProperty('max-width', cardW, 'important');
            k.style.setProperty('scroll-snap-align', 'start', 'important');
            k.style.setProperty('box-sizing', 'border-box', 'important');
          });
        } else {
          ['display','flex-direction','flex-wrap','grid-template-columns','overflow-x','overflow-y'].forEach(p => el.style.removeProperty(p));
          kids.forEach(k => ['flex','min-width','max-width'].forEach(p => k.style.removeProperty(p)));
        }

        // Uniformiser les photos de ces cartes produits natives (4:3 studio commercial + zoom clic)
        if (productCards >= 3) {
          kids.forEach(k => {
            const img = k.querySelector('img');
            if (!img) return;
            img.style.setProperty('width', '100%', 'important');
            img.style.setProperty('height', '168px', 'important');
            img.style.setProperty('object-fit', 'contain', 'important');
            img.style.setProperty('background', 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)', 'important');
            img.style.setProperty('border-radius', '10px', 'important');
            img.style.setProperty('padding', '8px', 'important');
            img.style.setProperty('box-sizing', 'border-box', 'important');
            img.style.setProperty('cursor', 'zoom-in', 'important');
            if (!img.dataset.eqmZoomWired) {
              img.dataset.eqmZoomWired = '1';
              img.addEventListener('click', (ev) => {
                if (typeof window.EQM_OPEN_ZOOM === 'function') {
                  ev.preventDefault();
                  ev.stopPropagation();
                  const titleEl = k.querySelector('h3, h4, strong, .title');
                  window.EQM_OPEN_ZOOM(img.currentSrc || img.src, titleEl ? titleEl.textContent.trim() : 'Photo produit', 0);
                }
              });
            }
          });
        }
      }
    }
  }

  function mountAdSlots(force) {
    if (!isHome()) { document.querySelectorAll('.eqm-r76-ad-box, .eqm-r76-side').forEach(n => n.remove()); return; }
    if (!force && document.querySelector('.eqm-r76-ad-box')) return;
    document.querySelectorAll('.eqm-r76-ad-box, .eqm-r76-side').forEach(n => n.remove());

    const slots = loadJson(K_SLOTS, DEFAULT_SLOTS).filter(s => s.active !== false);
    const hub = document.getElementById('eqm-regional-hub');
    const footerPartners = document.getElementById('eqm-r70-footer-partners');
    const footer = document.querySelector('footer.footer, #app footer, footer');
    const main = document.querySelector('#app main') || document.querySelector('main') || document.getElementById('app');

    // 1. TOP slots -> juste au-dessus de #eqm-regional-hub
    slots.filter(s => s.zone === 'top').forEach(s => {
      const box = makeBannerEl(s);
      if (hub && hub.parentNode) hub.parentNode.insertBefore(box, hub);
      else if (main) main.insertBefore(box, main.firstChild);
    });

    // 2. BODY slots -> harmonieusement juste après #eqm-regional-hub
    slots.filter(s => s.zone === 'body').forEach(s => {
      const box = makeBannerEl(s);
      if (hub && hub.parentNode) hub.parentNode.insertBefore(box, hub.nextSibling);
      else if (main) main.appendChild(box);
    });

    // 3. BOTTOM slots -> juste avant Partenaires / Pied de page
    slots.filter(s => s.zone === 'bottom').forEach(s => {
      const box = makeBannerEl(s);
      if (footerPartners && footerPartners.parentNode) footerPartners.parentNode.insertBefore(box, footerPartners);
      else if (footer && footer.parentNode) footer.parentNode.insertBefore(box, footer);
      else if (main) main.appendChild(box);
    });

    // 4. Skyscrapers verticaux Gauche & Droite (>= 1440px)
    const leftSlot = slots.find(s => s.zone === 'left');
    if (leftSlot) document.body.appendChild(makeSideEl(leftSlot, 'left'));
    const rightSlot = slots.find(s => s.zone === 'right');
    if (rightSlot) document.body.appendChild(makeSideEl(rightSlot, 'right'));
  }

  const API = {
    THEME_PRESETS,
    DEFAULT_SLOTS,
    K_THEME,
    K_SLOTS,
    applyTheme,
    mountAdSlots,
    enhanceMobileHorizontalFooter,
    cleanEmptySpacesAndLegacyClutter
  };
  window.EQM_R76_ENGINE = API;
  window.EQM_R77_ENGINE = API;

  function runSettledPass() {
    cleanEmptySpacesAndLegacyClutter();
    mountAdSlots();
    enhanceMobileHorizontalFooter();
    enhanceAllMobileCarouselsAndNativePhotos();
    mountCatalogAdTicker();
    try { if (window.EQM_I18N && typeof window.EQM_I18N.schedule === "function") window.EQM_I18N.apply(document.body); } catch (_) {}
    try { if (typeof window.EQM_R28_POPULATE === "function") window.EQM_R28_POPULATE(); } catch (_) {}
    try { const lg = document.documentElement.lang || "fr"; if (lg !== "fr" && window.EQM_I18N && typeof window.EQM_I18N.schedule === "function") window.EQM_I18N.schedule(document.getElementById("eqm-regional-hub") || document.body); } catch (_) {}
  }

  function hookWindowRender() { if (typeof window.render === 'function' && window.render.__eqmHooked === undefined) { const orig = window.render; window.render = function () { const res = orig.apply(this, arguments); try { if (window.EQM_REGIONAL && typeof window.EQM_REGIONAL.ensureMounted === 'function') window.EQM_REGIONAL.ensureMounted(); runSettledPass(); } catch (_) {} return res; }; window.render.__eqmHooked = true; } }
  function installGlobalBrokenImgGuard() {
    if (window.__EQM_IMG_GUARD) return;
    window.__EQM_IMG_GUARD = true;
    document.addEventListener('error', function (ev) {
      var img = ev.target;
      if (img === null || img.tagName !== 'IMG' || img.dataset.eqmFbDone) return;
      img.dataset.eqmFbDone = '1';
      var alt = (img.alt || 'EQUIPMALL').slice(0, 26).replace(/[<>&"]/g, '');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect width="240" height="180" rx="14" fill="#F1F5F9"/><rect x="20" y="20" width="200" height="140" rx="10" fill="#FFFFFF" stroke="#CBD5E1"/><text x="120" y="84" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#3730A3">📦</text><text x="120" y="112" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#334155">' + alt + '</text><text x="120" y="130" text-anchor="middle" font-family="sans-serif" font-size="9.5" fill="#64748B">EQUIPMALL · Photo</text></svg>';
      img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }, true);
  }
  function mountCatalogAdTicker() {
    if (isHome() === false || document.getElementById('eqm-r79-ad-ticker')) return;
    if (window.EQM_REGIONAL === undefined || typeof window.EQM_REGIONAL.getCountryProducts !== 'function') return;
    var items = window.EQM_REGIONAL.getCountryProducts('ALL').filter(function (p) { return p && p.image; }).slice(0, 14);
    if (items.length < 4) return;
    var wrap = document.createElement('section');
    wrap.id = 'eqm-r79-ad-ticker';
    wrap.className = 'eqm-r79-ticker-wrap';
    var cards = items.concat(items).map(function (p) {
      return '<a class="eqm-r79-ticker-card" href="#/catalog" data-c="' + esc(p.country || 'ALL') + '"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy"><div><div class="eqm-r79-ticker-title">' + esc(p.title) + '</div><div class="eqm-r79-ticker-price">' + esc(p.price_label || 'Sur devis') + '</div></div></a>';
    }).join('');
    wrap.innerHTML = '<div class="eqm-r79-ticker-head"><span>Vitrine Sponsorisée · Produits du Catalogue</span><span>Défilement continu →</span></div><div class="eqm-r79-ticker-track">' + cards + '</div>';
    wrap.addEventListener('click', function (ev) {
      var a = ev.target.closest ? ev.target.closest('a[data-c]') : null;
      if (a && window.EQM_REGIONAL && typeof window.EQM_REGIONAL.jumpToCountry === 'function') {
        ev.preventDefault();
        window.EQM_REGIONAL.jumpToCountry(a.getAttribute('data-c') || 'ALL');
      }
    });
    var hub = document.getElementById('eqm-regional-hub');
    if (hub && hub.parentNode) hub.parentNode.insertBefore(wrap, hub);
  }
  function boot() { installGlobalBrokenImgGuard(); if (!window.__EQM_I18N_CHG) { window.__EQM_I18N_CHG = true; document.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'language-select' && window.EQM_I18N) { var v = ev.target.value; setTimeout(function () { window.EQM_I18N.setLanguage(v); }, 30); setTimeout(function () { window.EQM_I18N.apply(document.body); }, 320); } }, false); } hookWindowRender(); setTimeout(() => { hookWindowRender(); if (window.EQM_REGIONAL && typeof window.EQM_REGIONAL.ensureMounted === 'function') window.EQM_REGIONAL.ensureMounted(); runSettledPass(); }, 450);
    injectGlobalStyles();
    applyTheme();
    // 2 passes calées et silencieuses (zéro boucle, zéro MutationObserver)
    setTimeout(runSettledPass, 550);
    setTimeout(runSettledPass, 1500);
    setTimeout(runSettledPass, 2800);
    window.addEventListener('hashchange', () => setTimeout(runSettledPass, 160));
    window.addEventListener('resize', () => { enhanceMobileHorizontalFooter(); enhanceAllMobileCarouselsAndNativePhotos(); });
    window.addEventListener('eqm:r76-refresh', () => { applyTheme(); mountAdSlots(true); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
