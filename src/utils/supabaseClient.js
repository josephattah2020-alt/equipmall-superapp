export function getSbCfg(){
  const c=window.EQM_PUBLIC_CONFIG||{};
  const url=(c.supabaseUrl||c.url||'').replace(/\/$/,'');
  const key=c.supabaseAnonKey||c.anonKey||'';
  return {url,key,ok:!!(url&&key)};
}
export async function sbRest(p,o={}){
  const {url,key,ok}=getSbCfg(); if(!ok) return null;
  const r=await fetch(url+'/rest/v1/'+p,{...o,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation',...(o.headers||{})}});
  return r.ok?r.json():null;
}
