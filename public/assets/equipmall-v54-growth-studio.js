/* EQUIPMALL V5.4 — Brand Studio, Ads Carousel, LOI/Partnership Intake & Research Analytics.
   No translation or image-generation API is required. Sensitive files are private; guest uploads are accepted in restricted incoming folders. */
(function () {
  'use strict';

  const DEFAULT_THEME = {
    primary: '#F08A24', accent: '#ff9b50', dark: '#0A246D', navy: '#0A246D',
    green: '#14805e', surface: '#f4f5f7', font: 'Inter', radius: 14, maxWidth: 1440,
    logoUrl: '', faviconUrl: '', heroUrl: ''
  };
  let theme = { ...DEFAULT_THEME };
  let campaigns = [];
  let publicCampaigns = [];
  let carouselCampaigns = [];
  let leads = [];
  let adEvents = [];
  let notifications = [];
  let session = null;
  let platformAdmin = false;
  let adminLoadError = '';
  let publicLoadDone = false;
  let adminLoadDone = false;
  let carouselTimer = null;
  let currentSlide = 0;
  const localCampaignsKey = 'eqm_v54_local_campaigns';
  const localThemeKey = 'eqm_v54_theme';
  const sessionKey = 'eqm_v54_anon_session';
  const originalImageOptimizer = window.eqmOptimizeImage;

  const esc = (v) => typeof eqmEscape === 'function' ? eqmEscape(v ?? '') : String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const toast = (msg) => typeof window.toast === 'function' ? window.toast(msg) : console.info(msg);
  const getDb = () => (typeof eqmSupabase !== 'undefined' ? eqmSupabase : null);
  const getCountries = () => { try { return typeof EQM_COUNTRIES !== 'undefined' ? EQM_COUNTRIES : (window.EQM_COUNTRIES || []); } catch (_) { return window.EQM_COUNTRIES || []; } };
  const getMarketCode = () => {
    try {
      if (typeof eqmCurrentMarketCode === 'function') return eqmCurrentMarketCode();
      const market = typeof state !== 'undefined' ? state.market : 'Togo';
      return getCountries().find(x => x.name === market)?.code || ({ Togo:'TG', Ghana:'GH', Cameroun:'CM', France:'FR' }[market] || 'TG');
    } catch (_) { return 'TG'; }
  };
  const getLocale = () => (typeof state !== 'undefined' && state.language) ? state.language : 'fr';
  const safeHttps = (value) => {
    try { const u = new URL(String(value || '').trim()); return u.protocol === 'https:' ? u.href : ''; }
    catch (_) { return ''; }
  };
  const fmtDate = (value) => value ? new Date(value).toLocaleDateString(getLocale() === 'en' ? 'en-GB' : 'fr-FR') : '—';
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  const uuid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  const anonSessionId = () => {
    let id = sessionStorage.getItem(sessionKey);
    if (!id) { id = uid(); sessionStorage.setItem(sessionKey, id); }
    return id;
  };
  const marketCountryCode = (countryName) => {
    try { return getCountries().find(x => x.name === countryName)?.code || getMarketCode(); }
    catch (_) { return getMarketCode(); }
  };
  const countryOptions = (selected) => {
    const list = getCountries().map(c => `<option value="${esc(c.name)}" ${c.name === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    return list || `<option value="Togo">Togo</option><option value="Ghana">Ghana</option><option value="Cameroun">Cameroun</option>`;
  };

  function loadLocalTheme() {
    try { theme = { ...DEFAULT_THEME, ...(JSON.parse(localStorage.getItem(localThemeKey) || '{}')) }; }
    catch (_) { theme = { ...DEFAULT_THEME }; }
  }

  function applyTheme() {
    const root = document.documentElement;
    const pairs = {
      '--orange': theme.primary, '--orange-dark': theme.primary,
      '--eqm-accent': theme.accent, '--ink': theme.dark, '--ink2': theme.dark,
      '--navy': theme.navy, '--green': theme.green, '--paper': theme.surface,
      '--radius': `${Math.max(4, Math.min(28, Number(theme.radius) || 14))}px`,
      '--max': `${Math.max(1100, Math.min(1800, Number(theme.maxWidth) || 1440))}px`,
      '--eqm-font': theme.font || 'Inter'
    };
    Object.entries(pairs).forEach(([k, v]) => root.style.setProperty(k, v));
    document.body.style.fontFamily = `${theme.font || 'Inter'}, Arial, sans-serif`;
    if (theme.heroUrl) root.style.setProperty('--eqm-hero-image', `url("${String(theme.heroUrl).replace(/["\\]/g, '')}")`);
    else root.style.removeProperty('--eqm-hero-image');
    if (theme.logoUrl) document.querySelectorAll('.brand img').forEach(img => { img.src = theme.logoUrl; });
    if (theme.faviconUrl) {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
      link.href = theme.faviconUrl;
    }
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme.dark;
  }

  async function loadSessionAndRole() {
    const db = getDb();
    if (!db) { session = null; platformAdmin = false; return; }
    try {
      const { data } = await db.auth.getSession();
      session = data?.session || null;
      platformAdmin = false;
      if (!session?.user?.id) return;
      const { data: profile } = await db.from('profiles').select('role,account_status').eq('id', session.user.id).maybeSingle();
      if (!profile || profile.account_status !== 'active' || !['admin','super_admin'].includes(profile.role)) return;
      if (profile.role === 'super_admin') { platformAdmin = true; return; }
      const { data: scopes } = await db.from('eqm_admin_scopes').select('capabilities').eq('user_id', session.user.id).eq('active', true).eq('scope_level', 'global').eq('scope_code', '*');
      platformAdmin = (scopes || []).some(row => (row.capabilities || []).includes('platform.manage'));
    } catch (e) {
      console.warn('[EQUIPMALL V5.4] Vérification du rôle:', e?.message || e);
    }
  }

  async function loadPublicSettingsAndAds() {
    const db = getDb();
    publicCampaigns = [];
    try {
      if (db) {
        const { data: row, error } = await db.from('eqm_v54_site_settings').select('settings').eq('setting_key', 'public').maybeSingle();
        if (!error && row?.settings) theme = { ...DEFAULT_THEME, ...row.settings };
      }
    } catch (e) { console.info('[EQUIPMALL V5.4] Paramètres partagés non chargés :', e?.message || e); }
    try {
      if (db) {
        const { data, error } = await db.from('eqm_v54_ad_campaigns').select('*').eq('status', 'published').order('created_at', { ascending: false }).limit(30);
        if (!error) publicCampaigns = (data || []).filter(isCampaignActiveForVisitor);
      }
    } catch (e) { console.info('[EQUIPMALL V5.4] Campagnes distantes non chargées :', e?.message || e); }
    if (!publicCampaigns.length) {
      try { publicCampaigns = (JSON.parse(localStorage.getItem(localCampaignsKey) || '[]')).filter(x => x.status === 'published' && isCampaignActiveForVisitor(x)); }
      catch (_) { publicCampaigns = []; }
    }
    applyTheme();
    publicLoadDone = true;
  }

  function isCampaignActiveForVisitor(c) {
    if (c.status && c.status !== 'published') return false;
    const now = Date.now();
    if (c.starts_at && new Date(c.starts_at).getTime() > now) return false;
    if (c.ends_at && new Date(c.ends_at).getTime() < now) return false;
    if (c.market_code && c.market_code !== getMarketCode()) return false;
    if (c.locale && c.locale !== getLocale()) return false;
    return !!(c.headline && safeHttps(c.destination_url) && (safeHttps(c.image_url) || String(c.image_url || '').startsWith('/')));
  }

  async function saveTheme() {
    localStorage.setItem(localThemeKey, JSON.stringify(theme));
    applyTheme();
    const db = getDb();
    if (db && session && platformAdmin) {
      const { error } = await db.from('eqm_v54_site_settings').upsert({ setting_key: 'public', settings: theme, updated_by: session.user.id }, { onConflict: 'setting_key' });
      if (error) throw error;
      toast('Identité visuelle enregistrée et partagée.');
    } else {
      toast('Identité visuelle enregistrée dans ce navigateur. Connectez un compte Super Admin et appliquez la migration 006 pour la partager.');
    }
  }

  async function uploadPublicMedia(file, folder) {
    const db = getDb();
    if (!db || !session || !platformAdmin) throw new Error('Le téléversement public nécessite un compte Super Admin connecté.');
    if (!file || !file.type) throw new Error('Fichier non reconnu.');
    if (file.size > 12 * 1024 * 1024) throw new Error('Fichier trop volumineux : maximum 12 Mo.');
    let uploadFile = file;
    if (file.type.startsWith('image/') && !['image/svg+xml'].includes(file.type) && typeof originalImageOptimizer === 'function') {
      try { uploadFile = await originalImageOptimizer(file); } catch (_) { uploadFile = file; }
    }
    const ext = uploadFile.type === 'image/webp' ? 'webp' : (uploadFile.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${folder}/${Date.now()}-${uid().slice(0, 8)}.${ext}`;
    const { error } = await db.storage.from('eqm-public-media').upload(path, uploadFile, { upsert: false, contentType: uploadFile.type });
    if (error) throw error;
    return db.storage.from('eqm-public-media').getPublicUrl(path).data.publicUrl;
  }

  async function uploadPrivateLeadFile(file, leadId, folderName) {
    const db = getDb();
    if (!db) throw new Error('Le stockage privé Supabase n’est pas configuré.');
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) throw new Error(`Format non autorisé : ${file.name}`);
    if (file.size > 10 * 1024 * 1024) throw new Error(`Fichier trop volumineux : ${file.name} (10 Mo maximum).`);
    let uploadFile = file;
    if (folderName === 'face' && file.type.startsWith('image/') && typeof originalImageOptimizer === 'function') {
      try { uploadFile = await originalImageOptimizer(file); } catch (_) { uploadFile = file; }
    }
    const clean = String(uploadFile.name || file.name || 'document').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-70);
    const path = session?.user?.id
      ? `${session.user.id}/${leadId}/${folderName}-${Date.now()}-${clean}`
      : `incoming/${leadId}/${folderName}-${Date.now()}-${clean}`;
    const { error } = await db.storage.from('eqm-v54-private-media').upload(path, uploadFile, { upsert: false, contentType: uploadFile.type });
    if (error) throw error;
    return path;
  }

  function utmDestination(url, campaign) {
    try {
      const u = new URL(url);
      u.searchParams.set('utm_source', 'equipmall');
      u.searchParams.set('utm_medium', 'display');
      u.searchParams.set('utm_campaign', String(campaign.campaign_name || campaign.id || 'campaign').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
      return u.href;
    } catch (_) { return url; }
  }

  async function recordAdEvent(campaignId, eventType) {
    if (!campaignId || !['impression', 'click'].includes(eventType)) return;
    const key = `${anonSessionId()}-${campaignId}-${eventType}`;
    const db = getDb();
    if (db) {
      try {
        const { error } = await db.rpc('eqm_v54_record_ad_event', { p_campaign_id: campaignId, p_event_type: eventType, p_event_key: key, p_market_code: getMarketCode() });
        if (!error) return;
        console.info('[EQUIPMALL V5.4] RPC public refusé :', error.message || error);
      } catch (e) { console.info('[EQUIPMALL V5.4] Événement public non enregistré :', e?.message || e); }
    }
    try {
      const local = JSON.parse(localStorage.getItem('eqm_v54_local_events') || '[]');
      if (!local.some(x => x.key === key)) local.push({ key, campaign_id: campaignId, event_type: eventType, created_at: new Date().toISOString() });
      localStorage.setItem('eqm_v54_local_events', JSON.stringify(local.slice(-1000)));
    } catch (_) {}
  }

  function carouselHtml() {
    carouselCampaigns = publicCampaigns.filter(c => c.placement_code === 'home_carousel' && isCampaignActiveForVisitor(c)).slice(0, 8);
    if (!carouselCampaigns.length && ['127.0.0.1','localhost'].includes(location.hostname)) {try {carouselCampaigns=JSON.parse(localStorage.getItem('eqm_r145_house_ads')||'[]').filter(c=>c.enabled!==false && c.headline && ['catalog','rfq','ads'].includes(c.route)).slice(0,8);}catch(_){}}
    if (!carouselCampaigns.length) carouselCampaigns = [
      {headline:'Équipez votre activité',body:'Machines, outillage et équipements professionnels.',image_url:'/assets/category-square/generator.webp',route:'catalog',cta:'Voir les produits'},
      {headline:'Achetez sur les marchés internationaux',body:'Confiez votre recherche de fournisseurs à EQUIPMALL.',image_url:'/assets/category-square/port.webp',route:'rfq',cta:'Demander un devis'},
      {headline:'Boulangerie et restauration',body:'Équipements professionnels et accompagnement de projets.',image_url:'/assets/category-square/industrial.webp',route:'rfq',cta:'Demander un devis'},
      {headline:'Logistique et manutention',body:'Préparez votre prochain achat professionnel.',image_url:'/assets/category-square/forklift.webp',route:'catalog',cta:'Voir les équipements'},
      {headline:'Énergie et industrie',body:'Solutions pour les entreprises.',image_url:'/assets/category-square/solar.webp',route:'rfq',cta:'Décrire votre besoin'},
      {headline:'Développez votre visibilité',body:'Présentez vos produits et services à de nouveaux clients.',image_url:'/assets/category-square/warehouse.webp',route:'ads',cta:'Découvrir la publicité'}
    ];
    const slides = carouselCampaigns.map((c, i) => {
      const image = safeHttps(c.image_url) || (String(c.image_url || '').startsWith('/') ? c.image_url : '/assets/hero-industrial.webp');
      const destination = utmDestination(safeHttps(c.destination_url), c);
      return `<article class="v54-ad-slide ${i === 0 ? 'is-active' : ''}" data-v54-slide="${i}" ${i === 0 ? '' : 'hidden'}>
        <img class="v54-ad-image" src="${esc(image)}" alt="${esc(c.headline)}" loading="${i === 0 ? 'eager' : 'lazy'}">
        <div class="v54-ad-shade"></div><div class="v54-ad-copy"><span class="v54-ad-label">Publicité · ${c.route?'EQUIPMALL':'Partenaire'}</span>
        <h2>${esc(c.headline)}</h2>${c.body ? `<p>${esc(c.body)}</p>` : ''}
        ${c.route?`<a class="btn btn-orange" href="#/${c.route}" data-route="${c.route}">${esc(c.cta)} →</a>`:`<a class="btn btn-orange" data-v54-ad-click="${esc(c.id)}" href="${esc(destination)}" target="_blank" rel="sponsored noopener noreferrer">Découvrir l’offre ↗</a>`}</div></article>`;
    }).join('');
    return `<section class="v54-ad-section wrap" aria-label="Campagnes et partenaires"><div class="v54-ad-carousel" id="eqm-v54-ad-carousel">${slides}
      ${carouselCampaigns.length > 1 ? `<button class="v54-ad-arrow prev" type="button" data-v54-ad-prev aria-label="Publicité précédente">‹</button><button class="v54-ad-arrow next" type="button" data-v54-ad-next aria-label="Publicité suivante">›</button><div class="v54-ad-dots">${carouselCampaigns.map((_,i)=>`<button type="button" data-v54-ad-dot="${i}" class="${i===0?'active':''}" aria-label="Afficher la publicité ${i+1}"></button>`).join('')}</div>` : ''}
    </div></section>`;
  }

  function staticCampaignsHtml(placement) {
    const items = publicCampaigns.filter(c => c.placement_code === placement && isCampaignActiveForVisitor(c)).slice(0, 3);
    if (!items.length) return '';
    return `<section class="section wrap v54-static-ads" aria-label="Publicités et partenaires">${items.map(c => {
      const image = safeHttps(c.image_url) || (String(c.image_url || '').startsWith('/') ? c.image_url : '/assets/hero-industrial.webp');
      const destination = utmDestination(safeHttps(c.destination_url), c);
      return `<a class="v54-static-ad" data-v54-static-ad="${esc(c.id)}" data-v54-static-ad-click="${esc(c.id)}" href="${esc(destination)}" target="_blank" rel="sponsored nofollow noopener noreferrer"><img src="${esc(image)}" alt="${esc(c.headline)}" loading="lazy"><span class="v54-ad-label">Publicité · ${esc(c.placement_code)}</span><span class="v54-static-ad-copy"><b>${esc(c.headline)}</b>${c.body ? `<small>${esc(c.body)}</small>` : ''}<em>Découvrir l’offre ↗</em></span></a>`;
    }).join('')}</section>`;
  }

  function trackStaticCampaigns() {
    const nodes = [...document.querySelectorAll('[data-v54-static-ad]')];
    if (!nodes.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= .5) {
        const id = entry.target.getAttribute('data-v54-static-ad');
        const key = `${anonSessionId()}-${id}-impression`;
        if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); recordAdEvent(id, 'impression'); }
        observer.unobserve(entry.target);
      }
    }), { threshold:[.5] });
    nodes.forEach(node => observer.observe(node));
  }

  function startCarousel() {
    if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null; }
    const root = document.getElementById('eqm-v54-ad-carousel');
    if (!root) return;
    const slides = [...root.querySelectorAll('[data-v54-slide]')];
    if (!slides.length) return;
    currentSlide = 0;
    const show = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach((el, i) => { el.hidden = i !== currentSlide; el.classList.toggle('is-active', i === currentSlide); });
      root.querySelectorAll('[data-v54-ad-dot]').forEach((el, i) => el.classList.toggle('active', i === currentSlide));
      if(carouselCampaigns[currentSlide]?.id) recordAdEvent(carouselCampaigns[currentSlide].id, 'impression');
    };
    root.querySelectorAll('[data-v54-ad-next]').forEach(b => b.addEventListener('click', () => show(currentSlide + 1)));
    root.querySelectorAll('[data-v54-ad-prev]').forEach(b => b.addEventListener('click', () => show(currentSlide - 1)));
    root.querySelectorAll('[data-v54-ad-dot]').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.v54AdDot || 0))));
    root.querySelectorAll('[data-v54-ad-click]').forEach(a => a.addEventListener('click', () => recordAdEvent(a.dataset.v54AdClick, 'click')));
    show(0);
    if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) carouselTimer = setInterval(() => {if(!document.hidden && (!window.matchMedia('(hover: hover)').matches || !root.matches(':hover')) && !(document.activeElement && document.activeElement.matches('input,textarea,select'))) show(currentSlide + 1);}, 3000);
  }

  function partnershipCard() {
    return `<section class="section wrap v54-partner-callout"><div class="v54-partner-callout-inner"><div><span class="eyebrow">HORIZONXPERT · PARTENAIRES</span><h2>Développons de nouvelles opportunités ensemble.</h2><p>Fournisseurs, distributeurs, institutions, investisseurs, agences et partenaires technologiques peuvent proposer une collaboration structurée.</p></div><a class="btn btn-orange" href="#/partnership" data-route="partnership">Proposer un partenariat →</a></div></section>`;
  }

  function partnershipPage() {
    const lang = getLocale();
    const isEn = lang === 'en';
    return `<main class="page"><div class="wrap"><div class="page-title"><div class="crumb"><a href="#/home" data-route="home">EQUIPMALL</a> / ${isEn ? 'Partnerships' : 'Partenariats'}</div><h1>${isEn ? 'Build a partnership with EQUIPMALL' : 'Proposer un partenariat à EQUIPMALL'}</h1><p>${isEn ? 'Submit a structured proposal. The EQUIPMALL team will review the information and contact you.' : 'Présentez une proposition structurée. L’équipe EQUIPMALL étudiera les informations et vous recontactera.'}</p></div>
      <div class="v54-form-layout"><div class="module-panel"><h2>${isEn ? 'Partnership proposal' : 'Dossier de proposition'}</h2><p class="small muted">${isEn ? 'This form records a non-binding expression of interest.' : 'Ce formulaire enregistre une manifestation d’intérêt non contraignante.'}</p>
      <form class="ad-builder" data-form="v54-partnership"><input name="website_trap" class="eqm-honeypot" tabindex="-1" autocomplete="off"><div class="form-grid">
      <div class="field"><label>${isEn?'Contact full name':'Nom complet du contact'} *</label><input name="buyer_name" required maxlength="160"></div>
      <div class="field"><label>${isEn?'Company / organization':'Entreprise / organisation'} *</label><input name="buyer_company" required maxlength="180"></div>
      <div class="field"><label>Email *</label><input name="buyer_email" type="email" required maxlength="180"></div>
      <div class="field"><label>${isEn?'Phone / WhatsApp':'Téléphone / WhatsApp'}</label><input name="buyer_phone" required maxlength="60"></div>
      <div class="field"><label>${isEn?'Country':'Pays'}</label><select name="buyer_country">${countryOptions('Togo')}</select></div>
      <div class="field"><label>${isEn?'Partnership type':'Type de partenariat'}</label><select name="partnership_type"><option value="supplier">${isEn?'Supplier / manufacturer':'Fournisseur / fabricant'}</option><option value="distribution">${isEn?'Distribution / reseller':'Distribution / revente'}</option><option value="institutional">${isEn?'Institutional':'Institutionnel'}</option><option value="investment">${isEn?'Investment':'Investissement'}</option><option value="technology">${isEn?'Technology / API':'Technologie / API'}</option><option value="logistics">${isEn?'Logistics':'Logistique'}</option><option value="media">${isEn?'Media / advertising':'Média / publicité'}</option><option value="other">${isEn?'Other':'Autre'}</option></select></div>
      <div class="field full"><label>${isEn?'Website (optional)':'Site web (facultatif)'}</label><input name="website" type="url" placeholder="https://…"></div>
      <div class="field full"><label>${isEn?'Proposal and expected contribution':'Proposition et contribution envisagée'} *</label><textarea name="message" rows="5" required maxlength="5000"></textarea></div>
      <div class="field full"><label class="v54-check"><input type="checkbox" name="identity_confirmed" value="yes" required> ${isEn?'I confirm that the information submitted is accurate and that I am authorized to represent the organization.':'Je certifie l’exactitude des informations et être autorisé(e) à représenter l’organisation.'}</label></div>
      <div class="field full"><label class="v54-check"><input type="checkbox" name="privacy_consent" value="yes" required> ${isEn?'I agree that EQUIPMALL processes this information to review this proposal and contact me. See the <a href="#/privacy" data-route="privacy">privacy notice</a>.':'J’accepte que ces informations soient traitées par EQUIPMALL pour examiner cette proposition et me contacter. Voir la <a href="#/privacy" data-route="privacy">politique de confidentialité</a>.'}</label></div>
      <div class="field full"><label>${isEn?'Supporting documents (optional)':'Pièces justificatives (facultatives)'}</label><input type="file" name="supporting_docs" accept="image/jpeg,image/png,image/webp,application/pdf" multiple><small class="form-help">${isEn?'Files are stored privately. Authorized EQUIPMALL staff can review them; signed-in buyers can also access their own files.':'Les fichiers sont stockés en privé. L’équipe autorisée d’EQUIPMALL peut les examiner ; les acheteurs connectés peuvent aussi accéder à leurs propres fichiers.'}</small></div>
      <div class="field full"><button class="btn btn-orange" type="submit">${isEn?'Submit partnership proposal':'Transmettre la proposition'}</button></div></div></form></div>
      <aside class="module-panel"><h3>${isEn?'What happens next?':'Étapes suivantes'}</h3><ol class="v54-steps"><li>Enregistrement du dossier et attribution d’une référence.</li><li>Examen de la proposition par l’équipe EQUIPMALL.</li><li>Prise de contact et demande éventuelle de documents complémentaires.</li><li>Discussion des conditions et rédaction d’un accord distinct si nécessaire.</li></ol><div class="notice">${isEn?'Submitting this form does not create a contract or guarantee approval.':'La transmission du formulaire ne crée pas de contrat et ne garantit pas l’acceptation du partenariat.'}</div></aside></div></div></main>`;
  }

  function loiModal(productId) {
    const p = typeof productById === 'function' ? productById(productId) : null;
    if (!p) return;
    const isEn = getLocale() === 'en';
    const name = (typeof eqmProductName === 'function' ? eqmProductName(p) : p.name) || p.name;
    openModal(isEn ? 'Generate a letter of intent' : 'Générer une lettre d’intention d’achat', `<form data-form="v54-loi"><input type="hidden" name="product_id" value="${esc(p.id)}">
      <div class="notice">${isEn?'This is a preliminary, non-binding expression of interest. It is not a purchase order or a payment commitment.':'Document préparatoire non contraignant. Il ne constitue ni un bon de commande ni un engagement de paiement.'}</div>
      <div class="form-grid mt-16"><div class="field full"><b>${esc(name)}</b><small class="form-help">${esc(p.cat || '')} · ${esc(p.country || '')} · ${p.demo ? (isEn?'Price to be confirmed':'Prix à confirmer') : esc((p.price || '') + ' ' + (p.currency || ''))}</small></div>
      <div class="field"><label>${isEn?'Buyer full name':'Nom complet de l’acheteur'} *</label><input name="buyer_name" required maxlength="160"></div>
      <div class="field"><label>${isEn?'Company / organization':'Entreprise / organisation'}</label><input name="buyer_company" maxlength="180"></div>
      <div class="field"><label>Email *</label><input name="buyer_email" type="email" required maxlength="180"></div>
      <div class="field"><label>${isEn?'Phone / WhatsApp':'Téléphone / WhatsApp'} *</label><input name="buyer_phone" required maxlength="60"></div>
      <div class="field"><label>${isEn?'Buyer country':'Pays de l’acheteur'}</label><select name="buyer_country">${countryOptions('Togo')}</select></div>
      <div class="field"><label>${isEn?'Company registration number':'Numéro d’immatriculation'}</label><input name="company_registration" maxlength="100"></div>
      <div class="field"><label>${isEn?'Requested quantity':'Quantité souhaitée'} *</label><input name="quantity" required maxlength="120" placeholder="2 units / 1 container"></div>
      <div class="field"><label>${isEn?'Delivery destination':'Destination'} *</label><input name="destination" required maxlength="180" placeholder="City, country"></div>
      <div class="field"><label>Incoterm</label><select name="incoterm"><option>À convenir</option><option>EXW</option><option>FOB</option><option>CFR</option><option>CIF</option><option>DAP</option><option>DDP (si applicable)</option></select></div>
      <div class="field"><label>${isEn?'Target price / budget':'Prix cible / budget'}</label><input name="target_price" maxlength="120"></div>
      <div class="field"><label>${isEn?'Desired timeline':'Délai souhaité'}</label><input name="timeline" maxlength="120" placeholder="60 days"></div>
      <div class="field full"><label>${isEn?'Commercial terms and details':'Conditions commerciales et précisions'}</label><textarea name="message" rows="3" maxlength="5000"></textarea></div>
      <div class="field full v54-private-upload"><label>${isEn?'Optional face photo (camera or gallery)':'Photo du visage facultative (appareil photo ou galerie)'}</label><input type="file" name="face_photo" accept="image/jpeg,image/png,image/webp" capture="user"><small class="form-help">${isEn?'The image is stored privately for manual review only. No facial recognition or biometric template is created. No sign-in is required.':'La photo est stockée en privé pour un examen manuel uniquement. Aucune reconnaissance faciale ni empreinte biométrique n’est créée. Aucune connexion n’est nécessaire.'}</small></div>
      <div class="field full v54-private-upload"><label>${isEn?'Supporting documents (optional)':'Pièces justificatives (facultatives)'}</label><input type="file" name="supporting_docs" accept="image/jpeg,image/png,image/webp,application/pdf" multiple><small class="form-help">${isEn?'PDF/JPG/PNG/WebP, 10 MB maximum per file. Files remain private and can be reviewed by authorized staff.':'PDF/JPG/PNG/WebP, 10 Mo maximum par fichier. Les fichiers restent privés et sont examinés par le personnel autorisé.'}</small></div>
      <div class="field full"><label class="v54-check"><input type="checkbox" name="identity_confirmed" value="yes" required> ${isEn?'I certify that my identity and the information supplied are accurate.':'Je certifie l’exactitude de mon identité et des informations communiquées.'}</label></div>
      <div class="field full"><label class="v54-check"><input type="checkbox" name="privacy_consent" value="yes" required> ${isEn?'I consent to the processing of these details and attachments for this commercial request. See the <a href="#/privacy" data-route="privacy">privacy notice</a>.':'J’accepte le traitement de ces informations et pièces jointes pour cette demande commerciale. Voir la <a href="#/privacy" data-route="privacy">politique de confidentialité</a>.'}</label><small class="form-help">${isEn?'Provide only documents needed for this request. Identity and attachments are reviewed manually; no facial recognition is performed.':'Ne joignez que les documents nécessaires à cette demande. L’identité et les pièces sont examinées manuellement ; aucune reconnaissance faciale n’est effectuée.'}</small></div>
      <div class="field full"><button class="btn btn-orange" type="submit">${isEn?'Submit and generate printable letter':'Confirmer et générer la lettre imprimable'}</button></div></div></form>`);
  }

  function printableLetter(lead, product, values) {
    const isPartnership = lead.lead_type === 'partnership';
    const date = new Date(lead.created_at || Date.now()).toLocaleDateString(getLocale() === 'en' ? 'en-GB' : 'fr-FR');
    const title = isPartnership ? 'Proposition de partenariat' : 'Lettre d’intention d’achat';
    const details = isPartnership
      ? `<p>Je soussigné(e) <b>${esc(values.buyer_name)}</b>, représentant(e) <b>${esc(values.buyer_company || 'mon organisation')}</b>, souhaite proposer une collaboration avec HORIZONXPERT / EQUIPMALL.</p><p><b>Type de partenariat :</b> ${esc(values.partnership_type || 'À préciser')}</p><p><b>Site web :</b> ${esc(values.website || 'Non renseigné')}</p><p><b>Proposition :</b><br>${esc(values.message || '').replace(/\n/g, '<br>')}</p>`
      : `<p>Je soussigné(e) <b>${esc(values.buyer_name)}</b>, agissant pour le compte de <b>${esc(values.buyer_company || 'mon propre compte')}</b>, établi(e) à ${esc(values.buyer_country)}, exprime un intérêt préliminaire pour le produit suivant :</p><ul><li>Produit : ${esc(product?.name || '')}</li><li>Quantité : ${esc(values.quantity)}</li><li>Destination : ${esc(values.destination)}</li><li>Incoterm : ${esc(values.incoterm || 'À convenir')}</li><li>Budget / prix cible : ${esc(values.target_price || 'À discuter')}</li><li>Délai : ${esc(values.timeline || 'À convenir')}</li></ul><p>Cette lettre permet d’étudier la disponibilité, les spécifications, l’origine, les conditions commerciales, les garanties et les coûts logistiques.</p><p>Précisions : ${esc(values.message || 'Aucune')}</p>`;
    return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} ${esc(lead.lead_number)}</title><style>body{font:14px/1.7 Arial,sans-serif;color:#202833;max-width:820px;margin:36px auto;padding:0 26px}header{border-bottom:4px solid #F08A24;padding:0 0 16px;margin-bottom:26px}header b{font-size:24px}h1{font-size:22px}.meta{color:#66717d;font-size:12px}.box{background:#fff6ef;border:1px solid #ffd9c2;padding:14px;border-radius:8px}.print{position:fixed;right:18px;top:18px;background:#F08A24;color:#fff;border:0;border-radius:6px;padding:12px 18px;font-weight:700}@media print{.print{display:none}body{margin:16mm auto}}</style></head><body><button class="print" onclick="window.print()">Imprimer / Enregistrer en PDF</button><header><b>EQUIPMALL</b><div>HORIZONXPERT · Écosystème professionnel</div></header><p class="meta">Référence : <b>${esc(lead.lead_number)}</b> · Date : ${date}</p><h1>${title}</h1>${details}<p>Contact : ${esc(values.buyer_email || '')} · ${esc(values.buyer_phone || '')} · ${esc(values.buyer_country || '')}</p><p>Pièces jointes transmises : <b>${Number(values.attachment_count || 0)}</b> (consultables séparément par l’équipe autorisée).</p><div class="box"><b>Réserve importante</b><p>Ce document constitue une manifestation d’intérêt préliminaire. Il ne vaut ni contrat, ni bon de commande, ni promesse de paiement, ni garantie de financement. Toute opération reste soumise à la vérification des parties, à la confirmation écrite des conditions et à la signature d’un accord distinct.</p></div><p>Fait le ${date}.</p><p style="margin-top:52px">Nom et signature : __________________________________</p><p class="meta">Document généré par EQUIPMALL · HORIZONXPERT</p></body></html>`;
  }

  async function submitLead(form, type, popup) {
    const db = getDb();
    if (!db) throw new Error('Le backend Supabase n’est pas configuré. Le dossier ne peut pas être enregistré de façon centralisée.');
    await loadSessionAndRole();
    const fd = new FormData(form);
    const v = Object.fromEntries(fd.entries());
    if (v.website_trap) throw new Error('Soumission rejetée.');
    const face = form.querySelector('input[name="face_photo"]')?.files?.[0] || null;
    const docs = [...(form.querySelector('input[name="supporting_docs"]')?.files || [])];
    if (docs.length + (face ? 1 : 0) > 5) throw new Error('Maximum 5 pièces jointes au total, photo du visage comprise.');
    if (face && !face.type.startsWith('image/')) throw new Error('La photo du visage doit être une image.');
    const totalBytes = (face?.size || 0) + docs.reduce((sum, file) => sum + file.size, 0);
    if (totalBytes > 25 * 1024 * 1024) throw new Error('Le total des pièces jointes ne doit pas dépasser 25 Mo.');
    if (v.identity_confirmed !== 'yes' || v.privacy_consent !== 'yes') throw new Error('Confirmez votre identité et votre consentement avant de transmettre le dossier.');

    const buyerCountry = v.buyer_country || 'Togo';
    const leadId = uuid();
    const leadNumber = `${type === 'loi' ? 'EQM-LOI' : 'EQM-PART'}-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
    const product = type === 'loi' && typeof productById === 'function' ? productById(v.product_id) : null;
    let referrerOrigin = '';
    try { referrerOrigin = document.referrer ? new URL(document.referrer).origin : ''; } catch (_) {}
    const attribution = {
      source_path: location.pathname + location.hash,
      referrer_origin: referrerOrigin,
      utm_source: new URLSearchParams(location.search).get('utm_source') || '',
      utm_medium: new URLSearchParams(location.search).get('utm_medium') || '',
      utm_campaign: new URLSearchParams(location.search).get('utm_campaign') || '',
      locale: getLocale(), market_code: marketCountryCode(buyerCountry)
    };

    // Upload to private storage first, then insert the exact paths with the lead row.
    // This avoids granting anonymous users permission to update personal data after submission.
    let facePath = null;
    const paths = [];
    const uploadedPaths = [];
    try {
      if (face) { facePath = await uploadPrivateLeadFile(face, leadId, 'face'); uploadedPaths.push(facePath); }
      for (const file of docs) {
        const path = await uploadPrivateLeadFile(file, leadId, 'document');
        uploadedPaths.push(path);
        paths.push({ path, name: file.name, mime_type: file.type, size: file.size });
      }
    } catch (uploadError) {
      if (uploadedPaths.length) { try { await db.storage.from('eqm-v54-private-media').remove(uploadedPaths); } catch (_) {} }
      throw uploadError;
    }
    const row = {
      id: leadId,
      lead_number: leadNumber,
      lead_type: type,
      product_slug: product?.slug || null,
      product_name: product ? (typeof eqmProductName === 'function' ? eqmProductName(product) : product.name) : null,
      product_snapshot: product ? { name: product.name, slug: product.slug, category: product.cat, country: product.country, currency: product.currency || null, indicative_price: product.price || null } : {},
      buyer_user_id: session?.user?.id || null,
      buyer_name: String(v.buyer_name || '').trim(),
      buyer_company: String(v.buyer_company || '').trim(),
      buyer_email: String(v.buyer_email || '').trim(),
      buyer_phone: String(v.buyer_phone || '').trim(),
      buyer_country: buyerCountry,
      company_registration: String(v.company_registration || '').trim(),
      destination: String(v.destination || '').trim(),
      quantity: String(v.quantity || '').trim(),
      incoterm: String(v.incoterm || '').trim(),
      target_price: String(v.target_price || '').trim(),
      timeline: String(v.timeline || '').trim(),
      partnership_type: String(v.partnership_type || '').trim(),
      website: safeHttps(v.website) || null,
      message: String(v.message || '').trim(),
      identity_confirmed: v.identity_confirmed === 'yes',
      privacy_consent: v.privacy_consent === 'yes',
      face_photo_path: facePath,
      attachment_paths: paths,
      attribution,
      status: 'new'
    };
    if (!row.identity_confirmed || !row.privacy_consent) throw new Error('Confirmez votre identité et votre consentement avant de transmettre le dossier.');

    // No SELECT return for anonymous submissions: the public RLS policy intentionally hides submitted personal data.
    const { error } = await db.from('eqm_v54_leads').insert(row);
    if (error) { if (uploadedPaths.length) { try { await db.storage.from('eqm-v54-private-media').remove(uploadedPaths); } catch (_) {} } throw error; }
    const inserted = { id: leadId, lead_number: leadNumber, lead_type: type, created_at: new Date().toISOString() };
    v.attachment_count = (facePath ? 1 : 0) + paths.length;
    const docHtml = printableLetter(inserted, product, v);
    if (popup) { popup.document.open(); popup.document.write(docHtml); popup.document.close(); }
    else {
      const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${inserted.lead_number}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    closeModalIfOpen();
    if (type === 'partnership') toast(`Proposition enregistrée : ${inserted.lead_number}.`);
    else toast(`Lettre enregistrée : ${inserted.lead_number}.`);
    if (platformAdmin) loadAdminData(true);
  }

  function closeModalIfOpen() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function themePanelHtml() {
    const t = theme;
    return `<section class="section v54-admin-panel" id="v54-brand-studio"><div class="section-head"><div><h2>V5.4 · BRAND & THEME STUDIO</h2><p>Modifiez les couleurs, la typographie, les rayons, le logo, le favicon et l’image principale.</p></div></div>
      <div class="module-panel"><div class="notice">Les changements peuvent être prévisualisés immédiatement. Pour les partager à tous les visiteurs, connectez le Super Admin et appliquez la migration SQL 006.</div>
      <form data-form="v54-theme" class="form-grid"><div class="field"><label>Couleur principale</label><input type="color" name="primary" value="${esc(t.primary)}"></div><div class="field"><label>Couleur d’accent</label><input type="color" name="accent" value="${esc(t.accent)}"></div><div class="field"><label>Bleu nuit / navigation</label><input type="color" name="dark" value="${esc(t.dark)}"></div><div class="field"><label>Bleu profond</label><input type="color" name="navy" value="${esc(t.navy)}"></div><div class="field"><label>Vert actions</label><input type="color" name="green" value="${esc(t.green)}"></div><div class="field"><label>Fond doux</label><input type="color" name="surface" value="${esc(t.surface)}"></div>
      <div class="field"><label>Typographie</label><select name="font">${['Inter','Manrope','Arial','system-ui','Roboto','Lato'].map(x=>`<option ${t.font===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Arrondi des composants (px)</label><input type="number" name="radius" min="4" max="28" value="${Number(t.radius)||14}"></div><div class="field"><label>Largeur maximale du contenu (px)</label><input type="number" name="maxWidth" min="1100" max="1800" step="20" value="${Number(t.maxWidth)||1440}"></div>
      <div class="field full"><label>URL du logo (facultatif)</label><input name="logoUrl" type="url" value="${esc(t.logoUrl||'')}" placeholder="https://…"></div><div class="field"><label>Remplacer le logo</label><input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml"></div><div class="field"><label>Remplacer le favicon</label><input type="file" name="faviconFile" accept="image/png,image/jpeg,image/webp,image/svg+xml"></div><div class="field full"><label>Image principale / bannière</label><input type="file" name="heroFile" accept="image/png,image/jpeg,image/webp" capture="environment"></div>
      <div class="field full"><button class="btn btn-orange" type="submit">Enregistrer l’identité visuelle</button><button class="btn btn-outline" type="button" data-v54-theme-reset>Rétablir les couleurs EQUIPMALL</button></div></div></form>
      <div class="v54-theme-preview"><div class="v54-theme-swatch" style="background:${esc(t.primary)}"></div><div class="v54-theme-swatch" style="background:${esc(t.dark)}"></div><div class="v54-theme-swatch" style="background:${esc(t.navy)}"></div><div class="v54-theme-swatch" style="background:${esc(t.green)}"></div><span>Aperçu de la palette active</span></div></div></section>`;
  }

  function campaignPanelHtml() {
    const rows = campaigns.map(c => { const ev = adEvents.filter(x => x.campaign_id === c.id); const im = ev.filter(x => x.event_type === 'impression').length; const cl = ev.filter(x => x.event_type === 'click').length; return `<tr><td><b>${esc(c.headline)}</b><small>${esc(c.campaign_name || '')}</small></td><td>${esc(c.placement_code || 'home_carousel')}</td><td>${esc(c.market_code || 'Tous')}</td><td>${esc(c.locale || 'Toutes')}</td><td><select data-v54-ad-status="${esc(c.id)}">${['draft','published','paused'].map(x=>`<option value="${x}" ${c.status===x?'selected':''}>${x}</option>`).join('')}</select></td><td>${im.toLocaleString()} / ${cl.toLocaleString()}</td><td><a href="${esc(safeHttps(c.destination_url))}" target="_blank" rel="noopener">Destination ↗</a></td></tr>`; }).join('');
    return `<section class="section v54-admin-panel" id="v54-ads-studio"><div class="section-head"><div><h2>V5.4 · ADS & PARTNER CAMPAIGNS</h2><p>Créez des carrousels, bannières sponsorisées et liens publicitaires vers des sites ou plateformes externes.</p></div></div>
      <div class="notice">Chaque publicité publiée porte un lien de destination HTTPS et un marquage sponsorisé. Les impressions et clics sont comptabilisés sans collecter d’adresse IP ni de profil nominatif.</div>
      <div class="module-panel"><h3>Créer une campagne / bannière</h3><form data-form="v54-campaign" class="form-grid"><div class="field"><label>Nom interne de campagne *</label><input name="campaign_name" required maxlength="150"></div><div class="field"><label>Titre affiché *</label><input name="headline" required maxlength="180"></div><div class="field full"><label>Texte descriptif</label><textarea name="body" rows="2" maxlength="500"></textarea></div><div class="field"><label>Image (upload)</label><input name="image_file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"></div><div class="field"><label>Ou URL image</label><input name="image_url" type="url" placeholder="https://…"></div><div class="field full"><label>Site / plateforme de destination HTTPS *</label><input name="destination_url" type="url" placeholder="https://exemple.com" required></div><div class="field"><label>Emplacement</label><select name="placement_code"><option value="home_carousel">Carrousel accueil</option><option value="home_banner">Bannière accueil</option><option value="catalog_banner">Bannière catalogue</option><option value="partner_spotlight">Partenaire à la une</option></select></div><div class="field"><label>Marché (ISO-2, vide = tous)</label><input name="market_code" maxlength="2" placeholder="TG"></div><div class="field"><label>Langue (vide = toutes)</label><select name="locale"><option value="">Toutes</option>${['fr','en','es','pt','de','ar','zh-CN','ru','tr','hi','ja','he'].map(x=>`<option value="${x}">${x}</option>`).join('')}</select></div><div class="field"><label>Début</label><input type="datetime-local" name="starts_at"></div><div class="field"><label>Fin</label><input type="datetime-local" name="ends_at"></div><div class="field"><label>État de publication</label><select name="status"><option value="draft">Brouillon</option><option value="published">Publier</option><option value="paused">En pause</option></select></div><div class="field full"><button class="btn btn-orange" type="submit">Enregistrer la campagne</button></div></form></div>
      <div class="module-panel mt-16"><h3>Campagnes enregistrées (${campaigns.length})</h3><div class="table-wrap"><table class="table"><thead><tr><th>Campagne</th><th>Emplacement</th><th>Marché</th><th>Langue</th><th>Statut</th><th>Impressions / clics</th><th>Destination</th></tr></thead><tbody>${rows || '<tr><td colspan="7">Aucune campagne chargée. Appliquez la migration 006 et créez la première campagne.</td></tr>'}</tbody></table></div></div></section>`;
  }

  function aggregateLeads() {
    const byType = {}, byCountry = {}, byProduct = {}, byStatus = {}, byMonth = {}, bySource = {}, byIncoterm = {}, byTimeline = {}, byBudget = {}, byQuantity = {};
    leads.forEach(l => {
      byType[l.lead_type] = (byType[l.lead_type] || 0) + 1;
      byCountry[l.buyer_country || 'Non précisé'] = (byCountry[l.buyer_country || 'Non précisé'] || 0) + 1;
      const product = l.product_name || (l.lead_type === 'partnership' ? 'Partenariat' : 'Autre');
      byProduct[product] = (byProduct[product] || 0) + 1;
      byStatus[l.status || 'new'] = (byStatus[l.status || 'new'] || 0) + 1;
      const month = l.created_at ? String(l.created_at).slice(0,7) : 'Date inconnue';
      byMonth[month] = (byMonth[month] || 0) + 1;
      const source = l.attribution?.utm_source || (l.attribution?.referrer_origin ? 'Référent externe' : 'Direct / organique');
      bySource[source] = (bySource[source] || 0) + 1;
      const incoterm = l.incoterm || 'À convenir'; byIncoterm[incoterm] = (byIncoterm[incoterm] || 0) + 1;
      const timeline = l.timeline || 'Non précisé'; byTimeline[timeline] = (byTimeline[timeline] || 0) + 1;
      const budget = l.target_price || 'Non précisé'; byBudget[budget] = (byBudget[budget] || 0) + 1;
      const quantity = l.quantity || 'Non précisée'; byQuantity[quantity] = (byQuantity[quantity] || 0) + 1;
    });
    return { byType, byCountry, byProduct, byStatus, byMonth, bySource, byIncoterm, byTimeline, byBudget, byQuantity };
  }

  function downloadAggregateCsv() {
    const a = aggregateLeads();
    const rows = [['Dimension','Valeur','Nombre']];
    Object.entries(a.byType).forEach(([k,v]) => rows.push(['Type',k,v]));
    Object.entries(a.byCountry).forEach(([k,v]) => rows.push(['Pays',k,v]));
    Object.entries(a.byProduct).forEach(([k,v]) => rows.push(['Produit / intérêt',k,v]));
    Object.entries(a.byStatus).forEach(([k,v]) => rows.push(['Statut',k,v]));
    Object.entries(a.bySource).forEach(([k,v]) => rows.push(['Source',k,v]));
    Object.entries(a.byMonth).sort((x,y)=>x[0].localeCompare(y[0])).forEach(([k,v]) => rows.push(['Mois',k,v]));
    Object.entries(a.byIncoterm).forEach(([k,v]) => rows.push(['Incoterm souhaité',k,v]));
    Object.entries(a.byTimeline).forEach(([k,v]) => rows.push(['Délai souhaité',k,v]));
    Object.entries(a.byBudget).forEach(([k,v]) => rows.push(['Budget déclaré (texte)',k,v]));
    Object.entries(a.byQuantity).forEach(([k,v]) => rows.push(['Quantité déclarée (texte)',k,v]));
    const csv = '\ufeff' + rows.map(r => r.map(x => '"' + String(x ?? '').replace(/"/g,'""') + '"').join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'equipmall-etude-marche-donnees-agregees.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  function printResearchReport() {
    const a = aggregateLeads();
    const table = (title, obj) => `<h2>${esc(title)}</h2><table><tr><th>Dimension</th><th>Nombre</th></tr>${Object.entries(obj).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('')}</table>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>EQUIPMALL — Rapport de données primaires</title><style>body{font:14px/1.6 Arial;max-width:900px;margin:30px auto;color:#222}h1{border-bottom:4px solid #F08A24;padding-bottom:12px}table{width:100%;border-collapse:collapse;margin:14px 0 28px}td,th{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f5f5f5}.note{color:#667}</style></head><body><h1>EQUIPMALL · Rapport de données primaires</h1><p>Généré le ${new Date().toLocaleString('fr-FR')}</p><p>Total des dossiers enregistrés : <b>${leads.length}</b>. Publicités : ${adEvents.filter(x=>x.event_type==='impression').length} impressions · ${adEvents.filter(x=>x.event_type==='click').length} clics.</p>${table('Types de demandes',a.byType)}${table('Répartition par pays',a.byCountry)}${table('Intérêts par produit / partenariat',a.byProduct)}${table('Statuts',a.byStatus)}${table('Sources / attribution',a.bySource)}${table('Évolution mensuelle',a.byMonth)}${table('Incoterms souhaités',a.byIncoterm)}${table('Délais souhaités',a.byTimeline)}${table('Budgets déclarés (valeurs textuelles, non additionnées)',a.byBudget)}${table('Quantités déclarées (valeurs textuelles, non additionnées)',a.byQuantity)}<p class="note">Rapport agrégé uniquement : les coordonnées et pièces personnelles ne sont pas incluses. Les résultats représentent les dossiers transmis à EQUIPMALL et ne constituent pas à eux seuls une estimation de la demande totale du marché.</p><script>window.print()</script></body></html>`;
    const w = window.open('', '_blank'); if (!w) { toast('Autorisez les fenêtres pop-up pour imprimer le rapport.'); return; } w.document.open(); w.document.write(html); w.document.close();
  }

  function researchPanelHtml() {
    const a = aggregateLeads();
    const impressions = adEvents.filter(x => x.event_type === 'impression').length;
    const clicks = adEvents.filter(x => x.event_type === 'click').length;
    const adMarkets = {}; adEvents.forEach(x => { const k=x.market_code || 'Non précisé'; adMarkets[k]=(adMarkets[k]||0)+1; });
    const statuses = ['new','under_review','accepted','rejected','closed'];
    const statusSelect = (l) => `<select aria-label="Statut du dossier" data-v54-lead-status="${esc(l.id)}">${statuses.map(s => `<option value="${s}" ${l.status===s?'selected':''}>${s==='new'?'Nouveau':s==='under_review'?'En examen':s==='accepted'?'Accepté':s==='rejected'?'Refusé':'Clôturé'}</option>`).join('')}</select>`;
    const fileCountFor = (l) => (l.face_photo_path ? 1 : 0) + (Array.isArray(l.attachment_paths) ? l.attachment_paths.length : 0);
    const leadRows = leads.slice(0, 120).map(l => {
      const fileCount = fileCountFor(l);
      return `<tr>
        <td><b>${esc(l.lead_number)}</b><small>${fmtDate(l.created_at)}</small></td>
        <td>${esc(l.lead_type === 'loi' ? 'Lettre d’intention' : 'Partenariat')}</td>
        <td>${esc(l.buyer_name)}<small>${esc(l.buyer_company || '')}</small></td>
        <td>${esc(l.product_name || l.partnership_type || '—')}</td>
        <td>${esc(l.buyer_country || '—')}</td>
        <td>${fileCount ? `<button class="chip" type="button" data-v54-lead-files="${esc(l.id)}">Pièces (${fileCount})</button>` : '—'}</td>
        <td>${statusSelect(l)}</td>
        <td><button class="btn btn-orange btn-small" type="button" data-v54-lead-details="${esc(l.id)}">Ouvrir la fiche</button></td>
      </tr>`;
    }).join('');
    const leadCards = leads.slice(0, 120).map(l => {
      const fileCount = fileCountFor(l);
      return `<article class="v54-lead-card">
        <div class="v54-lead-card-head"><b>${esc(l.lead_number)}</b><span>${fmtDate(l.created_at)}</span></div>
        <div class="v54-lead-card-grid">
          <div><small>Type</small><b>${esc(l.lead_type === 'loi' ? 'Lettre d’intention' : 'Partenariat')}</b></div>
          <div><small>Demandeur</small><b>${esc(l.buyer_name)}</b></div>
          <div><small>Organisation</small><b>${esc(l.buyer_company || 'Non renseignée')}</b></div>
          <div><small>Objet</small><b>${esc(l.product_name || l.partnership_type || '—')}</b></div>
          <div><small>Pays</small><b>${esc(l.buyer_country || '—')}</b></div>
          <div><small>Quantité</small><b>${esc(l.quantity || '—')}</b></div>
        </div>
        <div class="v54-lead-card-actions">
          <button class="btn btn-orange btn-small" type="button" data-v54-lead-details="${esc(l.id)}">Ouvrir le dossier complet</button>
          ${fileCount ? `<button class="btn btn-outline btn-small" type="button" data-v54-lead-files="${esc(l.id)}">Pièces jointes (${fileCount})</button>` : '<span class="small muted">Aucune pièce jointe</span>'}
          ${statusSelect(l)}
        </div>
      </article>`;
    }).join('');
    const stats = [['Dossiers reçus',leads.length],['Lettres d’intention',a.byType.loi || 0],['Propositions de partenariat',a.byType.partnership || 0],['Impressions publicitaires',impressions],['Clics publicitaires',clicks]];
    const breakdown = (obj) => Object.entries(obj).sort((x,y)=>y[1]-x[1]).slice(0,12).map(([k,v])=>`<li><span>${esc(k)}</span><b>${v}</b></li>`).join('') || '<li>Aucune donnée</li>';
    return `<section class="section v54-admin-panel" id="v54-research-center"><div class="section-head"><div><h2>V5.4 · BUSINESS INTELLIGENCE & DONNÉES PRIMAIRES</h2><p>Comptabilisez les intentions d’achat, partenariats, marchés, produits et performances publicitaires.</p></div><div class="flex"><button class="btn btn-outline btn-small" data-v54-refresh>Actualiser</button><button class="btn btn-orange btn-small" data-v54-export-research>Exporter CSV agrégé</button><button class="btn btn-outline btn-small" data-v54-print-research>Rapport imprimable</button></div></div>
      ${adminLoadError ? `<div class="notice warning">${esc(adminLoadError)} Vérifiez que la migration <code>006_equipmall_v5_4_growth_studio.sql</code> a été exécutée dans Supabase.</div>` : ''}
      <div class="stat-grid">${stats.map(([label,value])=>`<div class="stat-card"><small>${esc(label)}</small><b>${Number(value).toLocaleString('fr-FR')}</b></div>`).join('')}</div>
      <div class="v54-research-grid"><div class="module-panel"><h3>Répartition par pays</h3><ul class="v54-breakdown">${breakdown(a.byCountry)}</ul></div><div class="module-panel"><h3>Intérêts produits / partenariats</h3><ul class="v54-breakdown">${breakdown(a.byProduct)}</ul></div><div class="module-panel"><h3>Statuts des dossiers</h3><ul class="v54-breakdown">${breakdown(a.byStatus)}</ul></div><div class="module-panel"><h3>Demandes par mois</h3><ul class="v54-breakdown">${breakdown(a.byMonth)}</ul></div><div class="module-panel"><h3>Sources / attribution</h3><ul class="v54-breakdown">${breakdown(a.bySource)}</ul></div><div class="module-panel"><h3>Types de demandes</h3><ul class="v54-breakdown">${breakdown(a.byType)}</ul></div><div class="module-panel"><h3>Événements publicitaires par marché</h3><ul class="v54-breakdown">${breakdown(adMarkets)}</ul></div><div class="module-panel"><h3>Incoterms souhaités</h3><ul class="v54-breakdown">${breakdown(a.byIncoterm)}</ul></div><div class="module-panel"><h3>Délais souhaités</h3><ul class="v54-breakdown">${breakdown(a.byTimeline)}</ul></div></div>
      <div class="module-panel mt-16"><h3>Registre des dossiers (${leads.length})</h3><p class="small muted">Ouvrez la fiche commerciale pour consulter toutes les informations. Les pièces jointes sont accessibles séparément aux administrateurs autorisés. L’export CSV reste agrégé et exclut les données personnelles.</p>
        <div class="v54-lead-mobile-list">${leadCards || '<div class="notice">Aucun dossier enregistré.</div>'}</div>
        <div class="table-wrap v54-lead-desktop-table"><table class="table"><thead><tr><th>Référence / date</th><th>Type</th><th>Demandeur</th><th>Objet</th><th>Pays</th><th>Pièces jointes</th><th>Statut</th><th>Fiche</th></tr></thead><tbody>${leadRows || '<tr><td colspan="8">Aucun dossier. Les soumissions apparaîtront ici après activation de la migration 006.</td></tr>'}</tbody></table></div>
      </div></section>`;
  }

  function seoPanelHtml() {
    const base = location.origin;
    const sitemap = `${base}/sitemap.xml`;
    return `<section class="section v54-admin-panel" id="v54-seo-center"><div class="section-head"><div><h2>V5.4 · SEO & INDEXATION</h2><p>Pages institutionnelles, pages produits, sitemap et outils pour demander l’exploration aux moteurs de recherche.</p></div></div><div class="module-panel"><p><b>Sitemap XML :</b> <a href="${esc(sitemap)}" target="_blank" rel="noopener">${esc(sitemap)}</a></p><p><b>Robots.txt :</b> <a href="${esc(base+'/robots.txt')}" target="_blank" rel="noopener">${esc(base+'/robots.txt')}</a></p><div class="flex" style="gap:8px;flex-wrap:wrap"><button class="btn btn-outline btn-small" type="button" data-v54-copy-sitemap>Copier l’adresse du sitemap</button><a class="btn btn-outline btn-small" href="https://search.google.com/search-console" target="_blank" rel="noopener">Google Search Console ↗</a><a class="btn btn-outline btn-small" href="https://www.bing.com/webmasters" target="_blank" rel="noopener">Bing Webmaster Tools ↗</a></div><div class="notice mt-16">Le déploiement génère des pages HTML indexables, des balises canonical, des données structurées et le sitemap. Pour demander l’indexation, vérifiez la propriété du domaine dans Search Console puis soumettez le sitemap. Les moteurs décident eux-mêmes du délai et de l’indexation ; aucun outil ne peut la garantir.</div><p class="small muted">Pour la vérification Google par balise HTML, ajoutez le code fourni par Search Console dans la variable de build Netlify <code>GOOGLE_SITE_VERIFICATION</code>, puis redéployez. Cette vérification est distincte de toute API de traduction.</p></div></section>`;
  }

  function adminPanelsHtml() {
    if (getDb() && !platformAdmin) return `<section class="section wrap"><div class="notice warning">Les modules V5.4 sont réservés au Super Admin ou à un compte disposant de la capacité globale <code>platform.manage</code>.</div></section>`;
    return `<div class="wrap v54-admin-hub"><nav class="v54-admin-nav"><a href="#v54-notifications">Notifications</a><a href="#v54-brand-studio">Identité visuelle</a><a href="#v54-ads-studio">Publicité & carrousels</a><a href="#v54-research-center">Données & business plan</a><a href="#v54-seo-center">SEO & indexation</a></nav>${notificationsPanelHtml()}${themePanelHtml()}${campaignPanelHtml()}${researchPanelHtml()}${seoPanelHtml()}</div>`;
  }

  function notificationsPanelHtml() {
    const unread = notifications.filter(n => !n.read_at).length;
    const rows = notifications.map(n => `<li><div><b>${esc(n.title || 'Notification EQUIPMALL')}</b><small>${esc(n.body || '')}</small><small>${fmtDate(n.created_at)} · ${esc(n.payload?.lead_number || '')}</small></div><span class="pill ${n.read_at ? 'gray' : 'orange'}">${n.read_at ? 'Consultée' : 'Nouvelle'}</span></li>`).join('');
    return `<section class="section v54-admin-panel" id="v54-notifications"><div class="section-head"><div><h2>V5.4 · NOTIFICATIONS COMMERCIALES (${unread} nouvelles)</h2><p>Alertes internes générées à la réception d’une lettre d’intention ou d’une proposition de partenariat.</p></div><button class="btn btn-outline btn-small" type="button" data-v54-refresh>Actualiser</button></div><div class="module-panel"><ul class="v54-notification-list">${rows || '<li>Aucune notification commerciale pour le moment.</li>'}</ul><p class="small muted">Les notifications ne contiennent pas les coordonnées personnelles des demandeurs. Ouvrez le registre des dossiers pour examiner les demandes avec les droits appropriés.</p><a class="btn btn-outline btn-small" href="#v54-research-center">Accéder au registre commercial ↓</a></div></section>`;
  }

  async function fetchAllRows(db, table, columns, orderColumn, pageSize = 1000, maxRows = 50000) {
    const rows = [];
    for (let from = 0; from < maxRows; from += pageSize) {
      const { data, error } = await db.from(table).select(columns).order(orderColumn, { ascending:false }).range(from, from + pageSize - 1);
      if (error) throw error;
      const batch = data || []; rows.push(...batch);
      if (batch.length < pageSize) break;
    }
    return rows;
  }

  async function loadAdminData(force) {
    const db = getDb();
    if (!db || !platformAdmin || adminLoadDone && !force) return;
    adminLoadError = '';
    try {
      const [leadRows, eventRows, campaignResult, notificationResult] = await Promise.all([
        fetchAllRows(db, 'eqm_v54_leads', '*', 'created_at', 1000, 50000),
        fetchAllRows(db, 'eqm_v54_ad_events', 'campaign_id,event_type,event_at,market_code', 'event_at', 1000, 50000),
        db.from('eqm_v54_ad_campaigns').select('*').order('created_at', { ascending: false }).limit(500),
        db.from('eqm_notifications').select('id,notification_type,title,body,payload,read_at,created_at').eq('notification_type', 'commercial_lead').order('created_at', { ascending: false }).limit(60)
      ]);
      if (campaignResult.error) throw campaignResult.error;
      if (notificationResult.error) throw notificationResult.error;
      leads = leadRows; adEvents = eventRows; campaigns = campaignResult.data || []; notifications = notificationResult.data || [];
      adminLoadDone = true;
    } catch (e) {
      adminLoadError = e?.message || 'Les données V5.4 ne sont pas disponibles.';
      adminLoadDone = true;
    }
    if (typeof window.render === 'function' && typeof state !== 'undefined' && state.route === 'admin') window.render();
  }

  async function createCampaign(form) {
    const db = getDb();
    const fd = new FormData(form);
    const v = Object.fromEntries(fd.entries());
    const destination = safeHttps(v.destination_url);
    if (!destination) throw new Error('La destination publicitaire doit être une URL HTTPS valide.');
    let imageUrl = safeHttps(v.image_url);
    const file = form.querySelector('input[name="image_file"]')?.files?.[0] || null;
    if (file) imageUrl = await uploadPublicMedia(file, 'ads');
    if (!imageUrl) throw new Error('Ajoutez une image ou une URL d’image HTTPS.');
    const row = {
      campaign_name: String(v.campaign_name || '').trim(), headline: String(v.headline || '').trim(), body: String(v.body || '').trim(),
      image_url: imageUrl, destination_url: destination, placement_code: v.placement_code || 'home_carousel',
      market_code: String(v.market_code || '').trim().toUpperCase() || null, locale: v.locale || null,
      starts_at: v.starts_at ? new Date(v.starts_at).toISOString() : null, ends_at: v.ends_at ? new Date(v.ends_at).toISOString() : null,
      status: ['draft','published','paused'].includes(v.status) ? v.status : 'draft', created_by: session?.user?.id || null
    };
    if (db && session && platformAdmin) {
      const { error } = await db.from('eqm_v54_ad_campaigns').insert(row);
      if (error) throw error;
      await loadPublicSettingsAndAds();
      await loadAdminData(true);
      toast('Campagne enregistrée dans Supabase.');
    } else {
      const list = JSON.parse(localStorage.getItem(localCampaignsKey) || '[]');
      list.unshift({ ...row, id: uid(), created_at: new Date().toISOString() });
      localStorage.setItem(localCampaignsKey, JSON.stringify(list.slice(0, 100)));
      campaigns = list; publicCampaigns = list.filter(x => x.status === 'published' && isCampaignActiveForVisitor(x));
      toast('Campagne enregistrée localement. La publication publique nécessite Supabase et la migration 006.');
    }
    form.reset();
    if (typeof window.render === 'function') window.render();
  }

  async function handleSubmit(e) {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    const type = form.dataset.form;
    if (type === 'v54-loi' || type === 'v54-partnership') {
      e.preventDefault(); e.stopImmediatePropagation();
      const popup = window.open('', '_blank');
      try { await submitLead(form, type === 'v54-loi' ? 'loi' : 'partnership', popup); }
      catch (err) { if (popup) popup.close(); toast('Dossier non transmis : ' + (err.message || 'erreur inconnue')); }
      return;
    }
    if (type === 'v54-theme') {
      e.preventDefault(); e.stopImmediatePropagation();
      const v = Object.fromEntries(new FormData(form).entries());
      theme = { ...theme, primary:v.primary, accent:v.accent, dark:v.dark, navy:v.navy, green:v.green, surface:v.surface, font:v.font, radius:Number(v.radius)||14, maxWidth:Math.max(1100,Math.min(1800,Number(v.maxWidth)||1440)), logoUrl:safeHttps(v.logoUrl) || theme.logoUrl || '', faviconUrl:theme.faviconUrl||'', heroUrl:theme.heroUrl||'' };
      try { await saveTheme(); if (typeof window.render === 'function') window.render(); }
      catch (err) { toast('Enregistrement impossible : ' + (err.message || 'erreur Supabase')); }
      return;
    }
    if (type === 'v54-campaign') {
      e.preventDefault(); e.stopImmediatePropagation();
      try { await createCampaign(form); }
      catch (err) { toast('Campagne non enregistrée : ' + (err.message || 'erreur inconnue')); }
    }
  }

  function handleInput(e) {
    const input = e.target;
    const form = input.closest('form[data-form="v54-theme"]');
    if (!form) return;
    const key = input.name;
    if (['primary','accent','dark','navy','green','surface','font'].includes(key)) theme[key] = input.value;
    if (key === 'radius') theme.radius = Math.max(4, Math.min(28, Number(input.value) || 14));
    if (key === 'maxWidth') theme.maxWidth = Math.max(1100, Math.min(1800, Number(input.value) || 1440));
    applyTheme();
    const swatches = form.parentElement?.querySelectorAll('.v54-theme-swatch');
    if (swatches?.length) [theme.primary,theme.dark,theme.navy,theme.green].forEach((c,i)=>{ if(swatches[i]) swatches[i].style.background=c; });
  }

  async function handleChange(e) {
    const input = e.target;
    if (input.matches('form[data-form="eqm-admin-product"] input[name="imageFile"]')) {
      const file = input.files?.[0]; if (!file) return;
      const previewRoot = input.closest('form')?.querySelector('[data-v54-product-preview]');
      if (previewRoot) {
        if (previewRoot.dataset.previewUrl) URL.revokeObjectURL(previewRoot.dataset.previewUrl);
        let previewFile = file;
        try { if (typeof window.eqmOptimizeImage === 'function') previewFile = await window.eqmOptimizeImage(file); } catch (_) {}
        const url = URL.createObjectURL(previewFile); previewRoot.dataset.previewUrl = url;
        previewRoot.innerHTML = `<img src="${url}" alt="Aperçu photo produit optimisée"><small>Prévisualisation du rendu final · fond neutre, cadrage homogène 1:1 et WebP 1 200 px. Aucun agrandissement artificiel.</small>`;
      }
      return;
    }
    if (input.matches('form[data-form="v54-campaign"] input[name="image_file"]')) {
      const file = input.files?.[0]; if (!file) return;
      const form = input.closest('form');
      let preview = form.querySelector('[data-v54-campaign-preview]');
      if (!preview) { preview = document.createElement('div'); preview.dataset.v54CampaignPreview = '1'; input.closest('.field')?.appendChild(preview); }
      if (preview.dataset.previewUrl) URL.revokeObjectURL(preview.dataset.previewUrl);
      let previewFile = file; try { if (typeof originalImageOptimizer === 'function') previewFile = await originalImageOptimizer(file); } catch (_) {}
      const url = URL.createObjectURL(previewFile); preview.dataset.previewUrl = url;
      preview.innerHTML = `<img src="${url}" alt="Aperçu de la bannière optimisée" style="width:100%;max-width:260px;aspect-ratio:16/9;object-fit:cover;border-radius:8px"><small class="form-help">Aperçu optimisé pour la bannière.</small>`;
      return;
    }
    if (input.matches('form[data-form="v54-theme"] input[type="file"]')) {
      const file = input.files?.[0]; if (!file) return;
      try {
        const field = input.name;
        const folder = field === 'logoFile' ? 'branding/logo' : field === 'faviconFile' ? 'branding/favicon' : 'branding/hero';
        const url = await uploadPublicMedia(file, folder);
        if (field === 'logoFile') { theme.logoUrl = url; const logoInput = input.form?.querySelector('[name="logoUrl"]'); if (logoInput) logoInput.value = url; }
        if (field === 'faviconFile') theme.faviconUrl = url;
        if (field === 'heroFile') theme.heroUrl = url;
        applyTheme();
        toast('Média téléversé. Enregistrez ensuite l’identité visuelle pour partager le changement.');
      } catch (err) { toast('Téléversement impossible : ' + (err.message || 'erreur')); }
      return;
    }
    if (input.matches('[data-v54-lead-status]')) {
      const db = getDb(); if (!db || !platformAdmin) return;
      const { error } = await db.from('eqm_v54_leads').update({ status: input.value }).eq('id', input.dataset.v54LeadStatus);
      if (error) toast('Statut non modifié : ' + error.message); else { const row = leads.find(x => x.id === input.dataset.v54LeadStatus); if (row) row.status = input.value; toast('Statut du dossier mis à jour.'); }
      return;
    }
    if (input.matches('[data-v54-ad-status]')) {
      const db = getDb();
      const status = ['draft','published','paused'].includes(input.value) ? input.value : 'draft';
      if (db && platformAdmin) {
        const { error } = await db.from('eqm_v54_ad_campaigns').update({ status }).eq('id', input.dataset.v54AdStatus);
        if (error) toast('Statut publicitaire non modifié : ' + error.message);
        else { const row = campaigns.find(x => x.id === input.dataset.v54AdStatus); if (row) row.status = status; await loadPublicSettingsAndAds(); await loadAdminData(true); toast('Statut de la campagne mis à jour.'); if (typeof window.render === 'function') window.render(); }
      } else {
        const local = JSON.parse(localStorage.getItem(localCampaignsKey) || '[]').map(x => String(x.id) === String(input.dataset.v54AdStatus) ? { ...x, status } : x);
        localStorage.setItem(localCampaignsKey, JSON.stringify(local)); campaigns = local; publicCampaigns = local.filter(x => x.status === 'published' && isCampaignActiveForVisitor(x));
        toast('Statut publicitaire mis à jour dans ce navigateur.'); if (typeof window.render === 'function') window.render();
      }
      return;
    }
  }

  function showLeadAdminModal(title, body) {
    if (typeof window.openModal === 'function') {
      window.openModal(title, body);
      return true;
    }
    const root = document.getElementById('modal-root');
    if (!root) { toast('Fenêtre de consultation indisponible. Rechargez la page et réessayez.'); return false; }
    root.innerHTML = `<div class="modal-backdrop" data-action="backdrop"><div class="modal"><div class="modal-head"><h3>${esc(title)}</h3><button class="modal-close" type="button" data-action="close-modal">×</button></div><div class="modal-body">${body}</div></div></div>`;
    return true;
  }

  function openLeadDetails(leadId) {
    const lead = leads.find(x => String(x.id) === String(leadId));
    if (!lead) { toast('Dossier introuvable dans les données chargées. Utilisez Actualiser puis réessayez.'); return; }
    const fileCount = (lead.face_photo_path ? 1 : 0) + (Array.isArray(lead.attachment_paths) ? lead.attachment_paths.length : 0);
    const snapshot = lead.product_snapshot && typeof lead.product_snapshot === 'object' ? lead.product_snapshot : {};
    const fields = [
      ['Référence', lead.lead_number], ['Type de dossier', lead.lead_type === 'loi' ? 'Lettre d’intention d’achat' : 'Proposition de partenariat'],
      ['Date de réception', lead.created_at ? new Date(lead.created_at).toLocaleString('fr-FR') : '—'],
      ['Dernière mise à jour', lead.updated_at ? new Date(lead.updated_at).toLocaleString('fr-FR') : '—'],
      ['Statut', lead.status], ['Nom du demandeur', lead.buyer_name], ['Entreprise / organisation', lead.buyer_company],
      ['E-mail', lead.buyer_email], ['Téléphone / WhatsApp', lead.buyer_phone], ['Pays', lead.buyer_country],
      ['N° d’immatriculation', lead.company_registration], ['Produit', lead.product_name || snapshot.name],
      ['Catégorie', snapshot.category], ['Marché du produit', snapshot.country], ['Quantité demandée', lead.quantity],
      ['Destination de livraison', lead.destination], ['Incoterm', lead.incoterm], ['Budget / prix cible', lead.target_price],
      ['Délai souhaité', lead.timeline], ['Type de partenariat', lead.partnership_type], ['Site web', lead.website],
      ['Identité déclarée confirmée', lead.identity_confirmed ? 'Oui' : 'Non'],
      ['Consentement au traitement', lead.privacy_consent ? 'Oui' : 'Non'], ['Nombre de pièces jointes', String(fileCount)]
    ].filter(([,value]) => value !== null && value !== undefined && String(value).trim() !== '');
    const rows = fields.map(([label,value]) => `<div class="v54-lead-detail-item"><small>${esc(label)}</small><b>${esc(String(value))}</b></div>`).join('');
    const message = lead.message ? `<div class="v54-lead-detail-message"><small>Précisions / message du demandeur</small><p>${esc(lead.message)}</p></div>` : '';
    const attribution = lead.attribution && typeof lead.attribution === 'object' ? Object.entries(lead.attribution).filter(([,v]) => v).map(([k,v]) => `<div class="v54-lead-detail-item"><small>Attribution · ${esc(k)}</small><b>${esc(String(v))}</b></div>`).join('') : '';
    const files = fileCount ? `<button class="btn btn-outline btn-small" type="button" data-v54-lead-files="${esc(lead.id)}">Consulter les pièces jointes (${fileCount})</button>` : '<span class="small muted">Aucune pièce jointe transmise.</span>';
    const print = `<button class="btn btn-orange btn-small" type="button" data-v54-lead-print="${esc(lead.id)}">Imprimer la lettre / proposition</button>`;
    const status = `<label class="v54-lead-status-control"><span>Statut du traitement</span><select data-v54-lead-status="${esc(lead.id)}">${[['new','Nouveau'],['under_review','En examen'],['accepted','Accepté'],['rejected','Refusé'],['closed','Clôturé']].map(([v,l])=>`<option value="${v}" ${lead.status===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
    const body = `<div class="v54-lead-detail-section"><h4>Identité et coordonnées</h4><div class="v54-lead-detail-grid">${rows}</div></div>${message}${attribution ? `<div class="v54-lead-detail-section"><h4>Source de la demande</h4><div class="v54-lead-detail-grid">${attribution}</div></div>` : ''}<div class="v54-lead-detail-actions">${print}${files}</div>${status}`;
    showLeadAdminModal('Dossier commercial · ' + esc(lead.lead_number), body);
  }

  function printStoredLead(leadId) {
    const lead = leads.find(x => String(x.id) === String(leadId));
    if (!lead) { toast('Dossier introuvable.'); return; }
    const values = {
      buyer_name: lead.buyer_name, buyer_company: lead.buyer_company, buyer_email: lead.buyer_email,
      buyer_phone: lead.buyer_phone, buyer_country: lead.buyer_country, company_registration: lead.company_registration,
      quantity: lead.quantity, destination: lead.destination, incoterm: lead.incoterm, target_price: lead.target_price,
      timeline: lead.timeline, partnership_type: lead.partnership_type, website: lead.website, message: lead.message,
      attachment_count: (lead.face_photo_path ? 1 : 0) + (Array.isArray(lead.attachment_paths) ? lead.attachment_paths.length : 0)
    };
    const product = { name: lead.product_name || lead.product_snapshot?.name || '' };
    const html = printableLetter(lead, product, values);
    const popup = window.open('', '_blank');
    if (!popup) { toast('Autorisez les fenêtres pop-up pour imprimer le document.'); return; }
    popup.document.open(); popup.document.write(html); popup.document.close();
  }

  async function openLeadFiles(leadId) {
    const db = getDb();
    if (!db || !platformAdmin) { toast('Accès administrateur requis pour consulter les pièces privées.'); return; }
    const lead = leads.find(x => String(x.id) === String(leadId));
    if (!lead) { toast('Dossier introuvable.'); return; }
    const paths = [];
    if (lead.face_photo_path) paths.push({ path: lead.face_photo_path, label: 'Photo du visage', mime: 'Image' });
    (Array.isArray(lead.attachment_paths) ? lead.attachment_paths : []).forEach(x => { if (x.path) paths.push({ path: x.path, label: x.name || 'Pièce justificative', mime: x.mime_type || 'Document', size: x.size }); });
    const links = [];
    for (const item of paths) {
      const { data, error } = await db.storage.from('eqm-v54-private-media').createSignedUrl(item.path, 300);
      if (!error && data?.signedUrl) links.push(`<div class="v54-private-file"><div><b>${esc(item.label)}</b><small>${esc(item.mime)}${item.size ? ' · ' + (Number(item.size)/1024/1024).toFixed(2) + ' Mo' : ''}</small></div><a class="btn btn-outline btn-small" target="_blank" rel="noopener" href="${esc(data.signedUrl)}">Ouvrir (5 min)</a></div>`);
      else links.push(`<div class="v54-private-file"><div><b>${esc(item.label)}</b><small>Fichier non accessible actuellement. Vérifiez les droits Storage.</small></div></div>`);
    }
    showLeadAdminModal('Pièces jointes privées · ' + esc(lead.lead_number), links.join('') || '<p>Aucun fichier transmis.</p>');
  }

  function handleClick(e) {
    const adLink = e.target.closest('[data-v54-static-ad-click]');
    if (adLink) { recordAdEvent(adLink.getAttribute('data-v54-static-ad-click'), 'click'); return; }
    const copySitemap = e.target.closest('[data-v54-copy-sitemap]');
    if (copySitemap) { navigator.clipboard?.writeText(`${location.origin}/sitemap.xml`).then(()=>toast('Adresse du sitemap copiée.')).catch(()=>toast('Copiez manuellement l’adresse affichée.')); return; }
    const detailButton = e.target.closest('[data-v54-lead-details]');
    if (detailButton) { openLeadDetails(detailButton.dataset.v54LeadDetails); return; }
    const fileButton = e.target.closest('[data-v54-lead-files]');
    if (fileButton) { openLeadFiles(fileButton.dataset.v54LeadFiles); return; }
    const printButton = e.target.closest('[data-v54-lead-print]');
    if (printButton) { printStoredLead(printButton.dataset.v54LeadPrint); return; }
    const target = e.target.closest('[data-v54-theme-reset],[data-v54-refresh],[data-v54-export-research],[data-v54-print-research]');
    if (!target) return;
    if (target.hasAttribute('data-v54-theme-reset')) {
      theme = { ...DEFAULT_THEME }; localStorage.setItem(localThemeKey, JSON.stringify(theme)); applyTheme(); if (typeof window.render === 'function') window.render(); toast('Palette EQUIPMALL restaurée.');
    } else if (target.hasAttribute('data-v54-refresh')) loadAdminData(true);
    else if (target.hasAttribute('data-v54-export-research')) downloadAggregateCsv();
    else if (target.hasAttribute('data-v54-print-research')) printResearchReport();
  }

  const previousHeader = window.header;
  if (typeof previousHeader === 'function') {
    window.header = function () {
      let html = previousHeader();
      if (!html.includes('data-v54-partnership-nav')) html = html.replace('<span class="nav-spacer"></span>', '<a class="nav-link" data-v54-partnership-nav href="#/partnership" data-route="partnership">Partenariats</a><span class="nav-spacer"></span>');
      return html;
    };
  }

  const previousRenderPage = window.renderPage;
  if (typeof previousRenderPage === 'function') {
    window.renderPage = function () {
      if (typeof state !== 'undefined' && state.route === 'partnership') return partnershipPage();
      let html = previousRenderPage();
      if (typeof state !== 'undefined' && state.route === 'home') {
        html = html.replace(/<section class="hero">[\s\S]*?<\/section>/, carouselHtml());
        html = html.replace('<div class="trust-strip">', `${staticCampaignsHtml('home_banner')}${partnershipCard()}${staticCampaignsHtml('partner_spotlight')}<div class="trust-strip">`);
      }
      if (typeof state !== 'undefined' && state.route === 'catalog' && html.includes('<div class="product-grid">')) html = html.replace('<div class="product-grid">', `${staticCampaignsHtml('catalog_banner')}<div class="product-grid">`);
      if (typeof state !== 'undefined' && state.route === 'admin') html = html.replace('</main>', `${adminPanelsHtml()}</main>`);
      return html;
    };
  }

  const previousRender = window.render;
  if (typeof previousRender === 'function') {
    window.render = function () {
      previousRender();
      applyTheme();
      if (typeof state !== 'undefined' && state.route === 'home') startCarousel();
      trackStaticCampaigns();
      const nav = document.querySelector('.nav-inner'); if (nav && window.innerWidth <= 850) nav.scrollLeft = 0;
      if (typeof state !== 'undefined' && state.route === 'admin' && platformAdmin && !adminLoadDone) loadAdminData(false);
    };
  }

  // Keep the existing LOI action, but route it through the secure, countable V5.4 workflow.
  window.eqmLOIModal = loiModal;

  document.addEventListener('submit', handleSubmit, true);
  document.addEventListener('input', handleInput, true);
  document.addEventListener('change', handleChange, true);
  document.addEventListener('click', handleClick, true);

  // Product Photo Studio: normalize catalog product photos without AI, without upscaling, and without changing the subject.
  if (typeof window.eqmOptimizeImage === 'function') {
    window.eqmOptimizeImage = async function (file) {
      if (!file || !file.type?.startsWith('image/') || !('createImageBitmap' in window)) return file;
      const bitmap = await createImageBitmap(file);
      const side = 1200, padding = 82, inner = side - padding * 2;
      const scale = Math.min(inner / bitmap.width, inner / bitmap.height, 1);
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas'); canvas.width = side; canvas.height = side;
      const ctx = canvas.getContext('2d', { alpha:false });
      ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0,0,side,side);
      ctx.drawImage(bitmap, Math.round((side-w)/2), Math.round((side-h)/2), w, h);
      bitmap.close?.();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .9));
      if (!blob) return file;
      const baseName = (typeof eqmSlug === 'function' ? eqmSlug(file.name.replace(/\.[^.]+$/, '')) : 'equipmall-produit') || 'equipmall-produit';
      return new File([blob], `${baseName}.webp`, { type:'image/webp', lastModified:Date.now() });
    };
    try { eqmOptimizeImage = window.eqmOptimizeImage; } catch (_) {}
  }

  // The original product editor already optimizes images to WebP; add a camera capture control and a live preview.
  const patchProductForm = () => {
    if (typeof window.eqmAdminProductForm !== 'function') return;
    const original = window.eqmAdminProductForm;
    if (original.__v54Patched) return;
    const patched = function (product) {
      let html = original(product);
      html = html.replace('name="imageFile" type="file" accept="image/png,image/jpeg,image/webp"', 'name="imageFile" type="file" accept="image/png,image/jpeg,image/webp" capture="environment"');
      html = html.replace('</form>', '<div class="v54-product-preview" data-v54-product-preview></div></form>');
      return html;
    };
    patched.__v54Patched = true;
    window.eqmAdminProductForm = patched;
  };
  patchProductForm();

  // Load shared brand settings and public campaigns, then determine administrative access.
  loadLocalTheme(); applyTheme();
  (async function bootV54() {
    await loadSessionAndRole();
    await loadPublicSettingsAndAds();
    if (typeof window.render === 'function') window.render();
  })();
  if (getDb()) {
    try { getDb().auth.onAuthStateChange(async () => { await loadSessionAndRole(); adminLoadDone = false; if (typeof window.render === 'function') window.render(); }); } catch (_) {}
  }

})();
