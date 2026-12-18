import fs from 'fs';
const PAY=[
  ['Wave','wave.com'],['Orange Money','orange.com'],['Mixx by Yas','yas.tg'],
  ['Moov Money Flooz','moov-africa.tg'],['MTN MoMo','mtn.com'],['Visa','visa.com'],
  ['Mastercard','mastercard.com'],['Western Union','westernunion.com'],
  ['MoneyGram','moneygram.com'],['Ria','riamoneytransfer.com'],['Wari','wari.com'],
  ['SikaCash','sikacash.com'],['FedaPay','fedapay.com'],['CinetPay','cinetpay.com'],
  ['PayDunya','paydunya.com'],['Ecobank','ecobank.com'],['Coris Money','coris-bank.com']
];
const INST=[
  ['Tony Elumelu Foundation','tonyelumelufoundation.org'],
  ["Africa's Business Heroes",'africabusinessheroes.org'],
  ['BAD (AfDB)','afdb.org'],['Mastercard Foundation','mastercardfdn.org'],
  ['African Guarantee Fund','africanguaranteefund.com'],['IFC','ifc.org'],
  ['Investisseurs & Partenaires','ietp.com'],['Digital Africa','digital-africa.co'],
  ['Endeavor','endeavor.org'],['GSMA Innovation Fund','gsma.com'],
  ['Partech Africa','partechpartners.com'],['AfricInvest','africinvest.com'],
  ['Launch Africa','launchafrica.vc'],['Seedstars Africa','seedstars.com'],
  ['Future Africa','future.africa'],['Acumen','acumen.org'],
  ['Union Européenne (IYBA)','europa.eu'],['GIZ','giz.de'],['AFD','afd.fr'],
  ['Proparco','proparco.fr'],['PNUD','undp.org'],['BEI (EIB)','eib.org'],
  ['ADTPME (ex-FAIEJ)','adtpme.tg'],['ANPGF Togo','anpgftogo.org'],
  ['FNFI Togo','fnfi.tg'],['MIFA Togo','mifa.tg'],['Nunya Lab','nunyalab.tg'],
  ['Djanta Tech Hub','djantatechhub.tg'],['CCI-Togo','ccit.tg'],
  ['BOAD','boad.org'],['Afreximbank','afreximbank.com'],['BIDC','bidc-ebid.org'],
  ['UEMOA','uemoa.int'],['CEDEAO','ecowas.int'],['PIA Togo','pia-togo.com']
];
const get=async u=>{try{const r=await fetch(u,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':'Mozilla/5.0'}});return r.ok?r:null;}catch{return null;}};
const wm=async q=>{const r=await get('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch='+encodeURIComponent(q+' logo')+'&gsrlimit=2&prop=imageinfo&iiprop=url&format=json');let j=null;try{j=r?await r.json():null;}catch{}return Object.values(j?.query?.pages||{}).map(x=>x.imageinfo?.[0]?.url).filter(Boolean);};
const dl=async([name,dom],grp)=>{
  const slug=dom.replace(/[^a-z0-9]/gi,'_'), urls=[];
  for(const base of ['https://'+dom,'https://www.'+dom]){
    const r=await get(base); if(!r)continue; let h="";try{h=await r.text();}catch{continue;}
    for(const re of [/<img[^>]+src="([^"]*logo[^"]*\.(?:png|svg|webp|jpg))"/i,/<link[^>]+rel="apple-touch-icon"[^>]+href="([^"]+)"/i,/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i]){
      const m=h.match(re); if(m)try{urls.push(new URL(m[1],base).href);}catch{}
    }
    if(urls.length)break;
  }
  urls.push(...await wm(name),`https://unavatar.io/${dom}?fallback=false`);
  for(const u of urls){const r=await get(u);if(!r||!(r.headers.get('content-type')||'').includes('image'))continue;let b=Buffer.alloc(0);try{b=Buffer.from(await r.arrayBuffer());}catch{continue;}if(b.length<400)continue;const ext=u.includes('.svg')?'svg':'png',f=`/assets/logos/${grp}_${slug}.${ext}`;fs.writeFileSync('public'+f,b);return{name,dom,url:'https://'+dom,img:f};}
  return{name,dom,url:'https://'+dom,img:''};
};
const payments=await Promise.all(PAY.map(x=>dl(x,'pay'))), institutions=await Promise.all(INST.map(x=>dl(x,'inst')));
fs.writeFileSync('public/data/logos_registry.json',JSON.stringify({payments,institutions}));
console.log('LOGOS_OK:',payments.filter(x=>x.img).length,'/',payments.length,'|',institutions.filter(x=>x.img).length,'/',institutions.length);
