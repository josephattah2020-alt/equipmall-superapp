import { sbRest } from './supabaseClient';
const RX=/(\+?\d[\d\s.-]{6,}\d|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|wa\.me|whatsapp|t\.me|http\S+|www\.\S+)/gi;
export const filterMsg=(t,ok=false)=>{
  if(ok)return{body:t,blocked:false};
  const b=RX.test(t); RX.lastIndex=0;
  return{body:t.replace(RX,'[Masqué · Escrow]'),blocked:b};
};
export const initConv=(s,p,pid='')=>sbRest('eqm_conversations',{method:'POST',body:JSON.stringify({buyer_name:'Client',seller_name:s,product_title:p,product_id:String(pid)})}).then(r=>r?.[0]||null);
export const getMsgs=(id)=>sbRest(`eqm_messages?conversation_id=eq.${id}&order=created_at.asc`);
export const postMsg=(id,s,b,k)=>sbRest('eqm_messages',{method:'POST',body:JSON.stringify({conversation_id:id,sender_name:s,body:b,contact_blocked:k})});
