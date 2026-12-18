t=open('src/App.jsx').read()
if 'AlibabaChat' not in t:
  t=t.replace("import Footer from './components/Footer.jsx';","import Footer from './components/Footer.jsx';\nimport AlibabaChat from './components/AlibabaChat.jsx';\nimport LoiModal from './components/LoiModal.jsx';\nimport { tr } from './data/uiI18n.js';")
if 'const [threads' not in t:
  t=t.replace("const [cart,setCart]=useState([]);","const [cart,setCart]=useState([]);\n  const [loiItem,setLoiItem]=useState(null);\n  const [activeChat,setActiveChat]=useState(null);\n  const [threads,setThreads]=useState([{id:'eqm',name:'EQUIPEMENTS EXPERT',company:'Showroom Officiel EQUIPMALL',msgs:[{id:1,txt:'Bonjour ! Demandez un devis ou une LOI ici.'}]},{id:'yuz',name:'YUZUAK Export',company:'Usine Irrigation Turquie',msgs:[{id:2,txt:'Hello! Ask for FOB/CIF pricing or QC video.'}]}]);")
t=t.replace("if(f)setMarket({code:f.code,name:f.name,flag:f.flag||'🌍',cur:f.cur||'USD'});","if(f){setMarket({code:f.code,name:f.name,flag:f.flag||'🌍',cur:f.cur||'USD'});if(f.lang)setLang(f.lang);}")
t=t.replace("if(avail==='local'&&(!loc||(p.country||'').toUpperCase()!==market.code))return false;\n      if(avail==='import'&&loc)return false;","const pc=(p.country||'').toUpperCase();\n      if(avail==='all'&&loc&&pc!==market.code)return false;\n      if(avail==='local'&&(!loc||pc!==market.code))return false;\n      if(avail==='import'&&loc)return false;\n      if(avail==='other_local'&&(!loc||pc===market.code))return false;")
open('src/App.jsx','w').write(t); print('LOT2A OK')
t=open('src/App.jsx').read()
t=t.replace("{all249.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}","{all249.map(c=><option key={c.code} value={c.code}>{c.flag} {c.name} ({c.cur})</option>)}")
t=t.replace("['import','Import / Usine']","['import',tr(lang,'imp')],['other_local',tr(lang,'otherLoc')]")
t=t.replace("onRfq={p=>setMsgs(m=>[{id:Date.now(),from:'Devis B2B',txt:`Devis pour ${p.name}`,t:'Maintenant'},...m])}","onRfq={p=>setLoiItem(p)}")
t=t.replace("onChat={p=>{setMsgs(m=>[{id:Date.now(),from:p.manufacturer||'Vendeur',txt:`Chat : ${p.name}`,t:'Maintenant'},...m]);go('msg');}}/>","onChat={p=>{const id='p_'+p.id;setThreads(th=>th.some(x=>x.id===id)?th:[{id,name:p.manufacturer||'Vendeur',company:p.name,msgs:[{id:Date.now(),txt:`Bonjour, intéressé par ${p.name}`}]},...th]);setActiveChat(id);go('msg');}}/>\n    <LoiModal item={loiItem} market={market} onClose={()=>setLoiItem(null)} onConfirm={doc=>{setThreads(th=>[{id:'loi_'+Date.now(),name:'Bureau LOI B2B/B2G',company:loiItem?.name||'',msgs:[{id:Date.now(),txt:doc,me:true}]},...th]);go('msg');}}/>")
old_msg="{nav==='msg'&&<ChatPanel msgs={msgs} onSend={s=>setMsgs(m=>[...m,{id:Date.now(),from:'Vous',txt:s,me:true},{id:Date.now()+1,from:'Fournisseur Vérifié',txt:'Reçu ! Nous préparons votre offre proforma & Escrow.'}])}/>}"
new_msg="{nav==='msg'&&<AlibabaChat threads={threads} activeId={activeChat} onSelect={setActiveChat} onSend={(id,s)=>setThreads(th=>th.map(x=>x.id===id?{...x,msgs:[...x.msgs,{id:Date.now(),txt:s,me:true},{id:Date.now()+1,txt:'Message reçu. Paiement sécurisé via Escrow EQUIPMALL.'}]}:x))}/>}"
t=t.replace(old_msg,new_msg)
open('src/App.jsx','w').write(t); print('LOT2B OK')
