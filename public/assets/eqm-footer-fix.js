(function(){
var st=document.createElement('style');
st.textContent='footer{padding-bottom:122px!important}.footer-col button{max-width:100%!important;white-space:normal!important;width:100%!important}.eqm-sr{display:flex!important;gap:10px!important;margin:10px 0 12px!important}.eqm-sa{width:38px!important;height:38px!important;padding:0!important;margin:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;box-shadow:0 4px 12px rgba(0,0,0,.35)}.eqm-sa svg{display:block!important;margin:0!important}.eqm-pl{display:grid!important;gap:7px!important;margin-top:10px!important;font-size:12px!important}.eqm-pl a{display:block!important;margin:0!important;color:#cbd5e1!important;text-decoration:none!important}#eqm-guide-fab,.eqm-guide-btn{bottom:138px!important;left:12px!important;right:auto!important}';
document.head.appendChild(st);
var I='<div class="eqm-sr">'
+'<a class="eqm-sa" style="background:#1877F2" href="https://www.facebook.com/share/1EB8ySoJLk/" target="_blank"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M14 13.5h2.5l1-4H14v-2c0-1 0-2 2-2h1.5V2.14c-.33-.04-1.56-.14-2.86-.14C11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg></a>'
+'<a class="eqm-sa" style="background:#0f172a;border:1px solid #334155" href="https://www.tiktok.com/@horizonxpert" target="_blank"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.89-2.9c.3 0 .59.05.87.14V9.4a6.34 6.34 0 1 0 5.47 6.26V8.81a8.26 8.26 0 0 0 4.84 1.56V6.92c-.32 0-.63-.08-.93-.23z"/></svg></a>';
I+='<a class="eqm-sa" style="background:#25D366" href="https://wa.me/22892366789" target="_blank"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.4A10 10 0 1 0 12 2zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-3.2-1-5.3-3.6-5.5-3.9-.2-.2-1.3-1.7-1.3-3.3 0-1.5.8-2.3 1.1-2.6.3-.3.6-.3.9-.3h.6c.2 0 .4 0 .6.5.2.6.8 2 .9 2.1.1.2.1.3 0 .5-.2.3-.4.5-.6.7-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1.2-.2.7-.9.9-1.2.2-.3.4-.2.7-.1.3.1 1.7.8 2 1 .3.1.5.2.6.3.1.2.1.8-.1 1.5z"/></svg></a>'
+'<a class="eqm-sa" style="background:#fff" href="https://share.google/kJ0Z14ZEomGhaVLVn" target="_blank"><svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1 2.6-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8l3.6-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg></a></div>';
function run(){
  document.querySelectorAll('h1,h2,h3').forEach(function(h){
    if((h.textContent||'').indexOf('Un seul écosystème')>-1&&h.parentElement&&!h.parentElement.dataset.hd){
      var box=h.parentElement;box.dataset.hd='1';
      box.style.cssText='background:linear-gradient(155deg,rgba(7,20,58,.93),rgba(15,23,42,.82)),url("assets/ad-container-freight.jpg") center/cover!important;border:1px solid rgba(255,85,0,.45)!important;border-radius:16px!important;padding:24px 18px!important;box-shadow:0 16px 36px rgba(2,6,23,.35)!important';
      box.querySelectorAll('a,button').forEach(function(b,i){
        if(i===0){b.style.cssText='background:#E54D0E!important;color:#fff!important;border:0!important;box-shadow:0 6px 18px rgba(229,77,14,.4)';}
        else{b.style.cssText='background:rgba(255,255,255,.12)!important;color:#fff!important;border:1px solid rgba(255,255,255,.3)!important;backdrop-filter:blur(6px)';}
      });
    }
  });
  var f=document.querySelector('footer');if(!f)return;
  f.querySelectorAll('h2,h3,h4,strong,div').forEach(function(h){
    var t=(h.textContent||'').trim();
    if(t==='Réseaux sociaux'&&h.parentElement&&!h.parentElement.querySelector('.eqm-sr')){
      h.parentElement.innerHTML='<h4 style="margin:0 0 6px;color:#fff">Réseaux sociaux</h4>'+I+'<div class="eqm-pl"><a href="mailto:horizonxpert1@gmail.com">horizonxpert1@gmail.com</a><a href="tel:+22892366789">+228 92 36 67 89 (Togo)</a><a href="tel:+22370077581">+223 70 07 75 81 (Mali)</a></div>';
    }
    if(t==='Confidentialité'&&h.parentElement&&!h.parentElement.querySelector('.eqm-pl')){
      var d=document.createElement('div');d.className='eqm-pl';
      d.innerHTML='<a href="#/privacy" data-route="privacy">Politique de confidentialité</a><a href="#/terms" data-route="terms">Conditions d’utilisation</a><a href="#/about" data-route="about">À propos & Mentions légales</a>';
      h.parentElement.appendChild(d);
    }
  });
  f.querySelectorAll('a[href*="wa.me"]:not(.eqm-sa)').forEach(function(a){
    if(!a.textContent.trim()){a.style.cssText='width:auto!important;height:auto!important;background:none!important;color:#34d399!important;font-size:12px!important;display:block!important;margin:6px 0!important';a.textContent=a.href.indexOf('223')>-1?'WhatsApp Mali (+223 70 07 75 81)':'WhatsApp Togo (+228 92 36 67 89)';}
  });
}
setTimeout(run,600);setTimeout(run,2000);
new MutationObserver(function(){setTimeout(run,150);}).observe(document.body,{childList:true,subtree:true});
})();
