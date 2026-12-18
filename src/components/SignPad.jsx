import React,{useRef} from 'react';
export default function SignPad({onChange}){
  const c=useRef(null), d=useRef(false);
  const pt=(e)=>{const r=c.current.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  const dn=(e)=>{d.current=true;const x=c.current.getContext('2d');x.lineWidth=2;x.strokeStyle='#0f172a';const p=pt(e);x.beginPath();x.moveTo(p.x,p.y);};
  const mv=(e)=>{if(!d.current)return;const x=c.current.getContext('2d');const p=pt(e);x.lineTo(p.x,p.y);x.stroke();};
  const up=()=>{if(!d.current)return;d.current=false;onChange?.(c.current.toDataURL('image/png'));};
  const clr=()=>{c.current.getContext('2d').clearRect(0,0,300,88);onChange?.('');};
  return(<div style={{margin:'8px 0'}}><div style={{display:'flex',justifyContent:'space-between',fontSize:12}}><b>✍️ Signature sur l'écran</b><button type="button" onClick={clr}>Effacer</button></div><canvas ref={c} width={300} height={88} onPointerDown={dn} onPointerMove={mv} onPointerUp={up} onPointerLeave={up} style={{width:'100%',height:88,border:'1px dashed #64748b',borderRadius:8,background:'#f8fafc',touchAction:'none'}}/></div>);
}
