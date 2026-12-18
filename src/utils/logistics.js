const CEDEAO=['TG','BJ','BF','ML','NE','SN','CI','GW','GH','NG','GM','GN'];
const RATES={XOF:600,GHS:15,NGN:1600,GMD:70,EUR:0.92,GBP:0.79,CAD:1.38,CNY:7.2,TRY:34,JPY:152,INR:84,RUB:96,BRL:5.8,MAD:10,DZD:134,SAR:3.75,AED:3.67,ILS:3.7,ZAR:18,USD:1};
export function fmtCur(usd,cur='XOF'){
  const r=RATES[cur]||600, v=Math.round(usd*r);
  return `${v.toLocaleString('fr-FR')} ${cur==='XOF'?'FCFA':cur}`;
}
export function getPurchaseMode(prodCountry='TG',userCountry='TG',avail=''){
  const p=(prodCountry||'TG').toUpperCase(), u=(userCountry||'TG').toUpperCase();
  if(p===u&&String(avail).toLowerCase().includes('local'))
    return {zone:'local',label:'Près de chez vous',cod:true,baseUsd:0,days:'24h-72h',note:'Retrait showroom, paiement à la livraison (COD) ou Escrow.'};
  if(CEDEAO.includes(p))
    return {zone:'neighbor',label:`Pays voisin (${p})`,cod:false,baseUsd:45,days:'3-7 jours',note:'Paiement en ligne / Escrow requis. Transport régional.'};
  return {zone:'import',label:`Import Usine (${p})`,cod:false,baseUsd:290,days:'18-35 jours',note:'Production / expédition usine. Paiement Escrow EQUIPMALL.'};
}
