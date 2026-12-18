export const flagOf=(c='')=>c.toUpperCase().replace(/./g,x=>String.fromCodePoint(127397+x.charCodeAt()));
export const LOCAL_MARKETS=[
  {code:'TG',name:'Togo',flag:'🇹🇬',cur:'XOF',lang:'fr'},{code:'ML',name:'Mali',flag:'🇲🇱',cur:'XOF',lang:'fr'},
  {code:'BF',name:'Burkina Faso',flag:'🇧🇫',cur:'XOF',lang:'fr'},{code:'BJ',name:'Bénin',flag:'🇧🇯',cur:'XOF',lang:'fr'},
  {code:'GM',name:'Gambia',flag:'🇬🇲',cur:'GMD',lang:'en'},{code:'SN',name:'Sénégal',flag:'🇸🇳',cur:'XOF',lang:'fr'},
  {code:'NE',name:'Niger',flag:'🇳🇪',cur:'XOF',lang:'fr'},{code:'GH',name:'Ghana',flag:'🇬🇭',cur:'GHS',lang:'en'},
  {code:'NG',name:'Nigeria',flag:'🇳🇬',cur:'NGN',lang:'en'},{code:'CI',name:"Côte d'Ivoire",flag:'🇨🇮',cur:'XOF',lang:'fr'}
];
export const LANGS=[['fr','🇫🇷 Français'],['en','🇬🇧 English'],['es','🇪🇸 Español'],['pt','🇵🇹 Português'],['ar','🇸🇦 العربية'],['de','🇩🇪 Deutsch'],['tr','🇹🇷 Türkçe'],['zh-CN','🇨🇳 中文'],['hi','🇮🇳 हिन्दी'],['ru','🇷🇺 Русский'],['ja','🇯🇵 日本語'],['he','🇮🇱 עברית']];
const CM={FR:'EUR',DE:'EUR',ES:'EUR',IT:'EUR',BE:'EUR',PT:'EUR',NL:'EUR',GB:'GBP',US:'USD',CA:'CAD',CN:'CNY',TR:'TRY',JP:'JPY',IN:'INR',RU:'RUB',BR:'BRL',MA:'MAD',DZ:'DZD',SA:'SAR',AE:'AED',IL:'ILS',ZA:'ZAR'};
const LM={US:'en',GB:'en',CA:'en',AU:'en',ZA:'en',KE:'en',DE:'de',AT:'de',CH:'de',ES:'es',MX:'es',AR:'es',CO:'es',PT:'pt',BR:'pt',AO:'pt',TR:'tr',CN:'zh-CN',IN:'hi',RU:'ru',JP:'ja',IL:'he',MA:'ar',DZ:'ar',TN:'ar',EG:'ar',SA:'ar',AE:'ar',FR:'fr',BE:'fr',CM:'fr',GA:'fr',CD:'fr'};
export function getAll249Countries(lang='fr'){
  const dn=new Intl.DisplayNames([lang],{type:'region'}), out=[];
  for(let a=65;a<=90;a++)for(let b=65;b<=90;b++){
    const code=String.fromCharCode(a,b), name=dn.of(code);
    if(name&&name!==code&&!/^(EU|UN|EZ|QO|XA|XB|ZZ)$/.test(code))
      out.push({code,flag:flagOf(code),name,cur:CM[code]||'USD',lang:LM[code]||lang});
  }
  return out.sort((x,y)=>x.name.localeCompare(y.name,lang));
}
