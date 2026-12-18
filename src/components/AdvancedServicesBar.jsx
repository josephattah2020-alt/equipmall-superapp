import { tr } from '../utils/uiTr.js';
import React,{useState} from 'react';
const TVA={TG:18,GH:15,SN:18,ML:18,CI:18,BJ:18,BF:18,NE:18,CM:19,NG:7.5};
const IT=[
  ['🧊 3D / AR','Visualisation 3D & AR de vos machines avant commande.'],
  ['⏳ {tr(lang,7)}','Réservation directe ligne usine avec suivi conteneur.'],
  ['🔄 {tr(lang,8)} RMA','Portail retours qualité & SAV avec numéro RMA.'],
  ['🏆 VIP & Fidélité','Programme VIP B2B & affiliation EARN.']
];
IT.push(
  ['🚚 TVA & Expédition','Calcul TVA locale, fret maritime/aérien et dédouanement.'],
  ['🔐 2FA & RGPD','Double authentification (2FA TOTP) et contrôle de vos données RGPD.'],
  ['🤖 Assistant IA','Copilote IA EQUIPMALL : sourcing, devis et comparaison fournisseurs.'],
  ['📲 Installer PWA','Ajoutez EQUIPMALL sur votre écran d’accueil pour un accès rapide hors-ligne.']
);
export default function AdvancedServicesBar({market,onAction,lang}){
  const [act,setAct]=useState(null);
  const tva=TVA[market?.code]||18;
  return (<>
    <div style={{background:'#fff',borderRadius:14,padding:10,margin:'8px 12px',border:'1px solid #e2e8f0'}}>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:11,fontWeight:700,marginBottom:6}}><span style={{color:'#5B21B6'}}>⚡ {tr(lang,6)}</span><span>TVA {tva}% · {market?.name}</span></div>
      <div style={{display:'flex',gap:6,overflowX:'auto'}}>{IT.map(([t,d])=><button key={t} onClick={()=>setAct([t,d])} style={{flex:'0 0 auto',background:'#F5F3FF',color:'#2E1065',border:'1px solid #DDD6FE',borderRadius:99,padding:'5px 10px',fontSize:12}}>{t}</button>)}</div>
    </div>
    {act&&<div className="modal-bg" onClick={()=>setAct(null)}><div className="modal-card" onClick={e=>e.stopPropagation()}>
      <h3 style={{marginTop:0}}>{act[0]}</h3><p style={{fontSize:13}}>{act[1]}</p>
      <div style={{display:'flex',gap:8}}><button className="btn-primary" style={{padding:'8px 14px'}} onClick={()=>{onAction?.(act[0]);setAct(null);}}>Demander</button><button className="btn-outline" style={{padding:'8px 14px'}} onClick={()=>setAct(null)}>Fermer</button></div>
    </div></div>}
    <a href="https://wa.me/22892366789" target="_blank" rel="noreferrer" style={{position:'fixed',right:12,bottom:74,zIndex:80,background:'#15803D',color:'#fff',padding:'9px 13px',borderRadius:99,textDecoration:'none',fontWeight:700,fontSize:12,boxShadow:'0 6px 18px rgba(0,0,0,.2)'}}>🎧 Contact</a>
  </>);
}
