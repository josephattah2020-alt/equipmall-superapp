(function(){
  const ls = (k,d) => { try { return JSON.parse(localStorage.getItem(k)||'null') ?? d; } catch { return d; } };
  const ss = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const _fetch = window.fetch.bind(window);
  window.fetch = async function(u, o){
    const res = await _fetch(u, o);
    if (typeof u === 'string' && u.includes('equipmall_preconfigured_catalog.json')) {
      try {
        const data = await res.clone().json();
        const ov = ls('eqm_admin_overrides_v1', {}), del = new Set(ls('eqm_deleted_ids_v1', [])), add = ls('eqm_admin_added_v1', []);
        const patch = arr => [...add, ...arr].filter(x => !del.has(String(x.id||x.slug))).map(x => ({...x, ...(ov[String(x.id||x.slug)]||{})}));
        const out = Array.isArray(data) ? patch(data) : Object.fromEntries(Object.entries(data).map(([k,v]) => [k, Array.isArray(v) ? patch(v) : v]));
        return new Response(JSON.stringify(out), {status:200, headers:{'Content-Type':'application/json'}});
      } catch {}
    }
    return res;
  };
  const toast = msg => { const t=document.createElement('div'); t.textContent=msg; t.style.cssText='position:fixed;bottom:74px;left:50%;transform:translateX(-50%);background:#3b0764;color:#fff;padding:10px 16px;border-radius:12px;z-index:99999;font:600 13px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25)'; document.body.appendChild(t); setTimeout(()=>t.remove(),2600); };
  const updateBadge = () => { const n = ls('eqm_cart_v1', []).reduce((a,b)=>a+(b.qty||1),0); document.querySelectorAll('[data-cart-count],.cart-count,.badge-cart').forEach(e=>e.textContent=n); };
  window.addToCart = function(item){
    const cart = ls('eqm_cart_v1', []); const id = String(item.id||item.name);
    const f = cart.find(x => String(x.id||x.name)===id);
    if (f) f.qty = (f.qty||1)+1; else cart.push({id, name:item.name||'Produit', price:Number(item.price)||0, currency:item.currency||'XOF', img:item.img||'', qty:1});
    ss('eqm_cart_v1', cart); updateBadge(); toast('Ajouté au panier : '+(item.name||'Produit'));
  };
  window.submitRfq = function(type, product, country){
    const ov = document.createElement('div');
    ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px';
    ov.innerHTML=`<div style="background:#fff;border-radius:16px;padding:18px;width:100%;max-width:420px;font-family:system-ui;display:flex;flex-direction:column;gap:9px">
      <h3 style="margin:0;color:#4c1d95">${type} · EQUIPMALL B2B</h3>
      <div style="font-size:13px;color:#374151"><b>${product||'Offre EQUIPMALL'}</b> (${country||'Multi-pays'})</div>
      <input id="bN" placeholder="Nom / Entreprise" style="padding:9px;border:1px solid #d1d5db;border-radius:9px">
      <input id="bP" placeholder="Téléphone / WhatsApp" style="padding:9px;border:1px solid #d1d5db;border-radius:9px">
      <input id="bQ" type="number" value="1" min="1" placeholder="Quantité" style="padding:9px;border:1px solid #d1d5db;border-radius:9px">
      <textarea id="bM" rows="2" placeholder="Incoterm (FOB/CIF/DDP), port ou détails..." style="padding:9px;border:1px solid #d1d5db;border-radius:9px"></textarea>
      <div style="display:flex;gap:8px"><button id="bOk" style="flex:1;background:#6d28d9;color:#fff;border:0;padding:10px;border-radius:10px;font-weight:700">Envoyer</button><button id="bNo" style="background:#ede9fe;color:#4c1d95;border:0;padding:10px 14px;border-radius:10px;font-weight:600">Fermer</button></div></div>`;
    ov.querySelector('#bNo').onclick = () => ov.remove();
    ov.querySelector('#bOk').onclick = () => {
      const req = {type, product, country, name:ov.querySelector('#bN').value.trim()||'Client', phone:ov.querySelector('#bP').value.trim(), qty:Number(ov.querySelector('#bQ').value)||1, note:ov.querySelector('#bM').value.trim(), status:'Nouveau', at:new Date().toISOString()};
      const list = ls('eqm_b2b_requests_v1', []); list.unshift(req); ss('eqm_b2b_requests_v1', list);
      ov.remove(); toast(type+' enregistrée ! Visible dans /admin/');
    };
    document.body.appendChild(ov);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return;
    const tx = (b.textContent||'').trim();
    if (/^(Cotation|LOI|Échantillon|Inspection|Devis|RFQ Quote|Purchase LOI|Sample|Quote)$/i.test(tx)) {
      const card = b.closest('.eqm-prod-card,.card,article,div');
      const prod = card && (card.querySelector('h3,h4,b,.title')?.textContent||'').trim();
      const sel = document.querySelector('select'); const ctry = sel ? sel.options[sel.selectedIndex]?.text : '';
      e.preventDefault(); e.stopPropagation(); window.submitRfq(tx, prod, ctry);
    }
  }, true);
  setTimeout(updateBadge, 500);
})();
