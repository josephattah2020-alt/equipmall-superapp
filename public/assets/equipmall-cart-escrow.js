(function(){
  const ls = k => { try { return JSON.parse(localStorage.getItem(k)||'[]'); } catch { return []; } };
  const ss = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  function openCart(){
    let d = document.getElementById('eqmCartDrawer'); if(d) d.remove();
    const cart = ls('eqm_cart_v1'), cur = (cart[0]&&cart[0].currency)||'XOF';
    const tot = cart.reduce((s,x)=>s+(Number(x.price)||0)*(x.qty||1),0);
    d = document.createElement('div'); d.id='eqmCartDrawer';
    d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;display:flex;justify-content:flex-end';
    d.innerHTML=`<div style="background:#fff;width:100%;max-width:390px;height:100%;padding:16px;display:flex;flex-direction:column;gap:10px;overflow:auto;font-family:system-ui">
      <div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;color:#4c1d95">Panier · Trade Assurance</h3><button id="cX" style="border:0;background:#ede9fe;color:#4c1d95;padding:6px 11px;border-radius:8px;font-weight:700">✕</button></div>
      <div style="background:#f5f3ff;border:1px solid #ddd6fe;padding:9px;border-radius:10px;font-size:12px;color:#4c1d95"><b>Protection Escrow EQUIPMALL</b> : paiement FedaPay sécurisé jusqu'à livraison confirmée.</div>
      ${cart.length?cart.map((x,i)=>`<div style="display:flex;gap:8px;align-items:center;border-bottom:1px solid #f3f4f6;padding-bottom:8px"><img src="${x.img||''}" style="width:46px;height:46px;object-fit:contain;border:1px solid #eee;border-radius:8px"><div style="flex:1;font-size:13px"><b>${x.name}</b><div style="color:#6d28d9">${(Number(x.price)||0).toLocaleString()} ${x.currency||cur} × ${x.qty||1}</div></div><button data-i="${i}" class="cRm" style="border:0;background:#fee2e2;color:#b91c1c;padding:4px 8px;border-radius:6px">✕</button></div>`).join(''):'<div style="color:#6b7280;font-size:14px">Panier vide.</div>'}
      <div style="margin-top:auto;border-top:1px solid #e5e7eb;padding-top:10px"><div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:10px"><span>Total</span><span style="color:#6d28d9">${tot.toLocaleString()} ${cur}</span></div>
      <button id="cPay" style="width:100%;background:linear-gradient(135deg,#5b21b6,#7c3aed);color:#fff;border:0;padding:12px;border-radius:11px;font-weight:700">Payer avec FedaPay (Escrow)</button></div></div>`;
    d.querySelector('#cX').onclick=()=>d.remove();
    d.querySelectorAll('.cRm').forEach(b=>b.onclick=()=>{cart.splice(b.dataset.i,1);ss('eqm_cart_v1',cart);openCart();});
    d.querySelector('#cPay').onclick=()=>{if(!cart.length)return; const o={id:'CMD-'+Date.now(),items:cart,total:tot,currency:cur,status:'En attente FedaPay',at:new Date().toISOString()}; const l=ls('eqm_orders_v1'); l.unshift(o); ss('eqm_orders_v1',l); if(window.eqmStartFedaPayCheckout)window.eqmStartFedaPayCheckout(o); else alert('Commande '+o.id+' enregistrée ('+tot.toLocaleString()+' '+cur+').');};
    document.body.appendChild(d);
  }
  window.eqmOpenCartDrawer = openCart;
  document.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if(!b) return;
    if (/^\+\s*(Panier|Cart|Carrinho|Carrito)$/i.test((b.textContent||'').trim())) {
      const c = b.closest('.eqm-prod-card,.card,article,div'), name = c && (c.querySelector('h3,h4,b,.title')?.textContent||'').trim();
      const pr = c && (c.textContent.match(/([\d\s]+)\s*(XOF|NGN|GHS|GMD|USD|EUR)/)||[])[1];
      const cur = (c && (c.textContent.match(/(XOF|NGN|GHS|GMD|USD|EUR)/)||[])[1]) || 'XOF';
      if (name && window.addToCart) { e.preventDefault(); e.stopPropagation(); window.addToCart({name, price:Number((pr||'0').replace(/\s/g,''))||0, currency:cur, img:c.querySelector('img')?.src||''}); openCart(); }
    }
  }, true);
})();
