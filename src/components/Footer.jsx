import React,{useState,useEffect} from 'react';
const P={
  cgu:['CGU','EQUIPMALL (HORIZONXPERT SARL) connecte acheteurs B2C/B2B/B2G et fournisseurs vérifiés. Les LOI/RFQ sont non contraignantes jusqu’à proforma signée.'],
  rgpd:['Confidentialité & RGPD','Données utilisées uniquement pour commandes, devis et KYC/KYB. Contact : horizonxpert1@gmail.com.'],
  pay:['Paiements & BCEAO','EQUIPMALL n’est pas une banque. Encaissements via PSP agréés avec webhook serveur.'],
  ret:['Retours & KYB','Contrôle qualité (QC) avant envoi. Vendeurs vérifiés KYB.']
};
export default function Footer({onNav}){
  const [pol,setPol]=useState(null),[faq,setFaq]=useState(false),[fs,setFs]=useState([]);
  useEffect(()=>{if(faq&&!fs.length)fetch('/data/equipmall_guide_faq.json').then(r=>r.json()).then(d=>setFs(d.faq||d.items||d||[])).catch(()=>{});},[faq]);
  const b={background:'none',border:'none',color:'#93c5fd',padding:'3px 0',cursor:'pointer',display:'block',fontSize:13};
  return (<footer style={{background:'#0B1220',color:'#cbd5e1',padding:'24px 16px 90px',marginTop:24,fontSize:13}}>
    <div style={{fontSize:20,fontWeight:800}}><span style={{color:'#fff'}}>EQUIP</span><span style={{color:'#F97316'}}>MALL</span></div>
    <p style={{margin:'4px 0 10px',color:'#94a3b8'}}>Écosystème B2C · B2B · B2G · B2E · 10 marchés & 249 pays.</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:14}}>
      {[['Facebook','https://www.facebook.com/share/1EB8ySoJLk/','#1877F2'],['TikTok','https://www.tiktok.com/@horizonxpert','#1e293b'],['WhatsApp','https://wa.me/22892366789','#16a34a'],['Google','https://share.google/kJ0Z14ZEomGhaVLVn','#334155']].map(([t,u,c])=><a key={t} href={u} target="_blank" rel="noreferrer" style={{background:c,color:'#fff',padding:'5px 10px',borderRadius:8,textDecoration:'none',fontSize:12}}>{t}</a>)}
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
      <div><b style={{color:'#fff'}}>Contacts</b><div>horizonxpert1@gmail.com</div><div>+228 92 36 67 89</div><div>+228 98 67 59 20</div><div>+223 70 07 75 81 (Mali)</div><div>Adidogomé, Lomé</div></div>
      <div><b style={{color:'#fff'}}>FAQ & Politiques</b>
        <button style={b} onClick={()=>setFaq(true)}>FAQ & Guide</button>
        {Object.values(P).map(v=><button key={v[0]} style={b} onClick={()=>setPol(v)}>{v[0]}</button>)}
        <button style={{...b,color:"#fb923c",fontWeight:700}} onClick={()=>{onNav?.("admin");window.scrollTo(0,0);}}>⚙ Administration</button>
      </div>
    </div>
    <div style={{marginTop:14,paddingTop:10,borderTop:'1px solid #1e293b',fontSize:11}}>© 2026 HORIZONXPERT · RCCM TG-LFW-01-2025-A10-00914 · NIF 1002020014</div>
    {pol&&<div className="modal-bg" onClick={()=>setPol(null)} style={{zIndex:99}}><div className="modal-card" onClick={e=>e.stopPropagation()} style={{maxWidth:460,padding:16,color:'#0f172a'}}><h3>{pol[0]}</h3><p style={{fontSize:13}}>{pol[1]}</p><button className="btn-primary" onClick={()=>setPol(null)}>Fermer</button></div></div>}
    {faq&&<div className="modal-bg" onClick={()=>setFaq(false)} style={{zIndex:99}}><div className="modal-card" onClick={e=>e.stopPropagation()} style={{maxWidth:520,maxHeight:'85vh',overflowY:'auto',padding:16,color:'#0f172a'}}><h3>FAQ EQUIPMALL</h3>{fs.slice(0,15).map((f,i)=><details key={i} style={{marginBottom:6}}><summary style={{fontWeight:600}}>{f.q||f.question||f.title}</summary><p style={{fontSize:12}}>{f.a||f.answer||f.body}</p></details>)}<button className="btn-primary" onClick={()=>setFaq(false)}>Fermer</button></div></div>}
  </footer>);
}
