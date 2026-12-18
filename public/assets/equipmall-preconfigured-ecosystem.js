/* EQUIPMALL — Écosystème Pro Prêt-à-l'emploi (Pubs, Taxonomie à Icônes, Boutiques & Abonnements, Dons, Partenaires) */
(() => {
  'use strict';
  const STORE_KEY = 'eqm_preconf_ecosystem_v2';
  const SHOP_KEY = 'eqm_seller_shops_v1';

  const DIV_TR = {
    fr: { EQUIPMENT: 'Équipements & Machines', MATERIALS: 'Matériaux & Fournitures', 'GLOBAL TRADE': 'Commerce International & Import', INTELLIGENCE: 'Services Pro, IA & B2G' },
    en: { EQUIPMENT: 'Equipment & Machinery', MATERIALS: 'Materials & Supplies', 'GLOBAL TRADE': 'Global Trade & Import', INTELLIGENCE: 'Intelligence, Tech & B2G' },
    pt: { EQUIPMENT: 'Equipamentos e Máquinas', MATERIALS: 'Materiais e Suprimentos', 'GLOBAL TRADE': 'Comércio Global', INTELLIGENCE: 'Inteligência & B2G' },
    es: { EQUIPMENT: 'Equipos y Maquinaria', MATERIALS: 'Materiales y Suministros', 'GLOBAL TRADE': 'Comercio Global', INTELLIGENCE: 'Inteligencia y B2G' },
    ar: { EQUIPMENT: 'المعدات والآلات', MATERIALS: 'المواد والتوريدات', 'GLOBAL TRADE': 'التجارة الدولية', INTELLIGENCE: 'الخدمات الذكية والمناقصات' }
  };
  const getDivTitle = code => (DIV_TR[(typeof state !== 'undefined' && state.lang) || 'fr'] || DIV_TR.fr)[code] || code;
  const DIVISIONS_UI = [
    { icon: '⚙️', name: 'EQUIPMENT', label: 'Machines, BTP, Énergie, Agro', sectors: ['🏗️ Construction & BTP', '🏭 Industrie & Fabrication', '⚡ Énergie & Solaire', '🚜 Agriculture & Agro'] },
    { icon: '🧱', name: 'MATERIALS', label: 'Maison, Santé, Outillage', sectors: ['🏠 Maison & Mobilier', '🧪 Santé & Laboratoires', '🔧 Outillage & Quincaillerie'] },
    { icon: '🌍', name: 'GLOBAL TRADE', label: 'Sourcing usine, Fret & Transit', sectors: ['🚚 Transport & Logistique', '📦 Fret & Dédouanement', '🤝 Négoce International'] },
    { icon: '🧠', name: 'INTELLIGENCE', label: 'Tech, Conseil & Appels d’offres', sectors: ['💻 Bureau & Informatique', '🏛️ Marchés Publics B2G', '📊 Conseil & Études'] }
  ];

  const PLANS_FEATURES = {
    Starter: { price: 'Gratuit', modules: ['Boutique vitrine personnalisée', 'Jusqu’à 20 produits/services', 'Contact WhatsApp direct'] },
    Pro: { price: '25 000 XOF/mois', modules: ['Catalogue illimité', 'Badge Vendeur Vérifié', 'Gestion Devis & RFQ', 'Statistiques vues & clics'] },
    Business: { price: '75 000 XOF/mois', modules: ['Tout Pro + Campagnes Ads (CPC/CPM)', 'Sourcing Global Trade', 'Import CSV en masse', 'Diffusion Multi-pays (10 marchés)'] },
    'Enterprise B2G': { price: 'Sur devis', modules: ['Tout Business + Appels d’offres B2G', 'Certificats SHA-256', 'Multi-utilisateurs & API', 'Gestionnaire dédié'] }
  };

  const DEFAULTS = {
    ads: [
      { id: 'ad1', format: 'Display', billing: 'CPM', img: 'assets/hero-industrial.webp', title: 'Équipements Solaires & Groupes Électrogènes Pro', desc: 'Livraison rapide Togo, Mali, Bénin, Côte d’Ivoire · Garantie constructeur', cta: 'Explorer les offres', route: 'catalog', badge: 'Display · CPM', bg: 'linear-gradient(135deg,#1e1b4b,#6d28d9)' },
      { id: 'ad2', format: 'SEA', billing: 'CPC', img: 'assets/products/port.webp', title: 'Approvisionnement Direct Usine & Fret International', desc: 'Cotation FOB / CIF / DDP sous 48h avec contrôle qualité', cta: 'Demander une cotation', route: 'global-trade', badge: 'Annonce SEA · CPC', bg: 'linear-gradient(135deg,#312e81,#4f46e5)' },
      { id: 'ad3', format: 'Vidéo / Native', billing: 'CPA', img: 'assets/hero-industrial.webp', title: 'Portail Entreprises, Institutions & Marchés Publics', desc: 'Créez votre boutique vérifiée ou publiez vos appels d’offres B2G', cta: 'Ouvrir mon espace', route: 'seller', badge: 'Sponsorisé · CPA', bg: 'linear-gradient(135deg,#064e3b,#059669)' }
    ],
    donations: [
      { id: 'don1', title: 'Équipement Solaire pour Centres de Santé Ruraux', target: 15000000, raised: 9450000, org: 'Fondation Horizon Santé' },
      { id: 'don2', title: 'Kits Informatiques pour Écoles Techniques', target: 8000000, raised: 5200000, org: 'Programme Éducation & Avenir' }
    ],
    partners: [
      { id: 'pt1', name: 'HORIZONXPERT', role: 'Opérateur Écosystème', code: 'HX', color: '#6d28d9' },
      { id: 'pt2', name: 'SEFA Global', role: 'Partenaire Mali', code: 'SG', color: '#059669' },
      { id: 'pt3', name: 'Afreximbank', role: 'Commerce Africain', code: 'AF', color: '#1e3a8a' },
      { id: 'pt4', name: 'EXIMBANK', role: 'Financement Export', code: 'EX', color: '#0f766e' },
      { id: 'pt5', name: 'World Bank', role: 'Développement B2G', code: 'WB', color: '#0284c7' },
      { id: 'pt6', name: 'PNUD / UNDP', role: 'Programmes Solidaires', code: 'UN', color: '#2563eb' },
      { id: 'pt7', name: 'Alibaba B2B', role: 'Sourcing Référence', code: 'AL', color: '#ea580c' },
      { id: 'pt8', name: 'Amazon Global', role: 'Standard Retail', code: 'AZ', color: '#111827' },
      { id: 'pt9', name: 'FedaPay UMOA', role: 'Paiements Certifiés', code: 'FP', color: '#4f46e5' }
    ],
    marketplaceItems: [
      { id: 'mk-svc-1', space: 'services', icon: '🔧', sector: 'Énergie & Solaire', title: 'Installation & Maintenance Groupes Électrogènes', sub: 'Lomé · Intervention 24h', price: 'Sur devis' },
      { id: 'mk-job-1', space: 'jobs', icon: '👷', sector: 'Industrie & Fabrication', title: 'Technicien Froid & Climatisation Industrielle', sub: 'Togo / Mali · CDI', price: 'Temps plein' },
      { id: 'mk-dig-1', space: 'digital', icon: '📘', sector: 'Marchés Publics B2G', title: 'Pack Modèles Appels d’Offres & Cahiers Techniques', sub: 'Téléchargement immédiat', price: '25 000 XOF' },
      { id: 'mk-cmp-1', space: 'companies', icon: '🏢', sector: 'Négoce International', title: 'SEFA Global Services SARL', sub: 'Bamako, Mali · Fournisseur Vérifié', price: 'Vérifié' }
    ]
  };

  const loadEco = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE_KEY) || '{}') }; } catch { return structuredClone(DEFAULTS); } };
  const saveEco = d => { localStorage.setItem(STORE_KEY, JSON.stringify(d)); window.EQM_ECO_DATA = d; };
  const loadShop = () => { try { return JSON.parse(localStorage.getItem(SHOP_KEY) || '{"name":"Ma Boutique EQUIPMALL","country":"Togo","sector":"Énergie & Solaire","plan":"Pro","items":[]}'); } catch { return { name: 'Ma Boutique EQUIPMALL', country: 'Togo', sector: 'Énergie & Solaire', plan: 'Pro', items: [] }; } };
  const saveShop = s => localStorage.setItem(SHOP_KEY, JSON.stringify(s));

  window.EQM_ECO_DATA = loadEco();
  window.EQM_SAVE_ECO = saveEco;

  function syncSearchArrays() {
    const items = loadEco().marketplaceItems || [];
    window.servicesList = items.filter(x => x.space === 'services').map(x => ({ id: x.id, name: x.title, cat: `${x.sector} · ${x.sub}`, price: x.price }));
    window.jobsList = items.filter(x => x.space === 'jobs').map(x => ({ id: x.id, title: x.title, company: x.sub, type: x.price }));
    window.digitalList = items.filter(x => x.space === 'digital').map(x => ({ id: x.id, title: x.title, cat: x.sub, price: 25000 }));
    window.suppliersList = items.filter(x => x.space === 'companies').map(x => ({ id: x.id, name: x.title, country: x.sub }));
  }
  syncSearchArrays();

  let slideIdx = 0;
  function renderPortalBlocks() {
    const main = document.querySelector('main.page .wrap, main.page');
    if (!main) return;
    const curPage = typeof state !== 'undefined' ? (state.page || 'home') : 'home';
    const isHome = !location.pathname.includes('/admin') && curPage === 'home';
    const data = loadEco();

    // 1. Carrousel Publicitaire
    if (isHome && !document.getElementById('eqm-ads-carousel') && data.ads.length) {
      const car = document.createElement('section');
      car.id = 'eqm-ads-carousel'; car.className = 'eqm-car-wrap';
      const draw = () => {
        const a = data.ads[slideIdx % data.ads.length];
        car.innerHTML = `<div class="eqm-car-slide" style="background:${a.bg}">
          <div class="eqm-car-top"><span class="eqm-ad-badge">${a.badge}</span><div class="eqm-car-nav"><button type="button" data-car-prev>‹</button><button type="button" data-car-next>›</button></div></div>
          <div><h3>${a.title}</h3><p>${a.desc}</p><div class="eqm-car-foot" style="margin-top:10px"><button type="button" class="btn btn-white" data-route="${a.route}">${a.cta}</button><small>${slideIdx % data.ads.length + 1} / ${data.ads.length}</small></div></div><div class="eqm-car-media"><img src="${a.img || 'assets/hero-industrial.webp'}" alt="${a.title}"></div>
        </div>`;
      };
      draw();
      car.addEventListener('click', e => {
        if (e.target.closest('[data-car-prev]')) { slideIdx = (slideIdx - 1 + data.ads.length) % data.ads.length; draw(); }
        if (e.target.closest('[data-car-next]')) { slideIdx = (slideIdx + 1) % data.ads.length; draw(); }
      });
      main.prepend(car);
    }

    // 2. Divisions & Secteurs avec Icônes distinctifs (Produits + Services)
    if (isHome && !document.getElementById('eqm-grouped-tree')) {
      const tree = document.createElement('section');
      tree.id = 'eqm-grouped-tree'; tree.className = 'eqm-hub-section';
      tree.innerHTML = `<h2>Explorer par Division & Secteur</h2>
        <div class="eqm-tree-grid">${DIVISIONS_UI.map(d => `<div class="eqm-tree-card">
          <button type="button" class="eqm-div-head" data-go-div="${d.name}"><span>${d.icon}</span> <div><b>${getDivTitle(d.name)}</b><small>${d.label}</small></div></button>
          <div class="eqm-tree-chips">${d.sectors.map(s => `<button type="button" class="eqm-tree-chip" data-go-sec="${s.replace(/^[^\s]+\s/, '')}">${s}</button>`).join('')}</div>
        </div>`).join('')}</div>`;
      tree.addEventListener('click', e => {
        const dBtn = e.target.closest('[data-go-div]');
        const sBtn = e.target.closest('[data-go-sec]');
        if (dBtn && window.EQM_R2_FILTER) { window.EQM_R2_FILTER.division = dBtn.dataset.goDiv; if (typeof go === 'function') go('catalog'); }
        if (sBtn && window.EQM_R2_FILTER) { window.EQM_R2_FILTER.q = sBtn.dataset.goSec; if (typeof go === 'function') go('catalog'); }
      });
      main.appendChild(tree);
    }

    // 3. Espace Boutique Vendeur & Modules par Abonnement (sur seller / marketplace / plans / dashboard)
    const showShopBuilder = ['seller', 'marketplace', 'marketplace-products', 'plans', 'dashboard', 'business'].includes(curPage);
    if (showShopBuilder && !document.getElementById('eqm-seller-studio')) {
      const studio = document.createElement('section');
      studio.id = 'eqm-seller-studio'; studio.className = 'eqm-hub-section';
      const drawStudio = () => {
        const sh = loadShop();
        const plan = PLANS_FEATURES[sh.plan] || PLANS_FEATURES.Pro;
        studio.innerHTML = `<h2>Ma Boutique Pro & Modules d’Abonnement</h2>
          <div class="eqm-shop-grid">
            <form id="eqm-shop-form" class="eqm-shop-box">
              <b>Paramètres de votre Boutique</b>
              <input name="name" value="${sh.name}" placeholder="Nom de votre boutique" required>
              <select name="plan">${Object.entries(PLANS_FEATURES).map(([k, v]) => `<option value="${k}" ${sh.plan === k ? 'selected' : ''}>Abonnement ${k} (${v.price})</option>`).join('')}</select>
              <button type="submit" class="btn btn-orange btn-small">Enregistrer ma boutique</button>
              <div class="eqm-plan-mods"><b>Modules actifs (${sh.plan}) :</b><ul>${plan.modules.map(m => `<li>✓ ${m}</li>`).join('')}</ul></div>
            </form>
            <form id="eqm-shop-item-form" class="eqm-shop-box">
              <b>Ajouter un Produit / Service à ma Boutique (${sh.items.length})</b>
              <input name="title" placeholder="Nom du produit ou service" required>
              <input name="price" type="number" placeholder="Prix en XOF (0 = Sur devis)">
              <select name="kind"><option value="Produit">Produit</option><option value="Service">Service</option></select>
              <button type="submit" class="btn btn-orange btn-small">Publier dans ma boutique</button>
              ${sh.items.length ? `<div class="eqm-shop-list">${sh.items.map((it, idx) => `<div class="eqm-admin-row"><span>[${it.kind}] ${it.title} · ${it.price ? it.price + ' XOF' : 'Devis'}</span><button type="button" data-del-shop-item="${idx}">✕</button></div>`).join('')}</div>` : ''}
            </form>
          </div>`;
      };
      drawStudio();
      studio.addEventListener('submit', e => {
        e.preventDefault();
        const sh = loadShop();
        if (e.target.id === 'eqm-shop-form') {
          sh.name = e.target.name.value; sh.plan = e.target.plan.value;
          saveShop(sh); drawStudio();
        }
        if (e.target.id === 'eqm-shop-item-form') {
          sh.items.unshift({ title: e.target.title.value, price: Number(e.target.price.value || 0), kind: e.target.kind.value });
          saveShop(sh); drawStudio();
        }
      });
      studio.addEventListener('click', e => {
        const del = e.target.closest('[data-del-shop-item]');
        if (del) { const sh = loadShop(); sh.items.splice(Number(del.dataset.delShopItem), 1); saveShop(sh); drawStudio(); }
      });
      main.prepend(studio);
    }

    
    if (isHome && !document.getElementById('eqm-all-ad-formats')) {
      const adSec = document.createElement('section');
      adSec.id = 'eqm-all-ad-formats'; adSec.className = 'eqm-hub-section';
      adSec.innerHTML = `<h2>Espaces Publicitaires & Spots Sponsorisés (Display · Vidéo · Native · SEA · Affiliation)</h2>
        <div class="eqm-sea-banner"><span><b style="background:#eab308;color:#fff;padding:2px 7px;border-radius:6px;font-size:.7rem;margin-right:6px">Annonce SEA · CPC</b> <b>Groupes Électrogènes & Solaire B2B</b> — Devis immédiat Togo & Mali</span><button type="button" class="btn btn-orange btn-small" data-route="ads">Créer une pub</button></div>
        <div class="eqm-ads-showcase">
          <div class="eqm-ad-box"><small style="color:#6d28d9;font-weight:700">🎥 Publicité Vidéo · CPM</small><img src="assets/products/port.webp" style="width:100%;height:110px;object-fit:cover;border-radius:8px"><b>Spot Logistique & Import Direct Usine</b><button type="button" class="btn btn-outline btn-small" data-route="global-trade">Voir le spot</button></div>
          <div class="eqm-ad-box"><small style="color:#059669;font-weight:700">📰 Publicité Native · Sponsorisé</small><img src="assets/hero-industrial.webp" style="width:100%;height:110px;object-fit:cover;border-radius:8px"><b>Guide d’achat : Équiper une PME ou un chantier</b><button type="button" class="btn btn-outline btn-small" data-route="media">Lire l’article</button></div>
          <div class="eqm-ad-box"><small style="color:#4f46e5;font-weight:700">🎯 Retargeting & Affiliation · CPA</small><p style="font-size:.78rem;color:#475569;margin:0">Recommandations basées sur vos visites + commissions partenaires.</p><button type="button" class="btn btn-orange btn-small" id="eqm-demo-interstitial">Aperçu Pop-up / Interstitiel</button></div>
        </div>`;
      adSec.addEventListener('click', e => {
        if (e.target.id === 'eqm-demo-interstitial') {
          const m = document.createElement('div'); m.className = 'eqm-detail-backdrop';
          m.innerHTML = `<div class="eqm-detail-modal" style="max-width:420px;text-align:center"><small style="color:#6d28d9;font-weight:800">INTERSTITIEL SPONSORISÉ</small><h3>Offre Spéciale Import & Stock Local</h3><img src="assets/hero-industrial.webp" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin:8px 0"><p style="font-size:.85rem">Profitez des tarifs directs fournisseurs sur EQUIPMALL.</p><div style="display:flex;gap:8px;justify-content:center"><button type="button" class="btn btn-orange" data-route="catalog" onclick="this.closest('.eqm-detail-backdrop').remove()">Voir le catalogue</button><button type="button" class="btn btn-outline" onclick="this.closest('.eqm-detail-backdrop').remove()">Fermer</button></div></div>`;
          document.body.appendChild(m);
        }
      });
      main.appendChild(adSec);
    }

    // 4. Dons & Partenaires (Titres grand public)
    if (isHome && !document.getElementById('eqm-donations-partners')) {
      const sec = document.createElement('section');
      sec.id = 'eqm-donations-partners';
      sec.innerHTML = `
        ${data.donations.length ? `<div class="eqm-hub-section"><h2>Programmes Solidaires & Financement Participatif</h2>
          <div class="eqm-hub-grid">${data.donations.map(d => {
            const pct = Math.min(100, Math.round((d.raised / d.target) * 100));
            return `<div class="eqm-don-card"><b>${d.title}</b><small>${d.org}</small><div class="eqm-don-bar"><span style="width:${pct}%"></span></div><small><b>${new Intl.NumberFormat('fr-FR').format(d.raised)}</b> / ${new Intl.NumberFormat('fr-FR').format(d.target)} XOF (${pct}%)</small><button type="button" class="btn btn-orange btn-small" data-route="rfq">Contribuer</button></div>`;
          }).join('')}</div></div>` : ''}
        ${data.partners.length ? `<div class="eqm-hub-section"><h2>Nos Partenaires & Réseaux Agréés</h2>
          <div class="eqm-marquee-wrap"><div class="eqm-marquee-track">${[...data.partners, ...data.partners].map(pt => `<div class="eqm-logo-card"><span class="eqm-logo-badge" style="background:${pt.color || '#6d28d9'}">${pt.code || pt.name.slice(0,2)}</span><div><b>${pt.name}</b><br><small style="color:#64748b">${pt.role}</small></div></div>`).join('')}</div></div></div>` : ''}`;
      main.appendChild(sec);
    }

    // 5. Panneau Admin pour modifier / supprimer tous les pré-configurés
    if (location.pathname.includes('/admin') && !document.getElementById('eqm-admin-preconf-panel')) {
      const box = document.createElement('section');
      box.id = 'eqm-admin-preconf-panel'; box.className = 'eqm-hub-section';
      const drawAdmin = () => {
        const d = loadEco();
        box.innerHTML = `<h2>Administration des Modules Pré-configurés (Pubs, Dons, Partenaires, Marketplaces)</h2>
          <div class="eqm-admin-eco-grid">
            <div><b>Publicités (${d.ads.length})</b>${d.ads.map((a, i) => `<div class="eqm-admin-row"><span>${a.format}: ${a.title}</span><button type="button" data-del-eco="ads:${i}">Supprimer</button></div>`).join('')}</div>
            <div><b>Campagnes Solidaires (${d.donations.length})</b>${d.donations.map((x, i) => `<div class="eqm-admin-row"><span>${x.title}</span><button type="button" data-del-eco="donations:${i}">Supprimer</button></div>`).join('')}</div>
            <div><b>Partenaires (${d.partners.length})</b>${d.partners.map((x, i) => `<div class="eqm-admin-row"><span>${x.name}</span><button type="button" data-del-eco="partners:${i}">Supprimer</button></div>`).join('')}</div>
            <div><b>Offres Marketplaces (${d.marketplaceItems.length})</b>${d.marketplaceItems.map((x, i) => `<div class="eqm-admin-row"><span>${x.icon || ''} [${x.space}] ${x.title}</span><button type="button" data-del-eco="marketplaceItems:${i}">Supprimer</button></div>`).join('')}</div>
          </div>
          <button type="button" class="btn btn-outline btn-small" id="eqm-reset-eco" style="margin-top:10px">Réinitialiser les pré-configurés par défaut</button>`;
      };
      drawAdmin();
      box.addEventListener('click', e => {
        const del = e.target.closest('[data-del-eco]');
        if (del) { const [k, idx] = del.dataset.delEco.split(':'); const d = loadEco(); d[k].splice(Number(idx), 1); saveEco(d); syncSearchArrays(); drawAdmin(); }
        if (e.target.id === 'eqm-reset-eco') { localStorage.removeItem(STORE_KEY); syncSearchArrays(); drawAdmin(); }
      });
      main.appendChild(box);
    }
  }
  setInterval(renderPortalBlocks, 900);
})();
