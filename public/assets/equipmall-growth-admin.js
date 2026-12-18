/* EQUIPMALL V5.3 CORE INTEGRATION — Super Admin, Social Publishing & Search Growth Center.
   This file extends the existing V5.0 interface. It does not replace the visual system. */
(function(){
'use strict';

const ROLE_LABELS={buyer:'Acheteur',seller:'Vendeur',editor:'Éditeur de contenu',admin:'Administrateur délégué',super_admin:'Super administrateur'};
const PROVIDERS=[
 {code:'facebook_page',label:'Facebook Page',group:'Meta',description:'Publications texte, liens et photos sur une Page autorisée.'},
 {code:'instagram_business',label:'Instagram Business',group:'Meta',description:'Publications photo et Reels via un compte professionnel lié à une Page.'},
 {code:'tiktok',label:'TikTok',group:'Vidéo',description:'Publication vidéo ; les applications non auditées restent limitées au privé.'},
 {code:'youtube',label:'YouTube',group:'Vidéo',description:'Téléversement de vidéos avec métadonnées et visibilité.'},
 {code:'google_business_profile',label:'Google Business Profile',group:'Google',description:'Actualités, événements et offres sur une fiche d’établissement autorisée.'}
];
const ENGINES=[
 {code:'google',name:'Google Search',url:'https://search.google.com/search-console',help:'Propriété de domaine, sitemap, indexation et performances.'},
 {code:'bing',name:'Bing & IndexNow',url:'https://www.bing.com/webmasters/about',help:'Bing Webmaster Tools et notifications IndexNow.'},
 {code:'yandex',name:'Yandex Search',url:'https://webmaster.yandex.com/',help:'Outils pour les marchés qui utilisent Yandex.'},
 {code:'baidu',name:'Baidu Search',url:'https://ziyuan.baidu.com/',help:'Plateforme webmaster pour le marché chinois.'},
 {code:'naver',name:'Naver Search Advisor',url:'https://searchadvisor.naver.com/',help:'Référencement pour le marché coréen.'},
 {code:'seznam',name:'Seznam',url:'https://search.seznam.cz/',help:'Moteur régional ; soumission selon ses outils disponibles.'}
];
let extraUsers=[],extraConnections=[],extraPosts=[],extraAudit=[],extraEngineProps=[],extraGoogleIntegrations=[],extraOrganizations=[],extraOrgMembers=[];
let extraCanPublishSocial=false,extraCanManageSeo=false,extraCanManageAds=false;
let extraGoogleAdsReport=[],extraGoogleAdsError='',extraGoogleAdsLoading=false;
let extraUserSearch='',extraUserPage=1,extraUserTotal=null;
let extraLoadAt=0,extraLoading=false,extraUserError='',extraDataError='';
const safe=(v)=>typeof eqmEscape==='function'?eqmEscape(v??''):String(v??'');
const marketCode=()=>({Togo:'TG',Mali:'ML','Sénégal':'SN','Côte d’Ivoire':'CI',Bénin:'BJ','Burkina Faso':'BF',Ghana:'GH',Nigeria:'NG',Cameroun:'CM',France:'FR',Chine:'CN',Turquie:'TR',Inde:'IN','États-Unis':'US',Allemagne:'DE',Espagne:'ES',Portugal:'PT','Royaume-Uni':'GB',Russie:'RU',Japon:'JP',Israël:'IL','Arabie saoudite':'SA',Brésil:'BR'}[state.market]||'TG');
const fmtDate=(v)=>v?new Date(v).toLocaleString(state.language||'fr',{dateStyle:'short',timeStyle:'short'}):'—';
const badge=(v)=>`<span class="pill ${v==='connected'||v==='published'||v==='active'?'green':v==='failed'||v==='suspended'?'red':'orange'}">${safe(v||'—')}</span>`;
const setNotice=(message)=>{if(typeof toast==='function')toast(message);else console.info(message);};

async function invokeAdmin(body){
  if(!eqmSupabase)throw new Error('Supabase n’est pas configuré.');
  const {data,error}=await eqmSupabase.functions.invoke('admin-user-management',{body});
  if(error)throw new Error(error.message||'Fonction admin-user-management indisponible.');
  if(data?.error)throw new Error(data.message||data.error);
  return data;
}

async function loadExtraAdminData(force=false){
  if(!eqmSupabase||!eqmAdminSession||!['super_admin','admin','editor'].includes(eqmAdminRole)||extraLoading)return;
  if(!force&&Date.now()-extraLoadAt<45000)return;
  extraLoading=true;extraLoadAt=Date.now();extraUserError='';extraDataError='';
  const jobs=[];
  extraCanPublishSocial=eqmAdminRole==='super_admin';extraCanManageSeo=eqmAdminRole==='super_admin';extraCanManageAds=eqmAdminRole==='super_admin';
  if(!extraCanPublishSocial||!extraCanManageSeo){
    const {data:scopes,error:scopeError}=await eqmSupabase.from('eqm_admin_scopes').select('capabilities').eq('user_id',eqmAdminSession.user.id).eq('active',true).eq('scope_level','global').eq('scope_code','*');
    if(scopeError)extraDataError=scopeError.message;
    extraCanPublishSocial=(scopes||[]).some(s=>(s.capabilities||[]).some(c=>['social.publish','content.publish','platform.manage'].includes(c)));
    extraCanManageSeo=(scopes||[]).some(s=>(s.capabilities||[]).some(c=>['seo.manage','platform.manage'].includes(c)));
    extraCanManageAds=(scopes||[]).some(s=>(s.capabilities||[]).some(c=>['ads.manage','platform.manage'].includes(c)));
  }
  if(eqmAdminRole==='super_admin')jobs.push((async()=>{try{const d=await invokeAdmin({action:'list',page:extraUserPage,perPage:100});extraUsers=d.users||[];extraUserTotal=d.total??null;}catch(e){extraUserError=e.message;}})());
  if(eqmAdminRole==='super_admin')jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_organizations').select('id,legal_name,display_name,country_code,verification_status').order('display_name').limit(300);if(error)throw error;extraOrganizations=data||[];})());
  if(eqmAdminRole==='super_admin')jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_organization_members').select('organization_id,user_id,member_role,membership_status,created_at').order('created_at',{ascending:false}).limit(500);if(error)throw error;extraOrgMembers=data||[];})());
  if(extraCanPublishSocial)jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_social_connections').select('*').order('provider_code').order('account_name');if(error)throw error;extraConnections=data||[];})());
  if(extraCanPublishSocial)jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_social_posts').select('*').order('created_at',{ascending:false}).limit(60);if(error)throw error;extraPosts=data||[];})());
  if(eqmAdminRole==='super_admin')jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_audit_logs').select('id,actor_user_id,action,resource_type,resource_id,created_at,after_data').order('created_at',{ascending:false}).limit(30);if(error)throw error;extraAudit=data||[];})());
  if(extraCanManageSeo)jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_search_engine_properties').select('*').order('engine_code');if(error)throw error;extraEngineProps=data||[];})());
  if(eqmAdminRole==='super_admin'||extraCanManageAds)jobs.push((async()=>{const {data,error}=await eqmSupabase.from('eqm_google_integrations').select('*').order('integration_code');if(error)throw error;extraGoogleIntegrations=data||[];})());
  const results=await Promise.allSettled(jobs);
  const failed=results.filter(x=>x.status==='rejected');if(failed.length)extraDataError=failed.map(x=>x.reason?.message||'Données non disponibles').join(' · ');
  extraLoading=false;
  if(state.route==='admin'&&typeof render==='function')render();
}

function renderAdminUsers(){
 if(eqmAdminRole!=='super_admin')return '';
 const filteredUsers=extraUsers.filter(u=>`${u.email||''} ${u.profile?.full_name||''} ${u.profile?.role||''}`.toLowerCase().includes(extraUserSearch.toLowerCase()));
 const rows=filteredUsers.map(u=>{
  const p=u.profile||{};const status=p.account_status||'active';const role=p.role||'buyer';
  return `<tr><td><b>${safe(p.full_name||'Utilisateur')}</b><small>${safe(u.email||'')}</small><small>${safe(u.id)}</small></td><td>${safe(ROLE_LABELS[role]||role)}</td><td>${badge(status)}</td><td>${fmtDate(u.created_at)}</td><td>${fmtDate(u.last_sign_in_at)}</td><td><form data-form="eqm-admin-user-role" class="eqm-inline-form"><input type="hidden" name="user_id" value="${safe(u.id)}"><select name="role">${Object.entries(ROLE_LABELS).map(([k,v])=>`<option value="${k}" ${k===role?'selected':''}>${safe(v)}</option>`).join('')}</select><button class="btn btn-outline btn-small" type="submit">Enregistrer</button></form><div class="eqm-row-actions"><button class="btn btn-small ${status==='suspended'?'btn-green':'btn-outline'}" data-action="eqm-admin-user-status" data-user-id="${safe(u.id)}" data-status="${status==='suspended'?'activate':'suspend'}">${status==='suspended'?'Réactiver':'Suspendre'}</button></div></td></tr>`;
 }).join('');
 return `<section class="section eqm-admin-extra" id="eqm-super-admin-users"><div class="section-head"><div><h2>SUPER ADMIN — gestion des comptes et des administrateurs</h2><p>Création par invitation, attribution des rôles, suspension, délégation et traçabilité.</p></div><button class="btn btn-outline btn-small" data-action="eqm-admin-refresh">Actualiser</button></div>
 <div class="notice">Le super-administrateur contrôle les rôles globaux. Les administrateurs délégués sont limités par leurs périmètres et capacités. Les propriétaires d’organisations gèrent séparément les membres de leur entreprise. Un compte ne peut pas se suspendre lui-même et le dernier super-administrateur est protégé.</div>
 ${extraUserError?`<div class="notice warning">Service de gestion des utilisateurs non disponible : ${safe(extraUserError)}. Déployez la fonction Supabase <code>admin-user-management</code>.</div>`:''}
 <div class="admin-grid mt-16"><div class="module-panel"><h3>Inviter un utilisateur</h3><form data-form="eqm-admin-user-invite" class="form-grid"><div class="field"><label>Nom complet</label><input name="full_name" required></div><div class="field"><label>Email professionnel</label><input name="email" type="email" required></div><div class="field"><label>Pays</label><input name="country" placeholder="Togo"></div><div class="field"><label>Rôle initial</label><select name="role">${Object.entries(ROLE_LABELS).map(([k,v])=>`<option value="${k}" ${k==='buyer'?'selected':''}>${safe(v)}</option>`).join('')}</select></div><div class="field full"><label class="eqm-check"><input type="checkbox" name="confirm_super_admin" value="true"> Je confirme explicitement si je crée un autre super-administrateur.</label></div><div class="field full"><button class="btn btn-orange" type="submit">Envoyer l’invitation</button></div></form><p class="small muted">L’utilisateur reçoit un lien d’invitation par email. Son compte reste inactif tant qu’il n’a pas terminé le parcours de confirmation Supabase.</p></div>
 <div class="module-panel"><h3>Hiérarchie des accès</h3><ul class="eqm-role-list"><li><b>Super administrateur</b><span>Gouvernance globale, comptes, rôles, intégrations, marchés, sécurité et journaux.</span></li><li><b>Administrateur délégué</b><span>Gestion limitée à un continent, une région ou un pays selon les capacités attribuées.</span></li><li><b>Éditeur</b><span>Contenus, catalogue et publication uniquement dans son périmètre autorisé.</span></li><li><b>Propriétaire / administrateur d’organisation</b><span>Gère les collaborateurs, acheteurs, vendeurs et permissions de sa propre entreprise.</span></li><li><b>Acheteur / vendeur / partenaire / affilié</b><span>Accède aux fonctions métier accordées à son compte et à son abonnement.</span></li></ul></div></div>
 <div class="module-panel mt-16"><div class="section-head"><div><h3>Comptes enregistrés — page ${extraUserPage}${extraUserTotal!==null?` / ${Math.max(1,Math.ceil(extraUserTotal/100))}`:''}</h3><p class="small muted">100 comptes par page ; filtre local par nom, email ou rôle.</p></div><input id="eqm-admin-user-search" placeholder="Rechercher un utilisateur…" value="${safe(extraUserSearch)}" style="max-width:250px"></div><div class="table-wrap"><table class="table" id="eqm-admin-users-table"><thead><tr><th>Utilisateur</th><th>Rôle</th><th>État</th><th>Créé</th><th>Dernière connexion</th><th>Actions</th></tr></thead><tbody>${rows||`<tr><td colspan="6">${extraLoading?'Chargement des comptes…':'Aucun compte chargé. Vérifiez la fonction serveur et la migration 003.'}</td></tr>`}</tbody></table></div><div class="eqm-row-actions"><button class="btn btn-small btn-outline" data-action="eqm-admin-users-page" data-page="prev" ${extraUserPage<=1?'disabled':''}>Précédent</button> <button class="btn btn-small btn-outline" data-action="eqm-admin-users-page" data-page="next" ${(extraUsers.length<100||(extraUserTotal!==null&&extraUserPage*100>=extraUserTotal))?'disabled':''}>Suivant</button></div></div>
 <div class="module-panel mt-16"><h3>Gestion des membres des organisations</h3><p class="small muted">Les rôles d’organisation sont indépendants du rôle global de plateforme. Un acheteur peut être acheteur dans une entreprise et gestionnaire dans une autre.</p><form data-form="eqm-org-member-assign" class="form-grid"><div class="field"><label>Organisation</label><select name="organization_id" required>${extraOrganizations.map(o=>`<option value="${safe(o.id)}">${safe(o.display_name)} · ${safe(o.country_code||'')}</option>`).join('')}</select></div><div class="field"><label>Utilisateur</label><select name="user_id" required>${extraUsers.map(u=>`<option value="${safe(u.id)}">${safe(u.email)} · ${safe(u.profile?.full_name||'')}</option>`).join('')}</select></div><div class="field"><label>Rôle dans l’organisation</label><select name="member_role">${['owner','org_admin','buyer','buyer_manager','purchaser','finance_manager','seller_manager','catalog_manager','sales_agent','advertiser','service_manager','analyst','support_agent','viewer'].map(r=>`<option value="${r}">${safe(r)}</option>`).join('')}</select></div><div class="field"><label>État du membre</label><select name="membership_status"><option value="active">Actif</option><option value="invited">Invité</option><option value="suspended">Suspendu</option><option value="left">A quitté</option></select></div><div class="field full"><button class="btn btn-orange" type="submit" ${extraOrganizations.length&&extraUsers.length?'':'disabled'}>Attribuer / mettre à jour le rôle</button></div></form><div class="table-wrap mt-16"><table class="table"><thead><tr><th>Organisation</th><th>Utilisateur</th><th>Rôle organisation</th><th>État</th><th>Depuis</th></tr></thead><tbody>${extraOrgMembers.map(m=>{const org=extraOrganizations.find(o=>o.id===m.organization_id);const user=extraUsers.find(u=>u.id===m.user_id);return `<tr><td>${safe(org?.display_name||m.organization_id)}<small>${safe(org?.country_code||'')}</small></td><td>${safe(user?.email||m.user_id)}<small>${safe(user?.profile?.full_name||'')}</small></td><td>${safe(m.member_role)}</td><td>${badge(m.membership_status)}</td><td>${fmtDate(m.created_at)}</td></tr>`;}).join('')||'<tr><td colspan="5">Aucune appartenance organisationnelle chargée.</td></tr>'}</tbody></table></div></div>
 <div class="module-panel mt-16"><h3>Journal des actions administratives</h3><div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Acteur</th><th>Action</th><th>Ressource</th><th>Détails</th></tr></thead><tbody>${extraAudit.map(a=>`<tr><td>${fmtDate(a.created_at)}</td><td><small>${safe(a.actor_user_id||'—')}</small></td><td>${safe(a.action)}</td><td>${safe(a.resource_type)} · ${safe(a.resource_id||'')}</td><td><small>${safe(JSON.stringify(a.after_data||{}).slice(0,180))}</small></td></tr>`).join('')||'<tr><td colspan="5">Aucune action récente ou journal non disponible.</td></tr>'}</tbody></table></div></div>
 </section>`;
}

function renderSocialStudio(){
 const isSuper=eqmAdminRole==='super_admin';
 if(!extraCanPublishSocial)return `<section class="section eqm-admin-extra" id="eqm-social-studio"><div class="section-head"><div><h2>EQUIPMALL SOCIAL & CONTENT STUDIO</h2><p>Calendrier éditorial et diffusion sur les comptes autorisés.</p></div></div><div class="notice warning">Votre profil n'a pas encore la capacité globale <code>social.publish</code>. Demandez au super-administrateur de vous attribuer cette permission dans EQUIPMALL CORE, avec une portée globale.</div></section>`;
 const connected=extraConnections.filter(c=>c.status==='connected');
 const connectionCards=PROVIDERS.map(p=>{const matches=connected.filter(c=>c.provider_code===p.code);return `<article class="service-card"><div class="flex space"><h3>${safe(p.label)}</h3>${badge(matches.length?'connected':'not_connected')}</div><p>${safe(p.description)}</p>${matches.length?matches.map(c=>`<div class="eqm-connection-row"><b>${safe(c.account_name)}</b><small>${safe(c.provider_account_id)}</small>${p.code==='google_business_profile'?`<form data-form="eqm-social-location" class="eqm-inline-form"><input type="hidden" name="connection_id" value="${safe(c.id)}"><input name="location_id" placeholder="locations/ID" value="${safe(c.metadata?.location_id||'')}" required><button class="btn btn-small btn-outline">Enregistrer le lieu</button></form>`:''}</div>`).join(''):'<p class="small muted">Aucun compte connecté.</p>'}</article>`;}).join('');
 const posts=extraPosts.map(p=>`<tr><td><b>${safe(p.title)}</b><small>${safe(p.caption||'').slice(0,120)}</small></td><td>${(p.channel_codes||[]).map(x=>safe(x.replaceAll('_',' '))).join(', ')}</td><td>${fmtDate(p.scheduled_at)}</td><td>${badge(p.status)}</td><td><button class="btn btn-small btn-orange" data-action="eqm-social-publish" data-post-id="${safe(p.id)}">Publier / relancer</button><button class="btn btn-small btn-outline" data-action="eqm-social-copy" data-post-id="${safe(p.id)}">Copier le texte</button></td></tr>`).join('');
 return `<section class="section eqm-admin-extra" id="eqm-social-studio"><div class="section-head"><div><h2>EQUIPMALL SOCIAL & CONTENT STUDIO</h2><p>Calendrier éditorial, création, adaptation et publication sur les comptes autorisés.</p></div><button class="btn btn-outline btn-small" data-action="eqm-social-refresh">Actualiser</button></div>
 <div class="notice">Les comptes sont reliés par OAuth. Aucun mot de passe ni jeton ne doit être saisi dans le site. Les publications programmées sont traitées par une fonction Netlify toutes les 5 minutes après configuration du service serveur. Toute publication reste soumise aux règles et validations du réseau concerné.</div>
 <div class="admin-grid mt-16"><div class="module-panel"><h3>Connecter les comptes officiels</h3><p class="small muted">Réservé au super-administrateur. Connectez uniquement les comptes EQUIPMALL ou les comptes pour lesquels vous avez une autorisation explicite.</p><div class="eqm-connect-actions"><button class="btn btn-outline" data-action="eqm-social-connect" data-provider="meta">Connecter Facebook + Instagram</button><button class="btn btn-outline" data-action="eqm-social-connect" data-provider="tiktok">Connecter TikTok</button><button class="btn btn-outline" data-action="eqm-social-connect" data-provider="google">Connecter YouTube + Google Business</button></div><p class="small muted">Les clés OAuth des applications Meta, TikTok et Google doivent être configurées dans les secrets Supabase. L’accès Google Business Profile doit être approuvé par Google.</p></div>
 <div class="module-panel"><h3>Règles de publication par réseau</h3><ul class="eqm-role-list"><li><b>Facebook</b><span>Publication sur Pages avec permissions et jeton de Page.</span></li><li><b>Instagram</b><span>Compte professionnel/créateur lié à une Page ; média obligatoire.</span></li><li><b>TikTok</b><span>Vidéo hébergée sur un domaine vérifié. Avant audit de l’application, la visibilité est privée.</span></li><li><b>YouTube</b><span>Vidéo HTTPS depuis le domaine vérifié ou le stockage EQUIPMALL ; quota et OAuth requis.</span></li><li><b>Google Business Profile</b><span>Actualités, événements et offres ; l’API ne crée pas de publications de produits.</span></li></ul></div></div>
 <div class="module-panel mt-16"><h3>Comptes reliés (${connected.length})</h3><div class="service-grid">${connectionCards||'<p>Aucun compte connecté.</p>'}</div></div>
 <div class="module-panel mt-16"><h3>Créer une publication ou programmer une campagne</h3><form data-form="eqm-social-compose" class="form-grid"><div class="field full"><label>Titre interne</label><input name="title" required placeholder="Ex. Mise en avant des équipements solaires"></div><div class="field full"><label>Texte de publication</label><textarea name="caption" rows="5" required placeholder="Rédigez le texte, les hashtags et l’appel à l’action."></textarea></div><div class="field"><label>Lien de destination</label><input name="link_url" type="url" placeholder="https://…"></div><div class="field"><label>URL publique du média</label><input name="media_url" type="url" placeholder="https://…"></div><div class="field"><label>Type de média</label><select name="media_type"><option value="none">Texte / lien</option><option value="image">Image</option><option value="video">Vidéo</option></select></div><div class="field"><label>Langue du contenu</label><select name="locale_code"><option value="fr">🇫🇷 Français</option><option value="en">🇬🇧 English</option><option value="es">🇪🇸 Español</option><option value="pt">🇵🇹 Português</option><option value="ru">🇷🇺 Русский</option><option value="ar">🇸🇦 العربية</option><option value="zh-CN">🇨🇳 简体中文</option><option value="de">🇩🇪 Deutsch</option><option value="tr">🇹🇷 Türkçe</option><option value="hi">🇮🇳 हिन्दी</option><option value="ja">🇯🇵 日本語</option><option value="he">🇮🇱 עברית</option></select></div><div class="field full"><label class="eqm-check"><input type="checkbox" name="utm_enabled" value="true" checked> Ajouter automatiquement les paramètres UTM pour mesurer les visites par réseau dans Google Analytics</label></div><div class="field full"><label>Canaux de diffusion</label><div class="eqm-channel-checks">${PROVIDERS.map(p=>`<label class="eqm-check"><input type="checkbox" name="channel_codes" value="${p.code}"> ${safe(p.label)} ${connected.some(c=>c.provider_code===p.code)?'<small>· connecté</small>':'<small>· à connecter</small>'}</label>`).join('')}</div></div><div class="field"><label>Date et heure de publication (heure locale du navigateur)</label><input name="scheduled_at" type="datetime-local"></div><div class="field"><label>Marché concerné</label><input name="market_code" value="${safe(marketCode())}" maxlength="2"></div><div class="field full"><button class="btn btn-orange" type="submit">Enregistrer / programmer</button></div></form><p class="small muted">Les liens médias doivent être publics en HTTPS. Pour TikTok et YouTube, le fichier doit être hébergé sur un domaine vérifié ou dans le stockage autorisé. Les formats et tailles restent soumis aux limites de chaque réseau.</p></div>
 <div class="module-panel mt-16"><h3>Calendrier et file de publication (${extraPosts.length})</h3><div class="table-wrap"><table class="table"><thead><tr><th>Publication</th><th>Canaux</th><th>Programmée</th><th>État</th><th>Actions</th></tr></thead><tbody>${posts||'<tr><td colspan="5">Aucune publication. Les brouillons apparaîtront ici.</td></tr>'}</tbody></table></div></div>
 </section>`;
}

function renderSearchCenter(){
 const values=eqmSite.searchEngineVerification||{};const props=new Map(extraEngineProps.map(p=>[p.engine_code,p]));
 const fields=[['google','Google Search Console','googleVerification'],['bing','Bing Webmaster Tools','bingVerification'],['yandex','Yandex Webmaster','yandexVerification'],['baidu','Baidu','baiduVerification'],['naver','Naver Search Advisor','naverVerification']];
 const engineCards=ENGINES.map(e=>{const p=props.get(e.code);return `<article class="service-card"><div class="flex space"><h3>${safe(e.name)}</h3>${badge(p?.status||'not_verified')}</div><p>${safe(e.help)}</p><a class="text-link" href="${e.url}" target="_blank" rel="noopener">Ouvrir l’outil webmaster ↗</a></article>`;}).join('');
 const root=safe(eqmSite.baseUrl||location.origin);
 return `<section class="section eqm-admin-extra" id="eqm-search-center"><div class="section-head"><div><h2>SEARCH ENGINE & SEO CONTROL CENTER</h2><p>Référencement technique, propriété des domaines, flux, sitemaps et notifications d’indexation.</p></div></div>
 <div class="notice">Aucun système ne peut garantir une indexation ou un classement sur tous les moteurs. EQUIPMALL sera préparé pour être exploré par les robots autorisés et soumis aux outils des moteurs qui proposent une procédure webmaster. Les pages doivent contenir un contenu réel, unique et traduit avant d’être indexables.</div>
 <div class="service-grid">${engineCards}</div>
 <div class="admin-grid mt-16"><div class="module-panel"><h3>Vérification des propriétés</h3><form data-form="eqm-search-settings" class="form-grid"><div class="field full"><label>URL canonique du site (HTTPS)</label><input name="baseUrl" type="url" required value="${root}"></div>${fields.map(([code,label,key])=>`<div class="field full"><label>${safe(label)} — code de vérification</label><input name="${key}" value="${safe(values[key]|| (code==='google'?eqmSite.googleVerification:''))}" placeholder="Code fourni par le moteur"></div>`).join('')}<div class="field full"><button class="btn btn-orange" type="submit">Enregistrer les propriétés</button></div></form><p class="small muted">Les codes de vérification sont des métadonnées publiques. Pour une validation durable, privilégiez l’enregistrement DNS TXT. Les balises HTML doivent être intégrées au HTML statique lors de la génération SEO ; les identifiants et mots de passe webmaster ne doivent jamais être enregistrés ici.</p></div>
 <div class="module-panel"><h3>Contrôle technique</h3><ul class="eqm-role-list"><li><b>Sitemap XML</b><span><code>${root}/sitemap.xml</code> — généré par le script SEO après export du catalogue.</span></li><li><b>Robots.txt</b><span><code>${root}/robots.txt</code> — autorise l’exploration des pages publiques et bloque l’administration.</span></li><li><b>IndexNow</b><span>Notification des URL ajoutées, mises à jour ou supprimées aux moteurs participants.</span></li><li><b>SEO international</b><span>URLs dédiées, balises hreflang, canonical et contenu traduit validé.</span></li><li><b>Données structurées</b><span>Organization, WebSite, Product, Offer, Breadcrumb et pages de catégories.</span></li></ul><button class="btn btn-outline mt-16" data-action="eqm-indexnow-submit">Notifier IndexNow des URL publiques</button><p class="small muted">Le fichier de clé IndexNow et la variable serveur INDEXNOW_KEY doivent être configurés. IndexNow n’est pas un moteur : il notifie les moteurs participants.</p></div></div>
 </section>`;
}

function renderGoogleApiStatus(){
 const defs=[
  ['google_ads','Google Ads API','Campagnes, rapports et conversions ; OAuth, developer token et customer ID.','https://developers.google.com/google-ads/api'],
  ['google_trends','Google Trends API','Analyse des tendances ; accès API en alpha sur candidature.','https://trends.google.com/trends/'],
  ['google_analytics','Google Analytics 4','Mesure du trafic, événements et conversions avec consentement.','https://analytics.google.com/'],
  ['search_console','Search Console','Indexation, sitemap et performances de recherche.','https://search.google.com/search-console'],
  ['merchant_center','Merchant Center','Flux produits par pays, langue et devise.','https://merchants.google.com/'],
  ['tag_manager','Tag Manager','Gestion des balises et événements marketing.','https://tagmanager.google.com/'],
  ['maps_platform','Maps Platform','Cartes, géocodage et services de localisation.','https://console.cloud.google.com/google/maps-apis'],
  ['business_profile','Google Business Profile','Fiche établissement et publications locales, API approuvée.','https://business.google.com/'],
  ['youtube_data','YouTube Data API','Téléversement et gestion de vidéos via OAuth.','https://console.cloud.google.com/apis/library/youtube.googleapis.com']
 ];
 const map=new Map(extraGoogleIntegrations.map(x=>[x.integration_code,x]));
 return `<section class="section eqm-admin-extra" id="eqm-google-integrations"><div class="section-head"><div><h2>GOOGLE ECOSYSTEM — CONNECTORS & API STATUS</h2><p>Registre central des outils Google, des accès et des dépendances d'activation.</p></div></div><div class="notice">Les statuts proviennent du registre Supabase. Ils ne deviennent « connectés » qu'après configuration et test réels. Les secrets Google Ads, Maps et OAuth restent dans les variables serveur. Le pack de traduction de l’interface est intégré au site et ne nécessite aucune clé API.</div><div class="service-grid">${defs.map(([code,name,desc,url])=>{const row=map.get(code);const status=row?.status||'not_configured';return `<article class="service-card"><div class="flex space"><h3>${safe(name)}</h3>${badge(status)}</div><p>${safe(desc)}</p><a class="text-link" href="${url}" target="_blank" rel="noopener">Ouvrir le service ↗</a></article>`;}).join('')}</div><div class="notice mt-16">Google Ads nécessite un developer token approuvé, OAuth 2.0 et un compte client. Google Trends API est distinct de l'interface publique Trends. Google Business Profile nécessite l'approbation de l'accès API. Ne saisissez jamais de secret dans le champ public du site.</div></section>`;
}

function renderGrowthModules(){
 const items=[
  ['Supplier Trust Center','Dossiers légaux, vérification, pièces justificatives, certifications et historique fournisseur.','Données et règles RLS préparées'],
  ['Brand Registry','Dépôt des preuves de marque, suivi de validation et protection des marques des vendeurs.','Registre de marques ajouté'],
  ['Verified Product Reviews','Avis après livraison, preuve d’achat vérifiée et modération avant affichage public.','Avis vérifiés et résumé de notes ajoutés'],
  ['Smart RFQ & Bid Comparison','Une demande transmise à plusieurs fournisseurs, offres comparées sur prix, MOQ, délai, Incoterm et garantie.','Invitations et vue de comparaison ajoutées'],
  ['Product Quality Score','Complétude de la fiche, caractéristiques, photos, documents, prix et disponibilité vérifiée.','Vue SQL de complétude ajoutée — score indicatif'],
  ['Deal & Promotion Center','Coupons, ventes flash, offres groupées, remises par volume et campagnes saisonnières.','Tables de promotions ajoutées'],
  ['Smart Inventory','Entrepôts, mouvements, réservations, transferts, retours et alertes de stock.','Tables d’inventaire ajoutées'],
  ['After-Sales Center','Réclamations, garanties, retours, remboursements et résolution des litiges.','Workflow de dossiers ajouté'],
  ['Global Logistics Center','Devis transport, suivi, documents d’expédition, Incoterms et coordination douanière.','À connecter aux transporteurs'],
  ['External Marketplace Connectors','Import/export autorisé de catalogue, prix, stocks et commandes depuis les comptes vendeurs partenaires.','Registre de connexions et de synchronisation ajouté'],
  ['Affiliate & Partner Growth','Codes de recommandation, attribution, commissions, influenceurs et partenaires.','Base affiliés existante à compléter']
 ];
 return `<section class="section eqm-admin-extra" id="eqm-growth-operations"><div class="section-head"><div><h2>MARKETPLACE OPERATIONS & GROWTH</h2><p>Fonctions inspirées des bonnes pratiques Alibaba, Amazon et AliExpress, adaptées au modèle B2B/B2C EQUIPMALL.</p></div></div><div class="service-grid">${items.map(([title,desc,status])=>`<article class="service-card"><h3>${safe(title)}</h3><p>${safe(desc)}</p><span class="pill orange">${safe(status)}</span></article>`).join('')}</div><div class="notice mt-16">Les intégrations Amazon SP-API, Alibaba et AliExpress nécessitent des comptes professionnels et des autorisations/API propres à chaque plateforme. EQUIPMALL utilisera les flux, API et exports autorisés ; aucun scraping de catalogue, de prix ou de données privées ne sera mis en place.</div></section>`;
}

function renderGoogleAdsReport(){
 const row=extraGoogleIntegrations.find(x=>x.integration_code==='google_ads');const settings=row?.public_settings||{};const customers=settings.accessible_customer_ids||[];
 return `<section class="section eqm-admin-extra" id="eqm-google-ads-report"><div class="section-head"><div><h2>GOOGLE ADS — CAMPAIGN PERFORMANCE</h2><p>Rapport des campagnes, clics, impressions, dépenses et conversions.</p></div><button class="btn btn-outline btn-small" data-action="eqm-google-ads-report" ${extraGoogleAdsLoading?'disabled':''}>${extraGoogleAdsLoading?'Chargement…':'Charger les 30 derniers jours'}</button></div>
 <div class="notice">Cette connexion permet la lecture des performances. La création ou la modification de campagnes et de budgets n’est pas activée dans cette version. Les coûts sont affichés dans la devise du compte Google Ads.</div>
 <div class="module-panel mt-16"><div class="section-head"><div><h3>Connexion et compte publicitaire</h3><p class="small muted">État : ${badge(row?.status||'not_configured')} · ${customers.length} compte(s) accessible(s)</p></div>${eqmAdminRole==='super_admin'?'<button class="btn btn-outline btn-small" data-action="eqm-google-ads-connect">Connecter / renouveler Google Ads</button>':''}</div>
 <form data-form="eqm-google-ads-account" class="form-grid"><div class="field"><label>Compte client Google Ads</label><select name="customer_id" required>${customers.map(id=>`<option value="${safe(id)}" ${String(settings.selected_customer_id||'')===String(id)?'selected':''}>${safe(id)}</option>`).join('')}${!customers.length?'<option value="">Connectez d’abord Google Ads</option>':''}</select></div><div class="field"><label>Compte manager (facultatif)</label><input name="login_customer_id" value="${safe(settings.login_customer_id||'')}" placeholder="10 chiffres, sans tirets"></div><div class="field full"><button class="btn btn-outline" type="submit" ${customers.length?'':'disabled'}>Enregistrer le compte</button></div></form>
 <p class="small muted">Si le compte est géré via un compte manager, renseigner l'identifiant client du manager. Les identifiants OAuth restent chiffrés côté serveur.</p></div>
 ${extraGoogleAdsError?`<div class="notice warning mt-16">${safe(extraGoogleAdsError)}</div>`:''}
 <div class="module-panel mt-16"><h3>Résultats du rapport</h3><div class="table-wrap"><table class="table"><thead><tr><th>Campagne</th><th>État</th><th>Impressions</th><th>Clics</th><th>CTR</th><th>Dépenses</th><th>CPC moyen</th><th>Conversions</th></tr></thead><tbody>${extraGoogleAdsReport.map(r=>`<tr><td><b>${safe(r.campaign_name)}</b><small>${safe(r.campaign_id)}</small></td><td>${safe(r.status)}</td><td>${Number(r.impressions||0).toLocaleString()}</td><td>${Number(r.clicks||0).toLocaleString()}</td><td>${(Number(r.ctr||0)*100).toFixed(2)}%</td><td>${Number(r.cost||0).toLocaleString(undefined,{maximumFractionDigits:2})} ${safe(r.currency_code)}</td><td>${Number(r.average_cpc||0).toLocaleString(undefined,{maximumFractionDigits:2})} ${safe(r.currency_code)}</td><td>${Number(r.conversions||0).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="8">Aucun rapport chargé. Connectez un compte Google Ads puis lancez le rapport.</td></tr>'}</tbody></table></div></div></section>`;
}

function renderExtendedAdmin(){
 if(!['super_admin','admin','editor'].includes(eqmAdminRole))return '';
 const isSuper=eqmAdminRole==='super_admin';
 return `<div class="eqm-admin-hub"><nav class="eqm-admin-tabs"><a href="#eqm-core-control">CORE</a>${isSuper?'<a href="#eqm-super-admin-users">Super Admin</a>':''}<a href="#eqm-social-studio">Social Studio</a>${extraCanManageSeo?'<a href="#eqm-search-center">SEO & Search</a>':''}${extraCanManageAds?'<a href="#eqm-google-ads-report">Google Ads</a>':''}${isSuper?'<a href="#eqm-google-integrations">Google APIs</a>':''}<a href="#eqm-growth-operations">Growth</a></nav>${renderAdminUsers()}${renderSocialStudio()}${extraCanManageSeo?renderSearchCenter():''}${extraCanManageAds?renderGoogleAdsReport():''}${isSuper?renderGoogleApiStatus():''}${renderGrowthModules()}</div>`;
}

const previousRenderPage=window.renderPage;
window.renderPage=function(){
 let html=previousRenderPage();
 if(state.route==='admin'&&html.includes('</main>'))html=html.replace('</main>',renderExtendedAdmin()+'</main>');
 return html;
};

const previousRender=window.render;
window.render=function(){
 previousRender();
 applySearchVerification();
 if(state.route==='admin'&&eqmSupabase&&eqmAdminSession&&Date.now()-extraLoadAt>45000&&!extraLoading)loadExtraAdminData();
};

function applySearchVerification(){
 const v=eqmSite.searchEngineVerification||{};
 const pairs=[['google-site-verification',v.googleVerification||eqmSite.googleVerification],['msvalidate.01',v.bingVerification],['yandex-verification',v.yandexVerification],['baidu-site-verification',v.baiduVerification],['naver-site-verification',v.naverVerification]];
 for(const [name,value] of pairs){let el=document.querySelector(`meta[name="${name}"]`);if(value){if(!el){el=document.createElement('meta');el.name=name;document.head.appendChild(el);}el.content=value;}else if(el&&name!=='google-site-verification')el.remove();}
}

// Form handlers are delegated and only call authenticated Supabase functions/tables.
document.addEventListener('submit',async(e)=>{
 const form=e.target.closest('form[data-form^="eqm-"]');if(!form)return;
 const type=form.dataset.form;
 if(!['eqm-admin-user-invite','eqm-admin-user-role','eqm-org-member-assign','eqm-social-compose','eqm-social-location','eqm-search-settings','eqm-google-ads-account'].includes(type))return;
 e.preventDefault();if(!eqmSupabase||!eqmAdminSession){setNotice('Connectez-vous à l’espace administrateur Supabase.');return;}
 const fd=new FormData(form);const v=Object.fromEntries(fd.entries());
 try{
  if(type==='eqm-admin-user-invite'){
    if(eqmAdminRole!=='super_admin')throw new Error('Action réservée au super-administrateur.');
    const role=String(v.role||'buyer');const confirm=fd.get('confirm_super_admin')==='true';
    const data=await invokeAdmin({action:'invite',email:v.email,full_name:v.full_name,country:v.country,role,confirm_super_admin:confirm});
    setNotice(data.message||'Invitation envoyée.');form.reset();await loadExtraAdminData(true);return;
  }
  if(type==='eqm-admin-user-role'){
    if(eqmAdminRole!=='super_admin')throw new Error('Action réservée au super-administrateur.');
    const role=String(v.role||'buyer');const confirm=role==='super_admin'&&window.confirm('Confirmer la création ou promotion d’un super-administrateur ?');
    if(role==='super_admin'&&!confirm)throw new Error('Confirmation annulée.');
    await invokeAdmin({action:'set_role',user_id:v.user_id,role,confirm_super_admin:confirm});setNotice('Rôle mis à jour.');await loadExtraAdminData(true);return;
  }
  if(type==='eqm-org-member-assign'){
    if(eqmAdminRole!=='super_admin')throw new Error('Action réservée au super-administrateur.');
    const row={organization_id:v.organization_id,user_id:v.user_id,member_role:v.member_role,membership_status:v.membership_status,invited_by:eqmAdminSession.user.id,permissions:{},updated_at:new Date().toISOString()};
    const {error}=await eqmSupabase.from('eqm_organization_members').upsert(row,{onConflict:'organization_id,user_id'});if(error)throw error;
    setNotice('Rôle d’organisation attribué ou mis à jour.');await loadExtraAdminData(true);return;
  }
  if(type==='eqm-google-ads-account'){
    if(!extraCanManageAds)throw new Error('La capacité globale ads.manage est requise.');
    const {data:current,error:readError}=await eqmSupabase.from('eqm_google_integrations').select('public_settings').eq('integration_code','google_ads').single();if(readError)throw readError;
    const settings={...(current.public_settings||{}),selected_customer_id:String(v.customer_id||'').replace(/-/g,''),login_customer_id:String(v.login_customer_id||'').replace(/-/g,'')};
    const {error}=await eqmSupabase.from('eqm_google_integrations').update({public_settings:settings,updated_by:eqmAdminSession.user.id,updated_at:new Date().toISOString()}).eq('integration_code','google_ads');if(error)throw error;
    setNotice('Compte Google Ads sélectionné.');await loadExtraAdminData(true);return;
  }
  if(type==='eqm-social-compose'){
    if(!['super_admin','admin','editor'].includes(eqmAdminRole))throw new Error('Accès refusé.');
    const channels=[...form.querySelectorAll('input[name="channel_codes"]:checked')].map(x=>x.value);
    if(!channels.length)throw new Error('Sélectionnez au moins un canal.');
    const link=v.link_url?new URL(v.link_url).href:null;const media=v.media_url?new URL(v.media_url).href:null;
    if((v.media_type==='image'||v.media_type==='video')&&!media)throw new Error('Ajoutez une URL publique HTTPS pour le média.');
    if(media&&!media.startsWith('https://'))throw new Error('Le média doit être servi en HTTPS.');
    const scheduledAt=v.scheduled_at?new Date(v.scheduled_at).toISOString():null;
    if(scheduledAt&&new Date(scheduledAt).getTime()<Date.now())throw new Error('La date de programmation doit être dans le futur.');
    const row={title:v.title,caption:v.caption,link_url:link,media_url:media,media_type:v.media_type||'none',locale_code:v.locale_code||'fr',market_code:String(v.market_code||marketCode()).toUpperCase(),channel_codes:channels,scheduled_at:scheduledAt,status:scheduledAt?'scheduled':'draft',created_by:eqmAdminSession.user.id,metadata:{utm_enabled:fd.get('utm_enabled')==='true',utm_medium:'social',utm_campaign:String(v.title||'equipmall').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}};
    const {data:post,error}=await eqmSupabase.from('eqm_social_posts').insert(row).select('*').single();if(error)throw error;
    const {data:connections}=await eqmSupabase.from('eqm_social_connections').select('id,provider_code').eq('status','connected').in('provider_code',channels);
    const targets=[];for(const code of channels){const matches=(connections||[]).filter(c=>c.provider_code===code);if(matches.length)matches.forEach(c=>targets.push({post_id:post.id,connection_id:c.id,provider_code:code,status:'queued'}));else targets.push({post_id:post.id,connection_id:null,provider_code:code,status:'needs_connection'});}
    if(targets.length){const {error:targetError}=await eqmSupabase.from('eqm_social_post_targets').insert(targets);if(targetError)throw targetError;}
    setNotice(scheduledAt?'Publication ajoutée au calendrier. Le traitement automatique nécessite la fonction planifiée activée.':'Brouillon enregistré. Vous pouvez le publier depuis la file.');form.reset();await loadExtraAdminData(true);return;
  }
  if(type==='eqm-social-location'){
    if(eqmAdminRole!=='super_admin')throw new Error('Action réservée au super-administrateur.');
    const {data:connection,error}=await eqmSupabase.from('eqm_social_connections').select('metadata').eq('id',v.connection_id).single();if(error)throw error;
    const metadata={...(connection.metadata||{}),location_id:String(v.location_id||'').trim(),needs_location_selection:false};
    const {error:updateError}=await eqmSupabase.from('eqm_social_connections').update({metadata}).eq('id',v.connection_id);if(updateError)throw updateError;
    setNotice('Identifiant de lieu Google Business enregistré.');await loadExtraAdminData(true);return;
  }
  if(type==='eqm-search-settings'){
    if(!extraCanManageSeo)throw new Error('La capacité globale seo.manage est requise.');
    const base=new URL(v.baseUrl);if(base.protocol!=='https:')throw new Error('Le domaine canonique doit être en HTTPS.');
    eqmSite.baseUrl=base.origin;eqmSite.googleVerification=String(v.googleVerification||'').trim();
    eqmSite.searchEngineVerification={googleVerification:String(v.googleVerification||'').trim(),bingVerification:String(v.bingVerification||'').trim(),yandexVerification:String(v.yandexVerification||'').trim(),baiduVerification:String(v.baiduVerification||'').trim(),naverVerification:String(v.naverVerification||'').trim()};
    if(typeof eqmPersist==='function')eqmPersist();
    const rows=[['google',v.googleVerification],['bing',v.bingVerification],['yandex',v.yandexVerification],['baidu',v.baiduVerification],['naver',v.naverVerification]].filter(x=>String(x[1]||'').trim()).map(([engine,code])=>({engine_code:engine,property_url:base.origin,verification_code:String(code).trim(),status:'pending',updated_by:eqmAdminSession.user.id,updated_at:new Date().toISOString()}));
    if(rows.length){const {error}=await eqmSupabase.from('eqm_search_engine_properties').upsert(rows,{onConflict:'engine_code'});if(error)throw error;}
    const {error:contentError}=await eqmSupabase.from('site_content').upsert({key:'public',value:eqmSite,updated_by:eqmAdminSession.user.id});if(contentError)console.warn('SEO settings local-only:',contentError.message);
    applySearchVerification();setNotice('Propriétés SEO enregistrées. Terminez la vérification dans chaque outil webmaster.');render();return;
  }
 }catch(error){console.error('EQUIPMALL admin action:',error);setNotice(error.message||'Opération impossible. Vérifiez les permissions, migrations et fonctions Supabase.');}
},true);


document.addEventListener('input',(e)=>{if(e.target?.id==='eqm-admin-user-search'){extraUserSearch=e.target.value;const term=extraUserSearch.toLowerCase();document.querySelectorAll('#eqm-admin-users-table tbody tr').forEach(row=>{row.style.display=row.textContent.toLowerCase().includes(term)?'':'none';});}});

document.addEventListener('click',async(e)=>{
 const button=e.target.closest('[data-action]');if(!button)return;
 const action=button.dataset.action;
 try{
  if(action==='eqm-admin-refresh'||action==='eqm-social-refresh'){await loadExtraAdminData(true);setNotice('Données administratives actualisées.');return;}
  if(action==='eqm-admin-users-page'){
    const next=button.dataset.page==='next'?extraUserPage+1:extraUserPage-1;if(next<1)return;extraUserPage=next;await loadExtraAdminData(true);return;
  }
  if(action==='eqm-admin-user-status'){
    if(eqmAdminRole!=='super_admin')throw new Error('Action réservée au super-administrateur.');
    const status=button.dataset.status;const ok=window.confirm(status==='suspend'?'Suspendre ce compte ?':'Réactiver ce compte ?');if(!ok)return;
    await invokeAdmin({action:status,user_id:button.dataset.userId});setNotice(status==='suspend'?'Compte suspendu.':'Compte réactivé.');await loadExtraAdminData(true);return;
  }
  if(action==='eqm-social-connect'){
    if(eqmAdminRole!=='super_admin')throw new Error('Seul le super-administrateur peut relier les comptes sociaux.');
    const {data,error}=await eqmSupabase.functions.invoke('social-oauth-start',{body:{provider:button.dataset.provider}});if(error)throw new Error(error.message);if(data?.error)throw new Error(data.error);if(!data?.url)throw new Error('URL OAuth non reçue.');window.location.href=data.url;return;
  }
  if(action==='eqm-social-publish'){
    const postId=button.dataset.postId;if(!postId)throw new Error('Publication introuvable.');button.disabled=true;button.textContent='Envoi…';
    const {data,error}=await eqmSupabase.functions.invoke('social-publisher',{body:{action:'publish',post_id:postId}});button.disabled=false;button.textContent='Publier / relancer';
    if(error)throw new Error(error.message);if(data?.error)throw new Error(data.message||data.error);setNotice(`Publication traitée : ${data.status||'voir le statut'}.`);await loadExtraAdminData(true);return;
  }
  if(action==='eqm-social-copy'){
    const post=extraPosts.find(p=>p.id===button.dataset.postId);if(!post)throw new Error('Publication introuvable.');await navigator.clipboard.writeText(post.caption||'');setNotice('Texte copié.');return;
  }
  if(action==='eqm-google-ads-connect'){
    if(eqmAdminRole!=='super_admin')throw new Error('Seul le super-administrateur peut connecter un compte Google Ads.');
    const {data,error}=await eqmSupabase.functions.invoke('social-oauth-start',{body:{provider:'google_ads'}});if(error)throw new Error(error.message);if(data?.error)throw new Error(data.error);if(!data?.url)throw new Error('URL OAuth Google Ads non reçue.');window.location.href=data.url;return;
  }
  if(action==='eqm-google-ads-report'){
    if(!extraCanManageAds)throw new Error('La capacité globale ads.manage est requise.');extraGoogleAdsLoading=true;extraGoogleAdsError='';render();
    try{const {data,error}=await eqmSupabase.functions.invoke('google-ads-report',{body:{period:'LAST_30_DAYS'}});if(error)throw new Error(error.message);if(data?.error)throw new Error(data.message||data.error);extraGoogleAdsReport=data.rows||[];setNotice(`Rapport Google Ads chargé : ${extraGoogleAdsReport.length} campagne(s).`);}catch(error){extraGoogleAdsError=error.message||'Rapport Google Ads indisponible.';setNotice(extraGoogleAdsError);}finally{extraGoogleAdsLoading=false;render();}return;
  }
  if(action==='eqm-indexnow-submit'){
    if(!extraCanManageSeo)throw new Error('La capacité globale seo.manage est requise.');
    const base=(eqmSite.baseUrl||location.origin).replace(/\/$/,'');const urls=[base+'/'];
    const published=(products||[]).filter(p=>!p.demo&&p.status==='published');
    published.slice(0,200).forEach(p=>urls.push(base+'/produits/'+(p.slug||String(p.id))+'/'));
    [...new Set(published.map(p=>p.cat).filter(Boolean))].slice(0,40).forEach(c=>urls.push(base+'/catalogues/'+String(c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'/'));
    [...new Set(published.map(p=>p.country).filter(Boolean))].slice(0,40).forEach(c=>urls.push(base+'/marches/'+String(c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'/'));
    const {data,error}=await eqmSupabase.functions.invoke('indexnow-submit',{body:{urls}});if(error)throw new Error(error.message);if(data?.error)throw new Error(data.error);setNotice(`${data.submitted||0} URL envoyées à IndexNow. Cela ne garantit pas leur indexation.`);await loadExtraAdminData(true);return;
  }
 }catch(error){console.error('EQUIPMALL action:',error);setNotice(error.message||'Action impossible.');}
});

// Surface OAuth callback status after the browser returns to the administrator.
try{const params=new URLSearchParams(location.search);const social=params.get('social');if(social){history.replaceState({},'',location.pathname+'#/admin');setTimeout(()=>setNotice(social==='google_ads_connected'?'Google Ads connecté. Vérifiez le compte client sélectionné et chargez le rapport.':social==='connected'?'Compte social connecté. Actualisez les connexions pour vérifier les Pages et chaînes.':'Connexion OAuth non terminée. Vérifiez les autorisations et les secrets.'),500);}}catch{}

// Load extra admin data after sign-in or when opening the administration route.
window.addEventListener('hashchange',()=>{if((location.hash||'').includes('/admin'))setTimeout(()=>loadExtraAdminData(true),250);});
if(eqmSupabase?.auth?.onAuthStateChange)eqmSupabase.auth.onAuthStateChange((_event,session)=>{if(session&&state.route==='admin')setTimeout(()=>loadExtraAdminData(true),250);});
setTimeout(()=>{if(state.route==='admin')loadExtraAdminData(true);},400);

})();
