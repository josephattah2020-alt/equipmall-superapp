import { tr } from '../utils/uiTr.js';
import React,{useEffect,useState} from 'react';
const PAY=[['afdb.org','BAD · AfDB'],['boad.org','BOAD'],['afreximbank.com','Afreximbank'],['bidc-ebid.org','BIDC'],['uemoa.int','UEMOA'],['ecowas.int','CEDEAO'],['ifc.org','SFI · IFC'],['pia-togo.com','PIA Togo'],['faiej.tg','FAIEJ'],['undp.org','PNUD'],['aglgroup.com','AGL'],['dhl.com','DHL'],['maersk.com','Maersk']];
export default function ShowcaseSections({onExplore,lang}){
  const [m,setM]=useState({videos:[],slides:[]});const [inst,setInst]=useState([]); const [play,setPlay]=useState(false); const [i,setI]=useState(0);
  useEffect(()=>{fetch('/data/logos_registry.json').then(r=>r.json()).then(x=>setInst(x.institutions||[])).catch(()=>{});fetch('/data/showcase_media.json').then(r=>r.json()).then(setM).catch(()=>{});},[]);
  useEffect(()=>{if(!play||m.slides.length<2)return;const t=setInterval(()=>setI(x=>(x+1)%m.slides.length),2200);return()=>clearInterval(t);},[play,m.slides.length]);
  return (<section style={{margin:'16px 12px'}}>
    <div style={{background:'#0f172a',color:'#fff',borderRadius:18,padding:16,marginBottom:16}}>
      <div style={{position:'relative',borderRadius:12,overflow:'hidden',height:185,background:'#1e293b',marginBottom:12}}>
        <img src={m.slides[i]||'/assets/ad-container-freight.jpg'} alt="Spot" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
        <button onClick={()=>setPlay(p=>!p)} style={{position:'absolute',inset:0,margin:'auto',width:52,height:52,borderRadius:99,border:'none',background:'#fff',color:'#1E1B4B',fontSize:20}}>{play?'❚❚':'▶'}</button>
      </div>
    <h3 style={{margin:'6px 0',fontSize:17}}>Video Spot · {tr(lang,9)}</h3><button onClick={onExplore} style={{background:'#f59e0b',color:'#111',border:'none',padding:'8px 14px',borderRadius:10,fontWeight:800}}>{tr(lang,5)}</button></div>
<div style={{background:'#fff',borderRadius:18,padding:16,border:'1px solid #e2e8f0'}}>
      <div style={{fontSize:12,fontWeight:800,color:'#4F46E5',letterSpacing:.8}}>{tr(lang,4)}</div>
      <p style={{fontSize:12,color:'#64748b',margin:'4px 0 12px'}}>Banques de développement, Mobile Money & transferts internationaux</p>
      <div style={{overflow:'hidden'}}><div className="eq-mr">{[...inst,...inst].map((x,k)=><a key={k} href={x.url} target="_blank" rel="noreferrer" style={{display:'flex',alignItems:'center',gap:8,background:'#F8FAFC',border:'1px solid #e2e8f0',borderRadius:12,padding:'8px 14px',whiteSpace:'nowrap',textDecoration:'none'}}>{x.img&&<img src={x.img} alt={x.name} onError={e=>{e.currentTarget.style.display="none";}} style={{height:26,maxWidth:75,objectFit:'contain'}}/>}<b style={{fontSize:12,color:'#1E1B4B'}}>{x.name}</b></a>)}</div></div>
    </div></section>);
}
