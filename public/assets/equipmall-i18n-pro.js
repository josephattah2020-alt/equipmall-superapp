(function(){
let DB=null;
fetch('data/i18n_12langs.json').then(r=>r.json()).then(d=>{DB=d;if(window._eqmI18n.run)window._eqmI18n.run();}).catch(()=>{});
function lang(){
const s=[...document.querySelectorAll('select')].find(x=>x.options.length>3&&x.options.length<30&&[...x.options].some(o=>/english/i.test(o.text)));
const r=((s&&s.value)||'')+' '+((s&&s.options[s.selectedIndex]?.text)||'');
const m=r.match(/\b(en|es|pt|ar|de|tr|zh-cn|zh|hi|ru|ja|he|fr)\b/i);
return m?(m[1].toLowerCase().startsWith('zh')?'zh-CN':m[1].toLowerCase()):(/english/i.test(r)?'en':/espa/i.test(r)?'es':'fr');}
window._eqmI18n={getDB:()=>DB,lang};
})();
;(function(){
const P=[[/^Offres populaires/i,'offres populaires'],[/articles disponibles sur/i,'articles disponibles sur'],[/^Voir plus(?=\s*\(\d+\)$)/i,'voir plus'],[/^Tous(?=\s*\(\d+\)$)/i,'tous'],[/secteurs?/i,'secteurs'],[/Explore tout le catalogue/i,'explore tout le catalogue'],[/offres sur/i,'offres sur'],[/pays actifs/i,'pays actifs']];
window._eqmI18n.rx=function(D,t){let o=t;for(const[re,k]of P)if(D[k]&&re.test(o))o=o.replace(re,D[k]);return o;};
window._eqmI18n.sortC=function(){for(const s of document.querySelectorAll('select')){if(s.options.length<50||s.dataset.eqmS)continue;const v=s.value,o=[...s.options],cl=t=>t.replace(/^[^\p{L}]+/u,'').trim();o.sort((a,b)=>cl(a.text).localeCompare(cl(b.text),'fr',{sensitivity:'base'}));o.forEach(x=>s.appendChild(x));s.value=v;s.dataset.eqmS='1';}};
})();
;(function(){
const I=window._eqmI18n;
I.rx=function(D,t){for(const[r,k]of[[/^Offres populaires/i,'offres populaires'],[/articles disponibles sur/i,'articles disponibles sur'],[/^Voir plus(?=\s*\(\d+\)$)/i,'voir plus'],[/^Tous(?=\s*\(\d+\)$)/i,'tous'],[/secteurs?/i,'secteurs'],[/Explore tout le catalogue/i,'explore tout le catalogue'],[/offres sur/i,'offres sur'],[/pays actifs/i,'pays actifs']])if(D[k]&&r.test(t))t=t.replace(r,D[k]);return t;};
I.sortC=function(){for(const s of document.querySelectorAll('select')){if(s.options.length<50||s.dataset.eqmS)continue;const v=s.value,o=[...s.options],cl=t=>t.replace(/^[^\p{L}]+/u,'').trim();o.sort((a,b)=>cl(a.text).localeCompare(cl(b.text),'fr',{sensitivity:'base'}));o.forEach(x=>s.appendChild(x));s.value=v;s.dataset.eqmS='1';}};
I.run=function(){
I.sortC();const l=I.lang(),DB=I.getDB(),D=DB&&DB[l];
document.documentElement.dir=(l==='ar'||l==='he')?'rtl':'ltr';
const w=document.createTreeWalker(document.body,4);let n;
while((n=w.nextNode())){const p=n.parentElement;if(!p||/SCRIPT|STYLE|OPTION/.test(p.tagName))continue;
if(/pilot launch|lancement pilote/i.test(n.nodeValue)){p.style.display='none';continue;}
if(l==='fr'){if(n._eqmOrig&&n.nodeValue!==n._eqmOrig)n.nodeValue=n._eqmOrig;continue;}
if(!D)continue;if(!n._eqmOrig)n._eqmOrig=n.nodeValue;
const t=n._eqmOrig.replace(/\s+/g,' ').trim(),k=t.replace(/['\u2019]/g,"'").toLowerCase();
const v=D[k]||I.rx(D,t);if(v&&v!==t&&n.nodeValue!==v)n.nodeValue=v;}};
new MutationObserver(()=>I.run()).observe(document.body,{childList:true,subtree:true});setInterval(()=>I.run(),450);
})();
