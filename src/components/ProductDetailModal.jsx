import React,{useState,useEffect} from 'react';
import { X,ShieldCheck,MapPin,MessageSquare,ShoppingCart,Factory } from 'lucide-react';
import { getPurchaseMode,fmtCur } from '../utils/logistics.js';
export function prodImg(p){
  if(!p) return '/assets/ad-container-freight.jpg';
  const r=p.imageUrl||p.sourceImageUrl||p.image||p.photo||(p.images&&p.images[0])||'';
  if(/^https?:\/\//.test(r)||r.startsWith('/assets/')) return r;
  if(r.startsWith('assets/')) return '/'+r;
  if(p.img&&p.img!=='photo-pending.svg') return '/assets/products/'+p.img;
  return '/assets/ad-container-freight.jpg';
}
export default function ProductDetailModal({p,market,onClose,onAddCart,onRfq,onChat}){
  const [qty,setQty]=useState(1); const [inc,setInc]=useState('CIF');
  const [idx,setIdx]=useState(0); const [zoom,setZoom]=useState(false);
  useEffect(()=>{setQty(1);setIdx(0);setZoom(false);},[p?.id]);
  if(!p) return null;
  const cur=market?.cur||'XOF', pm=getPurchaseMode(p.country,market?.code,p.availabilityType);
  const imgs=[...new Set([prodImg(p),...(p.images||p.gallery||[])].filter(Boolean))];
  const vid=p.videoUrl||p.video||'';
  const base=Number(p.price||0), unit=qty>=20?base*.88:qty>=5?base*.94:base;
  const specs=[
    ['Marque / Origine',`${p.brand||'EQUIPMALL'} · ${p.city||p.country||'Import'}`],
    ['Matériau',p.material||'Acier inox / Qualité pro'],
    ['Puissance / Voltage',p.power||'220V–380V · 50/60Hz'],
    ['Dimensions / Poids',p.dimensions||'Sur fiche colisage'],
    ['Normes',p.certifications||'CE · ISO 9001 · QC'],
    ['OEM / Sur-mesure',p.oem||'Logo & specs sur demande'],
    ['État / Colisage',`${p.condition||'Neuf'} · Emballage export`],
    ['MOQ / Délai',`${p.moq||'1 unité'} · ${p.leadTime||'24h–72h / import'}`]
  ];
  return (<div className="modal-bg" onClick={onClose} style={{zIndex:90}}><div className="modal-card" onClick={e=>e.stopPropagation()} style={{maxWidth:560,maxHeight:'92vh',overflowY:'auto'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
      <span className="badge" style={{background:'#eef2ff',color:'#3730a3'}}>{pm.label||'B2B / B2C'}</span>
      <button onClick={onClose} aria-label="Fermer" style={{background:'none',border:'none',cursor:'pointer'}}><X size={20}/></button>
    </div>
    <div style={{position:'relative',background:'#f8fafc',borderRadius:10,overflow:'hidden',textAlign:'center'}}>
      {vid&&idx===imgs.length?<video src={vid} controls style={{width:'100%',maxHeight:240}}/>:<img src={imgs[idx]||imgs[0]} alt={p.name} onClick={()=>setZoom(!zoom)} onError={e=>{e.target.src='/assets/ad-container-freight.jpg'}} style={{width:'100%',maxHeight:zoom?440:220,objectFit:'contain'}}/>}
    </div>
    {imgs.length>1&&<div style={{display:'flex',gap:6,margin:'6px 0',overflowX:'auto'}}>{imgs.map((u,i)=><img key={i} src={u} alt="" onClick={()=>setIdx(i)} style={{width:44,height:44,objectFit:'cover',borderRadius:6,border:idx===i?'2px solid #f97316':'1px solid #cbd5e1'}}/>)}</div>}
    <h3 style={{margin:'8px 0 4px',fontSize:17}}>{p.name}</h3>
    <div style={{fontSize:18,fontWeight:800,color:'#4f46e5'}}>{unit>0?fmtCur(unit,cur):(p.priceLabel||'Sur devis B2B')}</div>
    <p style={{fontSize:13,color:'#475569',margin:'6px 0'}}>{p.desc||'Équipement pro vérifié EQUIPMALL.'}</p>
    <div style={{display:'flex',gap:5,flexWrap:'wrap',margin:'8px 0',fontSize:12,alignItems:'center'}}>
      <b>Incoterm:</b>{['EXW','FOB','CIF','DAP','DDP'].map(k=><button key={k} onClick={()=>setInc(k)} style={{padding:'3px 7px',borderRadius:6,border:'1px solid #cbd5e1',background:inc===k?'#0f172a':'#fff',color:inc===k?'#fff':'#0f172a'}}>{k}</button>)}
    </div>
    <div style={{fontWeight:700,fontSize:13,marginTop:8}}>Spécifications techniques</div>
    <table className="b2b-spec"><tbody>{specs.map(([k,v])=><tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
    <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:10,padding:9,margin:'8px 0',fontSize:12}}>
      <div style={{display:'flex',gap:6,fontWeight:700}}><Factory size={15}/>{p.manufacturer||'Usine / Distributeur vérifié'}</div>
      <div style={{color:'#475569',marginTop:3}}><MapPin size={12}/> {p.city||p.country||'Export'} · Réponse ≤5h · Ponctualité 98% · KYB</div>
    </div>
    <div style={{display:'flex',gap:8,alignItems:'center',margin:'8px 0',fontSize:12}}>
      <span>Qté:</span><input type="number" min="1" value={qty} onChange={e=>setQty(Math.max(1,+e.target.value||1))} style={{width:64,padding:4}}/>
      <span style={{color:'#059669'}}><ShieldCheck size={13}/> Contrôle QC · {inc}</span>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
      <button className="btn-primary" onClick={()=>{onAddCart?.(p,qty);onClose();}}><ShoppingCart size={14}/> Panier</button>
      <button className="btn-outline" onClick={()=>{onRfq?.({...p,incoterm:inc,qty});onClose();}}>LOI / Proforma ({inc})</button>
      <a href={"https://wa.me/22892366789?text="+encodeURIComponent("Commande : "+p.name)} target="_blank" rel="noreferrer" style={{gridColumn:"1/3",background:"#059669",color:"#fff",textAlign:"center",padding:9,borderRadius:10,textDecoration:"none",fontWeight:700}}>WhatsApp Direct</a><button className="btn-outline" data-c='1' style={{gridColumn:'1/3'}} onClick={()=>{onChat?.(p);onClose();}}><MessageSquare size={14}/> Négocier en direct (Chat)</button>
    </div>
  </div></div>);
}
