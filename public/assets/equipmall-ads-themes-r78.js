/* EQUIPMALL R77 — Stabilité Totale (Zéro Cascade / Zéro Espaces Vides), Footer Horizontal Mobile Réel,
   Régie Publicitaire & Vidéo Multi-Zones 100% Éditable, Palettes Couleurs Live & Animations GPU 60fps */
(function () {
  'use strict';

  const K_THEME = 'eqm_r76_theme_palette';
  const K_SLOTS = 'eqm_r76_ad_slots';

  const THEME_PRESETS = {
    indigo:  { name: 'Royal Indigo (EQUIPMALL)', primary: '#4F46E5', accent: '#F59E0B', dark: '#0F172A' },
    emerald: { name: 'Émeraude Business',        primary: '#059669', accent: '#F59E0B', dark: '#064E3B' },
    gold:    { name: 'Or & Obsidienne Luxe',     primary: '#B45309', accent: '#EAB308', dark: '#111827' },
    ocean:   { name: 'Océan Corporate',          primary: '#0284C7', accent: '#38BDF8', dark: '#0C4A6E' },
    copper:  { name: 'Terre & Cuivre BTP',       primary: '#C2410C', accent: '#F59E0B', dark: '#1C1917' }
  };

  const DEFAULT_SLOTS = [
    {
      id: 'slot-top-1', zone: 'top', mediaType: 'image', active: true,
      badge: 'BILLBOARD PREMIUM · IMPORT DIRECT',
      title: 'Sourcing Usine & Groupage Conteneur (-40 % Fret)',
      desc: 'Chine, Turquie, Europe & Dubaï vers Lomé, Dakar, Bamako, Cotonou et Abidjan — Paiement sécurisé Escrow.',
      cta: 'Demander une cotation →', url: '#/catalog',
      mediaUrl: '/assets/ad-container-freight.jpg?v=78'
    },
    {
      id: 'slot-body-video', zone: 'body', mediaType: 'video', active: true,
      badge: 'SPOT VIDÉO · ÉCOSYSTÈME EQUIPMALL',
      title: 'Équipements, Froid, Solaire & BTP — Livraison Capitale & Autocar',
      desc: 'Modèle vidéo modifiable ou remplaçable à volonté depuis #/admin (MP4, WebM ou lien YouTube).',
      cta: 'Explorer le catalogue →', url: '#/catalog',
      mediaUrl: '',
      posterUrl: '/assets/ad-raw-materials.jpg?v=78'
    },
    {
      id: 'slot-left-1', zone: 'left', mediaType: 'image', active: true,
      badge: 'PARTENAIRE ASSURANCE & ESCROW',
      title: 'Protection Cargo & Paiement Sécurisé',
      desc: 'Vos fonds sont protégés jusqu’à la réception confirmée par QR Code.',
      cta: 'Activer →', url: '#/module/M36',
      mediaUrl: '/assets/ad-escrow-fintech.jpg?v=78'
    },
    {
      id: 'slot-right-1', zone: 'right', mediaType: 'image', active: true,
      badge: 'B2G & APPELS D’OFFRES',
      title: 'Fournisseurs Vérifiés & Marchés Publics',
      desc: 'Dossiers techniques conformes UEMOA / CEDEAO avec contrôle qualité SGS.',
      cta: 'Espace B2G →', url: '#/module/M38',
      mediaUrl: '/assets/ad-b2g-procurement.jpg?v=78'
    },
    {
      id: 'slot-bottom-1', zone: 'bottom', mediaType: 'image', active: true,
      badge: 'MATIÈRES PREMIÈRES & GROS',
      title: 'Acier, Clinker, Ciment & Intrants Industriels',
      desc: 'Tarifs usine garantis avec livraison portuaire ou sur chantier.',
      cta: 'Voir les lots →', url: '#/catalog',
      mediaUrl: '/assets/ad-raw-materials.jpg?v=78'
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
    root.style.setProperty('--eqm-accent', th.accent || '#F59E0B');
    root.style.setProperty('--eqm-dark', th.dark || '#0F172A');
  }

  function injectGlobalStyles() {
    if (document.getElementById('eqm-r77-global-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-r77-global-css';
    st.textContent = `
      :root { --eqm-primary: #4F46E5; --eqm-accent: #F59E0B; --eqm-dark: #0F172A; }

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
      .eqm-r76-ad-box { animation: eqmFadeUp .4s ease both; contain: layout style; }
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
        max-width: 1280px; margin: 16px auto; padding: 14px; border-radius: 18px;
        background: linear-gradient(135deg, var(--eqm-dark) 0%, #1E1B4B 100%);
        color: #fff; box-shadow: 0 10px 28px rgba(15,23,42,.12);
        display: grid; grid-template-columns: 1.15fr 1fr; gap: 16px; align-items: center;
        overflow: hidden; box-sizing: border-box;
      }
      @media (max-width: 768px) { .eqm-r76-ad-box { grid-template-columns: 1fr; padding: 12px; margin: 12px 8px; } }
      .eqm-r76-ad-media {
        position: relative; border-radius: 12px; overflow: hidden; aspect-ratio: 16/9;
        background: #0B1120; width: 100%;
      }
      .eqm-r76-ad-media img, .eqm-r76-ad-media video, .eqm-r76-ad-media iframe {
        width: 100%; height: 100%; object-fit: cover; display: block; border: 0;
      }
      .eqm-r76-ad-badge {
        display: inline-block; background: var(--eqm-accent); color: #0F172A;
        font-size: 10.5px; font-weight: 900; padding: 3px 9px; border-radius: 999px;
        letter-spacing: .05em; margin-bottom: 8px;
      }
      .eqm-r76-ad-cta {
        display: inline-block; margin-top: 10px; padding: 9px 16px; border-radius: 10px;
        background: var(--eqm-accent); color: #0F172A; font-size: 12.5px; font-weight: 800;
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
    `;
    document.head.appendChild(st);
  }

  function renderMediaHtml(slot) {
    const url = (slot.mediaUrl || '').trim();
    const poster = slot.posterUrl || '/assets/ad-raw-materials.jpg?v=78';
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
          <span style="margin-top:8px;font-size:11px;font-weight:800;background:rgba(15,23,42,.82);padding:4px 10px;border-radius:999px;">Spot Vidéo prêt · Ajoutez votre MP4 / YouTube dans #/admin</span>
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
          <a href="#/admin" style="color:#94A3B8;font-size:11px;margin-top:10px;text-decoration:underline;">Modifier / Remplacer</a>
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
      <img src="${esc(slot.mediaUrl || '/assets/ad-escrow-fintech.jpg?v=78')}" alt="${esc(slot.title)}" />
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
      if (node.nodeValue && /314\s+offres/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/314\s+offres/gi, '945+ offres');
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

  function mountAdSlots() {
    document.querySelectorAll('.eqm-r76-ad-box, .eqm-r76-side').forEach(n => n.remove());
    if (!isHome()) return;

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
  }

  function boot() {
    injectGlobalStyles();
    applyTheme();
    // 2 passes calées et silencieuses (zéro boucle, zéro MutationObserver)
    setTimeout(runSettledPass, 550);
    setTimeout(runSettledPass, 1500);
    window.addEventListener('hashchange', () => setTimeout(runSettledPass, 160));
    window.addEventListener('resize', () => enhanceMobileHorizontalFooter());
    window.addEventListener('eqm:r76-refresh', () => { applyTheme(); mountAdSlots(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
