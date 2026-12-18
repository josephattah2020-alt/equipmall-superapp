let C=null;
export const LANGS=['fr','en','pt','es','ar','de','zh-CN','tr','ru','ja','hi','he'];
export const RTL=new Set(['ar','he']);
export async function loadI18n(){
  if(C) return C;
  try{const r=await fetch('/data/i18n_12langs.json');if(r.ok)C=await r.json();}catch{}
  return C||{};
}
export function applyLangDir(l){
  document.documentElement.lang=l||'fr';
  document.documentElement.dir=RTL.has(l)?'rtl':'ltr';
}
export const trKey=(d,l,k,fb)=>d?.[l]?.[k]||d?.fr?.[k]||fb||k;
