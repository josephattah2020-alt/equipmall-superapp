import fs from 'fs';

const TAX_PATH = 'public/data/taxonomy_15_divisions.json';
const CAT_PATH = 'public/data/v7_catalog.json';

if (!fs.existsSync(TAX_PATH)) {
  console.error('ERREUR: public/data/taxonomy_15_divisions.json introuvable.');
  process.exit(1);
}
if (!fs.existsSync(CAT_PATH)) {
  console.error('ERREUR: public/data/v7_catalog.json introuvable.');
  process.exit(1);
}

const taxonomy = JSON.parse(fs.readFileSync(TAX_PATH, 'utf8'));
const rawCatalog = JSON.parse(fs.readFileSync(CAT_PATH, 'utf8'));
const items = Array.isArray(rawCatalog) ? rawCatalog : (rawCatalog.products || rawCatalog.items || []);

const norm = (v) =>
  String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// Index rapide des 15 divisions & 90 secteurs depuis le fichier officiel
const divByCode = new Map();
const secByCode = new Map();
for (const d of taxonomy.divisions || []) {
  divByCode.set(d.code, d);
  for (const s of d.sectors || []) {
    secByCode.set(s.code, { division: d, sector: s });
  }
}

function pickTaxonomy(secCode, txt) {
  const entry = secByCode.get(secCode) || secByCode.get('06.01');
  const { division, sector } = entry;
  const cats = sector.categories || [];
  let chosenCat = cats[0] || { code: `${sector.code}.01`, name: sector.label, subcategories: [] };
  let chosenSub = null;

  // Affinage catégorie & sous-catégorie par correspondance de mots-clés
  let bestScore = -1;
  for (const c of cats) {
    const subs = c.subcategories || [];
    for (const sc of subs) {
      const scName = typeof sc === 'string' ? sc : sc.name;
      const scCode = typeof sc === 'string' ? `${c.code}.01` : sc.code;
      const words = norm(`${c.name} ${scName}`).split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
      let score = 0;
      for (const w of words) {
        if (txt.includes(w)) score += w.length;
      }
      if (score > bestScore) {
        bestScore = score;
        chosenCat = c;
        chosenSub = { code: scCode, name: scName };
      }
    }
  }
  if (!chosenSub) {
    const firstSc = (chosenCat.subcategories || [])[0];
    chosenSub = firstSc
      ? typeof firstSc === 'string'
        ? { code: `${chosenCat.code}.01`, name: firstSc }
        : firstSc
      : { code: `${chosenCat.code}.01`, name: chosenCat.name };
  }

  return {
    divisionCode: division.code,
    division: division.label,
    sectorCode: sector.code,
    sector: sector.label,
    cat: chosenCat.name,
    subcat: chosenSub.name,
    taxCode: chosenSub.code,
  };
}

// Règles sémantiques hiérarchisées respectant :
// 1. Séparation stricte pièces de rechange / composants / consommables (Division 11) vs machines complètes
// 2. Distinction matières premières (Division 10) vs matériaux/construction (Division 05) vs équipements finis
const RULES = [
  // Division 11 — Pièces de rechange, composants & accessoires (prioritaire sur les machines)
  { re: /\b(piece.?de.?rechange|spare.?part|filtre.?a.?huile|filtre.?a.?air|plaquette.?frein|courroie|roulement|bearing|joint.?culasse|bougie|injecteur|alternateur|demarreur|radiateur.?auto|amortisseur)\b/, sec: '11.01', tags: ['Automobile', 'Maintenance'] },
  { re: /\b(accessoire|cable.?usb|chargeur|adaptateur|housse|coque|support.?mural|telecommande|cartouche.?encre|toner|lame.?de.?rechange|disque.?a.?tronconner|foret|meche|electrode.?soudure)\b/, sec: '11.07', tags: ['Consommables', 'Atelier'] },
  { re: /\b(relais|contacteur|fusible|bornier|condensateur|resistanc|transistor|carte.?mere|circuit.?imprime)\b/, sec: '11.03', tags: ['Électricité', 'Maintenance'] },

  // Division 12 — Médical, laboratoire & santé
  { re: /\b(hopital|hospital|clinique|lit.?medical|brancard|fauteuil.?roulant|chirurg|oxygene|concentrateur.?oxygene)\b/, sec: '12.01', tags: ['Santé', 'Hôpital'] },
  { re: /\b(echographe|ecg|moniteur.?patient|tensiometre|oxymetre|thermometre.?medical|stethoscope|radiologie|scanner.?medical)\b/, sec: '12.02', tags: ['Santé', 'Diagnostic'] },
  { re: /\b(microscope|centrifugeuse|spectrophotometre|pipette|analyseur.?labo|laboratoire|labo)\b/, sec: '12.03', tags: ['Laboratoire', 'Santé'] },
  { re: /\b(dentaire|fauteuil.?dentaire|dentiste)\b/, sec: '12.04', tags: ['Santé', 'Dentaire'] },
  { re: /\b(autoclave|sterilisat|desinfect)\b/, sec: '12.06', tags: ['Santé', 'Hygiène'] },
  { re: /\b(seringue|gant.?medical|masque.?chirurgical|pansement|bandage|medical|sante|pharma)\b/, sec: '12.05', tags: ['Santé', 'Consommables'] },

  // Division 04 — Électricité, énergie & solutions solaires
  { re: /\b(groupe.?electrogene|generateur|generator|genset|panneau.?solaire|solar.?panel|kit.?solaire|onduleur|inverter|convertisseur|regulateur.?solaire|mppt)\b/, sec: '04.01', tags: ['Énergie', 'BTP', 'Domestique'] },
  { re: /\b(batterie|battery|lithium|lifepo4|agm|gel.?battery|power.?station|powerbank|accu)\b/, sec: '04.02', tags: ['Énergie', 'Solaire'] },
  { re: /\b(tableau.?electrique|disjoncteur|coffret.?electrique|transformateur|stabilisateur|avr|ups|onduleur.?pc)\b/, sec: '04.03', tags: ['Électricité', 'Industrie'] },
  { re: /\b(cable.?electrique|fil.?electrique|prise.?electrique|interrupteur|rallonge|multiprise|gaine.?electrique)\b/, sec: '04.04', tags: ['Électricité', 'Bâtiment'] },
  { re: /\b(projecteur.?led|lampadaire.?solaire|ampoule|luminaire|eclairage|spot.?led|tube.?led|lampe|light|lantern)\b/, sec: '04.05', tags: ['Éclairage', 'Solaire'] },

  // Division 03 — Informatique, électronique & télécommunications
  { re: /\b(ordinateur|laptop|pc\b|macbook|imprimante|printer|scanner|ecran|monitor|clavier|souris|disque.?dur|ssd|cle.?usb|serveur|dell|hp\b|lenovo|asus|acer|epson|canon)\b/, sec: '03.01', tags: ['Bureau', 'Digital'] },
  { re: /\b(routeur|router|switch.?reseau|wifi|modem|point.?acces|starlink|antenne.?reseau|fibre.?optique|ubiquiti|mikrotik|tp.?link)\b/, sec: '03.02', tags: ['Réseaux', 'Télécoms'] },
  { re: /\b(smartphone|telephone|phone|iphone|samsung.?galaxy|infinix|tecno|itel|redmi|xiaomi|tablette|tablet|ipad|talkie.?walkie)\b/, sec: '03.03', tags: ['Télécoms', 'Mobilité'] },
  { re: /\b(videosurveillance|cctv|camera.?ip|camera.?surveillance|dvr|nvr|biometrique|controle.?acces|pointeuse|hikvision|dahua)\b/, sec: '03.05', tags: ['Sécurité', 'Numérique'] },

  // Division 13 — Équipements commerciaux, hôteliers & restauration (CHR)
  { re: /\b(petrin|four.?boulanger|boulangerie|bakery|friteuse.?pro|fryer|shawarma|rotissoire|plancha|grill.?pro|machine.?cafe.?pro|espresso.?pro|cuisine.?pro|restaurant|chr\b|batteur.?melangeur|trancheuse|hachoir.?pro)\b/, sec: '13.01', tags: ['Restauration', 'CHR'] },
  { re: /\b(vitrine.?refrig|chambre.?froide|cold.?room|machine.?a.?glacon|ice.?maker|conservateur.?glace|armoire.?refrigeree.?pro|presentoir.?froid)\b/, sec: '13.02', tags: ['Froid Commercial', 'CHR'] },
  { re: /\b(caisse.?enregistreuse|pos\b|terminal.?point.?de.?vente|balance.?commerciale|balance.?electronique|lecteur.?code.?barre|etiqueteuse|rayonnage.?magasin|gondole|chariot.?supermarche)\b/, sec: '13.03', tags: ['Commerce', 'Retail'] },
  { re: /\b(hotel|minibar|coffre.?fort.?hotel|chariot.?menage|reception.?hotel)\b/, sec: '13.04', tags: ['Hôtellerie'] },
  { re: /\b(laveuse.?pro|seche.?linge.?pro|calandre|blanchisserie|pressing|buanderie)\b/, sec: '13.05', tags: ['Hôtellerie', 'Blanchisserie'] },

  // Division 01 — Équipements domestiques & électroménagers
  { re: /\b(refrigerateur|refrig|frigo|fridge|congelateur|freezer|lave.?linge|machine.?a.?laver|washing.?machine|cuisiniere|gaziniere|gas.?stove|four.?encastrable|lave.?vaisselle|dishwasher|nasco|hisense|roch|binatone|midea|lg\b|beko|whirlpool|samsung|bruhm)\b/, sec: '01.01', tags: ['Domestique', 'Maison'] },
  { re: /\b(mixeur|blender|micro.?onde|microwave|cuiseur|rice.?cooker|bouilloire|kettle|fer.?a.?repasser|iron\b|aspirateur|vacuum|grille.?pain|toaster|cafetiere|extracteur.?jus|batteur|robot.?cuisine|friteuse.?air|air.?fryer|fontaine.?eau|water.?dispenser|chauffe.?plat)\b/, sec: '01.02', tags: ['Domestique', 'Cuisine'] },
  { re: /\b(televiseur|smart.?tv|tv\b|oled|qled|led.?tv|home.?cinema|barre.?de.?son|soundbar|enceinte|speaker|haut.?parleur|videoprojecteur|projector|decodeur|radio)\b/, sec: '01.03', tags: ['Domestique', 'Audiovisuel'] },
  { re: /\b(climatiseur|clim\b|split|air.?condition|ventilateur|fan\b|rafraichisseur|brasseur.?air)\b/, sec: '01.04', tags: ['Domestique', 'Confort'] },
  { re: /\b(chauffe.?eau|water.?heater|purificateur.?air|deshumidificateur|chauffage.?domestique)\b/, sec: '01.05', tags: ['Domestique', 'Confort'] },

  // Division 07 — Agriculture, élevage & agro-industrie
  { re: /\b(tracteur|tractor|motoculteur|moissonneuse|charue|herse|semoir)\b/, sec: '07.01', tags: ['Agriculture', 'Machinisme'] },
  { re: /\b(pulverisateur|sprayer|debrouissailleuse|tronconneuse|faucheuse|recolte|agricole|agric)\b/, sec: '07.02', tags: ['Agriculture'] },
  { re: /\b(irrigation|goutte.?a.?goutte|asperseur|motopompe.?agricole|pompe.?solaire.?irrigation)\b/, sec: '07.03', tags: ['Agriculture', 'Eau'] },
  { re: /\b(couveuse|incubateur|abreuvoir|mangeoire|elevage|aviculture|poussin|ruche|apiculture)\b/, sec: '07.04', tags: ['Élevage', 'Agriculture'] },
  { re: /\b(pisciculture|aquaculture|bassin.?poisson|aerateur.?etang)\b/, sec: '07.05', tags: ['Aquaculture'] },
  { re: /\b(moulin|broyeur.?manioc|broyeur.?mais|decortiqueuse|presse.?a.?huile|egreneuse|rapeuse|sechoir.?agricole|agroalimentaire|transformation.?agro|gari|farine)\b/, sec: '07.06', tags: ['Agro-industrie'] },
  { re: /\b(semence|engrais|fertilisant|pesticide|herbicide|intrant.?agricole)\b/, sec: '07.07', tags: ['Agriculture', 'Intrants'] },

  // Division 08 — Transport, automobile & mobilité
  { re: /\b(voiture|berline|suv|pick.?up|utilitaire|fourgon|vehicule.?leger|auto\b)\b/, sec: '08.01', tags: ['Transport', 'Automobile'] },
  { re: /\b(camion|truck|benne|bus\b|autocar|poids.?lourd|tracteur.?routier)\b/, sec: '08.02', tags: ['Transport', 'Logistique'] },
  { re: /\b(moto|scooter|tricycle|triporteur|velo|bicyclette)\b/, sec: '08.03', tags: ['Mobilité'] },
  { re: /\b(remorque|semi.?remorque|conteneur|container|fret)\b/, sec: '08.04', tags: ['Logistique', 'Transport'] },
  { re: /\b(trottinette.?electrique|velo.?electrique|voiture.?electrique|borne.?recharge)\b/, sec: '08.05', tags: ['Mobilité Électrique'] },
  { re: /\b(pneu|tire|tyre|pont.?elevateur|cric|jack|equilibreuse|demonte.?pneu|valise.?diagnostic|garage|compresseur.?pneu|huile.?moteur)\b/, sec: '08.06', tags: ['Garage', 'Automobile'] },

  // Division 09 — Outillage, quincaillerie & équipements d'atelier
  { re: /\b(perceuse|visseuse|meuleuse|grinder|scie.?circulaire|scie.?sauteuse|ponceuse|perforateur|marteau.?piqueur|poste.?a.?souder|soudeuse|weld|dewalt|bosch|makita|ingco|total.?tools|stanley|milwaukee)\b/, sec: '09.02', tags: ['Outillage', 'BTP', 'Atelier'] },
  { re: /\b(cle.?a.?choc.?pneumatique|pistolet.?peinture.?pneumatique|agrafeuse.?pneumatique)\b/, sec: '09.03', tags: ['Outillage', 'Atelier'] },
  { re: /\b(echelle|escabeau|ladder|etabli|servante.?atelier|caisse.?a.?outils|boite.?a.?outils|etau|armoire.?atelier)\b/, sec: '09.05', tags: ['Atelier', 'BTP'] },
  { re: /\b(marteau|hammer|tournevis|pince|cle.?plate|cle.?a.?molette|scie.?a.?main|niveau.?a.?bulle|metre.?ruban|outil|tool|wrench)\b/, sec: '09.01', tags: ['Outillage', 'Bricolage'] },
  { re: /\b(vis\b|boulon|ecrou|clou|cheville|serrure|cadenas|charniere|quincaillerie|colle.?industrielle|silicone)\b/, sec: '09.04', tags: ['Quincaillerie', 'Bâtiment'] },
  { re: /\b(multimetre|pied.?a.?coulisse|telemetre.?laser|niveau.?laser|thermometre.?infrarouge|detecteur.?metaux|balance.?precision|metrologie)\b/, sec: '09.06', tags: ['Métrologie', 'Contrôle'] },

  // Division 14 — Sécurité, protection & environnement
  { re: /\b(casque.?securite|helmet|gant.?protection|gilet.?haute.?visibilite|chaussure.?securite|safety.?shoe|lunette.?protection|harnais|epi\b|combinaison.?travail)\b/, sec: '14.01', tags: ['Sécurité', 'BTP', 'Industrie'] },
  { re: /\b(extincteur|detecteur.?fumee|alarme.?incendie|ria\b|incendie|couverture.?anti.?feu)\b/, sec: '14.02', tags: ['Sécurité Incendie'] },
  { re: /\b(alarme|detecteur.?mouvement|barriere.?securite|portique.?securite|coffre.?fort)\b/, sec: '14.03', tags: ['Sécurité'] },
  { re: /\b(filtre.?eau|osmose.?inverse|purificateur.?eau|station.?epuration|pompe.?forage|forage|chateau.?eau|citerne.?eau|traitement.?eau)\b/, sec: '14.06', tags: ['Eau', 'Environnement'] },
  { re: /\b(poubelle.?tri|bac.?dechet|compacteur.?dechet|incinerateur|assainissement|nettoyeur.?haute.?pression|karcher)\b/, sec: '14.05', tags: ['Environnement', 'Hygiène'] },

  // Division 10 — Matières premières, matériaux & fournitures industrielles
  { re: /\b(fer.?a.?beton|acier|steel|tole|profil.?acier|aluminium|cuivre|zinc|tube.?acier|barre.?fer)\b/, sec: '10.01', tags: ['Métallurgie', 'BTP'] },
  { re: /\b(granule.?plastique|pvc.?brut|polyethylene|polypropylene|resine|polymere)\b/, sec: '10.02', tags: ['Plasturgie', 'Industrie'] },
  { re: /\b(bois.?de.?construction|contreplaque|mdf|planche|chevron|madrier|bois\b)\b/, sec: '10.03', tags: ['Bois', 'Menuiserie'] },
  { re: /\b(clinker|sable|gravier|granulat|chaux|gypse|minerai)\b/, sec: '10.04', tags: ['Carrières', 'BTP'] },
  { re: /\b(solvant|acide|soude|lubrifiant|additif|chimique|resine.?epoxy)\b/, sec: '10.05', tags: ['Chimie', 'Industrie'] },
  { re: /\b(tissu.?technique|geotextile|bache|toile.?industrielle|fibre.?textile)\b/, sec: '10.06', tags: ['Textile', 'Industrie'] },

  // Division 05 — Construction, bâtiment & travaux publics
  { re: /\b(betonniere|concrete.?mixer|ciment|cement|brique|parpaing|echafaudage|scaffold|coffrage|brouette|dameuse|pilonneuse|aiguille.?vibrante|pelleteuse|excavatrice|chargeuse|bulldozer|compacteur|niveleuse|grue|crane|btp|chantier)\b/, sec: '05.01', tags: ['BTP', 'Construction'] },
  { re: /\b(carrelage|tile|peinture|paint|placo|platre|faux.?plafond|enduit|papier.?peint)\b/, sec: '05.02', tags: ['Bâtiment', 'Finitions'] },
  { re: /\b(porte.?blindee|porte.?bois|fenetre.?alu|baie.?vitree|menuiserie|volet.?roulant)\b/, sec: '05.03', tags: ['Menuiserie', 'Bâtiment'] },
  { re: /\b(tuyau.?pvc|tuyau.?ppr|robinet|mitigeur|lavabo|wc\b|toilette|douche|baignoire|evier|plomberie|sanitaire|pompe.?surpresseur)\b/, sec: '05.04', tags: ['Plomberie', 'Bâtiment'] },
  { re: /\b(membrane.?etancheite|bitume|laine.?de.?roche|isolant|etancheite)\b/, sec: '05.05', tags: ['Isolation', 'Bâtiment'] },

  // Division 02 — Mobilier, meubles & aménagement
  { re: /\b(canape|sofa|fauteuil.?salon|lit\b|bed\b|matelas|mattress|armoire.?chambre|commode|table.?a.?manger|meuble.?tv|salon|bebe|berceau|poussette)\b/, sec: '02.01', tags: ['Maison', 'Mobilier'] },
  { re: /\b(bureau|desk|chaise.?bureau|fauteuil.?direction|table.?reunion|caisson.?bureau|armoire.?bureau|mobilier.?bureau)\b/, sec: '02.02', tags: ['Bureau', 'Entreprise'] },
  { re: /\b(comptoir.?accueil|presentoir|etagere.?commerciale|tabouret.?bar|table.?restaurant|chaise.?restaurant)\b/, sec: '02.03', tags: ['Commerce', 'CHR'] },
  { re: /\b(etagere|rayonnage|rack.?stockage|vestiaire|casier|agencement|meuble|mobilier|furniture|chaise|chair|table\b)\b/, sec: '02.05', tags: ['Rangement', 'Aménagement'] },

  // Division 15 — Équipements éducatifs, scientifiques & institutionnels
  { re: /\b(table.?banc|pupitre|tableau.?blanc|tableau.?noir|mobilier.?scolaire|ecole|classe)\b/, sec: '15.01', tags: ['Éducation'] },
  { re: /\b(kit.?pedagogique|projecteur.?classe|ecran.?interactif|tbi|tableau.?interactif|livre|scolaire)\b/, sec: '15.02', tags: ['Éducation', 'Formation'] },
  { re: /\b(sport|ballon|tapis.?course|velo.?appartement|musculation|fitness|gym|but.?foot|basket|loisir)\b/, sec: '15.04', tags: ['Sport', 'Loisirs'] },
  { re: /\b(destructeur.?papier|relieuse|plastifieuse|photocopieur|classeur.?archives|administratif|institution)\b/, sec: '15.05', tags: ['Administration', 'Bureau'] },

  // Division 06 — Machines, équipements & installations industrielles
  { re: /\b(emballage|packaging|ensacheuse|embouteilleuse|scelleuse|etiqueteuse.?industrielle|soudeuse.?sachet|mise.?sous.?vide)\b/, sec: '06.02', tags: ['Industrie', 'Conditionnement'] },
  { re: /\b(transpalette|chariot.?elevateur|forklift|gerbeur|palan|treuil|convoyeur|manutention|levage)\b/, sec: '06.03', tags: ['Logistique', 'Manutention'] },
  { re: /\b(pompe.?hydraulique|pompe.?eau|water.?pump|surpresseur|verin|centrale.?hydraulique|motopompe)\b/, sec: '06.04', tags: ['Hydraulique', 'Industrie'] },
  { re: /\b(compresseur|compressor|air.?comprime|secheur.?air)\b/, sec: '06.05', tags: ['Pneumatique', 'Atelier'] },
  { re: /\b(machine.?a.?coudre|surjeteuse|brodeuse|presse.?a.?chaud|cnc|tour.?a.?metaux|fraiseuse|extrudeuse|presse.?hydraulique|machine|usine|industr|moteur|motor|coiffure|tondeuse|seche.?cheveux|barber|esthetique|couture|sewing)\b/, sec: '06.01', tags: ['Industrie', 'Production'] },
];

const divStats = {};
for (const d of taxonomy.divisions) divStats[d.code] = 0;

let reclassified = 0;
for (const p of items) {
  const txt = norm(
    [p.name, p.desc, p.description, p.brand, p.cat, p.subcat, p.sector, p.division, p.imageUrl]
      .filter(Boolean)
      .join(' ')
  );

  let matchedRule = RULES.find((r) => r.re.test(txt));
  const secCode = matchedRule ? matchedRule.sec : '06.01';
  const mapped = pickTaxonomy(secCode, txt);

  p.divisionCode = mapped.divisionCode;
  p.division = mapped.division;
  p.sectorCode = mapped.sectorCode;
  p.sector = mapped.sector;
  p.cat = mapped.cat;
  p.subcat = mapped.subcat;
  p.taxCode = mapped.taxCode;

  // Axes complémentaires indépendants
  if (!p.condition) {
    if (/occasion|used|seconde.?main/i.test(txt)) p.condition = 'Occasion';
    else if (/recondition|refurb/i.test(txt)) p.condition = 'Reconditionné';
    else p.condition = 'Neuf';
  }
  if (!p.saleMode) {
    if (/\blocation\b|\brent/i.test(txt)) p.saleMode = 'Location';
    else if (/\bleasing\b/i.test(txt)) p.saleMode = 'Leasing';
    else p.saleMode = 'Achat';
  }
  if (!p.origin) {
    p.origin = p.country || 'Import';
  }
  if (!Array.isArray(p.usageTags) || !p.usageTags.length) {
    p.usageTags = matchedRule?.tags || ['Professionnel'];
  }
  if (!p.availabilityType) {
    p.availabilityType = /togo|^tg$|mali|^ml$/i.test(String(p.country || '').trim())
      ? 'Disponible localement'
      : 'Sur commande / Import';
  }
  if (!p.price || Number(p.price) <= 0) {
    p.priceLabel = 'Sur devis · WhatsApp';
  } else if (!p.priceLabel) {
    p.priceLabel = `${Number(p.price).toLocaleString('fr-FR')} FCFA`;
  }

  divStats[mapped.divisionCode] = (divStats[mapped.divisionCode] || 0) + 1;
  reclassified++;
}

fs.writeFileSync(CAT_PATH, JSON.stringify(rawCatalog));

console.log(`RECLASSIFY_15_DIVISIONS_OK | Total traités: ${reclassified} | À classifier restants: 0`);
for (const d of taxonomy.divisions) {
  console.log(`  [${d.code}] ${d.label}: ${divStats[d.code] || 0} produits`);
}
