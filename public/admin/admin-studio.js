(async function(){
  const ls = (k,d) => { try { return JSON.parse(localStorage.getItem(k)||'null') ?? d; } catch { return d; } };
  const ss = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  let base = [];
  try { const r = await (await fetch('../data/equipmall_preconfigured_catalog.json')).json(); base = Array.isArray(r) ? r : (Object.values(r).find(Array.isArray) || []); } catch {}
  let tab = 'prod', q = '', ctry = '', avail = '', page = 1;
  const getItems = () => {
    const ov = ls('eqm_admin_overrides_v1', {}), del = new Set(ls('eqm_deleted_ids_v1', [])), add = ls('eqm_admin_added_v1', []);
    return [...add, ...base].filter(x => !del.has(String(x.id||x.slug))).map(x => ({...x, ...(ov[String(x.id||x.slug)]||{})}));
  };
  const autoStudio = file => new Promise(res => {
    const img = new Image(), r = new FileReader();
    r.onload = () => { img.src = r.result; };
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 800; c.height = 800;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,800,800);
      const s = Math.min(720/img.width, 720/img.height), w = img.width*s, h = img.height*s;
      g.drawImage(img, (800-w)/2, (800-h)/2, w, h); res(c.toDataURL('image/webp', 0.88));
    }; r.readAsDataURL(file);
  });
  const modal = document.getElementById('modal'), mBox = document.getElementById('mBox');
  function openEdit(it){
    const isNew = !it; it = it || {id:'adm-'+Date.now(), name:'', country:'Togo', currency:'XOF', price:0, availabilityType:'local_stock', cat:'Équipements', desc:'', img:''};
    mBox.innerHTML = `<h3>${isNew?'Nouveau produit':'Modifier le produit'}</h3>
      <input id="fN" placeholder="Nom du produit" value="${(it.name||'').replace(/"/g,'&quot;')}">
      <div class="row"><input id="fP" type="number" placeholder="Prix" value="${it.price||0}" style="flex:1"><input id="fCu" value="${it.currency||'XOF'}" style="width:80px"></div>
      <div class="row"><input id="fCo" placeholder="Pays" value="${it.country||'Togo'}" style="flex:1"><select id="fAv" style="flex:1"><option value="local_stock" ${it.availabilityType==='local_stock'?'selected':''}>Local en stock</option><option value="request_quote" ${it.availabilityType!=='local_stock'?'selected':''}>Sur commande · Import</option></select></div>
      <textarea id="fD" rows="3" placeholder="Description">${it.desc||''}</textarea>
      <label style="font-size:13px;font-weight:600">Photo Auto-Studio 800×800 : <input type="file" id="fImg" accept="image/*"></label>
      <img id="fPrev" src="${it.img||''}" style="width:120px;height:120px;object-fit:contain;border:1px solid #e5e7eb;border-radius:10px">
      <div class="row"><button class="btn" id="fSave">Enregistrer</button><button class="btn sec" id="fClose">Annuler</button></div>`;
    let imgData = it.img || '';
    mBox.querySelector('#fImg').onchange = async e => { if(e.target.files[0]){ imgData = await autoStudio(e.target.files[0]); mBox.querySelector('#fPrev').src = imgData; } };
    mBox.querySelector('#fClose').onclick = () => modal.classList.remove('open');
    mBox.querySelector('#fSave').onclick = () => {
      const upd = {...it, name:mBox.querySelector('#fN').value.trim(), price:Number(mBox.querySelector('#fP').value)||0, currency:mBox.querySelector('#fCu').value.trim()||'XOF', country:mBox.querySelector('#fCo').value.trim(), availabilityType:mBox.querySelector('#fAv').value, desc:mBox.querySelector('#fD').value.trim(), img:imgData, imageUrl:imgData, status:'published'};
      if (isNew) { const a = ls('eqm_admin_added_v1', []); a.unshift(upd); ss('eqm_admin_added_v1', a); }
      else { const o = ls('eqm_admin_overrides_v1', {}); o[String(it.id||it.slug)] = upd; ss('eqm_admin_overrides_v1', o); }
      modal.classList.remove('open'); render();
    };
    modal.classList.add('open');
  }
  function render(){
    const items = getItems(), b2b = ls('eqm_b2b_requests_v1', []), app = document.getElementById('app');
    document.getElementById('cProd').textContent = items.length;
    document.getElementById('cB2b').textContent = b2b.length;
    if (tab === 'prod') {
      const countries = [...new Set(items.map(x=>x.country).filter(Boolean))].sort();
      const fil = items.filter(x => (!q || (x.name+' '+x.cat+' '+x.country).toLowerCase().includes(q)) && (!ctry || x.country===ctry) && (!avail || x.availabilityType===avail));
      const slice = fil.slice(0, page*24);
      app.innerHTML = `<div class="bar"><input id="sQ" placeholder="Rechercher..." value="${q}" style="flex:1;min-width:150px"><select id="sC"><option value="">Tous les pays</option>${countries.map(c=>`<option ${c===ctry?'selected':''}>${c}</option>`).join('')}</select><select id="sA"><option value="">Tous types</option><option value="local_stock" ${avail==='local_stock'?'selected':''}>Local</option><option value="request_quote" ${avail==='request_quote'?'selected':''}>Sur commande</option></select><button class="btn" id="bNew">+ Nouveau</button></div>
        <div class="grid">${slice.map(x=>`<div class="card"><img src="${x.img||''}" loading="lazy"><div class="row"><span class="pill">${x.country||'Import'}</span><span class="pill">${x.availabilityType==='local_stock'?'Local':'Import'}</span></div><b>${x.name}</b><div style="color:#6d28d9;font-weight:700">${x.price?x.price.toLocaleString()+' '+(x.currency||'XOF'):'Sur devis'}</div><div class="row"><button class="btn sec ed" data-id="${x.id||x.slug}">Modifier</button><button class="btn del rm" data-id="${x.id||x.slug}">Supprimer</button></div></div>`).join('')}</div>
        ${fil.length>slice.length?'<div style="text-align:center;margin:16px"><button class="btn sec" id="bMore">Charger plus ('+(fil.length-slice.length)+' restants)</button></div>':''}`;
      app.querySelector('#sQ').oninput = e => { q = e.target.value.toLowerCase(); page=1; render(); };
      app.querySelector('#sC').onchange = e => { ctry = e.target.value; page=1; render(); };
      app.querySelector('#sA').onchange = e => { avail = e.target.value; page=1; render(); };
      app.querySelector('#bNew').onclick = () => openEdit(null);
      if (app.querySelector('#bMore')) app.querySelector('#bMore').onclick = () => { page++; render(); };
      app.querySelectorAll('.ed').forEach(b => b.onclick = () => openEdit(items.find(x => String(x.id||x.slug)===b.dataset.id)));
      app.querySelectorAll('.rm').forEach(b => b.onclick = () => { if(!confirm('Supprimer cette offre ?')) return; const d = ls('eqm_deleted_ids_v1', []); d.push(b.dataset.id); ss('eqm_deleted_ids_v1', [...new Set(d)]); render(); });
    } else if (tab === 'b2b') {
      app.innerHTML = b2b.length ? b2b.map((r,i)=>`<div class="card" style="margin-bottom:10px"><b>${r.type||'RFQ'} · ${r.product||''}</b><div>Client: ${r.name||''} (${r.phone||''}) · Qté: ${r.qty||1} · ${r.country||''}</div><div>${r.note||''}</div><div class="row"><span class="pill">${r.status||'Nouveau'}</span><button class="btn sec st" data-i="${i}">Marquer traité</button></div></div>`).join('') : '<div class="card">Aucune demande B2B enregistrée pour le moment.</div>';
      app.querySelectorAll('.st').forEach(b => b.onclick = () => { b2b[b.dataset.i].status = 'Traité'; ss('eqm_b2b_requests_v1', b2b); render(); });
    } else {
      const ads = ls('eqm_admin_ads_v1', {nicelia:true, video:true, carousel:true, partners:true});
      app.innerHTML = `<div class="card"><h3>Visibilité Publicités & Partenaires</h3>${[['nicelia','Carte Sponsorisée Nicelia (nicelia.com)'],['video','Publicité Vidéo Animée'],['carousel','Carrousel 7 Slides'],['partners','Bandeau Logos Partenaires']].map(([k,l])=>`<label class="row"><input type="checkbox" data-k="${k}" ${ads[k]!==false?'checked':''}> ${l}</label>`).join('')}</div>`;
      app.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = () => { ads[c.dataset.k] = c.checked; ss('eqm_admin_ads_v1', ads); });
    }
  }
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => { document.querySelectorAll('.tab').forEach(t=>t.classList.remove('on')); b.classList.add('on'); tab = b.dataset.t; render(); });
  document.getElementById('btnExport').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getItems(),null,2)],{type:'application/json'})); a.download = 'equipmall_preconfigured_catalog.json'; a.click(); };
  render();
})();
