import React,{useState,useEffect} from 'react';
import { filterMsg, initConv, getMsgs, postMsg } from '../utils/chatService';
export default function AlibabaChat({threads,activeId,onSelect,onSend}){
  const [txt,setTxt]=useState(''); const [warn,setWarn]=useState(false);
  const [ids,setIds]=useState({}); const [live,setLive]=useState([]);
  const cur=threads.find(t=>t.id===activeId)||threads[0];
  useEffect(()=>{
    if(!cur) return; let stop=false, cid=ids[cur.id];
    const sync=async(id)=>{const m=await getMsgs(id);if(Array.isArray(m)&&!stop)setLive(m);};
    (async()=>{
      if(!cid){const c=await initConv(cur.name||'Vendeur',cur.company||'Produit',cur.id);cid=c?.id;if(cid&&!stop)setIds(x=>({...x,[cur.id]:cid}));}
      if(cid) sync(cid);
    })();
    const t=setInterval(()=>{if(ids[cur.id])sync(ids[cur.id]);},3000);
    return()=>{stop=true;clearInterval(t);};
  },[cur?.id,ids[cur?.id]]);
  const send=async()=>{
    const v=txt.trim(); if(!v||!cur) return;
    const r=filterMsg(v,false); setWarn(r.blocked); setTxt(''); onSend?.(cur.id,r.body);
    let id=ids[cur.id]||(await initConv(cur.name||'Vendeur',cur.company||'Produit',cur.id))?.id;
    if(id){setIds(x=>({...x,[cur.id]:id}));await postMsg(id,'Client',r.body,r.blocked);const m=await getMsgs(id);if(Array.isArray(m))setLive(m);}
  };
  const list=live.length?live.map(m=>({id:m.id,txt:m.body,me:m.sender_name==='Client'})):(cur?.msgs||[]);
  return(<div className="eq-chat">
    <div className="eq-chat-list">{threads.map(t=><button key={t.id} onClick={()=>onSelect(t.id)} className={cur?.id===t.id?'active':''}><b>{t.name}</b><small>{t.company}</small></button>)}</div>
    <div className="eq-chat-box">
      {cur&&<div className="eq-chat-hd"><b>{cur.name}</b><span> · Live</span></div>}
      {warn&&<div className="eq-warn">⚠️ Coordonnées masquées (Escrow requis).</div>}
      <div className="eq-chat-msgs">{list.map(m=><div key={m.id} className={m.me?'me':'in'}>{m.txt}</div>)}</div>
      <div className="eq-chat-in"><input value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Écrire..."/><button onClick={send}>Envoyer</button></div>
    </div></div>);
}
