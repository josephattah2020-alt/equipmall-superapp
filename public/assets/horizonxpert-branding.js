/* EQUIPMALL V5.4.5 — HorizonXpert identity, partners, support and parent ecosystem */
(function(){
  if(window.__EQM_HORIZONXPERT_BRAND__) return;
  window.__EQM_HORIZONXPERT_BRAND__ = true;

  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeHttps = (v='') => {
    try { const u = new URL(String(v).trim()); return u.protocol === 'https:' ? u.href : ''; }
    catch(_) { return ''; }
  };
  const safePartnerImage = (v='') => {
    const raw=String(v||'').trim();
    if(/^\/?assets\/partners\/[a-z0-9._/-]+$/i.test(raw)) return raw.startsWith('/')?raw:'/'+raw;
    return safeHttps(raw);
  };
  let partners=[];
  let ecosystemUrl='';

  function parentLink(label='Découvrir l’écosystème HorizonXpert'){
    if(ecosystemUrl) return `<a class="btn btn-outline" href="${esc(ecosystemUrl)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
    return `<a class="btn btn-outline" href="#/horizonxpert" data-route="horizonxpert">${esc(label)} · bientôt</a>`;
  }

  function partnerSection(){
    const valid=(partners||[]).filter(p=>p && String(p.name||'').trim() && safePartnerImage(p.logo));
    let body='';
    if(valid.length){
      const one=items=>items.map(p=>{
        const logo=safePartnerImage(p.logo), url=safeHttps(p.url);
        const inner=`<span class="hx-partner-item">${logo?`<img src="${esc(logo)}" alt="${esc(p.name)}" loading="lazy">`:''}<span>${esc(p.name)}</span></span>`;
        return url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.name)}">${inner}</a>`:inner;
      }).join('');
      const cards=one(valid);
      body=`<div class="hx-marquee" aria-label="Logos des partenaires"><div class="hx-partner-track ${valid.length>1?'is-moving':''}">${cards}${valid.length>1?cards:''}</div></div>`;
    } else {
      body=`<div class="hx-partner-empty">Espace réservé aux logos des entreprises, institutions et organisations partenaires.<br>Les identités visuelles seront publiées après confirmation du partenariat et autorisation d’utilisation.</div>`;
    }
    return `<section class="section hx-partners" aria-labelledby="hx-partners-title"><div class="section-head"><div><h2 id="hx-partners-title">Entreprises, institutions et organisations partenaires</h2><p>Un espace de visibilité dédié aux partenaires confirmés d’EQUIPMALL et de HORIZONXPERT.</p></div></div>${body}</section>`;
  }

  function supportBanner(){
    return `<section class="hx-support-banner"><div><span class="eyebrow">SOUTIEN AU PROJET</span><h2>Contribuez au développement d’EQUIPMALL</h2><p>Votre soutien peut accompagner la construction de l’infrastructure numérique, la sécurisation de la plateforme, l’intégration de partenaires et l’ouverture progressive de nouveaux marchés.</p></div><a class="btn btn-orange" href="#/support" data-route="support">Découvrir comment soutenir le projet ${typeof ico==='function'?ico('arrow',14):'→'}</a></section>`;
  }

  function parentBanner(){
    return `<section class="hx-parent-banner"><div><h3>HORIZONXPERT · Écosystème numérique</h3><p>EQUIPMALL est l’un des pôles d’activité de HORIZONXPERT. Le portail numérique global de l’entreprise sera présenté ici lors de son lancement.</p></div><div>${parentLink('Portail HorizonXpert')}</div></section>`;
  }

  function supportPage(){
    return `<main class="page"><div class="wrap">
      <div class="page-title"><div class="crumb"><a href="#/home" data-route="home">Accueil</a> / Soutenir le projet</div><h1>Soutenir le développement d’EQUIPMALL</h1><p>Accompagner une infrastructure numérique conçue pour faciliter le commerce, l’approvisionnement et les services professionnels en Afrique et sur les marchés internationaux.</p></div>
      <section class="hx-page-hero"><span class="eyebrow">HORIZONXPERT · EQUIPMALL</span><h1>Construire une plateforme utile, fiable et ouverte aux entreprises.</h1><p>Les contributions volontaires, partenariats de soutien et opérations de sponsoring peuvent aider à financer les prochaines étapes du projet, dans un cadre transparent et documenté.</p><a class="btn btn-orange" href="#/contact" data-route="contact">Demander les modalités de contribution</a></section>
      <div class="section-head"><div><h2>À quoi le soutien sera consacré</h2><p>Les priorités de développement envisagées pour les prochaines étapes.</p></div></div>
      <div class="hx-support-grid">
        <article class="hx-support-card"><div class="hx-number">01</div><h3>Infrastructure & sécurité</h3><p>Hébergement, sauvegardes, sécurité des comptes, protection des dossiers commerciaux et continuité du service.</p></article>
        <article class="hx-support-card"><div class="hx-number">02</div><h3>Développement numérique</h3><p>Amélioration des fonctionnalités, intégration des paiements autorisés, outils de gestion et automatisation.</p></article>
        <article class="hx-support-card"><div class="hx-number">03</div><h3>Partenaires & fournisseurs</h3><p>Vérification, référencement, accompagnement des vendeurs et intégration des organisations partenaires.</p></article>
        <article class="hx-support-card"><div class="hx-number">04</div><h3>Déploiement des marchés</h3><p>Adaptation aux pays, langues, devises, logistique et besoins des entreprises utilisatrices.</p></article>
      </div>
      <div class="hx-info-note"><b>Transparence et sécurité :</b> la collecte et le paiement en ligne ne sont pas encore activés sur cette page. Avant toute collecte effective, HORIZONXPERT devra confirmer l’entité bénéficiaire, le cadre juridique applicable, les coordonnées de paiement, les règles de gestion des fonds et les modalités de justificatif. Aucune déduction fiscale n’est promise.</div>
      <div class="module-panel"><h3>Vous souhaitez soutenir le projet ?</h3><p class="small muted">Contactez l’équipe pour recevoir les informations sur les formes de soutien possibles : contribution volontaire, partenariat, sponsoring ou appui technique.</p><div class="flex" style="gap:10px;flex-wrap:wrap"><a class="btn btn-orange" href="#/contact" data-route="contact">Contacter HORIZONXPERT</a><a class="btn btn-green" href="#" data-hx-support-whatsapp>WhatsApp</a><a class="btn btn-outline" href="#/home" data-route="home">Retour à EQUIPMALL</a></div></div>
    </div></main>`;
  }

  function parentPage(){
    const access=ecosystemUrl
      ? `<a class="btn btn-orange" href="${esc(ecosystemUrl)}" target="_blank" rel="noopener noreferrer">Accéder à l’écosystème numérique ↗</a>`
      : `<span class="pill orange">Portail en préparation</span>`;
    return `<main class="page"><div class="wrap">
      <div class="page-title"><div class="crumb"><a href="#/home" data-route="home">Accueil</a> / HORIZONXPERT</div><h1>HORIZONXPERT — Solutions multisectorielles</h1><p>La maison mère et le futur point d’entrée numérique de ses différentes activités et plateformes.</p></div>
      <div class="hx-parent-logo-card"><img src="/assets/horizonxpert-logo.png" alt="Logo officiel HorizonXpert — Solutions Multisectorielles"></div>
      <div class="hx-page-hero"><span class="eyebrow">MAISON MÈRE · ÉCOSYSTÈME MULTISECTORIEL</span><h1>Un ensemble d’activités reliées par une même vision.</h1><p>HORIZONXPERT porte le développement d’initiatives commerciales, technologiques et de services. Son écosystème numérique global sera construit progressivement. EQUIPMALL en constituera l’un des pôles spécialisés dans le commerce, les équipements, les matériaux, le sourcing et les services professionnels.</p>${access}</div>
      <div class="hx-parent-modules">
        <article><h3>EQUIPMALL</h3><p>Marketplace, commerce professionnel, sourcing, logistique et services associés.</p><a class="text-link" href="#/home" data-route="home">Accéder à EQUIPMALL →</a></article>
        <article><h3>Activités multisectorielles</h3><p>Les autres divisions, projets et services de HORIZONXPERT seront présentés dans le portail global.</p></article>
        <article><h3>Services numériques</h3><p>Des outils transversaux destinés à connecter les activités, les partenaires et les utilisateurs.</p></article>
      </div>
      <div class="section-head"><div><h2>Architecture économique d’EQUIPMALL</h2><p>Un modèle diversifié, qui ne repose pas uniquement sur les ventes directes.</p></div></div>
      <div class="hx-revenue-grid">
        <article>Commissions sur les ventes</article><article>Abonnements des vendeurs</article>
        <article>Publicité et visibilité sponsorisée</article><article>Intermédiation commerciale internationale</article>
        <article>Services professionnels</article><article>Sourcing et logistique</article>
        <article>Frais de services de paiement, lorsque autorisés</article><article>Rapports et études commerciales agrégés</article>
      </div>
      <div class="hx-info-note">Le portail global HORIZONXPERT est en préparation. Son adresse officielle sera activée ici dès que le domaine et le site institutionnel seront publiés.</div>
      <a class="btn btn-outline" href="#/home" data-route="home">Retour au marketplace EQUIPMALL</a>
    </div></main>`;
  }

  const previousRenderPage=window.renderPage;
  if(typeof previousRenderPage==='function'){
    window.renderPage=function(){
      if(state.route==='support') return supportPage();
      if(state.route==='horizonxpert') return parentPage();
      let html=previousRenderPage();
      if(state.route==='home' && html.includes('</main>')){
        html=html.replace('</main>',`${partnerSection()}${supportBanner()}${parentBanner()}</main>`);
      }
      return html;
    };
  }

  const previousHeader=window.header;
  if(typeof previousHeader==='function'){
    window.header=function(){
      let html=previousHeader();
      html=html.replace('<b>HORIZONXPERT</b> &nbsp;|&nbsp; EQUIPMALL · Écosystème professionnel, commerce & croissance','EQUIPMALL · Plateforme conçue et exploitée par <b>HORIZONXPERT</b>');
      return html;
    };
  }

  const previousFooter=window.footer;
  if(typeof previousFooter==='function'){
    window.footer=function(){
      let html=previousFooter();
      html=html.replace(/EQUIPMALL V5\.4\.1/g,'EQUIPMALL V5.4.5');
      const extra=`<div class="hx-footer-extra">
        <div class="hx-footer-parent"><img src="/assets/horizonxpert-logo.png" alt="HorizonXpert — Solutions Multisectorielles"><div class="hx-footer-parent-copy"><strong>HORIZONXPERT</strong><span>EQUIPMALL est une plateforme conçue, développée et exploitée par HORIZONXPERT, qui en est propriétaire.</span></div></div>
        <div class="hx-footer-links"><a href="#/support" data-route="support">Soutenir le développement</a><a href="#/horizonxpert" data-route="horizonxpert">Écosystème HorizonXpert</a><a href="#/about" data-route="about">À propos</a></div>
      </div>`;
      html=html.replace('<div class="footer-bottom">',extra+'<div class="footer-bottom">');
      return html;
    };
  }

  function applyMetaAndLogo(){
    document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content','#071C69'));
    const icon=document.querySelector('link[rel="icon"]');
    if(icon){icon.href='/assets/favicon.svg?v=79';icon.type='image/svg+xml';}
    const headerLogo=document.querySelector('.main-header .brand img');
    if(headerLogo){headerLogo.src='/assets/logo.svg?v=79';headerLogo.alt='EQUIPMALL — une plateforme HorizonXpert';}
    const footerLogo=document.querySelector('.footer-brand .brand img');
    if(footerLogo){footerLogo.src='/assets/logo-light.svg?v=79';footerLogo.alt='EQUIPMALL — une plateforme HorizonXpert';}
    if(state.route==='support') document.title='Soutenir EQUIPMALL | HORIZONXPERT';
    if(state.route==='horizonxpert') document.title='HORIZONXPERT — Solutions Multisectorielles';
  }

  const previousRender=window.render;
  if(typeof previousRender==='function'){
    window.render=function(){
      previousRender();
      applyMetaAndLogo();
    };
  }

  document.addEventListener('click',function(e){
    const btn=e.target.closest('[data-hx-support-whatsapp]');
    if(!btn) return;
    e.preventDefault();
    const phone=(typeof eqmSite!=='undefined'&&eqmSite.whatsapp&&eqmSite.whatsapp[0])||'+22892366789';
    const message='Bonjour HORIZONXPERT, je souhaite recevoir les modalités pour soutenir le développement du projet EQUIPMALL.';
    const url=typeof eqmWhatsAppUrl==='function'?eqmWhatsAppUrl(phone,message):'https://wa.me/22892366789';
    window.open(url,'_blank','noopener');
  });

  Promise.all([
    fetch('/assets/partners.json',{cache:'no-store'}).then(r=>r.ok?r.json():{partners:[]}).catch(()=>({partners:[]})),
    fetch('/assets/horizonxpert-links.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}))
  ]).then(([p,l])=>{
    partners=Array.isArray(p.partners)?p.partners:[];
    ecosystemUrl=safeHttps(l.ecosystemUrl||'');
    if(typeof window.render==='function') window.render();
  });

  if(typeof window.render==='function') window.render();
})();