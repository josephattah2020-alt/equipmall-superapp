(function(){
  var CORE10=[['TG','🇹🇬 Togo'],['ML','🇲🇱 Mali'],['BF','🇧🇫 Burkina'],['BJ','🇧🇯 Bénin'],['CI','🇨🇮 Côte d’Ivoire'],['SN','🇸🇳 Sénégal'],['GH','🇬🇭 Ghana'],['NG','🇳🇬 Nigeria'],['NE','🇳🇪 Niger'],['GM','🇬🇲 Gambie']];
  var KEY='eqm_recent_v1',LKEY='eqm_leads_v1',CAT=[];
  function getRec(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return[];}}
  function saveRec(p){
    if(!p||!p.name)return;
    var r=getRec().filter(function(x){return x.id!==p.id&&x.name!==p.name;});
    r.unshift({id:p.id||p.name,name:p.name,price:p.price||'',currency:p.currency||'FCFA',sector:p.sector||'',moq:p.moq||1,incoterm:p.incoterm||'FOB/CIF',warranty:p.warranty||'12 mois',manufacturer:p.manufacturer||p.seller||'',leadTime:p.leadTime||'',specs:p.technicalSpecs||{}});
    localStorage.setItem(KEY,JSON.stringify(r.slice(0,12)));
    try{if(window.fbq)window.fbq('track','ViewContent',{content_name:p.name});if(window.gtag)window.gtag('event','view_item',{item_name:p.name});}catch(e){}
    renderRecent();
  }
  function openSpecModal(p){
    var ex=document.getElementById('eqm-b2b-modal');if(ex)ex.remove();
    var m=document.createElement('div');m.id='eqm-b2b-modal';
    m.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px';
    var sp=Object.entries(p.specs||p.technicalSpecs||{}).map(function(kv){return '<tr><td style="padding:6px;color:#64748b;border-bottom:1px solid #e2e8f0">'+kv[0]+'</td><td style="padding:6px;font-weight:600;border-bottom:1px solid #e2e8f0">'+kv[1]+'</td></tr>';}).join('');
    m.innerHTML='<div style="background:#fff;color:#0f172a;max-width:500px;width:100%;max-height:86vh;overflow:auto;border-radius:16px;padding:16px"><div style="display:flex;justify-content:space-between;align-items:center"><strong>'+(p.name||'')+'</strong><button type="button" onclick="this.closest(\'#eqm-b2b-modal\').remove()" style="border:0;background:#f1f5f9;border-radius:99px;width:30px;height:30px;cursor:pointer">✕</button></div><div style="margin:8px 0;padding:7px 10px;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:12px;font-weight:700" data-i18n="b2b_verified">Fournisseur vérifié · Sourcing HorizonXpert</div><div style="font-size:12.5px;color:#334155;margin-bottom:8px">'+(p.manufacturer||'')+' · MOQ: <b>'+(p.moq||1)+'</b> · '+(p.incoterm||'FOB/CIF')+'</div><div style="font-weight:700;font-size:13px;margin:8px 0" data-i18n="b2b_specs">Spécifications B2B</div><table style="width:100%;border-collapse:collapse;font-size:12.5px">'+sp+'</table></div>';
    document.body.appendChild(m);
  }
  function renderGeoBar(){
    if(document.getElementById('eqm-b2b-geobar'))return;
    var b=document.createElement('div');b.id='eqm-b2b-geobar';
    b.style.cssText='background:#0b1736;color:#fff;padding:8px 12px;display:flex;align-items:center;gap:8px;overflow-x:auto;font-size:12px';
    var cur=localStorage.getItem('eqm_country')||'TG';
    b.innerHTML='<span style="color:#E54D0E;font-weight:700;white-space:nowrap" data-i18n="b2b_zone">Zone active</span>'+CORE10.map(function(c){var a=c[0]===cur;return '<button type="button" data-cc="'+c[0]+'" style="flex:0 0 auto;border:1px solid '+(a?'#E54D0E':'rgba(255,255,255,.2)')+';background:'+(a?'#E54D0E':'rgba(255,255,255,.07)')+';color:#fff;padding:4px 10px;border-radius:99px;cursor:pointer;white-space:nowrap">'+c[1]+'</button>';}).join('')+'<button type="button" data-cc="ALL" style="flex:0 0 auto;border:1px solid #38bdf8;background:rgba(56,189,248,.15);color:#e0f2fe;padding:4px 10px;border-radius:99px;cursor:pointer;white-space:nowrap">🌍 249 Pays (Import)</button>';
    b.onclick=function(e){var t=e.target.closest('button[data-cc]');if(!t)return;var cc=t.getAttribute('data-cc');localStorage.setItem('eqm_country',cc);if(window.EQM_REGIONAL&&window.EQM_REGIONAL.jumpToCountry)window.EQM_REGIONAL.jumpToCountry(cc);b.remove();renderGeoBar();};
    var h=document.querySelector('header')||document.body.firstChild;if(h&&h.parentNode)h.parentNode.insertBefore(b,h.nextSibling);
  }
  function renderRecent(){
    var host=document.getElementById('eqm-b2b-recent');
    if(!host){host=document.createElement('section');host.id='eqm-b2b-recent';host.style.cssText='max-width:1240px;margin:16px auto;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px';var f=document.querySelector('footer');if(f&&f.parentNode)f.parentNode.insertBefore(host,f);else document.body.appendChild(host);}
    var list=getRec();if(!list.length&&CAT.length)list=CAT.slice(0,6);
    var cards=list.slice(0,8).map(function(p,i){return '<div data-ridx="'+i+'" style="flex:0 0 200px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;cursor:pointer"><div style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+p.name+'</div><div style="font-size:12px;color:#E54D0E;font-weight:700">'+(p.price?p.price+' '+(p.currency||''):'Sur devis')+'</div><div style="font-size:11px;color:#64748b">MOQ '+(p.moq||1)+' · '+(p.incoterm||'FOB')+'</div></div>';}).join('');
    host.innerHTML='<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px"><strong data-i18n="b2b_recent">Récemment consultés & Recommandés</strong><span style="font-size:11px;color:#059669;font-weight:700" data-i18n="b2b_verified">Fournisseur vérifié · Sourcing HorizonXpert</span></div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">'+cards+'</div><form id="eqm-lead-form" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span style="font-size:12px;font-weight:600" data-i18n="b2b_alert">Recevoir les offres & prix fournisseurs par e-mail</span><input type="email" required placeholder="email@entreprise.com" style="flex:1 1 160px;min-width:0;padding:8px;border:1px solid #cbd5e1;border-radius:8px"><button type="submit" style="background:#E54D0E;color:#fff;border:0;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer">OK</button><span id="eqm-lead-msg" style="font-size:12px;color:#059669"></span></form>';
    host.querySelectorAll('[data-ridx]').forEach(function(el){el.onclick=function(){var p=list[+el.getAttribute('data-ridx')];if(p){saveRec(p);openSpecModal(p);}};});
    var fm=host.querySelector('#eqm-lead-form');if(fm)fm.onsubmit=function(ev){ev.preventDefault();var em=fm.querySelector('input').value.trim();var a=[];try{a=JSON.parse(localStorage.getItem(LKEY)||'[]');}catch(e){}a.push({email:em,country:localStorage.getItem('eqm_country')||'TG',interests:getRec().map(function(x){return x.sector||x.name;}).slice(0,5),at:new Date().toISOString()});localStorage.setItem(LKEY,JSON.stringify(a));fm.querySelector('#eqm-lead-msg').textContent='✓ Enregistré';fm.reset();};
  }
  fetch('assets/catalogue.json').then(function(r){return r.json();}).then(function(d){CAT=Array.isArray(d)?d:(d.items||d.products||[]);renderGeoBar();renderRecent();}).catch(function(){renderGeoBar();});
  window.EQM_B2B={openSpecModal:openSpecModal,saveRec:saveRec,getRec:getRec};
})();
(function(){
  var st=document.createElement('style');
  st.textContent='footer{padding-bottom:92px!important}footer [class*="grid"],footer [class*="rail"],footer [style*="flex"]{align-items:flex-start!important}#eqm-guide-fab,.eqm-guide-btn{bottom:122px!important;left:10px!important;opacity:.88!important;transform:scale(.85)}';
  document.head.appendChild(st);
  function polish(){
    document.querySelectorAll('footer p,footer div,footer span').forEach(function(el){
      var tx=(el.textContent||'').trim();
      if(tx==='Liens sociaux à renseigner.'){
        el.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><a href="https://www.facebook.com/share/1EB8ySoJLk/" target="_blank" rel="noreferrer" aria-label="Facebook" style="width:34px;height:34px;border-radius:50%;background:#1877F2;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">f</a><a href="https://www.tiktok.com/@horizonxpert" target="_blank" rel="noreferrer" aria-label="TikTok" style="width:34px;height:34px;border-radius:50%;background:#111827;border:1px solid #334155;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">♪</a><a href="https://wa.me/22892366789" target="_blank" rel="noreferrer" aria-label="WhatsApp" style="width:34px;height:34px;border-radius:50%;background:#25D366;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">W</a><a href="https://share.google/kJ0Z14ZEomGhaVLVn" target="_blank" rel="noreferrer" aria-label="Google" style="width:34px;height:34px;border-radius:50%;background:#EA4335;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">G</a><a href="https://horizonxpert-tg.netlify.app/" target="_blank" rel="noreferrer" aria-label="HorizonXpert" style="width:34px;height:34px;border-radius:50%;background:#E54D0E;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">HX</a></div>';
      }
      if(el.children.length===0&&tx.indexOf('Version pilote')>-1){
        el.textContent='Marché actif : 10 pays locaux & 249 pays en importation · RCCM TG-LFW-01-2025-A10-00914 · NIF 1002020014';
      }
    });
    document.querySelectorAll('footer button').forEach(function(b){
      if((b.textContent||'').indexOf('cookies')>-1&&!b.parentNode.querySelector('.eqm-pol-links')){
        b.style.maxWidth='100%';b.style.whiteSpace='normal';
        var d=document.createElement('div');d.className='eqm-pol-links';d.style.cssText='display:grid;gap:6px;margin-top:10px;font-size:12.5px';
        d.innerHTML='<a href="/confidentialite/" style="color:#cbd5e1;text-decoration:none">Confidentialité</a><a href="/conditions-utilisation/" style="color:#cbd5e1;text-decoration:none">Conditions d’utilisation</a><a href="/a-propos/" style="color:#cbd5e1;text-decoration:none">À propos & Mentions légales</a>';
        b.parentNode.appendChild(d);
      }
    });
    document.querySelectorAll('h1,h2,h3').forEach(function(h){
      if((h.textContent||'').indexOf('Un seul écosystème')>-1&&h.parentElement){
        h.parentElement.style.background='linear-gradient(135deg,#0f172a 0%,#312e81 55%,#1e1b4b 100%)';
        h.parentElement.style.border='1px solid rgba(167,139,250,.35)';
      }
    });
  }
  setTimeout(polish,400);setTimeout(polish,1500);
})();

(function(){
  var s=document.createElement('style');
  s.textContent=':root{--accent:#E54D0E!important;--orange:#E54D0E!important;--brand-orange:#E54D0E!important}button[style*="#E54D0E"],a[style*="#E54D0E"]{color:#fff!important}.eqm-billboard-cta,.eqm-cta-orange{background:linear-gradient(135deg,#E54D0E,#FF5E00)!important;color:#fff!important}';
  document.head.appendChild(s);
})();

(function(){
  var s=document.createElement('style');
  s.textContent='button[style*="#E54D0E"],a[style*="#E54D0E"],.eqm-billboard-cta,.eqm-cta-orange{background:#E54D0E!important;color:#fff!important}footer [class*="grid"],footer [class*="rail"],footer [class*="row"]{align-items:flex-start!important}footer [class*="card"],footer [class*="col"]{height:auto!important;min-height:0!important;align-self:flex-start!important}';
  document.head.appendChild(s);
  function fixSoc(){
    document.querySelectorAll('footer *').forEach(function(el){
      if(el.children.length===0&&(el.textContent||'').indexOf('Liens sociaux')>-1){
        el.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><a href="https://www.facebook.com/share/1EB8ySoJLk/" target="_blank" rel="noreferrer" style="width:34px;height:34px;border-radius:50%;background:#1877F2;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">f</a><a href="https://www.tiktok.com/@horizonxpert" target="_blank" rel="noreferrer" style="width:34px;height:34px;border-radius:50%;background:#111827;border:1px solid #475569;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">♪</a><a href="https://wa.me/22892366789" target="_blank" rel="noreferrer" style="width:34px;height:34px;border-radius:50%;background:#25D366;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">W</a><a href="https://share.google/kJ0Z14ZEomGhaVLVn" target="_blank" rel="noreferrer" style="width:34px;height:34px;border-radius:50%;background:#EA4335;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;text-decoration:none">G</a></div>';
      }
    });
  }
  new MutationObserver(fixSoc).observe(document.body,{childList:true,subtree:true});
  fixSoc();
})();
(function(){
  var st=document.createElement('style');
  st.textContent='footer .eqm-f-rail,footer [style*="overflow-x"]{padding-bottom:8px!important;margin-bottom:0!important}footer hr{margin:12px 0!important}footer{padding-top:20px!important;padding-bottom:96px!important}button[aria-label*="Guide"],#eqm-guide-fab{bottom:76px!important;right:74px!important;left:auto!important}';
  document.head.appendChild(st);
  var FB='<svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><path d="M14 13.5h2.5l1-4H14v-2c0-1 0-2 2-2h1.5V2.14C17.17 2.1 15.94 2 14.64 2 11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>';
  var TT='<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.31-2.83V9.4a6.34 6.34 0 1 0 5.76 6.3v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4c-.34 0-.67-.04-1-.13z"/></svg>';
  var WA='<svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><path d="M12.04 2a9.91 9.91 0 0 0-8.59 14.86L2.05 22l5.25-1.38A9.91 9.91 0 1 0 12.04 2zm5.82 14.02c-.25.7-1.44 1.33-2 1.41-.51.07-1.15.1-1.85-.12-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.57.35.07.12.07.72-.18 1.42z"/></svg>';
  var GG='<svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>';
  function fixSVG(){
    document.querySelectorAll('footer a[href*="facebook.com"]').forEach(function(a){a.style.cssText='width:36px;height:36px;border-radius:50%;background:#1877F2;display:inline-flex;align-items:center;justify-content:center;line-height:0;padding:0';a.innerHTML=FB;});
    document.querySelectorAll('footer a[href*="tiktok.com"]').forEach(function(a){a.style.cssText='width:36px;height:36px;border-radius:50%;background:#000;border:1px solid #475569;display:inline-flex;align-items:center;justify-content:center;line-height:0;padding:0';a.innerHTML=TT;});
    document.querySelectorAll('footer a[href*="wa.me"]').forEach(function(a){a.style.cssText='width:36px;height:36px;border-radius:50%;background:#25D366;display:inline-flex;align-items:center;justify-content:center;line-height:0;padding:0';a.innerHTML=WA;});
    document.querySelectorAll('footer a[href*="share.google"]').forEach(function(a){a.style.cssText='width:36px;height:36px;border-radius:50%;background:#fff;display:inline-flex;align-items:center;justify-content:center;line-height:0;padding:0';a.innerHTML=GG;});
  }
  setInterval(fixSVG,800);fixSVG();
})();
