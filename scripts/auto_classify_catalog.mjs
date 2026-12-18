import fs from 'fs';

const PATH = 'public/data/v7_catalog.json';
const raw = JSON.parse(fs.readFileSync(PATH, 'utf8'));
const items = Array.isArray(raw) ? raw : (raw.products || raw.items || []);

const RULES = [
  { re: /congelat|refrig|frigo|freezer|fridge|climat|air.?cond|ventilat|fan\b|machine.?a.?laver|washing|blender|mixeur|micro.?onde|cuiseur|cooker|four\b|oven|fer.?a.?repass|iron\b|aspirateur|vacuum|bouilloire|kettle|grille|toaster|menager|kitchen|cuisine|gaziniere|gas.?stove|dispenser|fontaine/, div: 'Équipements & Machines', sec: 'Électroménager, maison & biens de consommation', cat: 'Électroménager & Confort' },
  { re: /tv\b|telev|smart.?tv|audio|soundbar|speaker|haut.?parleur|enceinte|telephone|phone|smartphone|infinix|itel|tecno|samsung|laptop|ordinateur|pc\b|imprimante|printer|router|wifi|camera|projecteur|tablet|ecran|monitor|clavier|souris/, div: 'Équipements & Machines', sec: 'Télécommunications & numérique', cat: 'TV, Audio, IT & Télécoms' },
  { re: /solaire|solar|panneau|panel|batterie|battery|onduleur|inverter|groupe.?electro|generat|electriq|cable|disjonct|convertisseur|regulateur|led\b|lamp|eclairage|light|stabilis/, div: 'Équipements & Machines', sec: 'Énergie & environnement', cat: 'Énergie, Solaire & Électricité' },
  { re: /echelle|ladder|beton|concrete|ciment|cement|marteau|hammer|perceuse|drill|scie|saw\b|meuleuse|grinder|soudure|weld|compresseur|compressor|pelleteuse|excavat|brouette|echafaud|scaffold|btp|chantier|outil|tool|clef|wrench|visseuse|niveau|pelle|grue|crane|groupe|tuyau|pipe|plomb/, div: 'Équipements & Machines', sec: 'Construction, BTP & immobilier', cat: 'Outillage & Matériel BTP' },
  { re: /fer\b|acier|steel|tole|carrelage|tile|peinture|paint|bois|wood|pvc|clinker|brique|brick|sable|gravier|materiau|plaque|verre|glass/, div: 'Matériaux & Mobilier', sec: 'Construction, BTP & immobilier', cat: 'Matériaux de construction' },
  { re: /chaise|chair|table\b|bureau|desk|armoire|canape|sofa|lit\b|bed\b|matelas|mattress|meuble|mobilier|furniture|etagere|shelf|comptoir|tabouret|stool/, div: 'Matériaux & Mobilier', sec: 'Électroménager, maison & biens de consommation', cat: 'Mobilier & Aménagement' },
  { re: /casque|helmet|gant|glove|gilet|vest|chaussure.?sec|safety|epi\b|extincteur|alarme|cctv|surveillance|camera.?sec|securit/, div: 'Matériaux & Mobilier', sec: 'Industrie & fabrication', cat: 'Sécurité & Protection (EPI)' },
  { re: /petrin|boulanger|bakery|friteuse|fryer|vitrine.?refrig|chambre.?froide|cold.?room|glacon|ice.?maker|rotiss|shawarma|grill|cafetiere|espresso|restaurant|chr\b|cuisine.?pro|boucher|charcut/, div: 'Équipements & Machines', sec: 'Restauration, boulangerie & pâtisserie', cat: 'Équipements CHR & Boulangerie' },
  { re: /hotel|reception|linge|blanchiss|laundry|coffre.?fort|safe|minibar|tourisme/, div: 'Équipements & Machines', sec: 'Hôtellerie, hébergement & tourisme', cat: 'Équipements Hôteliers' },
  { re: /tracteur|tractor|motocult|moisson|moulin|mill|broyeur|grinder|decortiq|irrigat|motopompe|pump|serre|elevage|couveuse|incubat|agric|semoir|pulveris|sprayer|engrais|ruche/, div: 'Équipements & Machines', sec: 'Agriculture & agro-industrie', cat: 'Machines Agricoles & Agro-Industrie' },
  { re: /medic|hopital|hospital|clinique|clinic|labo|microscope|centrifug|autoclave|stetho|tensio|oxygene|lit.?med|brancard|chirurg|dentaire|pharma|sante|health|thermo/, div: 'Équipements & Machines', sec: 'Santé, médical & laboratoire', cat: 'Équipements Médicaux & Laboratoire' },
  { re: /auto|voiture|car\b|moto|tricycle|camion|truck|pneu|tire|tyre|huile.?mot|garage|pont.?elev|cric|jack|batterie.?auto|diagnostic|vehicul|remorque/, div: 'Équipements & Machines', sec: 'Automobile, transport & mobilité', cat: 'Automobile, Garage & Mobilité' },
  { re: /pompe.?eau|water.?pump|forage|borehole|filtre.?eau|purif|osmose|chateau.?eau|citerne|tank|sanitaire|robinet|lavabo|wc\b|douche|eau\b/, div: 'Équipements & Machines', sec: 'Eau, hygiène & assainissement', cat: 'Pompage, Forage & Traitement Eau' },
  { re: /couture|sewing|broderie|tissu|textile|mode|vetement|machine.?a.?coudre|surjeteuse/, div: 'Équipements & Machines', sec: 'Textile, mode & habillement', cat: 'Machines & Équipements Textile' },
  { re: /coiffure|salon|barber|tondeuse|seche.?cheveux|estheti|beaute|cosmetiq|spa\b|massage|ongle|manucure/, div: 'Équipements & Machines', sec: 'Beauté, cosmétique & bien-être', cat: 'Équipements Beauté & Bien-être' },
  { re: /caisse|pos\b|balance|scale|code.?barre|barcode|rayonnage|gondole|chariot|presentoir|magasin|boutique|supermarche|retail/, div: 'Équipements & Machines', sec: 'Commerce, distribution & magasins', cat: 'Équipements Magasin & Encaissement' },
  { re: /conteneur|container|fret|freight|transit|transpal|chariot.?elev|forklift|palette|logistiq|import|export|douane/, div: 'Global Trade & Services', sec: 'Logistique & chaîne d\'approvisionnement', cat: 'Logistique, Manutention & Transit' },
  { re: /logiciel|saas|erp|crm|ia\b|ai\b|data|cloud|formation|course|licence|digital|application|site.?web/, div: 'Intelligence & Digital', sec: 'Télécommunications & numérique', cat: 'Logiciels, SaaS & Solutions Digitales' },
  { re: /presse|extrud|tour\b|fraiseuse|cnc|usinage|emballage|packaging|embouteill|usine|industr|moteur|motor|chaudiere|convoyeur/, div: 'Équipements & Machines', sec: 'Industrie & fabrication', cat: 'Machines Industrielles & Production' },
];

const norm = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const isUnc = (v) => !v || /^a\s*classifier$|^non\s*classe$|^autre/i.test(norm(v).trim());

let beforeUnc = 0, fixed = 0;
items.forEach((p) => {
  const needsClass = isUnc(p.sector) || isUnc(p.cat) || !p.division;
  if (needsClass) beforeUnc++;
  const txt = norm([p.name, p.desc, p.brand, p.cat, p.subcat, p.sector, p.imageUrl].filter(Boolean).join(' '));
  if (needsClass) {
    const hit = RULES.find((r) => r.re.test(txt));
    if (hit) {
      p.division = hit.div;
      p.sector = hit.sec;
      if (isUnc(p.cat)) p.cat = hit.cat;
    } else {
      p.division = p.division || 'Équipements & Machines';
      p.sector = 'Industrie & fabrication';
      if (isUnc(p.cat)) p.cat = 'Équipements & Matériels Pro';
    }
    fixed++;
  }
  if (isUnc(p.subcat)) p.subcat = p.cat;
  if (!p.availabilityType) {
    p.availabilityType = /togo|tg|mali|ml/i.test(String(p.country || '')) ? 'Disponible localement' : 'Sur commande / Import';
  }
  if (!p.price || Number(p.price) <= 0) {
    p.priceLabel = 'Sur devis · WhatsApp';
  } else if (!p.priceLabel) {
    p.priceLabel = `${Number(p.price).toLocaleString('fr-FR')} FCFA`;
  }
});

fs.writeFileSync(PATH, JSON.stringify(raw));
const remaining = items.filter((p) => isUnc(p.sector) || isUnc(p.cat)).length;
console.log(`AUTO_CLASSIFY_OK | Total: ${items.length} | Avant À classifier: ${beforeUnc} | Classifiés: ${fixed} | Restant: ${remaining}`);
