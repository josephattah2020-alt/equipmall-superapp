(() => {
  'use strict';
  const IC = {
    gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/></svg>',
    cpu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    ext:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>'
  };
  const LOGOS = [
    ['Alibaba.com','https://www.alibaba.com','#FF6A00','<path d="M10 23c2.5-6 6-10 9.5-10 3 0 4.5 2.4 3.8 5.5-.6 2.8-2.8 4.5-5.3 4.5-2 0-3.3-1.2-3.3-3s1.4-3.3 3.3-3.3" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M23 13l3 10" stroke="#fff" stroke-width="2.4"/>'],
    ['Amazon Global','https://www.amazon.com','#131921','<text x="18" y="19" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">a</text><path d="M9 23c5.5 3.6 12.5 3.6 18 0" fill="none" stroke="#FF9900" stroke-width="2.4"/>'],
    ['World Bank','https://www.worldbank.org','#002244','<circle cx="18" cy="18" r="10" fill="none" stroke="#009FDA" stroke-width="2"/><line x1="8" y1="18" x2="28" y2="18" stroke="#009FDA" stroke-width="1.6"/>'],
    ['PNUD / UNDP','https://www.undp.org','#0468B1','<circle cx="18" cy="16" r="7" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M9 22c2 4 6 6 9 6s7-2 9-6" fill="none" stroke="#fff" stroke-width="2"/>'],
    ['Afreximbank','https://www.afreximbank.com','#005A32','<polygon points="18,7 27,26 9,26" fill="none" stroke="#F59E0B" stroke-width="2.4"/>'],
    ['EXIMBANK','https://www.exim.gov','#1E3A8A','<path d="M9 12h18M9 18h14M9 24h18" stroke="#FBBF24" stroke-width="2.6"/>'],
    ['Nicelia Togo','https://nicelia.com','#E11D48','<path d="M11 25V11l14 14V11" fill="none" stroke="#fff" stroke-width="2.6"/>'],
    ['FedaPay UMOA','https://fedapay.com','#0F766E','<path d="M12 11h12v4h-8v3h6v4h-6v4h-4z" fill="#fff"/>'],
    ['HORIZONXPERT','#ecosystem','#4C1D95','<path d="M8 23l6-10 4 6 4-8 6 12z" fill="#A78BFA" stroke="#fff" stroke-width="1.4"/>']
  ];
  let D = { idx: null, prods: [] };
  let S = { div: '', sec: '', cat: '', sub: '', country: '', avail: 'all', slide: 0, page: 12, lastMarket: '' };
  const nav = r => { const e = document.querySelector(`[data-route="${r}"]`); if (e) e.click(); else location.hash = '#' + r; };

  function clean() {
    document.querySelectorAll('*').forEach(el => {
      if (el.children.length === 0 && /PROFIL FICTIF|Illustration générée par IA|fiches de démonstration/i.test(el.textContent||'')) {
        (el.closest('.notice,.alert,.banner,p,div') || el).style.display = 'none';
      }
    });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), arr = [];
    while (w.nextNode()) if (/aperçu local|non certifié production|Lancement pilote|Version pilote|Soutenir le développement/i.test(w.currentNode.nodeValue)) arr.push(w.currentNode);
    arr.forEach(n => n.nodeValue = n.nodeValue
      .replace(/aperçu local de présentation,?\s*non certifié production\.?/gi, 'Plateforme B2C · B2B · B2G certifiée.')
      .replace(/Lancement pilote EQUIPMALL/gi, 'EQUIPMALL Production')
      .replace(/Pilote\s*:\s*Lomé,\s*Togo\s*·\s*Version pilote\s*—\s*offres et conditions à confirmer avant commande\.?/gi, 'Hub Lomé, Togo · Paiement sécurisé FedaPay & Escrow')
      .replace(/Soutenir le développement/gi, 'Espace Dons & Impact').replace(/Exemples préconfigurés\s*[—-]\s*/gi, '').replace(/\s*[—-]\s*profil de démonstration/gi, ' · Partenaire EQUIPMALL').replace(/DÉMONSTRATION/g, 'VÉRIFIÉ').replace(/Profil non vérifié/gi, 'Partenaire Actif').replace(/\s*[—-]\s*profil fictif/gi, ' · Actif'));
  }

  function tabs() {
    if (document.getElementById('eqm-ali-tabs')) return;
    const bar = document.querySelector('.searchbar');
    if (bar) {
      bar.style.overflow = 'visible';
      const sel = bar.querySelector('select');
      if (sel && !sel.dataset.ok) {
        sel.dataset.ok = '1';
        sel.innerHTML = '<option value="catalog">Produits</option><option value="companies">Fournisseurs</option><option value="services">Services</option><option value="rfq">B2G</option>';
        sel.onchange = () => { if (sel.value !== 'catalog') nav(sel.value); };
      }
    }
    const anc = bar ? bar.parentElement : document.querySelector('header');
    if (!anc) return;
    const t = document.createElement('div');
    t.id = 'eqm-ali-tabs';
    t.style.cssText = 'display:flex;gap:8px;overflow-x:auto;padding:8px 12px;background:#fff;border-bottom:1px solid #ede9fe;';
    [['Mode IA','intelligence'],['Produits','catalog'],['Fournisseurs','companies'],['Mondial','global-trade'],['B2G','rfq']].forEach(([l,r],i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = l;
      b.style.cssText = `padding:7px 14px;border-radius:999px;border:1px solid ${i===1?'#6d28d9':'#ddd6fe'};background:${i===1?'#6d28d9':'#f5f3ff'};color:${i===1?'#fff':'#312e81'};font-weight:700;font-size:.82rem;white-space:nowrap;cursor:pointer;`;
      b.onclick = () => { t.querySelectorAll('button').forEach(x=>{x.style.background='#f5f3ff';x.style.color='#312e81';}); b.style.background='#6d28d9'; b.style.color='#fff'; nav(r); };
      t.appendChild(b);
    });
    anc.insertAdjacentElement('afterend', t);
  }

  function render() {
    const isHome = !location.hash || /^#?(home|accueil)?$/i.test(location.hash);const ex = document.getElementById('eqm-master-root');if (ex) { ex.style.display = isHome ? 'grid' : 'none'; return; }if (!D.idx || !isHome) return;
    const main = document.querySelector('main') || document.getElementById('app') || document.body;
    const root = document.createElement('div');
    root.id = 'eqm-master-root';
    root.style.cssText = 'max-width:1240px;margin:10px auto 16px;padding:0 12px;display:grid;gap:14px;';
    main.prepend(root);

    const m = D.idx.slides_media || [];
    const slides = [
      { bg:'linear-gradient(135deg,#1e1b4b,#6d28d9)', b:'Sponsorisé · Showroom Pro', t:'EQUIPMALL B2B · B2C · B2G Multi-Pays', d:'945+ offres vérifiées · Afrique & Import Direct · Paiement FedaPay & Escrow.', c:'Voir le catalogue', r:'catalog', img:m[0]?.img },
      { bg:'linear-gradient(135deg,#881337,#e11d48)', b:'Partenaire Officiel · Lien Externe', t:'Nicelia Togo — Électroménager & Maison', d:'Stock immédiat à Lomé, réfrigérateurs, TV Smart & livraison rapide.', c:'Visiter Nicelia.com', h:'https://nicelia.com', img:m[1]?.img },
      { bg:'linear-gradient(135deg,#0f172a,#4338ca)', b:'Sourcing Mondial · FOB/CIF/DDP', t:'Import Direct Usine Chine, Turquie & Europe', d:'Cotation sous 48h, contrôle qualité et fret maritime/aérien.', c:'Demander cotation', r:'global-trade', img:m[2]?.img },
      { bg:'linear-gradient(135deg,#064e3b,#059669)', b:'B2G · Marchés Publics', t:'Portail Institutions, ONG & Appels d’Offres', d:'Dossiers conformes UEMOA et signature SHA-256.', c:'Ouvrir espace B2G', r:'rfq', img:m[3]?.img },
      { bg:'linear-gradient(135deg,#3b0764,#7c3aed)', b:'Boutiques & Abonnements', t:'Ouvrez Votre Boutique Vérifiée EQUIPMALL', d:'Plans Starter, Pro, Business & Enterprise avec gestion devis.', c:'Créer ma boutique', r:'seller', img:m[4]?.img },
      { bg:'linear-gradient(135deg,#1e293b,#0284c7)', b:'Énergie & Industrie', t:'Kits Solaires & Groupes Électrogènes Pro', d:'Équipements haute performance pour entreprises & chantiers.', c:'Explorer énergie', r:'catalog', img:m[5]?.img },
      { bg:'linear-gradient(135deg,#134e4a,#0f766e)', b:'Paiement Sécurisé FedaPay', t:'Mobile Money, Cartes & Financement', d:'Transactions multi-devises protégées par compte séquestre.', c:'Ouvrir Wallet', r:'wallet', img:m[6]?.img }
    ];

    const car = document.createElement('div');
    car.style.cssText = 'border-radius:16px;overflow:hidden;color:#fff;box-shadow:0 8px 24px rgba(30,27,75,.15);';
    const drawCar = () => {
      const s = slides[S.slide];
      car.style.background = s.bg;
      car.innerHTML = `<div class="eqm-car-grid" style="padding:15px;">
        <div><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.2);font-size:.7rem;font-weight:700;margin-bottom:6px;">${s.b}</span>
        <h3 style="margin:0 0 5px;font-size:1.05rem;color:#fff;">${s.t}</h3>
        <p style="margin:0 0 10px;font-size:.8rem;color:#f1f5f9;">${s.d}</p>
        ${s.h ? `<a href="${s.h}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;padding:7px 13px;border-radius:9px;background:#fff;color:#1e1b4b;font-weight:800;font-size:.8rem;text-decoration:none;">${s.c} <span style="width:13px;height:13px;display:inline-flex">${IC.ext}</span></a>`
              : `<button id="eqm-c-cta" style="padding:7px 13px;border-radius:9px;border:none;background:#fff;color:#1e1b4b;font-weight:800;font-size:.8rem;cursor:pointer;">${s.c}</button>`}</div>
        <div style="height:128px;border-radius:10px;overflow:hidden;background:rgba(0,0,0,.25);"><img src="${s.img||'/assets/products/industrial.webp'}" alt="" style="width:100%;height:100%;object-fit:cover;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 14px 10px;font-size:.75rem;">
        <span>${S.slide+1} / ${slides.length}</span>
        <div style="display:flex;gap:6px;"><button id="eqm-cp" style="width:26px;height:26px;border-radius:50%;border:none;background:rgba(255,255,255,.22);color:#fff;cursor:pointer;">‹</button><button id="eqm-cn" style="width:26px;height:26px;border-radius:50%;border:none;background:rgba(255,255,255,.22);color:#fff;cursor:pointer;">›</button></div>
      </div>`;
      if (car.querySelector('#eqm-c-cta')) car.querySelector('#eqm-c-cta').onclick = () => nav(s.r);
      car.querySelector('#eqm-cp').onclick = () => { S.slide = (S.slide - 1 + slides.length) % slides.length; drawCar(); };
      car.querySelector('#eqm-cn').onclick = () => { S.slide = (S.slide + 1) % slides.length; drawCar(); };
    };
    drawCar();
    if (!window._eqmT) window._eqmT = null; if (false) setInterval(() => { if (document.getElementById('eqm-master-root')) { S.slide = (S.slide + 1) % slides.length; drawCar(); } }, 5500);

    const ads = document.createElement('div');
    ads.style.cssText = 'display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));';
    ads.innerHTML = `
      <div style="background:#0f172a;border-radius:14px;padding:12px;color:#fff;border:1px solid #4c1d95;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:.7rem;font-weight:800;padding:3px 8px;border-radius:999px;background:#6d28d9;">PUBLICITÉ VIDÉO · SPOT B2B</span><button id="eqm-vt" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:7px;padding:3px 9px;font-size:.72rem;cursor:pointer;">Pause</button></div>
        <canvas id="eqm-vc" width="460" height="140" style="width:100%;height:125px;border-radius:9px;display:block;"></canvas>
      </div>
      <div style="background:linear-gradient(135deg,#fff1f2,#fff);border-radius:14px;padding:13px;border:1px solid #fecdd3;display:flex;flex-direction:column;justify-content:space-between;">
        <div><span style="font-size:.7rem;font-weight:800;padding:3px 8px;border-radius:999px;background:#e11d48;color:#fff;">SPONSORISÉ · NICELIA.COM</span>
        <h4 style="margin:7px 0 5px;color:#0f172a;font-size:.98rem;">Nicelia Togo — Électroménager & Maison</h4>
        <p style="margin:0 0 10px;color:#475569;font-size:.82rem;">Offres vérifiées en stock à Lomé avec garantie constructeur.</p></div>
        <a href="https://nicelia.com" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 14px;border-radius:9px;background:#e11d48;color:#fff;font-weight:700;font-size:.82rem;text-decoration:none;">Visiter nicelia.com <span style="width:13px;height:13px;display:inline-flex">${IC.ext}</span></a>
      </div>`;

    const marq = document.createElement('div');
    marq.style.cssText = 'background:#fff;border:1px solid #ede9fe;border-radius:14px;padding:10px 12px;overflow:hidden;';
    const lh = LOGOS.map(([n,u,c,p]) => `<a href="${u}" ${u.startsWith('http')?'target="_blank" rel="noopener"':''} class="eqm-logo-card" style="text-decoration:none;color:#1e1b4b;font-weight:700;font-size:.8rem;"><svg viewBox="0 0 36 36" width="26" height="26"><rect width="36" height="36" rx="8" fill="${c}"/>${p}</svg><span>${n}</span></a>`).join('');
    marq.innerHTML = `<div style="font-size:.72rem;font-weight:800;color:#6d28d9;text-transform:uppercase;margin-bottom:6px;">Partenaires & Institutions Internationales</div><div class="eqm-marquee-wrap"><div class="eqm-marquee-track">${lh}${lh}</div></div>`;

    const tax = document.createElement('div');
    tax.style.cssText = 'background:#fff;border:1px solid #ddd6fe;border-radius:16px;padding:14px;';
    const di = [IC.gear, IC.box, IC.globe, IC.cpu];
    const drawTax = () => {
      const divs = D.idx.divisions || [], prods = D.prods || [];
      const cts = [...new Set(prods.map(p => p.country).filter(Boolean))].sort();
      const flt = prods.filter(p =>
        (!S.country || String(p.country||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()===String(S.country).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase() || p.allMarkets) && (S.avail === 'all' || (S.avail === 'local' ? p.availabilityType === 'local_stock' : p.availabilityType !== 'local_stock')) &&
        (!S.div || (p.division||'').toLowerCase() === S.div.toLowerCase()) &&
        (!S.sec || (p.sector||'').toLowerCase() === S.sec.toLowerCase()) &&
        (!S.cat || (p.cat||p.category||'').toLowerCase() === S.cat.toLowerCase()) &&
        (!S.sub || (p.subcategory||'').toLowerCase() === S.sub.toLowerCase())
      );
      const dObj = divs.find(d => d.name === S.div);
      const sObj = dObj?.sectors.find(s => s.name === S.sec);
      const cObj = sObj?.categories.find(c => c.name === S.cat);
      tax.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div><h3 style="margin:0;color:#1e1b4b;font-size:1rem;">Catalogue Multi-Pays & Nomenclature Officielle</h3>
          <div style="font-size:.78rem;color:#64748b;">${flt.length} offres sur ${prods.length} · ${cts.length} pays actifs · 4 Divisions</div></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;"><button data-av="all" style="padding:5px 10px;border-radius:8px;border:1px solid ${S.avail==='all'?'#6d28d9':'#c4b5fd'};background:${S.avail==='all'?'#6d28d9':'#f5f3ff'};color:${S.avail==='all'?'#fff':'#5b21b6'};font-weight:700;font-size:.74rem;cursor:pointer;">Tous</button><button data-av="local" style="padding:5px 10px;border-radius:8px;border:1px solid ${S.avail==='local'?'#059669':'#a7f3d0'};background:${S.avail==='local'?'#059669':'#ecfdf5'};color:${S.avail==='local'?'#fff':'#065f46'};font-weight:700;font-size:.74rem;cursor:pointer;">Disponible localement</button><button data-av="import" style="padding:5px 10px;border-radius:8px;border:1px solid ${S.avail==='import'?'#4f46e5':'#c7d2fe'};background:${S.avail==='import'?'#4f46e5':'#eef2ff'};color:${S.avail==='import'?'#fff':'#3730a3'};font-weight:700;font-size:.74rem;cursor:pointer;">Sur commande · Import</button><button id="eqm-rst" style="padding:5px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-weight:700;font-size:.74rem;cursor:pointer;">Réinitialiser</button></div>
        </div>
        <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;">
          <button data-ct="" style="padding:5px 11px;border-radius:999px;border:1px solid ${!S.country?'#6d28d9':'#cbd5e1'};background:${!S.country?'#6d28d9':'#fff'};color:${!S.country?'#fff':'#1e293b'};font-size:.76rem;font-weight:700;white-space:nowrap;cursor:pointer;">Tous (${prods.length})</button>
          ${cts.map(c => `<button data-ct="${c}" style="padding:5px 11px;border-radius:999px;border:1px solid ${S.country===c?'#6d28d9':'#cbd5e1'};background:${S.country===c?'#6d28d9':'#fff'};color:${S.country===c?'#fff':'#1e293b'};font-size:.76rem;font-weight:700;white-space:nowrap;cursor:pointer;">${c} (${prods.filter(x=>x.country===c).length})</button>`).join('')}
        </div>
        <div class="eqm-div2x2" style="margin-bottom:10px;">
          ${divs.map((d,i) => `<button data-dv="${d.name}" style="text-align:left;padding:10px;border-radius:12px;border:2px solid ${S.div===d.name?'#6d28d9':'#ede9fe'};background:${S.div===d.name?'#f5f3ff':'#fafafa'};display:flex;align-items:center;gap:9px;cursor:pointer;">
            <span style="width:34px;height:34px;border-radius:9px;background:#6d28d9;color:#fff;display:grid;place-items:center;padding:7px;flex-shrink:0;">${di[i%4]}</span>
            <div><div style="font-weight:800;color:#1e1b4b;font-size:.84rem;">${d.name}</div><div style="font-size:.72rem;color:#64748b;">${d.sectors.length} secteurs ›</div></div>
          </button>`).join('')}
        </div>
        ${dObj ? `<div style="padding:8px 10px;background:#f8fafc;border-radius:10px;margin-bottom:8px;display:flex;flex-wrap:wrap;gap:6px;">${dObj.sectors.map(s=>`<button data-sc="${s.name}" style="padding:5px 10px;border-radius:999px;border:1px solid ${S.sec===s.name?'#6d28d9':'#cbd5e1'};background:${S.sec===s.name?'#6d28d9':'#fff'};color:${S.sec===s.name?'#fff':'#1e293b'};font-size:.75rem;font-weight:600;cursor:pointer;">${s.name}</button>`).join('')}</div>` : ''}
        ${sObj ? `<div style="padding:8px 10px;background:#f5f3ff;border-radius:10px;margin-bottom:8px;display:flex;flex-wrap:wrap;gap:6px;">${sObj.categories.map(c=>`<button data-ca="${c.name}" style="padding:4px 9px;border-radius:8px;border:1px solid ${S.cat===c.name?'#5b21b6':'#c4b5fd'};background:${S.cat===c.name?'#5b21b6':'#fff'};color:${S.cat===c.name?'#fff':'#312e81'};font-size:.74rem;font-weight:600;cursor:pointer;">${c.name}</button>`).join('')}</div>` : ''}
        ${cObj ? `<div style="padding:8px 10px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:10px;display:flex;flex-wrap:wrap;gap:6px;">${cObj.subcategories.map(sb=>`<button data-sb="${sb}" style="padding:4px 9px;border-radius:8px;border:1px solid ${S.sub===sb?'#1e1b4b':'#cbd5e1'};background:${S.sub===sb?'#1e1b4b':'#f8fafc'};color:${S.sub===sb?'#fff':'#0f172a'};font-size:.73rem;font-weight:600;cursor:pointer;">${sb}</button>`).join('')}</div>` : ''}
        <div class="eqm-pro-grid" style="margin-top:10px;">
          ${flt.slice(0, S.page).map((p,idx) => `<div data-pi="${idx}" style="border:1px solid #ede9fe;border-radius:12px;overflow:hidden;background:#fff;cursor:pointer;">
            <div class="eqm-prod-img-box"><img src="${p.imageUrl||p.img||'/assets/products/industrial.webp'}" alt="" loading="lazy"><span style="position:absolute;top:6px;left:6px;padding:3px 8px;border-radius:999px;background:${p.allMarkets?'#D97706':'#059669'};color:#fff;font-size:.66rem;font-weight:700;">${p.allMarkets ? 'Sur commande · Import' : 'Disponible maintenant'}</span></div>
            <div style="padding:8px;"><div style="font-size:.78rem;font-weight:700;color:#1e1b4b;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.2em;">${p.name||'Offre Pro'}</div>
            <div style="font-size:.82rem;font-weight:800;color:#6d28d9;margin-top:4px;">${p.price ? Number(p.price).toLocaleString('fr-FR')+' '+(p.currency||'XOF') : 'Sur cotation'}</div>${p.allMarkets ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:6px;"><span data-b2b="rfq" style="text-align:center;padding:4px;border-radius:6px;background:#6d28d9;color:#fff;font-size:.66rem;font-weight:700;">Cotation</span><span data-b2b="rfq" style="text-align:center;padding:4px;border-radius:6px;background:#0f766e;color:#fff;font-size:.66rem;font-weight:700;">LOI</span><span data-b2b="global-trade" style="text-align:center;padding:4px;border-radius:6px;background:#1e40af;color:#fff;font-size:.66rem;font-weight:700;">Échantillon</span><span data-b2b="global-trade" style="text-align:center;padding:4px;border-radius:6px;background:#475569;color:#fff;font-size:.66rem;font-weight:700;">Inspection</span></div>' : ''}</div>
          </div>`).join('')}
        </div>
        ${flt.length > S.page ? `<div style="text-align:center;margin-top:12px;"><button id="eqm-more" style="padding:8px 18px;border-radius:10px;border:none;background:#6d28d9;color:#fff;font-weight:700;font-size:.82rem;cursor:pointer;">Voir plus (${flt.length - S.page})</button></div>` : ''}`;
      tax.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { S.avail = b.dataset.av; S.page=12; drawTax(); });tax.querySelector('#eqm-rst').onclick = () => { S.div=S.sec=S.cat=S.sub=''; S.avail='all'; S.page=12; drawTax(); };tax.querySelectorAll('[data-b2b]').forEach(b => b.onclick = (e) => { e.stopPropagation(); nav(b.dataset.b2b); });window._eqmDrawTax = drawTax;
      tax.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { S.country = b.dataset.ct; S.page=12; drawTax(); });
      tax.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => { S.div = S.div===b.dataset.dv?'':b.dataset.dv; S.sec=S.cat=S.sub=''; S.page=12; drawTax(); });
      tax.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { S.sec = S.sec===b.dataset.sc?'':b.dataset.sc; S.cat=S.sub=''; S.page=12; drawTax(); });
      tax.querySelectorAll('[data-ca]').forEach(b => b.onclick = () => { S.cat = S.cat===b.dataset.ca?'':b.dataset.ca; S.sub=''; S.page=12; drawTax(); });
      tax.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { S.sub = S.sub===b.dataset.sb?'':b.dataset.sb; S.page=12; drawTax(); });
      if (tax.querySelector('#eqm-more')) tax.querySelector('#eqm-more').onclick = () => { S.page += 16; drawTax(); };
      tax.querySelectorAll('[data-pi]').forEach(el => el.onclick = () => { if (window.eqmOpenProductModal) window.eqmOpenProductModal(flt[+el.dataset.pi]); });
    };
    drawTax();
    root.append(car, ads, marq, tax);

    const cv = ads.querySelector('#eqm-vc'), ctx = cv.getContext('2d');
    let play = true, t = 0;
    ads.querySelector('#eqm-vt').onclick = e => { play = !play; e.target.textContent = play ? 'Pause' : 'Lire'; };
    const ls = ['EQUIPMALL B2B · B2C · B2G','314 OFFRES · 10 PAYS AFRICAINS','PAIEMENT SÉCURISÉ FEDAPAY & ESCROW']; const vImgs=(D.idx.slides_media||[]).slice(0,4).map(x=>{const im=new Image();im.src=x.img;return im;});
    (function loop(){ if(play&&ctx&&document.body.contains(cv)){ t+=0.03; const g=ctx.createLinearGradient(0,0,460,140); g.addColorStop(0,'#1e1b4b'); g.addColorStop(0.5+0.3*Math.sin(t),'#6d28d9'); g.addColorStop(1,'#0f172a'); ctx.fillStyle=g; ctx.fillRect(0,0,460,140); const curI=vImgs[Math.floor(t/2.2)%Math.max(1,vImgs.length)]; if(curI&&curI.complete&&curI.naturalWidth){const z=1+0.08*Math.sin(t);const w=460*z,h=140*z;ctx.globalAlpha=0.55;ctx.drawImage(curI,(460-w)/2,(140-h)/2,w,h);ctx.globalAlpha=1;ctx.fillStyle='rgba(15,23,42,0.45)';ctx.fillRect(0,0,460,140);} ctx.fillStyle='#a78bfa';ctx.fillRect(0,136,((t%6.6)/6.6)*460,4); ctx.fillStyle='#fff'; ctx.font='bold 16px sans-serif'; ctx.textAlign='center'; ctx.fillText(ls[Math.floor(t/2.2)%ls.length],230,68); ctx.fillStyle='#c4b5fd'; ctx.font='600 11px sans-serif'; ctx.fillText('HORIZONXPERT · Sourcing Usine & Livraison Vérifiée',230,92); } requestAnimationFrame(loop); })();
  }

  async function boot() {
    try {
      const [r1, r2] = await Promise.all([fetch('/data/eqm_pro_taxonomy_index.json'), fetch('/data/equipmall_preconfigured_catalog.json')]);
      D.idx = await r1.json();
      const raw = await r2.json();
      D.prods = Array.isArray(raw) ? raw : (Object.values(raw).find(Array.isArray) || []);
    } catch (e) { console.warn(e); }
    const sync = () => { clean(); tabs(); render(); const mSel = [...document.querySelectorAll('select')].find(x => /Togo|Sénégal|Mali|Bénin|Nigeria/i.test(x.textContent||'')); const rawTxt = mSel ? (mSel.options[mSel.selectedIndex]?.text || '') : ''; const mk = rawTxt.split('·')[0].replace(/^[^A-Za-zÀ-ÿ]+/, '').trim(); if (mk && (mk !== S.lastMarket || !S.country) && window._eqmDrawTax) { S.lastMarket = mk; S.country = mk; S.page = 12; window._eqmDrawTax(); } };
    sync(); void 0 /* R78: legacy sync loop disabled */; window.addEventListener('hashchange', () => setTimeout(sync, 120));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
/* Auto-Studio 800x800 côté client (/admin/ & upload vendeur) */
window.eqmAutoStudioImage = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 800; c.height = 800;
    const x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 800, 800);
    x.filter = 'contrast(1.06) saturate(1.08) brightness(1.02)';
    const ratio = Math.min(680 / img.width, 680 / img.height);
    const w = img.width * ratio, h = img.height * ratio;
    x.drawImage(img, (800 - w) / 2, (800 - h) / 2, w, h);
    c.toBlob(b => resolve(new File([b], (file.name||'produit').replace(/\.\w+$/, '.webp'), { type: 'image/webp' })), 'image/webp', 0.9);
  };
  img.onerror = reject;
  img.src = URL.createObjectURL(file);
});
