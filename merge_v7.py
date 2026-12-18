import json,re
js=open('../equipmall-master/assets/equipmall-regional-catalog-r79.js').read()
tg=json.loads(re.search(r'const TG_PRODUCTS = (\[.*?\]);',js,re.S).group(1))
out=[{'id':x['id'],'name':x['title'],'price':x.get('price_fcfa',0),'priceLabel':x.get('price_label',''),'currency':'XOF','division':x.get('division',''),'sector':x.get('sector',''),'cat':x.get('category',''),'subcat':x.get('subcategory',''),'brand':x.get('brand',''),'manufacturer':x.get('vendor',''),'country':x.get('country','TG'),'city':x.get('city','Lomé'),'channel':'equipmall','availabilityType':'Stock local','stockStatus':'En stock local','imageUrl':x.get('image',''),'desc':x.get('description',''),'moq':'1 unité','leadTime':'24h-72h'} for x in tg]
seen={x['name'].lower() for x in out}
for fn,av,ch,st in [('data/equipmall_preconfigured_catalog.json','Stock local','equipmall','En stock local'),('data/sourcing_preview_r159.json','Import usine','marketplace','Produit fini / Usine'),('assets/catalogue.json','Import usine','marketplace','Sur commande / Usine')]:
  for x in json.load(open(f'../equipmall-master/{fn}')).get('products',[]):
    n=x.get('name') or x.get('title') or ''
    if n and n.lower() not in seen:
      seen.add(n.lower())
      out.append({**x,'name':n,'channel':x.get('channel',ch),'availabilityType':x.get('availabilityType',av),'stockStatus':x.get('stockStatus',st)})
json.dump({'total':len(out),'products':out},open('public/data/v7_catalog.json','w'),ensure_ascii=False)
print('TOTAL V7:',len(out))
