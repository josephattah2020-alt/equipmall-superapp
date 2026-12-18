(function(){
if(window.__EQM_V7_UP)return; window.__EQM_V7_UP=1;
const st=document.createElement('style');
st.textContent=`
footer a[href^='mailto:'],footer a[href^='tel:']{display:block!important;margin:4px 0!important}
.eq7-bg{position:fixed;inset:0;background:rgba(7,20,58,.68);z-index:99990;display:flex;align-items:flex-end;justify-content:center}
.eq7-m{background:#fff;width:100%;max-width:580px;max-height:92vh;border-radius:18px 18px 0 0;overflow-y:auto;padding:14px;color:#0F172A}
.eq7-box{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px;margin:8px 0;font-size:12px}
.eq7-btn{background:linear-gradient(135deg,#5B21B6,#FF5500);color:#fff;border:0;border-radius:10px;padding:9px 12px;font-weight:700;cursor:pointer}
.eq7-out{background:#fff;border:1px solid #5B21B6;color:#5B21B6;border-radius:10px;padding:7px 10px;font-weight:600;cursor:pointer}
.eq7-cb{padding:8px 11px;border-radius:12px;margin:5px 0;max-width:84%;font-size:13px}.eq7-me{background:#5B21B6;color:#fff;margin-left:auto}.eq7-in{background:#F1F5F9}
.eq7-fab{position:fixed;right:14px;bottom:135px;z-index:9980;background:linear-gradient(135deg,#5B21B6,#FF5500);color:#fff;border:0;border-radius:99px;padding:10px 14px;font-weight:700;font-size:12px;box-shadow:0 6px 20px rgba(91,33,182,.35);cursor:pointer}
`; document.head.appendChild(st);
const closeM=()=>document.querySelectorAll('.eq7-bg').forEach(e=>e.remove());
const mask=(t)=>{const rx=/(\+?\d[\d\s.-]{6,}\d|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}|wa\.me|whatsapp|t\.me|http\S+|www\.\S+)/gi;return{c:t.replace(rx,'[Coordonnées masquées · Escrow requis]'),b:rx.test(t)};};
const sb=async(p,o={})=>{const c=window.EQM_PUBLIC_CONFIG||JSON.parse(localStorage.getItem('eqm_supabase_config')||'{}');if(!c.supabaseUrl&&!c.url)return null;const u=(c.supabaseUrl||c.url).replace(/\/$/,''),k=c.supabaseAnonKey||c.anonKey;try{const r=await fetch(u+'/rest/v1/'+p,{...o,headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json',Prefer:'return=representation'}});return r.ok?r.json():null;}catch{return null;}};
const store=JSON.parse(localStorage.getItem('eq7_chats')||'{}');
window.eq7OpenChat=async function(vendor='EQUIPEMENTS EXPERT',prod='Demande EQUIPMALL'){
  closeM(); const key=vendor+'|'+prod;
  if(!store[key]) store[key]=[{me:false,txt:`Bonjour ! Vous discutez en direct avec ${vendor} concernant : ${prod}.`}];
  let convId=null; const cv=await sb('eqm_conversations',{method:'POST',body:JSON.stringify({buyer_name:'Client',seller_name:vendor,product_title:prod})}); if(cv&&cv[0])convId=cv[0].id;
  const draw=()=>{
    closeM(); const d=document.createElement('div'); d.className='eq7-bg';
    d.innerHTML=`<div class="eq7-m"><div style="display:flex;justify-content:space-between;align-items:center"><div><b>${vendor}</b><div style="font-size:11px;color:#16A34A">● Chat direct · ${prod.slice(0,32)}</div></div><button class="eq7-out" id="qx">✕</button></div>
      <div id="qw" style="display:none;background:#FEF2F2;color:#B91C1C;padding:7px;border-radius:8px;font-size:11px;margin:6px 0">⚠️ Numéro/email masqué (protection commissions). Finalisez via Escrow.</div>
      <div style="max-height:48vh;overflow-y:auto;margin:8px 0">${store[key].map(m=>`<div class="eq7-cb ${m.me?'eq7-me':'eq7-in'}">${m.txt}</div>`).join('')}</div>
      <div style="display:flex;gap:6px"><input id="qi" style="flex:1;padding:9px;border:1px solid #CBD5E1;border-radius:10px" placeholder="Écrire au fournisseur..."/><button id="qs" class="eq7-btn">Envoyer</button></div></div>`;
    d.onclick=e=>{if(e.target===d)closeM();}; d.querySelector('#qx').onclick=closeM;
    d.querySelector('#qs').onclick=async()=>{
      const v=d.querySelector('#qi').value.trim(); if(!v)return; const r=mask(v);
      store[key].push({me:true,txt:r.c}); localStorage.setItem('eq7_chats',JSON.stringify(store));
      if(convId) await sb('eqm_messages',{method:'POST',body:JSON.stringify({conversation_id:convId,sender_name:'Client',body:r.c,contact_blocked:r.b})});
      draw(); if(r.b)document.querySelector('#qw').style.display='block';
    }; document.body.appendChild(d);
  }; draw();
};
window.addEventListener('DOMContentLoaded',()=>{
  const b=document.createElement('button'); b.className='eq7-fab'; b.textContent='💬 Chat'; b.onclick=()=>window.eq7OpenChat(); document.body.appendChild(b);
  setInterval(()=>{
    document.querySelectorAll('[class*="modal"],[id*="modal"]').forEach(m=>{
      if(!m.offsetParent||m.querySelector('.eq7-ali')||!/XOF|FCFA|GHS|NGN|USD|MOQ|Disponibilit/i.test(m.textContent||''))return;
      const ttl=(m.querySelector('h1,h2,h3')?.textContent||'Produit EQUIPMALL').trim();
      const box=document.createElement('div'); box.className='eq7-ali';
      box.innerHTML=`<div class="eq7-box"><b>Protection Escrow EQUIPMALL</b> · Paiement sécurisé · Remboursement garanti · Inspection QC</div>
        <div style="display:flex;gap:6px;margin-top:8px"><button class="eq7-btn" id="aC" style="flex:1">💬 Discuter avec le fournisseur</button></div>`;
      m.appendChild(box); box.querySelector('#aC').onclick=()=>{window.eq7OpenChat('Fournisseur · '+ttl.slice(0,22),ttl);};
    });
  },900);
});
})();
