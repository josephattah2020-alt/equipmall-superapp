import React,{useState,useRef,useEffect} from 'react';
import { sbRest } from '../utils/supabaseClient';
import SignPad from './SignPad.jsx';
export default function LoiModal({item,market,onClose,onConfirm}){
  const [docType,setDocType]=useState('LOI'); const [buyer,setBuyer]=useState('');
  const [qty,setQty]=useState('1'); const [notes,setNotes]=useState('CIF / Livraison port ou locale');
  const [photo,setPhoto]=useState(''); const [sig,setSig]=useState(''); const [cam,setCam]=useState(false);
  const [refId]=useState(()=>'EQM-'+Date.now().toString(36).toUpperCase());
  const vRef=useRef(null), sRef=useRef(null);
  const stopCam=()=>{sRef.current?.getTracks().forEach(t=>t.stop());sRef.current=null;setCam(false);};
  useEffect(()=>()=>stopCam(),[]);
  if(!item) return null;
  const startCam=async()=>{try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});sRef.current=st;setCam(true);setTimeout(()=>{if(vRef.current){vRef.current.srcObject=st;vRef.current.play();}},100);}catch{alert('Utilisez Photo.');}};
  const snap=()=>{const v=vRef.current;if(!v)return;const c=document.createElement('canvas');c.width=320;c.height=240;c.getContext('2d').drawImage(v,0,0,320,240);setPhoto(c.toDataURL('image/jpeg',.8));stopCam();};
  const onFile=(e)=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>setPhoto(String(r.result||''));r.readAsDataURL(f);};
  const qrUrl=`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(`EQM|${docType}|${refId}|${item.name}|${buyer}|Q:${qty}`)}`;
  const submit=async()=>{
    if(!buyer.trim()) return alert('Nom / société requis.');
    const all=JSON.parse(localStorage.getItem('eq7_lois')||'[]'); all.unshift({ref:refId,docType,product:item.name,buyer,qty,notes,photo,sig});
    localStorage.setItem('eq7_lois',JSON.stringify(all.slice(0,20)));
    await sbRest('eqm_loi_documents',{method:'POST',body:JSON.stringify({reference_code:refId,document_type:docType,buyer_name:buyer,product_name:item.name,quantity:Number(qty)||1,notes,status:'pending'})});
    onConfirm?.(`📄 ${docType} ${refId} · ${item.name} (Qté ${qty}) · ${buyer} · Signé+QR`);
    stopCam(); onClose?.();
  };
  return(<div className="modal-bg" onClick={()=>{stopCam();onClose?.();}}><div className="modal" onClick={e=>e.stopPropagation()} style={{padding:14}}>
    <div style={{display:'flex',justifyContent:'space-between'}}><b>📄 {docType} · {refId}</b><button onClick={()=>{stopCam();onClose?.();}}>✕</button></div>
    <select value={docType} onChange={e=>setDocType(e.target.value)} style={{width:'100%',padding:7,margin:'6px 0'}}><option value="LOI">LOI</option><option value="PROFORMA">Proforma / Devis</option><option value="PO">Bon de Commande</option><option value="SOURCING">Mandat Sourcing</option><option value="SERVICE">Contrat Service</option></select>
    <input value={buyer} onChange={e=>setBuyer(e.target.value)} placeholder="Nom / Société *" style={{width:'100%',padding:7,marginBottom:6}}/>
    <div style={{display:'flex',gap:6}}><input type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)} style={{width:70,padding:7}}/><input value={notes} onChange={e=>setNotes(e.target.value)} style={{flex:1,padding:7}}/></div>
    <div style={{display:'flex',gap:8,alignItems:'center',margin:'8px 0'}}><img src={qrUrl} alt="QR" style={{width:76,height:76}}/><div>{!cam?<button onClick={startCam}>📷 Caméra</button>:<button onClick={snap}>✅ Photo</button>}<input type="file" accept="image/*" capture="user" onChange={onFile}/></div></div>
    {cam&&<video ref={vRef} playsInline style={{width:'100%',maxHeight:160}}/>}
    <SignPad onChange={setSig}/>
    <div style={{display:'flex',gap:8}}>{sig&&<img src={sig} alt="Sig" style={{height:44,border:'1px solid #cbd5e1'}}/>}{photo&&<img src={photo} alt="ID" style={{height:44,borderRadius:6}}/>}</div>
    <div style={{display:'flex',gap:8,marginTop:8}}><button onClick={()=>window.print()} style={{flex:1}}>🖨️ PDF</button><button onClick={submit} style={{flex:2,background:'#1E3A8A',color:'#fff',padding:9,borderRadius:8,border:0}}>Envoyer → Admin</button></div>
  </div></div>);
}
