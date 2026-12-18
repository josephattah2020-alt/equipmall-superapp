(function(){
  const isLocal = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  if (isLocal && sessionStorage.getItem('eqm_dev_ok')==='1') return;
  const cfg = window.EQM_PUBLIC_CONFIG || {};
  const gate = document.createElement('div');
  gate.style.cssText='position:fixed;inset:0;background:linear-gradient(135deg,#2e1065,#4c1d95);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  gate.innerHTML=`<div style="background:#fff;border-radius:18px;padding:22px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 50px rgba(0,0,0,.35)">
    <h2 style="margin:0;color:#3b0764;font-size:19px">EQUIPMALL · Sécurité Admin</h2>
    <div style="font-size:13px;color:#4b5563">Connexion requise via Supabase Auth (rôle <b>admin</b>).</div>
    <input id="aEm" type="email" placeholder="Email administrateur">
    <input id="aPw" type="password" placeholder="Mot de passe">
    <div id="aErr" style="color:#b91c1c;font-size:12px"></div>
    <button class="btn" id="aGo">Se connecter (Supabase)</button>
    ${isLocal?'<button class="btn sec" id="aDev">Accès Local Dev (127.0.0.1)</button>':''}
  </div>`;
  document.body.appendChild(gate);
  if(isLocal) gate.querySelector('#aDev').onclick=()=>{sessionStorage.setItem('eqm_dev_ok','1'); gate.remove();};
  gate.querySelector('#aGo').onclick=async()=>{
    const em=gate.querySelector('#aEm').value.trim(), pw=gate.querySelector('#aPw').value, err=gate.querySelector('#aErr');
    err.textContent='Vérification...';
    try{
      const r=await fetch(cfg.supabaseUrl+'/auth/v1/token?grant_type=password',{method:'POST',headers:{'apikey':cfg.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw})});
      const j=await r.json(); if(!r.ok) throw new Error(j.error_description||j.msg||'Identifiants invalides');
      sessionStorage.setItem('eqm_admin_jwt', j.access_token); gate.remove();
    }catch(e){ err.textContent=e.message; }
  };
})();
