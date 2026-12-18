import React,{useEffect} from 'react';
export default function AdminPinGate(){
  useEffect(()=>{window.location.href='/admin/index.html';},[]);
  return (<div style={{padding:32,textAlign:'center'}}><p>Ouverture de l'Administration complète...</p><a href="/admin/index.html" className="btn-primary" style={{display:'inline-block',padding:'10px 18px',borderRadius:10,textDecoration:'none'}}>Ouvrir Administration</a></div>);
}
