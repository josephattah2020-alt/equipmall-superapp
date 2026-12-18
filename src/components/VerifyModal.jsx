import React,{useEffect,useState} from 'react';
import { sbRest } from '../utils/supabaseClient';
export default function VerifyModal({refId,onClose}){
  const [doc,setDoc]=useState(null),[ld,setLd]=useState(true);
  useEffect(()=>{if(!refId)return;setLd(true);
    sbRest(`eqm_loi_documents?reference=eq.${encodeURIComponent(refId)}&select=reference,doc_type,created_at,status,sha256_hash`).then(r=>{
      setDoc(Array.isArray(r)&&r[0]?r[0]:null);setLd(false);
    }).catch(()=>setLd(false));
  },[refId]);
  if(!refId) return null;
  return (<div className="modal-bg" onClick={onClose} style={{zIndex:99}}><div className="modal-card" onClick={e=>e.stopPropagation()} style={{maxWidth:460,padding:18}}>
    <h3 style={{marginTop:0}}>Vérification Officielle EQUIPMALL</h3>
    {ld?<p>Vérification…</p>:doc?<div style={{fontSize:13,lineHeight:1.7}}>
      <div><b>Réf :</b> {doc.reference} · <b>Type :</b> {doc.doc_type||'LOI'}</div>
      <div><b>Statut :</b> <span style={{color:'#0F766E',fontWeight:700}}>{doc.status||'Valide (Non contraignant)'}</span></div>
      <div><b>Émetteur :</b> EQUIPMALL · HORIZONXPERT</div>
      {doc.sha256_hash&&<div style={{wordBreak:'break-all',fontSize:11,color:'#64748b'}}><b>SHA-256 :</b> {doc.sha256_hash}</div>}
    </div>:<p style={{color:'#dc2626'}}>Référence {refId} introuvable.</p>}
    <button className="btn-primary" style={{marginTop:12,padding:'8px 14px'}} onClick={onClose}>Fermer</button>
  </div></div>);
}
