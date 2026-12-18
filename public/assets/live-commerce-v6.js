/* Real orders and installments inside the existing catalogue and wallet. */
(() => {
  const app=document.getElementById('app');
  if (!app) return;
  const el=(parent,name,text)=>{
    const n=document.createElement(name);
    if(text!=null)n.textContent=text;
    parent.append(n);return n;
  };
  const money=(amount,currency)=>new Intl.NumberFormat('fr',{style:'currency',currency}).format(amount);
  const button=(box,label,fn)=>{
    const b=el(box,'button',label);b.type='button';b.className='btn btn-outline';
    b.onclick=async()=>{
      b.disabled=true;
      try{if(await fn()==='complete')b.dataset.complete='true';}
      catch(e){message(box,e.message||'Opération non confirmée. Réessayez.');}
      finally{b.disabled=b.dataset.complete==='true';}
    };
  };
  function message(box,value){
    let status=box.querySelector(':scope > [role="status"]');
    if(!status){status=el(box,'p');status.setAttribute('role','status');}
    status.textContent=value;
  }
  function link(box,title,href){
    const a=el(box,'a',title);a.href=href;a.className='btn btn-outline';return a;
  }
  const client=()=>typeof eqmSupabase!=='undefined'&&eqmSupabase;
  async function session(c){const {data,error}=await c.auth.getSession();if(error)throw error;return data.session;}
  function identify(box,c){
    if(box.querySelector('form[data-eqm-auth]'))return;
    const form=el(box,'form');form.dataset.eqmAuth='1';
    const label=el(form,'label','Adresse e-mail de votre compte');const input=el(label,'input');
    input.type='email';input.required=true;input.autocomplete='email';
    const submit=el(form,'button','Recevoir mon lien de connexion');submit.type='submit';submit.className='btn btn-orange';
    form.onsubmit=async e=>{
      e.preventDefault();submit.disabled=true;
      try{
        const {error}=await c.auth.signInWithOtp({email:input.value.trim(),options:{emailRedirectTo:location.origin+location.pathname}});
        message(form,error?'Envoi du lien indisponible.':'Consultez votre messagerie pour ouvrir votre session EQUIPMALL.');
      }catch{message(form,'Connexion indisponible.');}finally{submit.disabled=false;}
    };
  }
  function retryKey(key){
    let v=sessionStorage.getItem(key);
    if(!v){v=crypto.randomUUID();sessionStorage.setItem(key,v);}
    return v;
  }
  function amountInput(box,labelText,min,max){
    const label=el(box,'label',labelText);const input=el(label,'input');
    input.type='number';input.step='1';input.min=String(min);input.max=String(max);input.value=String(min);input.required=true;
    return input;
  }
  async function catalogue(box,c,market){
    el(box,'h2','Commander sur stock local');if(!market){message(box,'Sélectionnez votre pays de vente.');return;}
    if(!c){message(box,'Connectez-vous à Internet pour consulter le stock.');return;}
    const {data,error}=await c.from('eqm_product_offers').select('id,offer_title,price,currency_code,market_code,unit,moq,stock_quantity,published_at,expires_at')
      .eq('market_code',market).eq('status','published').eq('availability_type','local_stock').eq('price_type','fixed')
      .in('source_type',['own_stock','local_supplier','partner']).gt('stock_quantity',0).gt('price',0).order('offer_title');
    if(error)throw Error('Le stock de ce marché est momentanément inaccessible.');
    const offers=(data||[]).filter(o=>(!o.expires_at||Date.parse(o.expires_at)>Date.now())&&(!o.published_at||Date.parse(o.published_at)<=Date.now())&&o.stock_quantity>=Math.max(1,Math.ceil(o.moq||1)));
    if(!offers.length){message(box,'Aucune offre locale en stock publiée pour ce marché.');return;}
    for(const o of offers){
      const card=el(box,'article');el(card,'h3',o.offer_title||'Offre EQUIPMALL');
      el(card,'p',money(o.price,o.currency_code)+' par '+o.unit+' · Stock déclaré : '+o.stock_quantity);
      const qty=amountInput(card,'Quantité',Math.max(1,Math.ceil(o.moq||1)),Math.floor(o.stock_quantity));
      button(card,'Commander',async()=>{
        if(!qty.reportValidity())return;
        const s=await session(c);if(!s){identify(card,c);return;}
        const k=['eqm-order',s.user.id,o.id,qty.value,o.price,o.currency_code].join('/');
        const {data:id,error}=await c.rpc('eqm_v6_order_local',{p_offer:o.id,p_quantity:qty.valueAsNumber,p_unit_price:o.price,p_currency:o.currency_code,p_request_key:retryKey(k)});
        if(error)throw Error('Commande non confirmée. Vérifiez le prix et la quantité avant de réessayer.');
        sessionStorage.removeItem(k);
        message(card,'Commande '+id+' enregistrée. Le vendeur doit confirmer le stock avant paiement.');
        link(card,'Suivre ma commande','#/wallet');return 'complete';
      });
      const phone=typeof eqmSite!=='undefined'?String(eqmSite.whatsapp?.[0]||'').replace(/\D/g,''):'';
      if(/^\d{8,15}$/.test(phone)){
        const a=link(card,'Commander par WhatsApp','#');a.rel='noopener noreferrer';a.target='_blank';
        a.onclick=e=>{
          if(!qty.reportValidity()){e.preventDefault();return;}
          const msg=['Bonjour EQUIPMALL, je souhaite commander '+qty.value+' × '+(o.offer_title||'produit'),money(o.price,o.currency_code)+' par '+o.unit,'Marché '+o.market_code,'Réf. offre '+o.id].join('\n');
          a.href='https://wa.me/'+phone+'?text='+encodeURIComponent(msg);
        };
      }
    }
  }
  async function myOrders(box,c){
    el(box,'h2','Mes commandes et mon E‑Livret de réservation');
    if(!c){message(box,'Une connexion Internet est nécessaire pour consulter vos versements.');return;}
    const s=await session(c);if(!s){identify(box,c);return;}
    const {data,error}=await c.from('eqm_orders').select('id,order_number,currency_code,grand_total,order_status,payment_status,created_at')
      .eq('buyer_user_id',s.user.id).order('created_at',{ascending:false}).limit(50);
    if(error)throw Error('Impossible de charger vos commandes.');
    if(!data.length){message(box,'Vous n’avez encore aucune commande enregistrée.');link(box,'Voir le catalogue','#/catalog');return;}
    for(const o of data){
      const card=el(box,'article');el(card,'h3',o.order_number);el(card,'p','Total : '+money(o.grand_total,o.currency_code));
      if(o.order_status==='pending_confirmation'){
        message(card,'En attente de confirmation du stock.');
        button(card,'Annuler cette demande',async()=>{const {error}=await c.rpc('eqm_v6_cancel_local_request',{p_order:o.id});if(error)throw Error('Annulation indisponible.');refresh(box);});continue;
      }
      if(o.order_status==='cancelled'){message(card,'Commande annulée.');continue;}
      if(o.currency_code!=='XOF'){message(card,'Pour cette devise, contactez le service commercial de votre marché.');continue;}
      const {data:book,error:readError}=await c.rpc('eqm_v6_my_installment_book',{p_order:o.id});
      if(readError){message(card,'Solde momentanément indisponible.');continue;}
      if(book?.refund_under_review){message(card,'Un remboursement est en cours de rapprochement.');continue;}
      if(!book && !['unpaid','pending'].includes(o.payment_status)){message(card,'Consultez votre historique auprès du service commercial.');continue;}
      const due=book?.remaining_xof??o.grand_total;
      el(card,'p','Reste à payer : '+money(due,'XOF'));
      if(due===0){message(card,'Commande soldée.');continue;}
      if(!['confirmed','processing'].includes(o.order_status))continue;
      const field=amountInput(card,'Versement (F CFA)',1,due);field.value=String(due);
      button(card,'Payer ce versement',async()=>{
        if(!field.reportValidity())return;
        const key=['eqm-installment',s.user.id,o.id,due,field.value].join('/');
        const {data:tx,error}=await c.functions.invoke('fedapay-create-checkout',{body:{order_id:o.id,amount_xof:field.valueAsNumber,request_key:retryKey(key)}});
        if(error)throw Error('Le paiement n’a pas pu être ouvert. Aucun versement n’est confirmé ici.');
        if(!tx?.checkout_url){message(card,'État du versement : '+tx.status);return;}
        if(tx.environment==='sandbox'){message(card,'Mode test FedaPay, sans encaissement réel.');link(card,'Ouvrir le paiement de test',tx.checkout_url);return;}
        if(tx.environment==='live' && new URL(tx.checkout_url).protocol==='https:')location.assign(tx.checkout_url);
      });
    }
  }
  function refresh(box){box.remove();mount();}
  function mount(){
    const route=location.hash.replace(/^#\/?/,'').split(/[/?]/)[0];
    if(route!=='catalog'&&route!=='wallet')return;
    const container=app.querySelector('main .wrap')||app.querySelector('main');if(!container)return;
    const market=typeof EQM_COUNTRY_CODES!=='undefined'&&typeof state!=='undefined'?EQM_COUNTRY_CODES[state.market]:'';
    const current=container.querySelector(':scope > [data-live-commerce]');
    const key=route+'-'+market;
    if(current?.dataset.liveCommerce===key)return;
    current?.remove();
    const box=document.createElement('section');box.dataset.liveCommerce=key;box.className='eqm-live-commerce';
    container.prepend(box);
    (route==='catalog'?catalogue(box,client(),market):myOrders(box,client())).catch(err=>message(box,err.message));
  }
  /* R78: legacy subtree MutationObserver disabled */window.addEventListener('hashchange',mount);mount();
})();
