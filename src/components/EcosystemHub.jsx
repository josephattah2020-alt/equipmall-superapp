import React, { useState } from 'react';
import { Send, ShieldCheck, Wallet, Megaphone, Crown } from 'lucide-react';
import { fmtCur } from '../utils/logistics.js';
export function AdsRail({onOpenAds}){
  const ads=[
    ['/assets/ad-container-freight.jpg','SPONSORISÉ · LOGISTIQUE','Groupage Chine/Turquie → 10 Pays'],
    ['/assets/ad-raw-materials.jpg','RÉGIE PUB · BTP & INDUSTRIE','Acier, Solaire & Machines Pro'],
    ['/assets/ad-b2g-procurement.jpg','MARCHÉS PUBLICS B2G','Appels d’offres & Proforma 24h']
  ];
  return(<div className="hscroll">{ads.map(([img,tag,ttl],i)=>(
    <div key={i} onClick={onOpenAds} style={{width:260,borderRadius:14,overflow:'hidden',position:'relative',cursor:'pointer',height:125}}>
      <img src={img} alt={ttl} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
      <div style={{position:'absolute',inset:0,background:'linear-gradient(0deg,rgba(7,20,58,.88),transparent)',padding:10,display:'flex',flexDirection:'column',justifyContent:'flex-end',color:'#fff'}}>
        <span style={{fontSize:10,color:'#FF7A00',fontWeight:700}}>{tag}</span><b style={{fontSize:13}}>{ttl}</b>
      </div>
    </div>
  ))}</div>);
}
export function ChatPanel({msgs,onSend}){
  const [txt,setTxt]=useState('');
  const send=(v)=>{const s=(v||txt).trim();if(!s)return;onSend(s);setTxt('');};
  return(<div className="m-box">
    <h3>Chat Direct & Réseau Fournisseurs</h3>
    <div style={{maxHeight:260,overflowY:'auto',marginBottom:8}}>
      {msgs.map(m=><div key={m.id} className={`chat-b ${m.me?'chat-me':'chat-in'}`}><b>{m.from}</b><div>{m.txt}</div></div>)}
    </div>
    <div className="hscroll" style={{marginBottom:6}}>
      {['Prix FOB / MOQ ?','Vidéo inspection QC ?','Payer via Escrow'].map(q=><button key={q} className="tab" onClick={()=>send(q)}>{q}</button>)}
    </div>
    <div style={{display:'flex',gap:6}}><input style={{flex:1,padding:8,borderRadius:10,border:'1px solid #CBD5E1'}} value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Écrire au fournisseur..."/><button className="btn-p" style={{flex:'none',padding:'8px 14px'}} onClick={()=>send()}><Send size={15}/></button></div>
  </div>);
}
export function WalletPanel({cur='XOF'}){
  const [saved,setSaved]=useState(75);
  return(<div>
    <div className="hero"><div style={{display:'flex',alignItems:'center',gap:6}}><Wallet size={18}/><b>Wallet EQUIPMALL & Escrow</b></div>
      <div style={{fontSize:22,fontWeight:800,margin:'6px 0'}}>{fmtCur(250,cur)}</div>
      <div style={{fontSize:12}}>Fonds bloqués Escrow : <b>{fmtCur(180,cur)}</b> <ShieldCheck size={13}/> (libérés après validation réception)</div>
    </div>
    <div className="m-box"><b>e-Livret de Tontine Équipement Local</b>
      <p style={{fontSize:12,margin:'4px 0'}}>Cotisez progressivement pour acquérir vos équipements disponibles en stock local (ex : Congélateur, Solaire).</p>
      <div style={{fontSize:13}}>Épargne actuelle : <b>{fmtCur(saved,cur)}</b> / {fmtCur(250,cur)}</div>
      <button className="btn-p" style={{marginTop:8}} onClick={()=>setSaved(s=>s+25)}>+ Cotiser {fmtCur(25,cur)} (Mobile Money)</button>
    </div>
  </div>);
}
export function PlansPanel({cur='XOF'}){
  const [plan,setPlan]=useState('Starter');
  const plans=[
    ['Starter',0,'5 offres · Chat direct · Escrow'],
    ['Pro',25,'50 offres · Badge Vérifié · Ma Boutique'],
    ['Business',75,'Illimité · Boost Régie Pub · Stats'],
    ['Enterprise B2G',190,'Appels d’offres B2G · Multi-pays · API']
  ];
  return(<div>
    <div className="m-box"><Megaphone size={16}/> <b>Régie Publicitaire & Sponsorisation</b><p style={{fontSize:12,margin:'4px 0'}}>Boostez vos produits en bannière accueil (CPM / CPC) dès {fmtCur(15,cur)}.</p></div>
    <h3><Crown size={16}/> Abonnements Vendeurs & Marketplaces</h3>
    <div className="mkt-grid">{plans.map(([n,u,d])=>(
      <div key={n} className={`mkt-card ${plan===n?'on':''}`} onClick={()=>setPlan(n)}>
        <b>{n}</b><div style={{color:'#FF5500',fontWeight:800}}>{u?`${fmtCur(u,cur)}/mois`:'Gratuit'}</div>
        <div style={{fontSize:11,color:'#475569',marginTop:4}}>{d}</div>
        <button className="btn-o" style={{marginTop:8,width:'100%',justifyContent:'center'}}>{plan===n?'Plan actif':'Souscrire'}</button>
      </div>
    ))}</div>
  </div>);
}
