import React from 'react';
import { X,Building2,MapPin,CheckCircle2,MessageSquare,FileText,ExternalLink } from 'lucide-react';
export default function PublicationModal({pub,onClose,onAction,onChat}){
  if(!pub) return null;
  const k=pub._type||'Publication';
  const img=pub.img||'/assets/ad-container-freight.jpg';
  const mapQ=encodeURIComponent((pub.title||pub.name||'')+' '+(pub.loc||'Lomé Togo'));
  const cta=k==='Emploi'?'Postuler':k==='SaaS'?'Demander démo':k==='Annuaire'?'Contacter':'Devis officiel';
  return (<div className="modal-bg" onClick={onClose}><div className="modal-card" onClick={e=>e.stopPropagation()}>
    <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
      <span style={{background:'#5B21B6',color:'#fff',padding:'3px 10px',borderRadius:99,fontSize:11,fontWeight:700}}>{k} · KYB</span>
      <button onClick={onClose} style={{background:'none',border:'none'}}><X size={20}/></button>
    </div>
    <img src={img} alt="" style={{width:'100%',height:150,objectFit:'cover',borderRadius:10,marginBottom:8}}/>
    <h2 style={{margin:'0 0 6px',fontSize:18}}>{pub.title||pub.name}</h2>
    <div style={{fontSize:12,color:'#475569',marginBottom:8}}><Building2 size={12}/> {pub.org||'Partenaire'} · <MapPin size={12}/> {pub.loc||'Lomé, Togo'}</div>
    <p style={{fontSize:13,background:'#F5F3FF',padding:10,borderRadius:10,margin:'0 0 8px'}}>{pub.desc||pub.summary}<br/><b style={{color:'#6D28D9'}}>{pub.price||pub.salary||'Sur devis'}</b></p>
    <iframe title="map" src={`https://maps.google.com/maps?q=${mapQ}&z=13&output=embed`} style={{width:'100%',height:135,border:0,borderRadius:10,marginBottom:10}} loading="lazy"/>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
      <button className="btn-primary" style={{padding:10}} onClick={()=>{onAction?.(pub);onClose();}}><FileText size={14}/> {cta}</button>
      <button className="btn-outline" style={{padding:10}} onClick={()=>{onChat?.(pub);onClose();}}><MessageSquare size={14}/> Discuter</button>
    </div>
  </div></div>);
}
