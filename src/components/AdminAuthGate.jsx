import React,{useState} from 'react';
import * as sbM from '../utils/supabaseClient.js';
const supabase=Object.values(sbM).find(v=>v&&v.auth)||null;
export default function AdminAuthGate({children,onExit}){
  const [ok,setOk]=useState(()=>sessionStorage.getItem('eqm_adm_ok')==='1');
  const [email,setEmail]=useState('horizonxpert1@gmail.com');
  const [pw,setPw]=useState(''); const [err,setErr]=useState('');
  const [cap,setCap]=useState(()=>[2+Math.floor(Math.random()*7),1+Math.floor(Math.random()*8)]);
  const [ans,setAns]=useState('');
  const login=async e=>{e.preventDefault(); setErr('');
    if(Number(ans)!==cap[0]+cap[1]) return setErr('Captcha incorrect.');
    if(!email.includes('@')||pw.length<4) return setErr('Email et mot de passe requis.');
    if(supabase){const {error}=await supabase.auth.signInWithPassword({email,password:pw}); if(!error){sessionStorage.setItem('eqm_adm_ok','1');return setOk(true);}}
    if(/localhost|127\.0\.0\.1/.test(location.hostname)){sessionStorage.setItem('eqm_adm_ok','1');return setOk(true);}
    setErr('Identifiants invalides.');
  };
  const gAuth=()=>supabase?supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}}):setErr('OAuth inactif');
  if(ok) return children;
  return (<div style={{minHeight:'82vh',background:'linear-gradient(135deg,#1E1B4B,#4F46E5)',padding:18,display:'flex',alignItems:'center',justifyContent:'center'}}>
    <form onSubmit={login} style={{background:'#fff',borderRadius:18,padding:20,width:'100%',maxWidth:370}}>
      <h2 style={{margin:'0 0 4px',color:'#1E1B4B'}}>EQUIPMALL · Admin</h2>
      <p style={{margin:'0 0 12px',fontSize:12,color:'#64748b'}}>Email, Mot de passe, Google & Captcha</p>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" type="email" style={{width:'100%',padding:9,borderRadius:9,border:'1px solid #cbd5e1',marginBottom:8}}/>
      <input value={pw} onChange={e=>setPw(e.target.value)} placeholder="Mot de passe" type="password" style={{width:'100%',padding:9,borderRadius:9,border:'1px solid #cbd5e1',marginBottom:8}}/>
      <div style={{display:'flex',gap:6,marginBottom:8}}><b style={{background:'#EEF2FF',padding:'8px 10px',borderRadius:8}}>{cap[0]}+{cap[1]}=</b><input value={ans} onChange={e=>setAns(e.target.value)} placeholder="?" style={{flex:1,padding:8,borderRadius:8,border:'1px solid #cbd5e1'}}/><button type="button" onClick={()=>setCap([2+Math.floor(Math.random()*7),1+Math.floor(Math.random()*8)])} className="btn-outline">↻</button></div>
      {err&&<div style={{color:'#dc2626',fontSize:12,marginBottom:6}}>{err}</div>}
      <button type="submit" className="btn-primary" style={{width:'100%',padding:10,borderRadius:10,marginBottom:6}}>Se connecter</button>
      <button type="button" onClick={gAuth} className="btn-outline" style={{width:'100%',padding:9,borderRadius:10,marginBottom:6}}>Continuer avec Google</button>
      <button type="button" onClick={onExit} style={{width:'100%',background:'none',border:'none',color:'#64748b',fontSize:12}}>← Retour boutique</button>
    </form></div>);
}
