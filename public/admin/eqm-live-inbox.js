(function(){
  const c=window.EQM_PUBLIC_CONFIG||{};if(!c.supabaseUrl)return;
  const h={apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey};
  const g=p=>fetch(c.supabaseUrl+'/rest/v1/'+p,{headers:h}).then(r=>r.json()).catch(()=>[]);
  async function load(){
    let b=document.getElementById('eqm-live-inbox');
    if(!b){b=document.createElement('section');b.id='eqm-live-inbox';b.style='margin:16px;padding:16px;background:#fff;border-radius:12px;border:1px solid #cbd5e1';document.body.appendChild(b);}
    const [ls,ms]=await Promise.all([g('eqm_loi_documents?select=*&order=created_at.desc&limit=10'),g('eqm_messages?select=*&order=created_at.desc&limit=15')]);
    b.innerHTML='<h3>Live ('+(ls.length||0)+' Pièces · '+(ms.length||0)+' Chats)</h3>'
      +(Array.isArray(ls)?ls.map(d=>`<div><b>${d.reference||'DOC'}</b> ${d.buyer_name||''} ${d.product_name||''}</div>`).join(''):'')
      +(Array.isArray(ms)?ms.map(m=>`<div style="font-size:12px">💬 ${m.content||''}</div>`).join(''):'');
  }
  window.addEventListener('load',()=>setTimeout(load,1200));
})();
