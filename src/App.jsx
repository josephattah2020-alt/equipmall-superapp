import EquipmallV8Shell from './components/v8/EquipmallV8Shell.jsx';
const EcosystemV8Hub = React.lazy(() => import('./components/v8/EcosystemV8Hub.jsx'));
import { formatProductPrice, isQuoteProduct, getQuoteLabel } from './utils/pricingEngine.ts';
import { langForCountry } from './utils/countryLangMap.js';
import { setAutoI18nLang } from './utils/autoI18nEngine.js';
import { matchesProduct } from './utils/discoveryCore.js';
const AdminAuthGate = React.lazy(() => import('./components/AdminAuthGate.jsx'));
const AdminSuite = React.lazy(() => import('./components/AdminSuite.jsx'));
const BrandsBar = lazy(() => import('./components/BrandsBar.jsx'));
const BrandLogo = lazy(() => import('./components/BrandLogo.jsx'));
import React, { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { Home, LayoutGrid, MessageSquare, ShoppingCart, User, Search } from 'lucide-react';
import { LOCAL_MARKETS, LANGS, getAll249Countries } from './data/markets.js';
import { SERVICES_PRO, JOBS_LIST, DIGITAL_SAAS, COMPANIES_DIR } from './data/ecosystemData.js';
import ProductDetailModal, { prodImg } from './components/ProductDetailModal.jsx';
const Footer = lazy(() => import('./components/Footer.jsx'));
const ShowcaseSections = lazy(() => import('./components/ShowcaseSections.jsx'));
const AdvancedServicesBar = lazy(() => import('./components/AdvancedServicesBar.jsx'));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard.jsx'));
const VerifyModal = lazy(() => import('./components/VerifyModal.jsx'));
const PublicationModal = lazy(() => import('./components/PublicationModal.jsx'));
import { loadI18n } from './utils/i18nEngine.js';
const AlibabaChat = lazy(() => import('./components/AlibabaChat.jsx'));
const LoiModal = lazy(() => import('./components/LoiModal.jsx'));
import { tr } from './data/uiI18n.js';
import { AdsRail, ChatPanel, WalletPanel, PlansPanel } from './components/EcosystemHub.jsx';
import { fmtCur } from './utils/logistics.js';
export default function App(){
  const [products,setProducts]=useState([]);
  const UT={en:['Catalog','Marketplace','Services','Jobs','SaaS','Directory','Search...'],es:['Catálogo','Marketplace','Servicios','Empleos','SaaS','Directorio','Buscar...'],ar:['كتالوج','السوق','خدمات','وظائف','SaaS','الدليل','بحث...']};const [lang,setLang]=useState('fr');
  const [v8NativeHome, setV8NativeHome] = useState(true);
  const [showV8Hub, setShowV8Hub] = useState(() => /\/(ecosystem|direct|rfq|industrial|services|jobs|projects|rental|logistics|parts|digital)/.test(window.location.pathname));
  useEffect(() => { setAutoI18nLang(lang); }, [lang]);const tU=UT[lang]||['Catalogue EQUIPMALL','Marketplace Produits','Services Pro','Emplois','SaaS','Annuaire','Produit, secteur, pays...'];
  const [activePub,setActivePub]=useState(null);const [hz,setHz]=useState(true);const [tax,setTax]=useState({});
  const [verifyRef,setVerifyRef]=useState(()=>((location.hash.match(/verify\/([^/?]+)/)||[])[1]||''));
  useEffect(()=>{if(lang&&lang!=='fr')loadI18n();},[lang]);
  const [market,setMarket]=useState(LOCAL_MARKETS[0]);
  useEffect(() => {
    const targetLang = langForCountry(market?.code || market?.name);
    if (targetLang && targetLang !== lang) setLang(targetLang);
  }, [market?.code, market?.name]);
  const [tab,setTab]=useState('eqm');
  const [avail,setAvail]=useState('all');
  const [nav,setNav]=useState(()=>location.search.includes('admin=1')?'admin':'home');
  const [q,setQ]=useState('');
  const [cat,setCat]=useState('Tous');
  const [selected,setSelected]=useState(null);
  const [cart,setCart]=useState([]);
  const [loiItem,setLoiItem]=useState(null);
  const [activeChat,setActiveChat]=useState(null);
  const [threads,setThreads]=useState([{id:'eqm',name:'EQUIPEMENTS EXPERT',company:'Showroom Officiel EQUIPMALL',msgs:[{id:1,txt:'Bonjour ! Demandez un devis ou une LOI ici.'}]},{id:'yuz',name:'YUZUAK Export',company:'Usine Irrigation Turquie',msgs:[{id:2,txt:'Hello! Ask for FOB/CIF pricing or QC video.'}]}]);
  const [msgs,setMsgs]=useState([{id:1,from:'EQUIPMALL Support',txt:'Bienvenue ! Posez vos questions devis ou sourcing.',t:'Maintenant'}]);
  useEffect(()=>{fetch('/data/v7_catalog.json').then(r=>r.json()).then(d=>setProducts(d.products||[])).catch(()=>{});},[]);
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=['ar','he'].includes(lang)?'rtl':'ltr';},[lang]);
  useEffect(()=>{
    const onPop=()=>{if(selected){setSelected(null);return;}if(nav!=='home'){setNav('home');return;}if(tab!=='eqm'){setTab('eqm');}};
    window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop);
  },[selected,nav,tab]);
  const go=(n,t=tab)=>{window.history.pushState({n,t},'');setNav(n);setTab(t);};
  const openP=(p)=>{window.history.pushState({p:p.id},'');setSelected(p);};
  const all249=useMemo(()=>getAll249Countries(lang),[lang]);
  const cats=useMemo(()=>['Tous',...new Set(products.map(p=>p.cat).filter(Boolean))].slice(0,14),[products]);
  const list=useMemo(()=>{
    const ql=q.toLowerCase();
    return products.filter(p=>{
      if(tab==='eqm'&&p.channel!=='equipmall')return false;if(tax.div&&p.division!==tax.div)return false;if(tax.sec&&p.sector!==tax.sec)return false;if(tax.cat&&p.cat!==tax.cat)return false;if(tax.sub&&p.subcat!==tax.sub)return false;
      if(tab==='mkt_prod'&&p.channel!=='marketplace')return false;
      const loc=String(p.availabilityType||'').toLowerCase().includes('local');
      const pc=(p.country||'').toUpperCase();
if(tax.country&&p.country!==tax.country)return false;if(tax.stock==='local'&&!loc)return false;if(tax.stock==='import'&&loc)return false;
      const hasTaxFilter=Boolean(tax.div||tax.sec||tax.cat||tax.sub||tax.country||tax.stock||tax.brand||tax.condition||tax.saleMode);
      if(!ql){if(avail==='all'&&!hasTaxFilter&&loc&&pc!==market.code)return false;
      if(avail==='local'&&(!loc||pc!==market.code))return false;
      if(avail==='import'&&loc)return false;
      if(avail==='other_local'&&(!loc||pc===market.code))return false;
      if(cat!=='Tous'&&p.cat!==cat)return false;}
      return matchesProduct(p,q);
    }).sort((a,b)=>((b.imageUrl||(b.img&&b.img!=='photo-pending.svg'))?1:0)-((a.imageUrl||(a.img&&a.img!=='photo-pending.svg'))?1:0)).slice(0,60);
  },[products,tab,avail,market,cat,q,tax]);
  if(nav==='admin') return <React.Suspense fallback={<div style={{padding:28,textAlign:'center'}}>Chargement Admin...</div>}><AdminAuthGate onExit={()=>setNav('home')}><AdminSuite products={products} setProducts={setProducts} onExit={()=>setNav('home')}/></AdminAuthGate></React.Suspense>;
    if (v8NativeHome && !(typeof showAdmin !== 'undefined' && showAdmin)) {
    return (
      <EquipmallV8Shell
        rawProducts={typeof products !== 'undefined' ? products : []}
        lang={typeof lang !== 'undefined' ? lang : 'fr'}
        setLang={typeof setLang === 'function' ? setLang : undefined}
        market={typeof market !== 'undefined' ? market : { code: 'TG', name: 'Togo', currency: 'XOF' }}
        cartCount={typeof cart !== 'undefined' && Array.isArray(cart) ? cart.length : 0}
        onAddToCart={typeof addToCart === 'function' ? addToCart : undefined}
        onOpenCart={typeof setShowCart === 'function' ? () => { setV8NativeHome(false); setShowCart(true); } : () => setV8NativeHome(false)}
        onOpenAdmin={typeof setShowAdmin === 'function' ? () => { setV8NativeHome(false); setShowAdmin(true); } : () => setV8NativeHome(false)}
        onSwitchClassicV7={() => setV8NativeHome(false)}
      />
    );
  }

  return (<Suspense fallback={<div style={{padding:24,textAlign:"center"}}>Chargement...</div>}><div dir={lang==="ar"||lang==="he"?"rtl":"ltr"}>
    <div className="top-geo"><div className="wrap">
      <span>{market.flag} <b>{market.name}</b> · 10 locaux & 249 import</span>
      <div style={{display:'flex',gap:6}}>
        <select value={market.code} onChange={e=>{const f=LOCAL_MARKETS.find(m=>m.code===e.target.value)||all249.find(c=>c.code===e.target.value);if(f){setMarket({code:f.code,name:f.name,flag:f.flag||'🌍',cur:f.cur||'USD'});if(f.lang)setLang(f.lang);}}}>
          <optgroup label="10 Marchés Locaux">{LOCAL_MARKETS.map(m=><option key={m.code} value={m.code}>{m.flag} {m.name}</option>)}</optgroup>
          <optgroup label="249 Pays Import">{all249.map(c=><option key={c.code} value={c.code}>{c.flag} {c.name} ({c.cur})</option>)}</optgroup>
        </select>
        <select value={lang} onChange={e=>setLang(e.target.value)}>{LANGS.map(([c,l])=><option key={c} value={c}>{l}</option>)}</select>
      </div>
    </div></div>
    <header className="hdr"><div className="wrap">
      <div className="hdr-top">
        <div onClick={()=>go('home','eqm')} style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer'}}>
          <BrandLogo/>
          
        </div>
        <div style={{display:'flex',gap:10}}>
          <button onClick={()=>go('cart')} style={{background:'none',border:0,position:'relative'}}><ShoppingCart size={22} color="#07143A"/><span style={{position:'absolute',top:-6,right:-6,background:'#FF5500',color:'#fff',borderRadius:99,fontSize:10,padding:'1px 5px'}}>{cart.length}</span></button>
          <button onClick={()=>go('acc')} style={{background:'none',border:0}}><User size={22} color="#07143A"/></button>
        </div>
      </div>
      <div className="sbar">
        <select value={tab} onChange={e=>go('home',e.target.value)}>
          <option value="eqm">Catalogue EQUIPMALL</option><option value="mkt_prod">Marketplace Produits</option>
          <option value="services">Services Pro</option><option value="jobs">Emplois & Missions</option>
          <option value="saas">Numérique & SaaS</option><option value="companies">Annuaire</option>
        </select>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder={tU[6]}/>
        <button onClick={()=>go('home',tab)}><Search size={16}/></button>
      </div>
      <div className="tabs">
        {[['eqm',tU[0]],['mkt_prod',tU[1]],['services',tU[2]],['jobs',tU[3]],['saas',tU[4]],['companies',tU[5]]].map(([k,l])=>(
          <button key={k} className={`tab ${tab===k?'on':''}`} onClick={()=>go('home',k)}>{l}</button>
        ))}
      </div>
    </div></header>
    <main className="wrap" style={{paddingTop:10}}>{nav==="home"&&<AdvancedServicesBar lang={lang} market={market} onAction={t=>setLoiItem({name:t,price:0})}/>}
      {nav==='home'&&(tab==='eqm'||tab==='mkt_prod')&&(<><BrandsBar lang={lang} items={products} filter={tax} onFilter={setTax}/>
        <AdsRail onOpenAds={()=>go('acc')}/>
        <div className="hscroll">{list.slice(0,8).map(p=><div key={'h'+p.id} className="pcard" style={{width:155}} onClick={()=>openP(p)}><div className="pimg"><img onError={e=>{e.currentTarget.src="/assets/ad-container-freight.jpg";}} src={prodImg(p)} alt={p.name}/></div><div className="pinfo"><div style={{fontSize:11,fontWeight:600}}>{p.name.slice(0,26)}</div><div className="pprice">{Number(p.price)>0?fmtCur(p.currency==='USD'?+p.price:+p.price/600,market.cur):'Sur devis'}</div></div></div>)}</div>
        <div className="hero">
          <div style={{fontSize:11,opacity:.9}}>{tab==='eqm'?'CATALOGUE PRINCIPAL EQUIPMALL · SHOWROOM & SOURCING':'MARKETPLACE VENDEURS & FABRICANTS VÉRIFIÉS'}</div>
          <h2 style={{margin:'4px 0 8px',fontSize:18}}>{tab==='eqm'?`Stock Local ${market.name} & Import 249 Pays`:'Offres directes Usines & Distributeurs'}</h2>
          <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
            {[['all','Tout'],['local',`Stock Local (${market.code})`],['import',tr(lang,'imp')],['other_local',tr(lang,'otherLoc')]].map(([k,l])=>(
              <button key={k} className={`tab ${avail===k?'on':''}`} onClick={()=>setAvail(k)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="tabs">{cats.map(c=><button key={c} className={`tab ${cat===c?'on':''}`} onClick={()=>setCat(c)}>{c}</button>)}</div>
        <button className="btn-outline" style={{margin:"4px 12px",padding:"4px 10px",fontSize:12}} onClick={()=>setHz(!hz)}>{hz?"↕ Grille":"↔ Défiler"}</button><button className="btn-outline" style={{margin:"4px"}} onClick={()=>document.querySelector('.pgrid')?.scrollBy({left:-250,behavior:'smooth'})}>◀</button><button className="btn-outline" style={{margin:"4px"}} onClick={()=>document.querySelector('.pgrid')?.scrollBy({left:250,behavior:'smooth'})}>▶</button><div className={hz?"pgrid horiz":"pgrid"}>{list.map(p=>(
          <div key={p.id} className="pcard" onClick={()=>openP(p)}>
            <div className="pimg"><img onError={e=>{e.currentTarget.src="/assets/ad-container-freight.jpg";}} src={prodImg(p)} alt={p.name} loading="lazy"/><span className="pbadge">{p.country||'TG'} · {p.channel==='equipmall'?'EQUIPMALL':'Vendeur'}</span></div>
            <div className="pinfo">
              <div style={{fontSize:12,fontWeight:600,lineHeight:1.25}}>{p.name}</div>
              <div className="pprice">{Number(p.price)>0?fmtCur(p.currency==='USD'?+p.price:+p.price/600,market.cur):getQuoteLabel(lang)}</div>
              <div style={{fontSize:11,color:'#64748B'}}>{p.city||p.country} · {p.stockStatus||'Vérifié'}</div>
            </div>
          </div>
        ))}</div>
      </>)}
      {nav==='home'&&tab==='services'&&<div className="mkt-grid">{SERVICES_PRO.map(s=><div key={s.id} className="mkt-card pub-card" onClick={()=>setActivePub({...s,_type:"Service Pro",org:s.provider,loc:s.city,img:"/assets/ad-container-freight.jpg"})}><img src="/assets/ad-container-freight.jpg" alt="" style={{width:'100%',height:110,objectFit:'cover',borderRadius:8,marginBottom:8}}/><b>{s.title}</b><div style={{fontSize:12,color:'#5B21B6'}}>{s.provider} · {s.city}</div><p style={{fontSize:12}}>{s.desc}</p><b>{s.price}</b></div>)}</div>}
      {nav==='home'&&tab==='jobs'&&<div className="mkt-grid">{JOBS_LIST.map(j=><div key={j.id} className="mkt-card pub-card" onClick={()=>setActivePub({...j,_type:"Emploi",org:j.company,loc:j.city,img:"/assets/editorial-generated/03bcd7d6fa3fab0a36419121.webp"})}><img src="/assets/editorial-generated/1200948d1c73bbfba856fb04.webp" alt="" style={{width:'100%',height:110,objectFit:'cover',borderRadius:8,marginBottom:8}}/><b>{j.title}</b><div style={{fontSize:12,color:'#E54D0E'}}>{j.company} · {j.city}</div><p style={{fontSize:12}}>{j.desc}</p><b>{j.salary}</b></div>)}</div>}
      {nav==='home'&&tab==='saas'&&<div className="mkt-grid">{DIGITAL_SAAS.map(d=><div key={d.id} className="mkt-card pub-card" onClick={()=>setActivePub({...d,_type:"SaaS",org:d.vendor,img:"/assets/ad-container-freight.jpg"})}><img src="/assets/ad-container-freight.jpg" style={{width:'100%',height:110,objectFit:'cover',borderRadius:8,marginBottom:8}}/><b>{d.title}</b><div style={{fontSize:12,color:'#4F46E5'}}>{d.vendor}</div><p style={{fontSize:12}}>{d.desc}</p><b>{d.price}</b></div>)}</div>}
      {nav==='home'&&tab==='companies'&&<div className="mkt-grid">{COMPANIES_DIR.map(c=><div key={c.id} className="mkt-card pub-card" onClick={()=>setActivePub({...c,_type:"Annuaire",org:c.channel,loc:c.city,desc:c.sector,img:"/assets/editorial-generated/20ac71e007013b966c21f44e.webp"})}><img src="/assets/editorial-generated/224e4c0b199a70c954022772.webp" style={{width:'100%',height:110,objectFit:'cover',borderRadius:8,marginBottom:8}}/><b>{c.name}</b><div style={{fontSize:12,color:'#0F766E'}}>{c.channel}</div><p style={{fontSize:12}}>{c.sector} · {c.city}</p></div>)}</div>}
      {nav==='cats'&&<div><h3>Catégories</h3><div className="mkt-grid">{cats.map(c=><button key={c} className="mkt-card" onClick={()=>{setCat(c);go('home','eqm');}}>{c}</button>)}</div></div>}
      {nav==='msg'&&<AlibabaChat threads={threads} activeId={activeChat} onSelect={setActiveChat} onSend={(id,s)=>setThreads(th=>th.map(x=>x.id===id?{...x,msgs:[...x.msgs,{id:Date.now(),txt:s,me:true},{id:Date.now()+1,txt:'Message reçu. Paiement sécurisé via Escrow EQUIPMALL.'}]}:x))}/>}
      {nav==='cart'&&<div><h3>Panier ({cart.length})</h3>{cart.map((c,i)=><div key={i} className="m-box"><b>{c.name}</b> · Qté: {c.qty}</div>)}</div>}
      {nav==='admin'&&<React.Suspense fallback={null}><AdminDashboard onBack={()=>go('home','eqm')} onAddProd={p=>setProducts(x=>[p,...x])}/></React.Suspense>}
      {nav==='acc'&&<div><WalletPanel cur={market.cur}/><PlansPanel cur={market.cur}/></div>}
    </main>
    {nav!=='msg'&&<><div className="hero" style={{margin:12,padding:14,color:'#fff',borderRadius:14,display:'flex',justifyContent:'space-between',alignItems:'center'}}><b>Produit introuvable ? Sourcing 249 pays</b><button onClick={()=>setLoiItem({name:'Sourcing sur mesure',price:0})} style={{background:'#EA580C',color:'#fff',border:'none',borderRadius:8,padding:'8px 12px'}}>Importer</button></div><VerifyModal refId={verifyRef} onClose={()=>setVerifyRef("")}/><ShowcaseSections lang={lang} onExplore={()=>window.scrollTo(0,0)}/><Footer onNav={(x)=>go(x)}/></>}
    <ProductDetailModal p={selected} market={market} onClose={()=>window.history.back()} onAddCart={(p,qty)=>setCart(c=>[...c,{...p,qty}])} onRfq={p=>setLoiItem(p)} onChat={p=>{const id='p_'+p.id;setThreads(th=>th.some(x=>x.id===id)?th:[{id,name:p.manufacturer||'Vendeur',company:p.name,msgs:[{id:Date.now(),txt:`Bonjour, intéressé par ${p.name}`}]},...th]);setActiveChat(id);go('msg');}}/>
    <PublicationModal pub={activePub} onClose={()=>setActivePub(null)} onAction={p=>setLoiItem({name:p.title||p.name,price:0,country:p.loc||"TG"})} onChat={p=>{setThreads(t=>[{id:"p_"+Date.now(),name:p.org||"Partenaire",company:p.title||p.name,msgs:[{id:1,txt:"Info sur : "+(p.title||p.name)}]},...t]);go("msg");}}/>
    <LoiModal item={loiItem} market={market} onClose={()=>setLoiItem(null)} onConfirm={doc=>{setThreads(th=>[{id:'loi_'+Date.now(),name:'Bureau LOI B2B/B2G',company:loiItem?.name||'',msgs:[{id:Date.now(),txt:doc,me:true}]},...th]);go('msg');}}/>
    <nav className="bnav">{[['home',lang==='en'?'Home':'Accueil',Home],['cats',lang==='en'?'Categories':'Catégories',LayoutGrid],['msg','Messages',MessageSquare],['cart',lang==='en'?'Cart':'Panier',ShoppingCart],['acc',lang==='en'?'Account':'Compte',User]].map(([k,l,Ic])=><button key={k} className={nav===k?'on':''} onClick={()=>{if(k==='home'){go('home','eqm');window.scrollTo({top:0,behavior:'smooth'});}else go(k);}}><Ic size={19}/><span>{l}</span></button>)}</nav>
  
      <button
        type="button"
        onClick={() => setShowV8Hub(true)}
        style={{
          position: 'fixed',
          left: 12,
          bottom: 74,
          zIndex: 4000,
          padding: '8px 13px',
          borderRadius: 999,
          border: '1px solid #312e81',
          background: '#4f46e5',
          color: '#fff',
          fontSize: 12,
          fontWeight: 800,
          boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
          cursor: 'pointer',
        }}
      >
        🌐 Écosystème V8
      </button>
      {showV8Hub && (
        <React.Suspense fallback={null}><EcosystemV8Hub
          rawProducts={typeof products !== 'undefined' ? products : []}
          lang={typeof lang !== 'undefined' ? lang : 'fr'}
          currency={typeof market !== 'undefined' && market?.currency ? market.currency : 'XOF'}
          countryCode={typeof market !== 'undefined' && market?.code ? market.code : 'TG'}
          onClose={() => setShowV8Hub(false)}
          onAddToCart={typeof addToCart === 'function' ? addToCart : undefined}
        /></React.Suspense>
      )}
</div></Suspense>);
}
