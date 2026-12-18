import AdminPinGate from './AdminPinGate.jsx';
import React,{useState,useEffect} from 'react';
import { sbRest } from '../utils/supabaseClient';
const MKTS=[['Produits (B2C/B2B)',5],['Services Pro',8],['Emploi & Missions',0],['Numérique & SaaS',10],['Portail B2G & Appels d’Offres',3]];
export default function AdminDashboard({onBack,onAddProd}){
  const [st,setSt]=useState(MKTS.map(()=>true));
  const [adm,setAdm]=useState([{n:'Séfa Kossi ATTAH',e:'fondateur@horizonxpert.com',r:'Super Admin',c:'Tous (Global)'},{n:'Admin Opérations UEMOA',e:'ops@equipmall.com',r:'Admin Pays',c:'Togo / UEMOA'}]);
  const [f,setF]=useState({n:'',e:'',r:'Admin Pays',c:'Togo'});
  const [pr,setPr]=useState({name:'',price:'',country:'TG',cat:'Équipements'});
  const [live,setLive]=useState({lois:[],msgs:[]});
  useEffect(()=>{Promise.all([sbRest('eqm_loi_documents?select=*&order=created_at.desc&limit=8').catch(()=>[]),sbRest('eqm_messages?select=*&order=created_at.desc&limit=10').catch(()=>[])]).then(([lois,msgs])=>setLive({lois:Array.isArray(lois)?lois:[],msgs:Array.isArray(msgs)?msgs:[]}));},[]);
  const box={background:'#fff',borderRadius:16,padding:16,marginBottom:14,border:'1px solid #e2e8f0'};
  const [ok,setOk]=useState(()=>sessionStorage.getItem('eqm_adm')==='1');if(!ok)return <AdminPinGate onUnlock={()=>setOk(true)}/>;
  const inp={width:'100%',padding:9,marginBottom:7,borderRadius:8,border:'1px solid #cbd5e1',boxSizing:'border-box'};
  return (<div style={{padding:'12px 12px 90px',maxWidth:700,margin:'0 auto'}}>
    <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}>
      <h2 style={{margin:0}}>🏛 Admin EQUIPMALL</h2><button className="btn-outline" onClick={onBack}>← Boutique</button>
    </div>
    <div style={box}><h3 style={{marginTop:0}}>Publier sur EQUIPMALL</h3>
      <input style={inp} placeholder="Nom du produit" value={pr.name} onChange={e=>setPr({...pr,name:e.target.value})}/>
      <input style={inp} placeholder="Prix (XOF)" value={pr.price} onChange={e=>setPr({...pr,price:e.target.value})}/>
      <button className="btn-primary" style={{width:'100%',padding:10}} onClick={()=>{if(!pr.name)return;onAddProd?.({id:'a_'+Date.now(),name:pr.name,price:+pr.price||0,country:'TG',channel:'equipmall',availabilityType:'Stock local'});setPr({...pr,name:'',price:''});alert('Publié !');}}>Publier immédiatement</button>
    </div>
    <div style={box}><h3 style={{marginTop:0}}>🏛 Contrôle des 5 Marketplaces & Commissions</h3>
      {MKTS.map(([m,c],i)=><div key={m} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid #f1f5f9'}}><div><b>{m}</b><div style={{fontSize:12,color:'#64748b'}}>Commission : {c}% · {st[i]?'🟢 Actif':'⏸ Pause'}</div></div><button className="btn-outline" style={{padding:'5px 10px'}} onClick={()=>setSt(x=>x.map((v,j)=>j===i?!v:v))}>{st[i]?'Pause':'Activer'}</button></div>)}
    </div>
    <div style={box}><h3 style={{marginTop:0}}>👥 Multi-Administrateurs ({adm.length})</h3>
      <input style={inp} placeholder="Nom complet" value={f.n} onChange={e=>setF({...f,n:e.target.value})}/>
      <input style={inp} placeholder="Email pro" value={f.e} onChange={e=>setF({...f,e:e.target.value})}/>
      <button className="btn-primary" style={{width:'100%',padding:9,marginBottom:8}} onClick={()=>{if(!f.n)return;setAdm([...adm,f]);setF({n:'',e:'',r:'Admin Pays',c:'Togo'});}}>Ajouter admin</button>
      {adm.map((a,i)=><div key={i} style={{padding:'5px 0',fontSize:13}}><b>{a.n}</b> · {a.r} ({a.c})</div>)}
    </div>
    <div style={box}><h3 style={{marginTop:0}}>📥 Réception Live ({live.lois.length} Pièces · {live.msgs.length} Chats)</h3>
      {live.lois.map((d,i)=><div key={i} style={{fontSize:12,padding:'4px 0',borderBottom:'1px solid #f1f5f9'}}><b>{d.reference||'DOC'}</b> · {d.buyer_name||''} · {d.product_name||''}</div>)}
      {live.msgs.map((m,i)=><div key={i} style={{fontSize:12,padding:'3px 0'}}>💬 {m.content}</div>)}
    </div>
  </div>);
}
