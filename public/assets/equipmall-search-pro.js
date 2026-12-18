(function(){
  let cat=[], box=null;
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  fetch('data/equipmall_preconfigured_catalog.json').then(r=>r.json()).then(d=>{cat=Array.isArray(d)?d:(Object.values(d).find(Array.isArray)||[]);}).catch(()=>{});
  function show(inp, q){
    if(!box){box=document.createElement('div');box.style.cssText='position:fixed;left:10px;right:10px;top:115px;max-width:640px;margin:auto;background:#fff;border-radius:14px;box-shadow:0 16px 40px rgba(30,27,75,.22);z-index:99998;max-height:60vh;overflow:auto;padding:8px;border:1px solid #ede9fe';document.body.appendChild(box);}
    const nq=norm(q).trim(); if(nq.length<2){box.style.display='none';return;}
    const hit=cat.filter(x=>norm(x.name+' '+x.cat+' '+x.country).includes(nq)).slice(0,8);
    box.style.display='block';
    box.innerHTML=hit.length?hit.map((x,i)=>`<div data-i="${i}" style="display:flex;gap:10px;align-items:center;padding:8px;border-bottom:1px solid #f3f4f6;cursor:pointer"><img src="${x.img||''}" style="width:42px;height:42px;object-fit:contain;border-radius:8px;border:1px solid #eee"><div style="flex:1;font-size:13px"><b>${x.name}</b><div style="color:#6d28d9;font-size:12px">${x.country||'Import'} · ${x.price?Number(x.price).toLocaleString()+' '+(x.currency||'XOF'):'Sur devis'}</div></div></div>`).join(''):'<div style="padding:10px;font-size:13px;color:#6b7280">Aucun résultat</div>';
    box.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{box.style.display='none';const it=hit[el.dataset.i];if(window.eqmOpenProductModal)window.eqmOpenProductModal(it);else if(window.addToCart)window.addToCart(it);});
  }
  document.addEventListener('input',e=>{if(e.target.matches('input[type=search],input[placeholder*=Recherch],input[placeholder*=Search]'))show(e.target,e.target.value);},true);
  document.addEventListener('click',e=>{if(box&&!box.contains(e.target))box.style.display='none';});
})();
