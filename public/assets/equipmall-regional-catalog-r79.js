/* EQUIPMALL R57 — Nomenclature Stricte 4 Niveaux (Division -> Secteur -> Catégorie -> Sous-catégorie)
   + Visibilité Immédiate en Haut de Page + Persistance SPA (MutationObserver)
   Sénégal (67 réf. +10 000 FCFA) · Mali (52 réf. EQUIPEMENTAFRIQUE) · LG / Sharp / Roch dans les 10 Pays */
(function () {
  'use strict';
  if (window.__EQM_REGIONAL_CATALOG_R58__) return;
  window.__EQM_REGIONAL_CATALOG_R58__ = true;

  const TAXONOMY = {"divisions":{"EQUIPMENT":{"id":"EQUIPMENT","name":"EQUIPMENT — Machines, Matériels, Équipements & Outils"},"MATERIALS":{"id":"MATERIALS","name":"MATERIALS — Matériaux, Matières Premières & Mobilier"},"GLOBAL_TRADE":{"id":"GLOBAL_TRADE","name":"GLOBAL TRADE — Import-Export, Fret & Marchés B2G"},"INTELLIGENCE":{"id":"INTELLIGENCE","name":"INTELLIGENCE — FinTech, Services Pro & Tech"}},"sectors":{"SEC-MAISON":{"id":"SEC-MAISON","division_id":"EQUIPMENT","name":"Maison, Électroménager & Confort"},"SEC-CHR":{"id":"SEC-CHR","division_id":"EQUIPMENT","name":"Hôtellerie, Restauration & Boulangerie (CHR)"},"SEC-SANTE":{"id":"SEC-SANTE","division_id":"EQUIPMENT","name":"Hôpitaux, Santé & Équipements Médicaux"},"SEC-LABO":{"id":"SEC-LABO","division_id":"EQUIPMENT","name":"Laboratoires & Analyses Scientifiques"},"SEC-TECH":{"id":"SEC-TECH","division_id":"EQUIPMENT","name":"TV, Audio, IT & Télécoms"},"SEC-BTP":{"id":"SEC-BTP","division_id":"EQUIPMENT","name":"Construction, BTP & Outillage"},"SEC-INDUS":{"id":"SEC-INDUS","division_id":"EQUIPMENT","name":"Industrie, Fabrication & Ateliers"},"SEC-ENERG":{"id":"SEC-ENERG","division_id":"EQUIPMENT","name":"Énergie, Solaire & Électricité"},"SEC-AGRI":{"id":"SEC-AGRI","division_id":"EQUIPMENT","name":"Agriculture, Agro-Industrie & Élevage"},"SEC-MINES":{"id":"SEC-MINES","division_id":"EQUIPMENT","name":"Mines, Carrières, Forage & Hydraulique"},"SEC-TRANS":{"id":"SEC-TRANS","division_id":"EQUIPMENT","name":"Transport, Manutention & Garage Auto"},"SEC-SECU":{"id":"SEC-SECU","division_id":"EQUIPMENT","name":"Sécurité, Incendie & EPI"},"SEC-MAT-GROS":{"id":"SEC-MAT-GROS","division_id":"MATERIALS","name":"Matériaux de Construction & Gros Œuvre"},"SEC-MAT-SEC":{"id":"SEC-MAT-SEC","division_id":"MATERIALS","name":"Second Œuvre, Plomberie & Électricité Bâtiment"},"SEC-MAT-RAW":{"id":"SEC-MAT-RAW","division_id":"MATERIALS","name":"Matières Premières Industrielles & Chimie"},"SEC-MOB-MAIS":{"id":"SEC-MOB-MAIS","division_id":"MATERIALS","name":"Mobilier Maison, Salon & Chambres"},"SEC-MOB-BUR":{"id":"SEC-MOB-BUR","division_id":"MATERIALS","name":"Mobilier de Bureau & Collectivités"},"SEC-LITERIE":{"id":"SEC-LITERIE","division_id":"MATERIALS","name":"Literie, Matelas & Textile Hôtelier"},"SEC-CONS-MED":{"id":"SEC-CONS-MED","division_id":"MATERIALS","name":"Consommables Médicaux & Laboratoires"},"SEC-PIECES":{"id":"SEC-PIECES","division_id":"MATERIALS","name":"Pièces Détachées & Quincaillerie Pro"},"SEC-IMPORT":{"id":"SEC-IMPORT","division_id":"GLOBAL_TRADE","name":"Importer pour Moi (Chine / Europe / Dubaï / Turquie)"},"SEC-FRET-MAR":{"id":"SEC-FRET-MAR","division_id":"GLOBAL_TRADE","name":"Fret Maritime, Conteneurs & Groupage"},"SEC-FRET-AIR":{"id":"SEC-FRET-AIR","division_id":"GLOBAL_TRADE","name":"Fret Aérien Express & Courrier Pro"},"SEC-DOUANE":{"id":"SEC-DOUANE","division_id":"GLOBAL_TRADE","name":"Transit, Dédouanement & Landed Cost"},"SEC-DIASPORA":{"id":"SEC-DIASPORA","division_id":"GLOBAL_TRADE","name":"Approvisionnement Diaspora → Famille en Afrique"},"SEC-B2G":{"id":"SEC-B2G","division_id":"GLOBAL_TRADE","name":"Marchés Publics (B2G) & Appels d'Offres"},"SEC-FINTECH":{"id":"SEC-FINTECH","division_id":"INTELLIGENCE","name":"FinTech, Escrow BCEAO & Tontines"},"SEC-LEASING":{"id":"SEC-LEASING","division_id":"INTELLIGENCE","name":"Asset Finance, Leasing & PAYGo"},"SEC-CONNECT":{"id":"SEC-CONNECT","division_id":"INTELLIGENCE","name":"EQUIPMALL CONNECT (B2B) & EARN"},"SEC-ETUDES":{"id":"SEC-ETUDES","division_id":"INTELLIGENCE","name":"Market Intelligence, Études & Consulting"},"SEC-DOCS":{"id":"SEC-DOCS","division_id":"INTELLIGENCE","name":"Vérification QR SHA-256 & Passeport Équipement"},"SEC-FUNDING":{"id":"SEC-FUNDING","division_id":"INTELLIGENCE","name":"EQUIPMALL FUNDING, Dons & Financement"}},"categories":{"CAT-REFRIG":{"id":"CAT-REFRIG","sector_id":"SEC-MAISON","name":"Réfrigérateurs Domestiques"},"CAT-CONGEL":{"id":"CAT-CONGEL","sector_id":"SEC-MAISON","name":"Congélateurs Domestiques"},"CAT-CLIM":{"id":"CAT-CLIM","sector_id":"SEC-MAISON","name":"Climatiseurs"},"CAT-VENT":{"id":"CAT-VENT","sector_id":"SEC-MAISON","name":"Ventilateurs & Humidificateurs"},"CAT-CUISSON":{"id":"CAT-CUISSON","sector_id":"SEC-MAISON","name":"Cuisinières, Plaques & Fours"},"CAT-MICRO":{"id":"CAT-MICRO","sector_id":"SEC-MAISON","name":"Micro-Ondes & Petit Électroménager"},"CAT-LAV":{"id":"CAT-LAV","sector_id":"SEC-MAISON","name":"Machines à Laver"},"CAT-ASPIR":{"id":"CAT-ASPIR","sector_id":"SEC-MAISON","name":"Aspirateurs & Entretien"},"CAT-BOUL":{"id":"CAT-BOUL","sector_id":"SEC-CHR","name":"Fours & Équipements de Boulangerie"},"CAT-FROID-PRO":{"id":"CAT-FROID-PRO","sector_id":"SEC-CHR","name":"Froid Commercial & Vitrines Réfrigérées"},"CAT-CLIM-PRO":{"id":"CAT-CLIM-PRO","sector_id":"SEC-CHR","name":"Climatisation Armoire & Grandes Salles"},"CAT-MED-DIAG":{"id":"CAT-MED-DIAG","sector_id":"SEC-SANTE","name":"Imagerie, Monitoring & Diagnostic"},"CAT-MED-HOSP":{"id":"CAT-MED-HOSP","sector_id":"SEC-SANTE","name":"Mobilier Hospitalier & Blocs"},"CAT-LAB-ANAL":{"id":"CAT-LAB-ANAL","sector_id":"SEC-LABO","name":"Analyseurs, Microscopes & Centrifugeuses"},"CAT-LAB-FROID":{"id":"CAT-LAB-FROID","sector_id":"SEC-LABO","name":"Froid de Laboratoire & Étuves"},"CAT-TV":{"id":"CAT-TV","sector_id":"SEC-TECH","name":"Téléviseurs & Supports TV"},"CAT-AUDIO":{"id":"CAT-AUDIO","sector_id":"SEC-TECH","name":"Audio, Smartphones & Chargeurs"},"CAT-BTP-ENG":{"id":"CAT-BTP-ENG","sector_id":"SEC-BTP","name":"Engins de Chantier, Bétonnières & Outillage"},"CAT-IND-MACH":{"id":"CAT-IND-MACH","sector_id":"SEC-INDUS","name":"Machines-Outils, Soudure & Compresseurs"},"CAT-ENERG":{"id":"CAT-ENERG","sector_id":"SEC-ENERG","name":"Solaire, Batteries, Groupes & Régulateurs"},"CAT-AGRI-EQ":{"id":"CAT-AGRI-EQ","sector_id":"SEC-AGRI","name":"Tracteurs, Irrigation & Agro-Transformation"},"CAT-MINES-EQ":{"id":"CAT-MINES-EQ","sector_id":"SEC-MINES","name":"Forage d'Eau, Pompes & Concassage"},"CAT-TRANS-EQ":{"id":"CAT-TRANS-EQ","sector_id":"SEC-TRANS","name":"Manutention, Chariots & Équipement Garage"},"CAT-SECU-EQ":{"id":"CAT-SECU-EQ","sector_id":"SEC-SECU","name":"Vidéosurveillance, Incendie & EPI"},"CAT-GROS-OEUV":{"id":"CAT-GROS-OEUV","sector_id":"SEC-MAT-GROS","name":"Ciment, Fer à Béton & Acier"},"CAT-SEC-OEUV":{"id":"CAT-SEC-OEUV","sector_id":"SEC-MAT-SEC","name":"Câbles, Plomberie & Finitions"},"CAT-RAW-MAT":{"id":"CAT-RAW-MAT","sector_id":"SEC-MAT-RAW","name":"Métaux, Polymères & Intrants"},"CAT-SALON":{"id":"CAT-SALON","sector_id":"SEC-MOB-MAIS","name":"Salons, Chambres & Tables"},"CAT-BUREAU":{"id":"CAT-BUREAU","sector_id":"SEC-MOB-BUR","name":"Tables & Fauteuils de Bureau"},"CAT-LITERIE":{"id":"CAT-LITERIE","sector_id":"SEC-LITERIE","name":"Matelas Orthopédiques"},"CAT-CONS-LAB":{"id":"CAT-CONS-LAB","sector_id":"SEC-CONS-MED","name":"Consommables Médicaux & Réactifs"},"CAT-PIECES-PR":{"id":"CAT-PIECES-PR","sector_id":"SEC-PIECES","name":"Pièces Détachées & Quincaillerie"},"CAT-GT-IMP":{"id":"CAT-GT-IMP","sector_id":"SEC-IMPORT","name":"Sourcing & Import Clé en Main"},"CAT-GT-MAR":{"id":"CAT-GT-MAR","sector_id":"SEC-FRET-MAR","name":"Conteneurs 20'/40' & Groupage Maritime"},"CAT-GT-AIR":{"id":"CAT-GT-AIR","sector_id":"SEC-FRET-AIR","name":"Fret Aérien & Express"},"CAT-GT-DOU":{"id":"CAT-GT-DOU","sector_id":"SEC-DOUANE","name":"Dédouanement & Landed Cost"},"CAT-GT-DIA":{"id":"CAT-GT-DIA","sector_id":"SEC-DIASPORA","name":"Livraison Diaspora → Famille"},"CAT-GT-B2G":{"id":"CAT-GT-B2G","sector_id":"SEC-B2G","name":"Appels d'Offres & Lots Institutionnels"},"CAT-INT-FIN":{"id":"CAT-INT-FIN","sector_id":"SEC-FINTECH","name":"Escrow BCEAO, E-Livret & Tontines"},"CAT-INT-LEA":{"id":"CAT-INT-LEA","sector_id":"SEC-LEASING","name":"Leasing & PAYGo Équipements"},"CAT-INT-CON":{"id":"CAT-INT-CON","sector_id":"SEC-CONNECT","name":"Réseau B2B & Programme EARN"},"CAT-INT-ETU":{"id":"CAT-INT-ETU","sector_id":"SEC-ETUDES","name":"Études de Marché & Sondages"},"CAT-INT-DOC":{"id":"CAT-INT-DOC","sector_id":"SEC-DOCS","name":"Certificats QR SHA-256 & Passeport"},"CAT-INT-FUN":{"id":"CAT-INT-FUN","sector_id":"SEC-FUNDING","name":"Campagnes Funding & Dons"}},"subcategories":{"SUB-REFRIG-COMB":{"id":"SUB-REFRIG-COMB","category_id":"CAT-REFRIG","name":"Réfrigérateurs Combinés"},"SUB-REFRIG-INV":{"id":"SUB-REFRIG-INV","category_id":"CAT-REFRIG","name":"Réfrigérateurs Inverter & Grande Capacité"},"SUB-REFRIG-2P":{"id":"SUB-REFRIG-2P","category_id":"CAT-REFRIG","name":"Réfrigérateurs 1 & 2 Portes"},"SUB-CONGEL-HORIZ":{"id":"SUB-CONGEL-HORIZ","category_id":"CAT-CONGEL","name":"Congélateurs Horizontaux (Coffres)"},"SUB-CONGEL-VERT":{"id":"SUB-CONGEL-VERT","category_id":"CAT-CONGEL","name":"Congélateurs Verticaux (Armoires)"},"SUB-CLIM-INV":{"id":"SUB-CLIM-INV","category_id":"CAT-CLIM","name":"Climatiseurs Split Inverter (R32 / R410)"},"SUB-CLIM-FIX":{"id":"SUB-CLIM-FIX","category_id":"CAT-CLIM","name":"Climatiseurs Split Fixes & Anti-Corrosion"},"SUB-CLIM-PORT":{"id":"SUB-CLIM-PORT","category_id":"CAT-CLIM","name":"Climatiseurs Portables"},"SUB-VENT-RECH":{"id":"SUB-VENT-RECH","category_id":"CAT-VENT","name":"Ventilateurs Rechargeables"},"SUB-VENT-PIED":{"id":"SUB-VENT-PIED","category_id":"CAT-VENT","name":"Ventilateurs Sur Pied"},"SUB-VENT-MUR":{"id":"SUB-VENT-MUR","category_id":"CAT-VENT","name":"Ventilateurs Muraux & Plafond"},"SUB-HUM-REFR":{"id":"SUB-HUM-REFR","category_id":"CAT-VENT","name":"Humidificateurs & Refroidisseurs d'Air"},"SUB-CUIS-GAZ":{"id":"SUB-CUIS-GAZ","category_id":"CAT-CUISSON","name":"Cuisinières & Plaques à Gaz"},"SUB-CUIS-ENCAST":{"id":"SUB-CUIS-ENCAST","category_id":"CAT-CUISSON","name":"Fours, Plaques Encastrables & Hottes"},"SUB-CUIS-FOUR":{"id":"SUB-CUIS-FOUR","category_id":"CAT-CUISSON","name":"Fours Électriques Posables"},"SUB-MICRO-GRILL":{"id":"SUB-MICRO-GRILL","category_id":"CAT-MICRO","name":"Micro-Ondes & Micro-Ondes Grill"},"SUB-PEM-CUIS":{"id":"SUB-PEM-CUIS","category_id":"CAT-MICRO","name":"Blenders, Mixeurs & Bouilloires"},"SUB-LAV-FRONT":{"id":"SUB-LAV-FRONT","category_id":"CAT-LAV","name":"Lave-Linge Frontaux & Inverter"},"SUB-LAV-SECH":{"id":"SUB-LAV-SECH","category_id":"CAT-LAV","name":"Lave-Linge Séchants"},"SUB-LAV-SEMI":{"id":"SUB-LAV-SEMI","category_id":"CAT-LAV","name":"Machines à Laver Double Bac"},"SUB-ASPIR-BIDON":{"id":"SUB-ASPIR-BIDON","category_id":"CAT-ASPIR","name":"Aspirateurs Bidon & Traîneaux"},"SUB-BOUL-ROT":{"id":"SUB-BOUL-ROT","category_id":"CAT-BOUL","name":"Fours Rotatifs de Boulangerie"},"SUB-REFRIG-VIT":{"id":"SUB-REFRIG-VIT","category_id":"CAT-FROID-PRO","name":"Réfrigérateurs Vitrines Pro"},"SUB-CONGEL-VIT":{"id":"SUB-CONGEL-VIT","category_id":"CAT-FROID-PRO","name":"Congélateurs Vitrés Commerciaux"},"SUB-CLIM-ARM":{"id":"SUB-CLIM-ARM","category_id":"CAT-CLIM-PRO","name":"Climatiseurs Armoires / Colonnes Pro"},"SUB-MED-ECHO":{"id":"SUB-MED-ECHO","category_id":"CAT-MED-DIAG","name":"Échographes, Moniteurs & ECG"},"SUB-MED-LITS":{"id":"SUB-MED-LITS","category_id":"CAT-MED-HOSP","name":"Lits Médicalisés & Tables Opératoires"},"SUB-LAB-MICRO":{"id":"SUB-LAB-MICRO","category_id":"CAT-LAB-ANAL","name":"Microscopes, Spectrophotomètres & Centrifugeuses"},"SUB-LAB-CONG":{"id":"SUB-LAB-CONG","category_id":"CAT-LAB-FROID","name":"Réfrigérateurs à Vaccins & Étuves Labo"},"SUB-TV-4K":{"id":"SUB-TV-4K","category_id":"CAT-TV","name":"Smart TV Android / WebOS 4K UHD"},"SUB-TV-HD":{"id":"SUB-TV-HD","category_id":"CAT-TV","name":"TV LED & Smart TV HD / Full HD"},"SUB-TV-ACC":{"id":"SUB-TV-ACC","category_id":"CAT-TV","name":"Supports Muraux TV"},"SUB-AUDIO-SYS":{"id":"SUB-AUDIO-SYS","category_id":"CAT-AUDIO","name":"Enceintes Bluetooth & Woofers"},"SUB-MOB-ACC":{"id":"SUB-MOB-ACC","category_id":"CAT-AUDIO","name":"Smartphones & Chargeurs Rapides"},"SUB-BTP-BETON":{"id":"SUB-BTP-BETON","category_id":"CAT-BTP-ENG","name":"Bétonnières, Compacteurs & Engins BTP"},"SUB-IND-COMP":{"id":"SUB-IND-COMP","category_id":"CAT-IND-MACH","name":"Compresseurs & Postes à Souder Pro"},"SUB-ENERG-GRP":{"id":"SUB-ENERG-GRP","category_id":"CAT-ENERG","name":"Groupes Électrogènes"},"SUB-ENERG-BAT":{"id":"SUB-ENERG-BAT","category_id":"CAT-ENERG","name":"Batteries Lithium & Kits Solaires"},"SUB-ENERG-REG":{"id":"SUB-ENERG-REG","category_id":"CAT-ENERG","name":"Régulateurs de Tension"},"SUB-AGRI-IRRIG":{"id":"SUB-AGRI-IRRIG","category_id":"CAT-AGRI-EQ","name":"Pompes Solaires & Motoculteurs"},"SUB-MINES-FOR":{"id":"SUB-MINES-FOR","category_id":"CAT-MINES-EQ","name":"Pompes Immergées & Foreuses"},"SUB-TRANS-CHAR":{"id":"SUB-TRANS-CHAR","category_id":"CAT-TRANS-EQ","name":"Chariots Élévateurs & Transpalettes"},"SUB-SECU-CCTV":{"id":"SUB-SECU-CCTV","category_id":"CAT-SECU-EQ","name":"Kits Vidéosurveillance & EPI"},"SUB-MAT-CIM":{"id":"SUB-MAT-CIM","category_id":"CAT-GROS-OEUV","name":"Ciment, Clinker & Fer à Béton"},"SUB-MAT-PLOMB":{"id":"SUB-MAT-PLOMB","category_id":"CAT-SEC-OEUV","name":"Câbles Électriques & Plomberie"},"SUB-MAT-ACIER":{"id":"SUB-MAT-ACIER","category_id":"CAT-RAW-MAT","name":"Acier, Aluminium & Polymères"},"SUB-MOB-SALON":{"id":"SUB-MOB-SALON","category_id":"CAT-SALON","name":"Fauteuils & Salons Complets"},"SUB-MOB-CHAMB":{"id":"SUB-MOB-CHAMB","category_id":"CAT-SALON","name":"Chambres & Tables à Manger"},"SUB-MOB-BUR":{"id":"SUB-MOB-BUR","category_id":"CAT-BUREAU","name":"Tables & Fauteuils de Bureau"},"SUB-MAT-ORTHO":{"id":"SUB-MAT-ORTHO","category_id":"CAT-LITERIE","name":"Matelas Orthopédiques"},"SUB-CONS-HOSP":{"id":"SUB-CONS-HOSP","category_id":"CAT-CONS-LAB","name":"Kits Consommables Médicaux & Labo"},"SUB-PIECES-BTP":{"id":"SUB-PIECES-BTP","category_id":"CAT-PIECES-PR","name":"Pièces Engins & Quincaillerie"},"SUB-GT-SOURC":{"id":"SUB-GT-SOURC","category_id":"CAT-GT-IMP","name":"Commande Importer pour Moi"},"SUB-GT-CONT":{"id":"SUB-GT-CONT","category_id":"CAT-GT-MAR","name":"Conteneur 20'/40' & Groupage"},"SUB-GT-AIRX":{"id":"SUB-GT-AIRX","category_id":"CAT-GT-AIR","name":"Expédition Aérienne Express"},"SUB-GT-LC":{"id":"SUB-GT-LC","category_id":"CAT-GT-DOU","name":"Devis Landed Cost (11 Incoterms)"},"SUB-GT-FAM":{"id":"SUB-GT-FAM","category_id":"CAT-GT-DIA","name":"Pack Diaspora → Livraison Famille"},"SUB-GT-AO":{"id":"SUB-GT-AO","category_id":"CAT-GT-B2G","name":"Soumission Marché Public B2G"},"SUB-INT-ESC":{"id":"SUB-INT-ESC","category_id":"CAT-INT-FIN","name":"Compte Séquestre Escrow & Tontine"},"SUB-INT-PAYGO":{"id":"SUB-INT-PAYGO","category_id":"CAT-INT-LEA","name":"Financement Équipement PAYGo"},"SUB-INT-B2B":{"id":"SUB-INT-B2B","category_id":"CAT-INT-CON","name":"Accès Fournisseurs Vérifiés B2B"},"SUB-INT-MKT":{"id":"SUB-INT-MKT","category_id":"CAT-INT-ETU","name":"Étude de Marché Sectorielle"},"SUB-INT-QR":{"id":"SUB-INT-QR","category_id":"CAT-INT-DOC","name":"Certificat & Passeport QR SHA-256"},"SUB-INT-DON":{"id":"SUB-INT-DON","category_id":"CAT-INT-FUN","name":"Financement Projet & Dons Cantonnés"}}};
  const COUNTRIES = [{"code": "TG", "name": "Togo", "flag": "🇹🇬", "city": "Lomé", "currency": "FCFA"}, {"code": "SN", "name": "Sénégal", "flag": "🇸🇳", "city": "Dakar", "currency": "FCFA"}, {"code": "ML", "name": "Mali", "flag": "🇲🇱", "city": "Bamako", "currency": "FCFA"}, {"code": "BJ", "name": "Bénin", "flag": "🇧🇯", "city": "Cotonou", "currency": "FCFA"}, {"code": "BF", "name": "Burkina Faso", "flag": "🇧🇫", "city": "Ouagadougou", "currency": "FCFA"}, {"code": "CI", "name": "Côte d'Ivoire", "flag": "🇨🇮", "city": "Abidjan", "currency": "FCFA"}, {"code": "GM", "name": "Gambie", "flag": "🇬🇲", "city": "Banjul", "currency": "GMD"}, {"code": "GH", "name": "Ghana", "flag": "🇬🇭", "city": "Accra", "currency": "GHS"}, {"code": "NE", "name": "Niger", "flag": "🇳🇪", "city": "Niamey", "currency": "FCFA"}, {"code": "GN", "name": "Guinée", "flag": "🇬🇳", "city": "Conakry", "currency": "GNF"}, {"code": "CM", "name": "Cameroun", "flag": "🇨🇲", "city": "Douala / Yaoundé", "currency": "FCFA"}, {"code": "NG", "name": "Nigeria", "flag": "🇳🇬", "city": "Lagos / Abuja", "currency": "NGN"}];
  const SN_PRODUCTS = [{"id":"sn-01","sku":"RCF-350-G","brand":"Roch","title":"Roch Congélateur Horizontal 282 L (Gris)","supplier_price_fcfa":247500,"price_fcfa":257500,"price_label":"257 500 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Congélateur coffre horizontal ROCH 282 litres couleur grise, faible consommation, disponible à Dakar.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/roch-conge-simple-600.jpg","fallback_image":"/assets/mali_catalog/ml-06.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"sn-02","sku":"RCF-600-G","brand":"Roch","title":"Roch Congélateur Horizontal 600 L (Gris)","supplier_price_fcfa":465000,"price_fcfa":475000,"price_label":"475 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Grand congélateur coffre ROCH 600 litres couleur grise, idéal commerce, hôtellerie et famille.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/roch-conge-simple-600.jpg","fallback_image":"/assets/mali_catalog/ml-06.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"sn-03","sku":"RCF-120-B","brand":"Roch","title":"ROCH Congélateur Horizontal RCF-120-B","supplier_price_fcfa":91800,"price_fcfa":101800,"price_label":"101 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Congélateur coffre compact ROCH RCF-120-B tropicalisé, stock local Sénégal.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/roch-conge-simple-600.jpg","fallback_image":"/assets/mali_catalog/ml-06.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"sn-04","sku":"RUF-295-J","brand":"Roch","title":"ROCH Congélateur Vertical 8 Tiroirs","supplier_price_fcfa":237600,"price_fcfa":247600,"price_label":"247 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Verticaux (Armoires)","description":"Congélateur armoire vertical ROCH 8 tiroirs transparents, rangement optimisé.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-09.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-VERT"},{"id":"sn-05","sku":"RFR-820DB-H","brand":"Roch","title":"ROCH Réfrigérateur Combiné 564 L (3T No Frost Multi Cooling)","supplier_price_fcfa":572400,"price_fcfa":582400,"price_label":"582 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Grand réfrigérateur combiné ROCH 564 litres No Frost Multi Cooling, 220-240V, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-18.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"sn-06","sku":"RFR-160B-B","brand":"Roch","title":"ROCH Réfrigérateur 160 L Classe A+ (RFR-160B-B)","supplier_price_fcfa":162000,"price_fcfa":172000,"price_label":"172 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur ROCH 160 L classe énergétique A+, dimensions 480×420×1430 mm, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-36.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"sn-07","sku":"RFR-260DB-B","brand":"Roch","title":"ROCH Réfrigérateur 260 L Classe A+ 3 Tiroirs (RFR-260DB-B)","supplier_price_fcfa":183600,"price_fcfa":193600,"price_label":"193 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur 260 L classe A+, congélateur 3 tiroirs, jusqu'à 20% d'économies d'énergie, 540×550×1400 mm.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-39.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"sn-08","sku":"RSF-260-O","brand":"Roch","title":"Roch Réfrigérateur Vitrine 260 L (RSF-260-O)","supplier_price_fcfa":300000,"price_fcfa":310000,"price_label":"310 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Froid Commercial & Vitrines Réfrigérées","subcategory":"Réfrigérateurs Vitrines Pro","description":"Vitrine réfrigérée professionnelle ROCH 260 litres, 220-240V, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-50.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-FROID-PRO","subcategory_id":"SUB-REFRIG-VIT"},{"id":"sn-09","sku":"RSF-420SE-O","brand":"Roch","title":"Roch Réfrigérateur Vitrine 420 L (RSF-420SE-O)","supplier_price_fcfa":380000,"price_fcfa":390000,"price_label":"390 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Froid Commercial & Vitrines Réfrigérées","subcategory":"Réfrigérateurs Vitrines Pro","description":"Vitrine réfrigérée commerciale ROCH 420 litres porte vitrée, idéale boutiques et restaurants, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-50.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-FROID-PRO","subcategory_id":"SUB-REFRIG-VIT"},{"id":"sn-10","sku":"RSF-700SE-O","brand":"Roch","title":"Roch Réfrigérateur Vitrine Deux Portes 700 L (RSF-700SE-O)","supplier_price_fcfa":610000,"price_fcfa":620000,"price_label":"620 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Froid Commercial & Vitrines Réfrigérées","subcategory":"Réfrigérateurs Vitrines Pro","description":"Grande vitrine réfrigérée double porte ROCH 700 litres, 220-240V, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-50.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-FROID-PRO","subcategory_id":"SUB-REFRIG-VIT"},{"id":"sn-11","sku":"SJ-SE75D-SL5","brand":"Sharp","title":"SHARP Réfrigérateur 692 L (SJ-SE75D-SL5)","supplier_price_fcfa":626400,"price_fcfa":636400,"price_label":"636 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Réfrigérateur Sharp très grande capacité 692 litres, performance familiale, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/1.jpg","fallback_image":"/assets/mali_catalog/ml-26.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"sn-12","sku":"SJ-SE70D-SL5","brand":"Sharp","title":"SHARP Réfrigérateur Inverter 649 L (SJ-SE70D-SL5)","supplier_price_fcfa":594000,"price_fcfa":604000,"price_label":"604 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Réfrigérateur Sharp Inverter 649 litres brut avec poignée intelligente, basse consommation.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/1.jpg","fallback_image":"/assets/mali_catalog/ml-26.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"sn-13","sku":"SJ-BH180-HS2","brand":"Sharp","title":"SHARP Réfrigérateur Combiné 3T 180 L (SJ-BH180-HS2)","supplier_price_fcfa":183600,"price_fcfa":193600,"price_label":"193 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur combiné Sharp 180 litres gaz écologique R600a, 3 tiroirs, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/1.jpg","fallback_image":"/assets/mali_catalog/ml-19.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"sn-14","sku":"SJ-BG465-HS2","brand":"Sharp","title":"SHARP Réfrigérateur Combiné 360 L No Frost Inox (SJ-BG465-HS2)","supplier_price_fcfa":432000,"price_fcfa":442000,"price_label":"442 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur combiné Sharp 360 litres No Frost finition argent/inox 3 tiroirs, 220-240V.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/1.jpg","fallback_image":"/assets/mali_catalog/ml-28.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"sn-15","sku":"SJ-BH400-HS2","brand":"Sharp","title":"SHARP Réfrigérateur Combiné 322 L (SJ-BH400-HS2)","supplier_price_fcfa":302400,"price_fcfa":312400,"price_label":"312 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur combiné Sharp 322 litres brut avec 3 tiroirs de congélation.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/1.jpg","fallback_image":"/assets/mali_catalog/ml-28.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"sn-16","sku":"NAC-S12R4-B","brand":"Nexon","title":"NEXON Climatiseur Split 1,5 CV (NAC-S12R4-B)","supplier_price_fcfa":135000,"price_fcfa":145000,"price_label":"145 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split Nexon 12000 BTU unité intérieure compacte et unité extérieure robuste, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-17","sku":"NAC-S18R4-B","brand":"Nexon","title":"NEXON Climatiseur Split 2 CV (NAC-S18R4-B)","supplier_price_fcfa":205200,"price_fcfa":215200,"price_label":"215 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split Nexon 18000 BTU refroidissement puissant pour salons et bureaux, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-18","sku":"RAC-P09R4","brand":"Roch","title":"ROCH Climatiseur Portable 9000 BTU (RAC-P09R4)","supplier_price_fcfa":151200,"price_fcfa":161200,"price_label":"161 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Portables","description":"Climatiseur mobile portable ROCH RAC-P09R4 sans gros travaux, idéal chambre et bureau.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-43.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-PORT"},{"id":"sn-19","sku":"RAC-P12R4","brand":"Roch","title":"ROCH Climatiseur Portable 1 CV (RAC-P12R4)","supplier_price_fcfa":172800,"price_fcfa":182800,"price_label":"182 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Portables","description":"Climatiseur portable ROCH 1 CV gaz R-410A, 220-240V, 466×397×765 mm, 30 kg.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-43.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-PORT"},{"id":"sn-20","sku":"RAC-F48R4-A","brand":"Roch","title":"ROCH Climatiseur Armoire Sur Pied 48 000 BTU (RAC-F48R4-A)","supplier_price_fcfa":1170000,"price_fcfa":1180000,"price_label":"1 180 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Climatisation Armoire & Grandes Salles","subcategory":"Climatiseurs Armoires / Colonnes Pro","description":"Climatiseur colonne grande puissance 48 000 BTU/h pour grandes salles, mosquées, conférences et commerces.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-38.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-CLIM-PRO","subcategory_id":"SUB-CLIM-ARM"},{"id":"sn-21","sku":"RAC-S09R4-A","brand":"Roch","title":"ROCH Split Anti-Corrosion 1 CV 9000 BTU (RAC-S09R4-A)","supplier_price_fcfa":195000,"price_fcfa":205000,"price_label":"205 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Split ROCH anti-corrosion et anti-bactérien 1 CV / 9000 BTU gaz R410, idéal zones côtières (Dakar).","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-22","sku":"RAC-S12R4-A","brand":"Roch","title":"ROCH Split 1,5 CV 12000 BTU (RAC-S12R4-A)","supplier_price_fcfa":225000,"price_fcfa":235000,"price_label":"235 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split ROCH 1,5 CV / 12000 BTU gaz R-410A, 220-240V.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-23","sku":"RAC-S18R4-A","brand":"Roch","title":"ROCH Split Fixe 2 CV 18000 BTU (RAC-S18R4-A)","supplier_price_fcfa":322500,"price_fcfa":332500,"price_label":"332 500 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split fixe ROCH 18000 BTU tropicalisé haute performance.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-24","sku":"RAC-S09R4-IN","brand":"Roch","title":"ROCH Split Inverter 1 CV (RAC-S09R4-IN)","supplier_price_fcfa":183600,"price_fcfa":193600,"price_label":"193 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Split Inverter ROCH 9000 BTU économie d'énergie.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"sn-25","sku":"RAC-S18R4-IN","brand":"Roch","title":"ROCH Split Inverter 2 CV 18000 BTU (RAC-S18R4-IN)","supplier_price_fcfa":270000,"price_fcfa":280000,"price_label":"280 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Split Inverter ROCH 2 CV / 18000 BTU, 220-240V, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"sn-26","sku":"RAC-S24R4-A","brand":"Roch","title":"ROCH Split 3 CV 24000 BTU (RAC-S24R4-A)","supplier_price_fcfa":420000,"price_fcfa":430000,"price_label":"430 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split ROCH 3 CV / 24 000 BTU, 220-240V 50Hz monophasé.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-27","sku":"AH/AU-A18ZTEP","brand":"Sharp","title":"SHARP Climatiseur Split 2,5 CV 18000 BTU (AH/AU-A18ZTEP)","supplier_price_fcfa":248400,"price_fcfa":258400,"price_label":"258 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur Split Sharp 18000 BTU (2,5 CV) gaz R410, refroidissement rapide.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"sn-28","sku":"AU/AH-X12ZMVP","brand":"Sharp","title":"SHARP Climatiseur Split Plasmacluster Inverter 1,5 CV (12000 BTU R32)","supplier_price_fcfa":259200,"price_fcfa":269200,"price_label":"269 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Sharp Plasmacluster Inverter 1,5 CV gaz écologique R-32, purificateur d'air, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"sn-29","sku":"AU/AH-X18ZMVP","brand":"Sharp","title":"SHARP Climatiseur Split Plasmacluster Inverter 2 CV (18000 BTU R32)","supplier_price_fcfa":378000,"price_fcfa":388000,"price_label":"388 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Sharp Plasmacluster Inverter 2 CV / 18000 BTU gaz R-32, économie d'énergie, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"sn-30","sku":"AU/AH-X24ZMVP","brand":"Sharp","title":"SHARP Climatiseur Split Plasmacluster Inverter 3 CV (24000 BTU R32)","supplier_price_fcfa":442800,"price_fcfa":452800,"price_label":"452 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Sharp Plasmacluster Inverter 3 CV / 24000 BTU gaz R-32 pour grands espaces, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2026/01/Nexon-Split-Nac-s12r4-b-3.jpg","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"sn-31","sku":"RWM-60S-H","brand":"Roch","title":"ROCH Machine à Laver Frontale 6 kg A+++ (Gris)","supplier_price_fcfa":162000,"price_fcfa":172000,"price_label":"172 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Lave-linge frontal ROCH 6 kg classe énergétique A+++ finition grise.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/12/Roch-Washing-Machine-Rwm-80si-h_03.jpg","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"sn-32","sku":"RWM-80SI-H","brand":"Roch","title":"ROCH Machine à Laver Inverter 8 kg A+++ (RWM-80SI-H)","supplier_price_fcfa":194400,"price_fcfa":204400,"price_label":"204 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Machine à laver ROCH 8 kg Inverter A+++, 582×597×845 mm, silencieuse et économique.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/12/Roch-Washing-Machine-Rwm-80si-h_03.jpg","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"sn-33","sku":"RWM-90SI-H","brand":"Roch","title":"ROCH Machine à Laver Inverter 9 kg A+++ (Gris)","supplier_price_fcfa":226800,"price_fcfa":236800,"price_label":"236 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Lave-linge ROCH 9 kg moteur Inverter classe A+++ finition grise.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/12/Roch-Washing-Machine-Rwm-80si-h_03.jpg","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"sn-34","sku":"RWDR-10D6-H","brand":"Roch","title":"ROCH Lave-Linge Séchant 10 kg / 6 kg (RWDR-10D6-H)","supplier_price_fcfa":356400,"price_fcfa":366400,"price_label":"366 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Séchants","description":"Machine à laver séchante ROCH haute capacité 10 kg lavage / 6 kg séchage.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/12/Roch-Washing-Machine-Rwm-80si-h_03.jpg","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-SECH"},{"id":"sn-35","sku":"ES-FE710DZL-S","brand":"Sharp","title":"SHARP Machine à Laver Frontale 7 kg 1000 RPM (ES-FE710DZL-S)","supplier_price_fcfa":240000,"price_fcfa":250000,"price_label":"250 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Lave-linge frontal Sharp 7 kg essorage 1000 tr/min, 60×60×85 cm, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/12/ES-FE710DZL-Sas-600x600.jpg","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"sn-36","sku":"REK-820-D","brand":"Roch","title":"Roch Bouilloire à Eau Électrique (REK-820-D)","supplier_price_fcfa":5400,"price_fcfa":15400,"price_label":"15 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Blenders, Mixeurs & Bouilloires","description":"Bouilloire électrique rapide ROCH REK-820-D avec arrêt automatique.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-25.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-PEM-CUIS"},{"id":"sn-37","sku":"RBO-615-X","brand":"Roch","title":"ROCH Four Électrique Encastrable Inox (RBO 615 X)","supplier_price_fcfa":129600,"price_fcfa":139600,"price_label":"139 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours, Plaques Encastrables & Hottes","description":"Four électrique encastrable ROCH finition inox pour cuisines modernes.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-ENCAST"},{"id":"sn-38","sku":"RBO-615-BL","brand":"Roch","title":"ROCH Four Électrique Encastrable Noir (RBO 615 BL)","supplier_price_fcfa":129600,"price_fcfa":139600,"price_label":"139 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours, Plaques Encastrables & Hottes","description":"Four électrique encastrable ROCH finition verre noir design.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-ENCAST"},{"id":"sn-39","sku":"RMW-25LC8A-B","brand":"Roch","title":"ROCH Four à Micro-Ondes 25 L Gris + Grill","supplier_price_fcfa":59400,"price_fcfa":69400,"price_label":"69 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes 25 litres ROCH finition grise avec fonction Grill.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-40","sku":"RMW-20LMX7-B","brand":"Roch","title":"ROCH Micro-Ondes 20 L (RMW-20LMX7-B)","supplier_price_fcfa":43200,"price_fcfa":53200,"price_label":"53 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes compact ROCH 20 litres pratique et facile d'utilisation.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-41","sku":"RMW-23LMG-B","brand":"Roch","title":"ROCH Micro-Ondes 23 L 800W (RMW-23LMG-B)","supplier_price_fcfa":54000,"price_fcfa":64000,"price_label":"64 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes ROCH 23 litres puissance 800W avec minuteur intégré.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-42","sku":"RGC-TT302-C","brand":"Roch","title":"ROCH Plaque à Gaz 3 Feux (RGC-TT302-C)","supplier_price_fcfa":16000,"price_fcfa":26000,"price_label":"26 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Cuisinières & Plaques à Gaz","description":"Réchaud plaque à gaz 3 feux ROCH couleur grise, 680×410×110 mm.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-GAZ"},{"id":"sn-43","sku":"RBH-60SCIX","brand":"Roch","title":"ROCH Plaque à Gaz 4 Feux Encastrable Inox (RBH 60SCIX)","supplier_price_fcfa":70200,"price_fcfa":80200,"price_label":"80 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours, Plaques Encastrables & Hottes","description":"Table de cuisson gaz encastrable 4 feux 60×60 cm puissance 7,5 kW.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-ENCAST"},{"id":"sn-44","sku":"RBH-60FIE","brand":"Roch","title":"ROCH Plaque à Gaz 4 Feux Encastrable Brillant (RBH 60FIE)","supplier_price_fcfa":64800,"price_fcfa":74800,"price_label":"74 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours, Plaques Encastrables & Hottes","description":"Plaque de cuisson gaz 4 feux encastrable finition brillante 60×60 cm 7,5 kW.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-ENCAST"},{"id":"sn-45","sku":"RBH-6018","brand":"Roch","title":"ROCH Hotte Aspirante en Verre (RBH 6018)","supplier_price_fcfa":64800,"price_fcfa":74800,"price_label":"74 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours, Plaques Encastrables & Hottes","description":"Hotte aspirante design en verre ROCH RBH 6018 pour cuisines équipées.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-ENCAST"},{"id":"sn-46","sku":"R-20MT-S","brand":"Sharp","title":"SHARP Four à Micro-Ondes 20 L Digital + Grill (R-20MT(S))","supplier_price_fcfa":48600,"price_fcfa":58600,"price_label":"58 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes Sharp 20 litres commande digitale + Grill, 800W, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-47","sku":"R-20CT-S","brand":"Sharp","title":"SHARP Four à Micro-Ondes 20 L Manuel (R-20CT(S))","supplier_price_fcfa":48600,"price_fcfa":58600,"price_label":"58 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes Sharp 20 litres commande manuelle 800W, 220-240V, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-48","sku":"R-77AR-ST","brand":"Sharp","title":"SHARP Four à Micro-Ondes 34 L Digital + Grill (R-77AR(ST))","supplier_price_fcfa":86400,"price_fcfa":96400,"price_label":"96 400 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Grand micro-ondes Sharp 34 litres Digital + Grill 1000W, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/microwave-600.jpg","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"sn-49","sku":"RH-LE32A-B","brand":"Roch","title":"ROCH Téléviseur LED 32\" Full HD (RH-LE32A-B)","supplier_price_fcfa":85000,"price_fcfa":95000,"price_label":"95 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"TV LED ROCH 32 pouces Full HD avec ports USB, HDMI et MHL.","image":"https://sn.ezoneretails.com/wp-content/uploads/2025/05/Roch-Led-Rh-le32a-b-.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"sn-50","sku":"RH-LE43DSA-C","brand":"Roch","title":"Roch Téléviseur 43\" Smart Android Full HD (RH-LE43DSA-C)","supplier_price_fcfa":118800,"price_fcfa":128800,"price_label":"128 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"Smart TV Android ROCH 43 pouces 1920×1080 Full HD, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"sn-51","sku":"RH-LE55DSA-C","brand":"Roch","title":"ROCH Téléviseur 55\" Smart Android 4K UHD (RH-LE55DSA-C)","supplier_price_fcfa":216000,"price_fcfa":226000,"price_label":"226 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Smart TV Android ROCH 55 pouces 4K UHD (3840×2160), 110-240V, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"sn-52","sku":"RH-LE65DSA-C","brand":"Roch","title":"ROCH Téléviseur 65\" Smart Android 4K UHD (RH-LE65DSA-C)","supplier_price_fcfa":324000,"price_fcfa":334000,"price_label":"334 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Grand écran Smart TV Android ROCH 65 pouces 4K, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"sn-53","sku":"RH-LE75DSA-C","brand":"Roch","title":"ROCH Téléviseur 75\" Smart Android 4K UHD (RH-LE75DSA-C)","supplier_price_fcfa":432000,"price_fcfa":442000,"price_label":"442 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Téléviseur géant Smart Android ROCH 75 pouces 4K UHD, garantie 2 ans.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"sn-54","sku":"2T-C32EG5MX","brand":"Sharp","title":"SHARP Téléviseur 32\" Smart Android (2T-C32EG5MX)","supplier_price_fcfa":75600,"price_fcfa":85600,"price_label":"85 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"Smart TV Sharp 32\" LED HD Ready, audio DTS TruSurround HD, HDMI/USB, 6,5 kg.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"sn-55","sku":"2T-C42EG4NX","brand":"Sharp","title":"Sharp Téléviseur 42\" Smart Android Full HD (2T-C42EG4NX)","supplier_price_fcfa":180000,"price_fcfa":190000,"price_label":"190 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"Smart TV Sharp 42 pouces Full HD 1920×1080 sous Android, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"sn-56","sku":"4T-C55FJ1MX","brand":"Sharp","title":"SHARP Téléviseur 55\" Smart Android 4K UHD (4T-C55FJ1MX)","supplier_price_fcfa":270000,"price_fcfa":280000,"price_label":"280 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Smart TV Android Sharp 55\" (140 cm) 4K UHD 3840×2160, 4 HDMI, 2 USB, sortie casque.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"sn-57","sku":"4T-C65FJ1MX","brand":"Sharp","title":"SHARP Téléviseur LED Smart Android 65\" 4K (4T-C65FJ1MX)","supplier_price_fcfa":525000,"price_fcfa":535000,"price_label":"535 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Smart TV Sharp 65\" (165 cm) 4K UHD 3840×2160, 4 HDMI, 2 USB, prise casque.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Roch-TVRH-LE43DSA-C-01.jpg","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"sn-58","sku":"VS-1656","brand":"Binatone","title":"BINATONE Ventilateur Sur Pied (VS-1656)","supplier_price_fcfa":16200,"price_fcfa":26200,"price_label":"26 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Ventilateur sur pied Binatone VS-1656 robuste et silencieux, stock local Dakar.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-46.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"sn-59","sku":"RWF-1804-D","brand":"Roch","title":"ROCH Ventilateur Mural 18\" avec Télécommande (RWF-1804-D)","supplier_price_fcfa":16200,"price_fcfa":26200,"price_label":"26 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Ventilateur mural ROCH 18 pouces, 5 pales, 3 vitesses avec télécommande.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-40.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"sn-60","sku":"RWF-1805R-D","brand":"Roch","title":"ROCH Ventilateur Mural 18\" Pro (RWF-1805R-D)","supplier_price_fcfa":19440,"price_fcfa":29440,"price_label":"29 440 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Ventilateur mural ROCH 18 pouces haute ventilation avec télécommande.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-40.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"sn-61","sku":"RSF-918R-B","brand":"Roch","title":"ROCH Ventilateur Rechargeable 18\" Télécommande (RSF-918R-B)","supplier_price_fcfa":43200,"price_fcfa":53200,"price_label":"53 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Ventilateur rechargeable ROCH 18\" 45W 220-240V avec télécommande, garantie 12 mois.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-31.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"sn-62","sku":"DIET50I","brand":"Symphony","title":"SYMPHONY Refroidisseur d'Air Diet 50i (50 Litres)","supplier_price_fcfa":102600,"price_fcfa":112600,"price_label":"112 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Refroidisseur d'air évaporatif Symphony Diet 50i réservoir 50 L, 170W, classe énergétique A.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-47.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"sn-63","sku":"RACG-6000","brand":"Roch","title":"ROCH Régulateur de Tension 6000 VA (RACG-6000)","supplier_price_fcfa":64800,"price_fcfa":74800,"price_label":"74 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Énergie, Solaire & Électricité","category":"Solaire, Batteries, Groupes & Régulateurs","subcategory":"Régulateurs de Tension","description":"Régulateur de tension automatique ROCH 6000 VA, entrée dès 140V, sortie stabilisée 220-230V.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-01-2.jpg","fallback_image":"/assets/mali_catalog/ml-45.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-ENERG","category_id":"CAT-ENERG","subcategory_id":"SUB-ENERG-REG"},{"id":"sn-64","sku":"RM-190-90","brand":"Roch","title":"ROCH Matelas Orthopédique 90×190 cm (1 Place)","supplier_price_fcfa":54000,"price_fcfa":64000,"price_label":"64 000 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Literie, Matelas & Textile Hôtelier","category":"Matelas Orthopédiques","subcategory":"Matelas Orthopédiques","description":"Matelas orthopédique haute densité ROCH 90×190 cm, soutien dorsal optimal.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-14.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-LITERIE","category_id":"CAT-LITERIE","subcategory_id":"SUB-MAT-ORTHO"},{"id":"sn-65","sku":"RM-190-140","brand":"Roch","title":"ROCH Matelas Orthopédique 140×190 cm (2 Places)","supplier_price_fcfa":86400,"price_fcfa":96400,"price_label":"96 400 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Literie, Matelas & Textile Hôtelier","category":"Matelas Orthopédiques","subcategory":"Matelas Orthopédiques","description":"Matelas orthopédique 2 places ROCH 140×190 cm confort ferme durable.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-14.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-LITERIE","category_id":"CAT-LITERIE","subcategory_id":"SUB-MAT-ORTHO"},{"id":"sn-66","sku":"RM-190-180","brand":"Roch","title":"ROCH Matelas Orthopédique 180×190 cm (King)","supplier_price_fcfa":102600,"price_fcfa":112600,"price_label":"112 600 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Literie, Matelas & Textile Hôtelier","category":"Matelas Orthopédiques","subcategory":"Matelas Orthopédiques","description":"Matelas orthopédique grande largeur ROCH 180×190 cm pour confort hôtelier.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-14.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-LITERIE","category_id":"CAT-LITERIE","subcategory_id":"SUB-MAT-ORTHO"},{"id":"sn-67","sku":"RM-200-180","brand":"Roch","title":"ROCH Matelas Orthopédique 180×200 cm (King Size XL)","supplier_price_fcfa":108000,"price_fcfa":118000,"price_label":"118 000 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Literie, Matelas & Textile Hôtelier","category":"Matelas Orthopédiques","subcategory":"Matelas Orthopédiques","description":"Matelas orthopédique King Size XL ROCH 180×200 cm, soutien ergonomique.","image":"https://sn.ezoneretails.com/wp-content/uploads/2024/05/Group-1.jpg","fallback_image":"/assets/mali_catalog/ml-14.jpg?v=69","country":"SN","city":"Dakar, Sénégal","vendor":"EQUIPMALL Sénégal (Stock Local Vérifié)","whatsapp":"22890000000","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-LITERIE","category_id":"CAT-LITERIE","subcategory_id":"SUB-MAT-ORTHO"}];
  const ML_PRODUCTS = [{"id":"ml-01","sku":"ML-01","brand":"Pro","title":"Tables à manger modernes","price_fcfa":0,"price_label":"Sur devis","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier Maison, Salon & Chambres","category":"Salons, Chambres & Tables","subcategory":"Chambres & Tables à Manger","description":"Ensemble table à manger moderne disponible en stock à Bamako, Mali.","image":"/assets/mali_catalog/ml-01.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-01.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-MAIS","category_id":"CAT-SALON","subcategory_id":"SUB-MOB-CHAMB"},{"id":"ml-02","sku":"ML-02","brand":"Roch","title":"Cuisinière à gaz Roch (Multi-modèles)","price_fcfa":120000,"price_label":"Dès 120 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Cuisinières & Plaques à Gaz","description":"Cuisinières à gaz Roch neuves avec four, disponibles localement au Mali.","image":"/assets/mali_catalog/ml-02.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-GAZ"},{"id":"ml-03","sku":"ML-03","brand":"Pro","title":"Table bureau 4 places (Open Space)","price_fcfa":650000,"price_label":"650 000 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier de Bureau & Collectivités","category":"Tables & Fauteuils de Bureau","subcategory":"Tables & Fauteuils de Bureau","description":"Poste de travail complet 4 places avec cloisons et caissons de rangement.","image":"/assets/mali_catalog/ml-03.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-03.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-BUR","category_id":"CAT-BUREAU","subcategory_id":"SUB-MOB-BUR"},{"id":"ml-04","sku":"ML-04","brand":"Pro","title":"Support mural pour petit TV","price_fcfa":2500,"price_label":"2 500 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Supports Muraux TV","description":"Support mural universel résistant pour téléviseurs compacts.","image":"/assets/mali_catalog/ml-04.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-04.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-ACC"},{"id":"ml-05","sku":"ML-05","brand":"Apple","title":"iPhone 15 Pro & iPhone 15 Pro Max","price_fcfa":850000,"price_label":"850 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Audio, Smartphones & Chargeurs","subcategory":"Smartphones & Chargeurs Rapides","description":"Smartphones Apple iPhone 15 Pro neufs scellés, livraison rapide Mali.","image":"/assets/mali_catalog/ml-05.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-05.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-AUDIO","subcategory_id":"SUB-MOB-ACC"},{"id":"ml-06","sku":"ML-06","brand":"Roch","title":"Grand congélateur coffre ROCH RCF-600E-B (508 L)","price_fcfa":500000,"price_label":"500 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Congélateur grande capacité 508 litres ROCH idéal commerce et famille.","image":"/assets/mali_catalog/ml-06.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-06.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"ml-07","sku":"ML-07","brand":"Pro","title":"Fauteuil salon complet 7 places","price_fcfa":2200000,"price_label":"2 200 000 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier Maison, Salon & Chambres","category":"Salons, Chambres & Tables","subcategory":"Fauteuils & Salons Complets","description":"Salon haut de gamme 7 places avec table basse assortie, livrable au Mali.","image":"/assets/mali_catalog/ml-07.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-07.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-MAIS","category_id":"CAT-SALON","subcategory_id":"SUB-MOB-SALON"},{"id":"ml-08","sku":"ML-08","brand":"Sharp","title":"Congélateur vertical Sharp (Spécial Glace)","price_fcfa":295000,"price_label":"295 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Verticaux (Armoires)","description":"Congélateur vertical Sharp original en promotion, congélation rapide.","image":"/assets/mali_catalog/ml-08.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-08.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-VERT"},{"id":"ml-09","sku":"ML-09","brand":"Roch","title":"Congélateur debout ROCH Multi-tiroirs","price_fcfa":255000,"price_label":"255 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Verticaux (Armoires)","description":"Congélateur vertical ROCH à compartiments multiples, faible consommation.","image":"/assets/mali_catalog/ml-09.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-09.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-VERT"},{"id":"ml-10","sku":"ML-10","brand":"Roch","title":"Congélateur Roch 212 litres","price_fcfa":275000,"price_label":"275 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Congélateur ROCH 212 litres finition inox/gris, garanti.","image":"/assets/mali_catalog/ml-10.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-10.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"ml-11","sku":"ML-11","brand":"Roch","title":"Machine à laver Roch 9 kg (Double bac)","price_fcfa":130000,"price_label":"130 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Machines à Laver Double Bac","description":"Machine à laver semi-automatique ROCH 9 kg robuste et économique.","image":"/assets/mali_catalog/ml-11.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-11.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-SEMI"},{"id":"ml-12","sku":"ML-12","brand":"Roch","title":"Blender (Mixeur) Roch RBL-116","price_fcfa":22000,"price_label":"22 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Blenders, Mixeurs & Bouilloires","description":"Mixeur Blender 2-en-1 ROCH RBL-116 avec bol grande capacité.","image":"/assets/mali_catalog/ml-12.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-12.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-PEM-CUIS"},{"id":"ml-13","sku":"ML-13","brand":"LG","title":"Réfrigérateur LG 260 litres Inox","price_fcfa":490000,"price_label":"490 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur LG 260 L deux portes, refroidissement homogène.","image":"/assets/mali_catalog/ml-13.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-13.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-14","sku":"ML-14","brand":"Pro","title":"Chambre à coucher complète (Lit + Armoire)","price_fcfa":0,"price_label":"Sur devis","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier Maison, Salon & Chambres","category":"Salons, Chambres & Tables","subcategory":"Chambres & Tables à Manger","description":"Ensemble chambre à coucher moderne complet avec grande armoire.","image":"/assets/mali_catalog/ml-14.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-14.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-MAIS","category_id":"CAT-SALON","subcategory_id":"SUB-MOB-CHAMB"},{"id":"ml-15","sku":"ML-15","brand":"JBL","title":"Enceinte Boomer JBL CHARGE 5","price_fcfa":130000,"price_label":"130 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Audio, Smartphones & Chargeurs","subcategory":"Enceintes Bluetooth & Woofers","description":"Enceinte Bluetooth portable JBL Charge 5 étanche, son puissant.","image":"/assets/mali_catalog/ml-15.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-15.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-AUDIO","subcategory_id":"SUB-AUDIO-SYS"},{"id":"ml-16","sku":"ML-16","brand":"Sharp","title":"Réfrigérateur Sharp 252 litres (SJ-DC 340)","price_fcfa":280000,"price_label":"280 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur 2 portes Sharp SJ-DC 340 capacité 252 L, garanti 2 ans.","image":"/assets/mali_catalog/ml-16.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-16.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-17","sku":"ML-17","brand":"Sharp","title":"Climatiseurs Split Sharp (Promo)","price_fcfa":0,"price_label":"Sur devis","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Gamme de climatiseurs Split Sharp haute performance, installation Mali.","image":"/assets/mali_catalog/ml-17.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"ml-18","sku":"ML-18","brand":"Sharp","title":"Réfrigérateur Sharp 450 litres (SJ-58C)","price_fcfa":500000,"price_label":"500 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Grand réfrigérateur Sharp SJ-58C 450 L finition noire, éclairage LED.","image":"/assets/mali_catalog/ml-18.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-18.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"ml-19","sku":"ML-19","brand":"Sharp","title":"Réfrigérateur combiné Sharp SJBH-180 (172 L)","price_fcfa":240000,"price_label":"240 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur combiné Sharp SJBH-180 capacité 172 L, design inox.","image":"/assets/mali_catalog/ml-19.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-19.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"ml-20","sku":"ML-20","brand":"Roch","title":"Système Audio Woofer Roch RS-2203 (3.1)","price_fcfa":30000,"price_label":"30 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Audio, Smartphones & Chargeurs","subcategory":"Enceintes Bluetooth & Woofers","description":"Home cinéma Woofer 3.1 ROCH RS-2203 Bluetooth/USB/FM.","image":"/assets/mali_catalog/ml-20.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-20.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-AUDIO","subcategory_id":"SUB-AUDIO-SYS"},{"id":"ml-21","sku":"ML-21","brand":"Roch","title":"Congélateur vertical Roch 290 litres","price_fcfa":340000,"price_label":"340 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Verticaux (Armoires)","description":"Congélateur vertical grande capacité ROCH 290 L, finition grise.","image":"/assets/mali_catalog/ml-21.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-21.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-VERT"},{"id":"ml-22","sku":"ML-22","brand":"Binatone","title":"Ventilateur rechargeable Binatone","price_fcfa":55000,"price_label":"55 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Ventilateurs Rechargeables","description":"Ventilateur sur pied rechargeable Binatone avec batterie longue autonomie.","image":"/assets/mali_catalog/ml-22.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-22.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-VENT-RECH"},{"id":"ml-23","sku":"ML-23","brand":"Pro","title":"Four rotatif de boulangerie industriel","price_fcfa":13000000,"price_label":"13 000 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Fours & Équipements de Boulangerie","subcategory":"Fours Rotatifs de Boulangerie","description":"Four professionnel de boulangerie haute capacité, livraison & installation.","image":"/assets/mali_catalog/ml-23.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-23.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-BOUL","subcategory_id":"SUB-BOUL-ROT"},{"id":"ml-24","sku":"ML-24","brand":"Pro","title":"Mixeur plongeant (Hand Blender)","price_fcfa":12000,"price_label":"12 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Blenders, Mixeurs & Bouilloires","description":"Mixeur plongeant pratique pour soupes, sauces et jus maison.","image":"/assets/mali_catalog/ml-24.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-24.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-PEM-CUIS"},{"id":"ml-25","sku":"ML-25","brand":"Sharp","title":"Bouilloire électrique Sharp EK-JX17-W3 (1,7 L)","price_fcfa":23500,"price_label":"23 500 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Blenders, Mixeurs & Bouilloires","description":"Bouilloire électrique sans fil Sharp 1,7 L arrêt automatique.","image":"/assets/mali_catalog/ml-25.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-25.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-PEM-CUIS"},{"id":"ml-26","sku":"ML-26","brand":"Sharp","title":"Réfrigérateur Inverter Sharp 460 litres","price_fcfa":600000,"price_label":"600 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Réfrigérateur Sharp technologie Inverter basse consommation 460 L.","image":"/assets/mali_catalog/ml-26.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-26.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"ml-27","sku":"ML-27","brand":"Samsung","title":"Adaptateur secteur Samsung 25W PD","price_fcfa":20000,"price_label":"20 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Audio, Smartphones & Chargeurs","subcategory":"Smartphones & Chargeurs Rapides","description":"Chargeur rapide officiel Samsung 25W USB-C Power Delivery.","image":"/assets/mali_catalog/ml-27.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-27.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-AUDIO","subcategory_id":"SUB-MOB-ACC"},{"id":"ml-28","sku":"ML-28","brand":"Sharp","title":"Réfrigérateur Sharp SJ-HM320-HS","price_fcfa":320000,"price_label":"320 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur Sharp SJ-HM320-HS contrôle électronique et clayettes verre.","image":"/assets/mali_catalog/ml-28.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-28.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-29","sku":"ML-29","brand":"Pro","title":"Fauteuil salon Palermo (Marron & Beige)","price_fcfa":1750000,"price_label":"1 750 000 FCFA","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier Maison, Salon & Chambres","category":"Salons, Chambres & Tables","subcategory":"Fauteuils & Salons Complets","description":"Salon moderne Palermo coloris marron et beige, finition luxe.","image":"/assets/mali_catalog/ml-29.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-29.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-MAIS","category_id":"CAT-SALON","subcategory_id":"SUB-MOB-SALON"},{"id":"ml-30","sku":"ML-30","brand":"Pro","title":"Batterie Lithium Solaire HEXA","price_fcfa":0,"price_label":"Sur devis","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Énergie, Solaire & Électricité","category":"Solaire, Batteries, Groupes & Régulateurs","subcategory":"Batteries Lithium & Kits Solaires","description":"Batterie lithium haute durée de vie pour installations solaires et hybrides.","image":"/assets/mali_catalog/ml-30.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-30.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-ENERG","category_id":"CAT-ENERG","subcategory_id":"SUB-ENERG-BAT"},{"id":"ml-31","sku":"ML-31","brand":"Roch","title":"Ventilateur rechargeable Roch (Télécommande)","price_fcfa":55000,"price_label":"Dès 55 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Ventilateurs Rechargeables","description":"Ventilateur rechargeable ROCH avec télécommande et port USB.","image":"/assets/mali_catalog/ml-31.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-31.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-VENT-RECH"},{"id":"ml-32","sku":"ML-32","brand":"Hyundai","title":"Réfrigérateur Hyundai 120 litres","price_fcfa":140000,"price_label":"140 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur compact 2 portes Hyundai 120 L, idéal studio et bureau.","image":"/assets/mali_catalog/ml-32.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-32.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-33","sku":"ML-33","brand":"Sharp","title":"Congélateur Sharp 10 étagères","price_fcfa":425000,"price_label":"425 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Verticaux (Armoires)","description":"Grand congélateur vertical Sharp 10 étagères pour stockage intensif.","image":"/assets/mali_catalog/ml-33.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-33.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-VERT"},{"id":"ml-34","sku":"ML-34","brand":"Roch","title":"Climatiseur mural & Cassette Roch 2 CV","price_fcfa":220000,"price_label":"220 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Fixes & Anti-Corrosion","description":"Climatiseur ROCH 2 CV refroidissement rapide tropicalisé.","image":"/assets/mali_catalog/ml-34.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-34.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-FIX"},{"id":"ml-35","sku":"ML-35","brand":"Sharp","title":"Réfrigérateur Sharp 400 litres","price_fcfa":0,"price_label":"Sur devis","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Grand réfrigérateur familial Sharp 400 L, finition inox brossé.","image":"/assets/mali_catalog/ml-35.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-35.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-36","sku":"ML-36","brand":"Roch","title":"Réfrigérateur Roch RFR-150DT (118 L)","price_fcfa":160000,"price_label":"160 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur 2 portes ROCH RFR-150DT 118 L pratique et économique.","image":"/assets/mali_catalog/ml-36.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-36.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-37","sku":"ML-37","brand":"LG","title":"Téléviseur TV LG 32 pouces","price_fcfa":120000,"price_label":"120 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"Téléviseur LED LG 32\" HD image nette, version simple ou Smart TV.","image":"/assets/mali_catalog/ml-37.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"ml-38","sku":"ML-38","brand":"Sharp","title":"Climatiseur Armoire Sharp 3 CV (GS-AD24LCV)","price_fcfa":820000,"price_label":"820 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Climatisation Armoire & Grandes Salles","subcategory":"Climatiseurs Armoires / Colonnes Pro","description":"Climatiseur colonne armoire Sharp 3 CV pour grands salons, bureaux et salles.","image":"/assets/mali_catalog/ml-38.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-38.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-CLIM-PRO","subcategory_id":"SUB-CLIM-ARM"},{"id":"ml-39","sku":"ML-39","brand":"Sharp","title":"Réfrigérateur Sharp 212 litres (SJ-DC280-HS2)","price_fcfa":240000,"price_label":"240 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Réfrigérateur Sharp 212 L double battant, garanti 2 ans.","image":"/assets/mali_catalog/ml-39.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-39.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-40","sku":"ML-40","brand":"Roch","title":"Ventilateur de plafond Roch","price_fcfa":25000,"price_label":"25 000 – 50 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Ventilateurs Muraux & Plafond","description":"Brasseur d'air de plafond ROCH silencieux et durable, plusieurs modèles.","image":"/assets/mali_catalog/ml-40.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-40.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-VENT-MUR"},{"id":"ml-41","sku":"ML-41","brand":"Pro","title":"Four rotatif de boulangerie (Compact Pro)","price_fcfa":9000000,"price_label":"9 000 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Fours & Équipements de Boulangerie","subcategory":"Fours Rotatifs de Boulangerie","description":"Four rotatif professionnel compact en inox pour boulangeries et pâtisseries.","image":"/assets/mali_catalog/ml-41.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-41.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-BOUL","subcategory_id":"SUB-BOUL-ROT"},{"id":"ml-42","sku":"ML-42","brand":"Pro","title":"Réfrigérateur combiné 140 litres","price_fcfa":180000,"price_label":"180 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Combinés","description":"Réfrigérateur combiné 140 L avec compartiment congélateur séparé.","image":"/assets/mali_catalog/ml-42.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-42.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-COMB"},{"id":"ml-43","sku":"ML-43","brand":"Roch","title":"Humidificateur / Refroidisseur rechargeable Roch","price_fcfa":175000,"price_label":"175 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Refroidisseur d'air rechargeable ROCH grande autonomie pour fortes chaleurs.","image":"/assets/mali_catalog/ml-43.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-43.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"ml-44","sku":"ML-44","brand":"Pro","title":"Tables et fauteuils de bureau modernes","price_fcfa":0,"price_label":"Sur devis","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector":"Mobilier de Bureau & Collectivités","category":"Tables & Fauteuils de Bureau","subcategory":"Tables & Fauteuils de Bureau","description":"Mobilier de bureau professionnel (bureaux direction, open space, fauteuils).","image":"/assets/mali_catalog/ml-44.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-44.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"MATERIALS","sector_id":"SEC-MOB-BUR","category_id":"CAT-BUREAU","subcategory_id":"SUB-MOB-BUR"},{"id":"ml-45","sku":"ML-45","brand":"Roch","title":"Groupe électrogène Roch 3 KVA","price_fcfa":165000,"price_label":"165 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Énergie, Solaire & Électricité","category":"Solaire, Batteries, Groupes & Régulateurs","subcategory":"Groupes Électrogènes","description":"Groupe électrogène ROCH 3 KVA fiable pour secours maison, boutique et chantier.","image":"/assets/mali_catalog/ml-45.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-45.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-ENERG","category_id":"CAT-ENERG","subcategory_id":"SUB-ENERG-GRP"},{"id":"ml-46","sku":"ML-46","brand":"Binatone","title":"Ventilateur sur pied Binatone HDF-2620","price_fcfa":72000,"price_label":"72 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Ventilateurs Sur Pied","description":"Ventilateur sur pied haute puissance Binatone HDF-2620.","image":"/assets/mali_catalog/ml-46.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-46.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-VENT-PIED"},{"id":"ml-47","sku":"ML-47","brand":"Roch","title":"Humidificateur rechargeable Roch 20 litres","price_fcfa":150000,"price_label":"150 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Refroidisseur humidificateur rechargeable ROCH réservoir 20 L.","image":"/assets/mali_catalog/ml-47.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-47.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"ml-48","sku":"ML-48","brand":"Sharp","title":"Aspirateur Sharp EC-CA2422 (2400W · 22 L)","price_fcfa":95000,"price_label":"95 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Aspirateurs & Entretien","subcategory":"Aspirateurs Bidon & Traîneaux","description":"Aspirateur bidon puissant Sharp 2400W cuve 22 L pour maison et pro.","image":"/assets/mali_catalog/ml-48.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-48.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-ASPIR","subcategory_id":"SUB-ASPIR-BIDON"},{"id":"ml-49","sku":"ML-49","brand":"Roch","title":"Machine à laver frontale ROCH 7–9 kg","price_fcfa":225000,"price_label":"225 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Lave-linge automatique hublot ROCH 7 kg (225 000 FCFA) à 9 kg.","image":"/assets/mali_catalog/ml-49.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"ml-50","sku":"ML-50","brand":"Roch","title":"Congélateur vitré Roch RIS-570 (458 L)","price_fcfa":350000,"price_label":"350 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Hôtellerie, Restauration & Boulangerie (CHR)","category":"Froid Commercial & Vitrines Réfrigérées","subcategory":"Congélateurs Vitrés Commerciaux","description":"Congélateur coffre vitré coulissant ROCH 458 L idéal alimentation et glacier.","image":"/assets/mali_catalog/ml-50.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-50.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-CHR","category_id":"CAT-FROID-PRO","subcategory_id":"SUB-CONGEL-VIT"},{"id":"ml-51","sku":"ML-51","brand":"Sharp","title":"Réfrigérateur Sharp 1 porte 90 litres","price_fcfa":115000,"price_label":"115 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs 1 & 2 Portes","description":"Mini réfrigérateur Sharp 1 porte 90 L compact pour chambre ou bureau.","image":"/assets/mali_catalog/ml-51.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-51.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-2P"},{"id":"ml-52","sku":"ML-52","brand":"Sharp","title":"Four électrique Sharp 42K-3 (42 L)","price_fcfa":125000,"price_label":"125 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Fours Électriques Posables","description":"Four électrique multifonction Sharp 42 litres avec rôtissoire.","image":"/assets/mali_catalog/ml-52.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","country":"ML","city":"Bamako, Mali","vendor":"EQUIPEMENTAFRIQUE (Mali)","whatsapp":"22370077581","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-FOUR"}];
  const PAN_APPLIANCES = [{"id":"pan-01","sku":"LG-REF-260","brand":"LG","title":"LG Réfrigérateur 260 L Inverter Linear Inox","price_fcfa":490000,"price_label":"490 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Réfrigérateur LG 260 L technologie Smart Inverter, DoorCooling+, économie d'énergie.","image":"/assets/mali_catalog/ml-13.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-13.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (LG · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"pan-02","sku":"LG-TV-32","brand":"LG","title":"LG Téléviseur LED 32\" HD / Smart WebOS","price_fcfa":130000,"price_label":"130 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"TV LED & Smart TV HD / Full HD","description":"Téléviseur LG 32 pouces processeur α5 AI, son immersif, ports HDMI/USB.","image":"/assets/mali_catalog/ml-37.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (LG · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-HD"},{"id":"pan-03","sku":"LG-AC-15","brand":"LG","title":"LG Climatiseur Dual Inverter 1,5 CV (12000 BTU)","price_fcfa":315000,"price_label":"315 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur LG Dual Inverter tropicalisé jusqu'à 70% d'économie d'énergie.","image":"/assets/mali_catalog/ml-17.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (LG · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"pan-04","sku":"LG-WM-8KG","brand":"LG","title":"LG Machine à Laver Frontale 8 kg Direct Drive","price_fcfa":325000,"price_label":"325 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Lave-linge LG 8 kg moteur Direct Drive silencieux avec fonction vapeur Steam.","image":"/assets/mali_catalog/ml-49.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (LG · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"pan-05","sku":"SH-REF-450","brand":"Sharp","title":"SHARP Réfrigérateur 450 L J-Tech Inverter (SJ-58C)","price_fcfa":500000,"price_label":"500 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Réfrigérateurs Domestiques","subcategory":"Réfrigérateurs Inverter & Grande Capacité","description":"Réfrigérateur Sharp 450 L technologie J-Tech Inverter, finition noire élégante.","image":"/assets/mali_catalog/ml-18.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-18.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Sharp · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-REFRIG","subcategory_id":"SUB-REFRIG-INV"},{"id":"pan-06","sku":"SH-AC-18","brand":"Sharp","title":"SHARP Climatiseur Plasmacluster Inverter 2 CV (18000 BTU)","price_fcfa":388000,"price_label":"388 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Climatiseurs","subcategory":"Climatiseurs Split Inverter (R32 / R410)","description":"Climatiseur Sharp Plasmacluster gaz R32 purificateur d'air ionisé.","image":"/assets/mali_catalog/ml-17.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-17.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Sharp · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CLIM","subcategory_id":"SUB-CLIM-INV"},{"id":"pan-07","sku":"SH-TV-55","brand":"Sharp","title":"SHARP Smart TV Android 55\" 4K UHD","price_fcfa":280000,"price_label":"280 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"TV, Audio, IT & Télécoms","category":"Téléviseurs & Supports TV","subcategory":"Smart TV Android / WebOS 4K UHD","description":"Téléviseur Sharp 55\" 4K UHD Android TV avec Chromecast intégré.","image":"/assets/mali_catalog/ml-37.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-37.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Sharp · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-TECH","category_id":"CAT-TV","subcategory_id":"SUB-TV-4K"},{"id":"pan-08","sku":"SH-MW-20","brand":"Sharp","title":"SHARP Micro-Ondes 20 L Digital + Grill","price_fcfa":58600,"price_label":"58 600 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Micro-Ondes & Petit Électroménager","subcategory":"Micro-Ondes & Micro-Ondes Grill","description":"Micro-ondes Sharp 20 litres 800W avec grill intégré et programmation digitale.","image":"/assets/mali_catalog/ml-52.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-52.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Sharp · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-MICRO","subcategory_id":"SUB-MICRO-GRILL"},{"id":"pan-09","sku":"RO-FRZ-508","brand":"Roch","title":"ROCH Grand Congélateur Coffre 508 L (RCF-600)","price_fcfa":475000,"price_label":"475 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Congélateurs Domestiques","subcategory":"Congélateurs Horizontaux (Coffres)","description":"Grand congélateur coffre ROCH 508–600 L tropicalisé, congélation rapide.","image":"/assets/mali_catalog/ml-06.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-06.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Roch · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CONGEL","subcategory_id":"SUB-CONGEL-HORIZ"},{"id":"pan-10","sku":"RO-WM-9KG","brand":"Roch","title":"ROCH Machine à Laver 9 kg Inverter A+++","price_fcfa":236800,"price_label":"236 800 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Machines à Laver","subcategory":"Lave-Linge Frontaux & Inverter","description":"Machine à laver ROCH 9 kg classe A+++ Inverter, essorage puissant.","image":"/assets/mali_catalog/ml-49.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-49.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Roch · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-LAV","subcategory_id":"SUB-LAV-FRONT"},{"id":"pan-11","sku":"RO-GAS-4F","brand":"Roch","title":"ROCH Cuisinière à Gaz 4 Feux + Four","price_fcfa":130000,"price_label":"130 000 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Cuisinières, Plaques & Fours","subcategory":"Cuisinières & Plaques à Gaz","description":"Cuisinière à gaz ROCH 4 brûleurs avec four intégré, robuste et sécurisée.","image":"/assets/mali_catalog/ml-02.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-02.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Roch · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-CUISSON","subcategory_id":"SUB-CUIS-GAZ"},{"id":"pan-12","sku":"RO-FAN-18","brand":"Roch","title":"ROCH Ventilateur Rechargeable 18\" Télécommande","price_fcfa":53200,"price_label":"53 200 FCFA","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector":"Maison, Électroménager & Confort","category":"Ventilateurs & Humidificateurs","subcategory":"Humidificateurs & Refroidisseurs d'Air","description":"Ventilateur rechargeable ROCH 18\" avec batterie longue durée et port USB.","image":"/assets/mali_catalog/ml-31.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-31.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Distribution Officielle (Roch · 10 Pays)","stock_local":true,"division_id":"EQUIPMENT","sector_id":"SEC-MAISON","category_id":"CAT-VENT","subcategory_id":"SUB-HUM-REFR"},{"id":"pan-sec-01","sku":"MED-ECHO-01","brand":"ProMed","title":"Échographe Portable Doppler Couleur (Hôpital & Clinique)","price_fcfa":4850000,"price_label":"4 850 000 FCFA","description":"Échographe numérique haute résolution avec sondes convexe/linéaire pour hôpitaux et cliniques.","image":"/assets/ad-b2g-procurement.jpg?v=69","fallback_image":"/assets/ad-b2g-procurement.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-SANTE","sector":"Hôpitaux, Santé & Équipements Médicaux","category_id":"CAT-MED-DIAG","category":"Imagerie, Monitoring & Diagnostic","subcategory_id":"SUB-MED-ECHO","subcategory":"Échographes, Moniteurs & ECG"},{"id":"pan-sec-02","sku":"MED-LIT-02","brand":"ProMed","title":"Lit Médicalisé Électrique 3 Fonctions + Matelas","price_fcfa":680000,"price_label":"680 000 FCFA","description":"Lit hospitalier électrique avec barrières aluminium, potence et roues freinées.","image":"/assets/ad-b2g-procurement.jpg?v=69","fallback_image":"/assets/ad-b2g-procurement.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-SANTE","sector":"Hôpitaux, Santé & Équipements Médicaux","category_id":"CAT-MED-HOSP","category":"Mobilier Hospitalier & Blocs","subcategory_id":"SUB-MED-LITS","subcategory":"Lits Médicalisés & Tables Opératoires"},{"id":"pan-sec-03","sku":"LAB-MIC-01","brand":"LabTech","title":"Microscope Binoculaire LED Professionnel (Laboratoire)","price_fcfa":340000,"price_label":"340 000 FCFA","description":"Microscope optique binoculaire 40x–1000x pour laboratoires d'analyses médicales et universités.","image":"/assets/ad-b2g-procurement.jpg?v=69","fallback_image":"/assets/ad-b2g-procurement.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-LABO","sector":"Laboratoires & Analyses Scientifiques","category_id":"CAT-LAB-ANAL","category":"Analyseurs, Microscopes & Centrifugeuses","subcategory_id":"SUB-LAB-MICRO","subcategory":"Microscopes, Spectrophotomètres & Centrifugeuses"},{"id":"pan-sec-04","sku":"LAB-FRG-02","brand":"LabTech","title":"Réfrigérateur Médical & Vaccins 2–8°C (Solaire/Secteur)","price_fcfa":1450000,"price_label":"1 450 000 FCFA","description":"Réfrigérateur de laboratoire certifié OMS avec affichage digital et alarme de température.","image":"/assets/mali_catalog/ml-08.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-08.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-LABO","sector":"Laboratoires & Analyses Scientifiques","category_id":"CAT-LAB-FROID","category":"Froid de Laboratoire & Étuves","subcategory_id":"SUB-LAB-CONG","subcategory":"Réfrigérateurs à Vaccins & Étuves Labo"},{"id":"pan-sec-05","sku":"BTP-BET-01","brand":"ProBTP","title":"Bétonnière Thermique 350 Litres (Chantier BTP)","price_fcfa":790000,"price_label":"790 000 FCFA","description":"Bétonnière professionnelle cuve renforcée 350 L moteur essence/diesel.","image":"/assets/ad-raw-materials.jpg?v=69","fallback_image":"/assets/ad-raw-materials.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-BTP","sector":"Construction, BTP & Outillage","category_id":"CAT-BTP-ENG","category":"Engins de Chantier, Bétonnières & Outillage","subcategory_id":"SUB-BTP-BETON","subcategory":"Bétonnières, Compacteurs & Engins BTP"},{"id":"pan-sec-06","sku":"IND-SOUD-01","brand":"ProIndus","title":"Compresseur d'Air Industriel 200 L & Poste à Souder Inverter","price_fcfa":495000,"price_label":"495 000 FCFA","description":"Équipement d'atelier industriel haute endurance 220/380V.","image":"/assets/ad-raw-materials.jpg?v=69","fallback_image":"/assets/ad-raw-materials.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-INDUS","sector":"Industrie, Fabrication & Ateliers","category_id":"CAT-IND-MACH","category":"Machines-Outils, Soudure & Compresseurs","subcategory_id":"SUB-IND-COMP","subcategory":"Compresseurs & Postes à Souder Pro"},{"id":"pan-sec-07","sku":"AGR-PMP-01","brand":"AgroSol","title":"Kit Pompe Solaire Immergée & Irrigation Goutte-à-Goutte","price_fcfa":620000,"price_label":"620 000 FCFA","description":"Système complet pompage solaire agricole avec panneaux et contrôleur MPPT.","image":"/assets/mali_catalog/ml-30.jpg?v=69","fallback_image":"/assets/mali_catalog/ml-30.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-AGRI","sector":"Agriculture, Agro-Industrie & Élevage","category_id":"CAT-AGRI-EQ","category":"Tracteurs, Irrigation & Agro-Transformation","subcategory_id":"SUB-AGRI-IRRIG","subcategory":"Pompes Solaires & Motoculteurs"},{"id":"pan-sec-08","sku":"MIN-FOR-01","brand":"HydroPro","title":"Pompe de Forage Haute Profondeur Inox 3 CV","price_fcfa":540000,"price_label":"540 000 FCFA","description":"Pompe immergée acier inoxydable pour forages hydrauliques et sites miniers.","image":"/assets/ad-raw-materials.jpg?v=69","fallback_image":"/assets/ad-raw-materials.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-MINES","sector":"Mines, Carrières, Forage & Hydraulique","category_id":"CAT-MINES-EQ","category":"Forage d'Eau, Pompes & Concassage","subcategory_id":"SUB-MINES-FOR","subcategory":"Pompes Immergées & Foreuses"},{"id":"pan-sec-09","sku":"TRN-CHR-01","brand":"LogiPro","title":"Transpalette Hydraulique 2,5 Tonnes (Entrepôt & Port)","price_fcfa":285000,"price_label":"285 000 FCFA","description":"Transpalette manuel renforcé roues polyuréthane capacité 2500 kg.","image":"/assets/ad-container-freight.jpg?v=69","fallback_image":"/assets/ad-container-freight.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-TRANS","sector":"Transport, Manutention & Garage Auto","category_id":"CAT-TRANS-EQ","category":"Manutention, Chariots & Équipement Garage","subcategory_id":"SUB-TRANS-CHAR","subcategory":"Chariots Élévateurs & Transpalettes"},{"id":"pan-sec-10","sku":"SEC-CAM-01","brand":"SafeTech","title":"Kit Vidéosurveillance 8 Caméras 4K + NVR + Accès Mobile","price_fcfa":265000,"price_label":"265 000 FCFA","description":"Système complet de sécurité vision nocturne couleur et consultation smartphone.","image":"/assets/ad-b2g-procurement.jpg?v=69","fallback_image":"/assets/ad-b2g-procurement.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"EQUIPMENT","division":"EQUIPMENT — Machines, Matériels, Équipements & Outils","sector_id":"SEC-SECU","sector":"Sécurité, Incendie & EPI","category_id":"CAT-SECU-EQ","category":"Vidéosurveillance, Incendie & EPI","subcategory_id":"SUB-SECU-CCTV","subcategory":"Kits Vidéosurveillance & EPI"},{"id":"pan-sec-11","sku":"MAT-FER-01","brand":"BTPMat","title":"Lot Fer à Béton HA 12 mm & Ciment 42.5R (Gros Œuvre)","price_fcfa":0,"price_label":"Sur devis (Gros)","description":"Approvisionnement direct usine/dépôt pour chantiers BTP, livraison sur site.","image":"/assets/ad-raw-materials.jpg?v=69","fallback_image":"/assets/ad-raw-materials.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"MATERIALS","division":"MATERIALS — Matériaux, Matières Premières & Mobilier","sector_id":"SEC-MAT-GROS","sector":"Matériaux de Construction & Gros Œuvre","category_id":"CAT-GROS-OEUV","category":"Ciment, Fer à Béton & Acier","subcategory_id":"SUB-MAT-CIM","subcategory":"Ciment, Clinker & Fer à Béton"},{"id":"pan-sec-12","sku":"GT-IMP-01","brand":"EQUIPMALL","title":"Service « Importer ce Produit pour Moi » (Chine/Europe/Dubaï)","price_fcfa":0,"price_label":"Devis Landed Cost","description":"Sourcing usine, contrôle qualité, fret maritime/aérien et livraison clé en main.","image":"/assets/ad-container-freight.jpg?v=69","fallback_image":"/assets/ad-container-freight.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"GLOBAL_TRADE","division":"GLOBAL TRADE — Import-Export, Fret & Marchés B2G","sector_id":"SEC-IMPORT","sector":"Importer pour Moi (Chine / Europe / Dubaï / Turquie)","category_id":"CAT-GT-IMP","category":"Sourcing & Import Clé en Main","subcategory_id":"SUB-GT-SOURC","subcategory":"Commande Importer pour Moi"},{"id":"pan-sec-13","sku":"INT-ESC-01","brand":"EQUIPMALL","title":"Paiement Séquestre Escrow BCEAO & Tontine Équipement","price_fcfa":0,"price_label":"Actif (0% risque)","description":"Protection acheteur/vendeur à 6 compartiments financiers séparés.","image":"/assets/ad-escrow-fintech.jpg?v=69","fallback_image":"/assets/ad-escrow-fintech.jpg?v=69","countries":["SN","ML","TG","CI","BJ","BF","NE","GH","CM","NG"],"vendor":"EQUIPMALL Réseau Multi-Secteurs (10 Pays)","stock_local":true,"division_id":"INTELLIGENCE","division":"INTELLIGENCE — FinTech, Services Pro & Tech","sector_id":"SEC-FINTECH","sector":"FinTech, Escrow BCEAO & Tontines","category_id":"CAT-INT-FIN","category":"Escrow BCEAO, E-Livret & Tontines","subcategory_id":"SUB-INT-ESC","subcategory":"Compte Séquestre Escrow & Tontine"}];

  const TG_PRODUCTS = [{"id": "tg-01", "sku": "TG-01", "brand": "Roch", "title": "Congélateur Debout Roch RUF-260", "price_fcfa": 150000, "price_label": "150 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-VERT", "description": "Congélateur vertical debout Roch RUF-260 à tiroirs, faible consommation, disponible en stock à Lomé.", "image": "/assets/togo_catalog/tg-01.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-01.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Verticaux (Armoires)"}, {"id": "tg-02", "sku": "TG-02", "brand": "Nakuwat", "title": "Nakuwat Soundbar Speaker SP-901", "price_fcfa": 45000, "price_label": "45 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-TECH", "category_id": "CAT-AUDIO", "subcategory_id": "SUB-AUDIO-SYS", "description": "Barre de son + caisson de basses Nakuwat SP-901 Bluetooth / USB / FM, son puissant pour salon et TV.", "image": "/assets/togo_catalog/tg-02.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-02.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "TV, Audio, IT & Télécoms", "category": "Audio, Smartphones & Chargeurs", "subcategory": "Enceintes Bluetooth & Woofers"}, {"id": "tg-03", "sku": "TG-03", "brand": "Raf", "title": "Petits Électroménagers — Raf Electric Blender", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-PEM-CUIS", "description": "Gamme petits électroménagers et blenders électriques Raf haute puissance pour cuisine moderne.", "image": "/assets/togo_catalog/tg-03.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-03.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Blenders, Mixeurs & Bouilloires"}, {"id": "tg-04", "sku": "TG-04", "brand": "Roch", "title": "Réfrigérateur Roch Noir avec Distributeur d'Eau", "price_fcfa": 275000, "price_label": "275 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-COMB", "description": "Réfrigérateur combiné Roch finition noire élégante avec fontaine/distributeur d'eau intégré.", "image": "/assets/togo_catalog/tg-04.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-04.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs Combinés"}, {"id": "tg-05", "sku": "TG-05", "brand": "Hexa", "title": "Batterie Gel Solaire HEXA 200Ah", "price_fcfa": 125000, "price_label": "125 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-ENERG", "category_id": "CAT-ENERG", "subcategory_id": "SUB-ENERG-BAT", "description": "Batterie solaire gel décharge profonde HEXA 200Ah haute endurance pour kits solaires et onduleurs.", "image": "/assets/togo_catalog/tg-05.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-05.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Énergie, Solaire & Électricité", "category": "Solaire, Batteries, Groupes & Régulateurs", "subcategory": "Batteries Lithium & Kits Solaires"}, {"id": "tg-06", "sku": "TG-06", "brand": "Néon", "title": "Congélateur Debout Néon Multi-Tiroirs", "price_fcfa": 185000, "price_label": "185 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-VERT", "description": "Congélateur armoire vertical Néon à tiroirs transparents, congélation rapide, stock Lomé.", "image": "/assets/togo_catalog/tg-06.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-06.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Verticaux (Armoires)"}, {"id": "tg-07", "sku": "TG-07", "brand": "Néon", "title": "Réfrigérateurs Néon CB 136 (Multi-modèles)", "price_fcfa": 120000, "price_label": "Dès 120 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-2P", "description": "Gamme de réfrigérateurs combinés et 2 portes Néon à partir de 120 000 FCFA (modèle CB 136).", "image": "/assets/togo_catalog/tg-07.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-07.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs 1 & 2 Portes"}, {"id": "tg-08", "sku": "TG-08", "brand": "Roch", "title": "Machine à Laver Roch Double Bac (9kg / 10kg / 11kg)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-LAV", "subcategory_id": "SUB-LAV-SEMI", "description": "Machines à laver double bac Roch 9 kg, 10 kg et 11 kg robustes et économiques, stock Togo.", "image": "/assets/togo_catalog/tg-08.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-08.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Machines à Laver", "subcategory": "Machines à Laver Double Bac"}, {"id": "tg-09", "sku": "TG-09", "brand": "Roch", "title": "Réfrigérateurs Vitrés Professionnels Roch", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-FROID-PRO", "subcategory_id": "SUB-REFRIG-VIT", "description": "Vitrines réfrigérées verticales porte vitrée Roch pour supermarchés, bars, restaurants et hôtels.", "image": "/assets/togo_catalog/tg-09.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-09.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Froid Commercial & Vitrines Réfrigérées", "subcategory": "Réfrigérateurs Vitrines Pro"}, {"id": "tg-10", "sku": "TG-10", "brand": "Sharp", "title": "Réfrigérateurs Sharp (SJ-BH180 / SJ-BH270)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-COMB", "description": "Réfrigérateurs combinés Sharp finition inox brossé, modèles SJ-BH180 et SJ-BH270 disponibles à Lomé.", "image": "/assets/togo_catalog/tg-10.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-10.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs Combinés"}, {"id": "tg-11", "sku": "TG-11", "brand": "Roch", "title": "Réfrigérateurs Roch 2 Portes Inox", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-2P", "description": "Réfrigérateur 2 portes Roch finition inox moderne, refroidissement tropicalisé, garantie locale.", "image": "/assets/togo_catalog/tg-11.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-11.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs 1 & 2 Portes"}, {"id": "tg-12", "sku": "TG-12", "brand": "Sharp", "title": "Téléviseur TV Sharp LED / Smart TV", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-TECH", "category_id": "CAT-TV", "subcategory_id": "SUB-TV-HD", "description": "Téléviseurs originaux Sharp LED et Smart TV neufs scellés en carton, plusieurs tailles disponibles.", "image": "/assets/togo_catalog/tg-12.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-12.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "TV, Audio, IT & Télécoms", "category": "Téléviseurs & Supports TV", "subcategory": "TV LED & Smart TV HD / Full HD"}, {"id": "tg-13", "sku": "TG-13", "brand": "Néon", "title": "Climatiseur Split Économique Néon Classique", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CLIM", "subcategory_id": "SUB-CLIM-FIX", "description": "Climatiseur Split classique économique Néon (1 CV, 1,5 CV, 2 CV) gaz R410A, refroidissement rapide.", "image": "/assets/togo_catalog/tg-13.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-13.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Climatiseurs", "subcategory": "Climatiseurs Split Fixes & Anti-Corrosion"}, {"id": "tg-14", "sku": "TG-14", "brand": "Elcon", "title": "Ventilateur Elcon sur Pied (Carton 2 Pièces)", "price_fcfa": 50000, "price_label": "50 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Lot carton de 2 ventilateurs sur pied Elcon haute vitesse, idéal famille, bureau ou revente.", "image": "/assets/togo_catalog/tg-14.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-14.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-15", "sku": "TG-15", "brand": "Elcon", "title": "Climatiseurs Split Elcon 1 CV", "price_fcfa": 225000, "price_label": "225 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CLIM", "subcategory_id": "SUB-CLIM-FIX", "description": "Climatiseur Split mural Elcon 1 CV (9000 BTU) tropicalisé avec unité extérieure, livrable à Lomé.", "image": "/assets/togo_catalog/tg-15.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-15.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Climatiseurs", "subcategory": "Climatiseurs Split Fixes & Anti-Corrosion"}, {"id": "tg-16", "sku": "TG-16", "brand": "Elcon", "title": "Cuisinière Plaque à Gaz Elcon 3 Feux Vitrée ST-366GL", "price_fcfa": 20000, "price_label": "20 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Réchaud plaque à gaz 3 feux en verre trempé Elcon ST-366GL, allumage pratique et nettoyage facile.", "image": "/assets/togo_catalog/tg-16.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-16.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-17", "sku": "TG-17", "brand": "Néon", "title": "Cuisinière Plaque à Gaz Néon 2 Feux Stove 277", "price_fcfa": 19000, "price_label": "19 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Plaque de cuisson à gaz 2 foyers Néon Stove 277 brûleurs laiton haute performance.", "image": "/assets/togo_catalog/tg-17.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-17.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-18", "sku": "TG-18", "brand": "Elcon", "title": "Cuisinière Plaque à Gaz Elcon 2 Feux Vitrée ST-266GL", "price_fcfa": 16500, "price_label": "16 500 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Plaque à gaz 2 feux en verre trempé Elcon ST-266GL compacte et résistante.", "image": "/assets/togo_catalog/tg-18.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-18.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-19", "sku": "TG-19", "brand": "Néon", "title": "Cuisinière Plaque à Gaz Néon 3 Feux Stove 388", "price_fcfa": 20000, "price_label": "20 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Plaque à gaz 3 brûleurs Néon Stove 388 design noir, idéale cuisine familiale.", "image": "/assets/togo_catalog/tg-19.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-19.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-20", "sku": "TG-20", "brand": "Néon", "title": "Mini-Réfrigérateur Néon FR-50", "price_fcfa": 65000, "price_label": "65 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-2P", "description": "Mini-frigo compact Néon FR-50 silencieux et économique pour chambre, bureau ou hôtel.", "image": "/assets/togo_catalog/tg-20.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-20.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs 1 & 2 Portes"}, {"id": "tg-21", "sku": "TG-21", "brand": "Néon", "title": "Brasseur d'Air de Plafond Néon (Carton 3 Pièces)", "price_fcfa": 45000, "price_label": "45 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-MUR", "description": "Carton de 3 brasseurs d'air de plafond Néon haute ventilation, idéal chantiers, maisons et hôtels.", "image": "/assets/togo_catalog/tg-21.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-21.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Muraux & Plafond"}, {"id": "tg-22", "sku": "TG-22", "brand": "Néon", "title": "Ventilateur sur Pied Néon 18\" (Carton 2 Pièces)", "price_fcfa": 30000, "price_label": "30 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Lot de 2 ventilateurs sur pied Néon 18 pouces moteur puissant, 3 vitesses, base stable.", "image": "/assets/togo_catalog/tg-22.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-22.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-23", "sku": "TG-23", "brand": "Néon", "title": "Ventilateur sur Pied Néon 18\" 5 Pales (Carton 2 Pièces)", "price_fcfa": 30000, "price_label": "30 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Lot de 2 ventilateurs Néon 18 pouces 5 pales à grand débit d'air, silencieux.", "image": "/assets/togo_catalog/tg-23.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-23.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-24", "sku": "TG-24", "brand": "Elcon", "title": "Ventilateur sur Pied Elcon 16\" (Carton 2 Pièces)", "price_fcfa": 28500, "price_label": "28 500 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Carton de 2 ventilateurs sur pied Elcon 16 pouces, grille renforcée et oscillation 90°.", "image": "/assets/togo_catalog/tg-24.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-24.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-25", "sku": "TG-25", "brand": "Elcon", "title": "Ventilateur sur Pied Elcon 18\" (Carton 2 Pièces)", "price_fcfa": 28500, "price_label": "28 500 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Carton de 2 ventilateurs sur pied Elcon 18 pouces, moteur durable basse consommation.", "image": "/assets/togo_catalog/tg-25.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-25.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-26", "sku": "TG-26", "brand": "Néon", "title": "Ventilateur sur Pied Néon SF-888", "price_fcfa": 20000, "price_label": "20 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Ventilateur sur pied Néon SF-888 à l'unité, finition élégante, livrable immédiatement à Lomé.", "image": "/assets/togo_catalog/tg-26.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-26.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-27", "sku": "TG-27", "brand": "Néon", "title": "Congélateur Couché Double Porte Néon NE-CF 525", "price_fcfa": 320000, "price_label": "320 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-HORIZ", "description": "Grand congélateur coffre double battant Néon NE-CF 525 haute capacité pour commerce et famille.", "image": "/assets/togo_catalog/tg-27.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-27.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Horizontaux (Coffres)"}, {"id": "tg-28", "sku": "TG-28", "brand": "Néon", "title": "Congélateur Couché Néon Compact", "price_fcfa": 105000, "price_label": "105 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-HORIZ", "description": "Congélateur coffre horizontal Néon format compact économique, maintien du froid longue durée.", "image": "/assets/togo_catalog/tg-28.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-28.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Horizontaux (Coffres)"}, {"id": "tg-29", "sku": "TG-29", "brand": "Néon", "title": "Ventilateur Simple sur Pied Néon", "price_fcfa": 15000, "price_label": "15 000 – 30 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-PIED", "description": "Ventilateur sur pied simple Néon 5 pales noires, disponible en plusieurs modèles dès 15 000 FCFA.", "image": "/assets/togo_catalog/tg-29.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-29.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Sur Pied"}, {"id": "tg-30", "sku": "TG-30", "brand": "Roch", "title": "Régulateurs de Tension Roch (dès 1000W)", "price_fcfa": 20000, "price_label": "Dès 20 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-ENERG", "category_id": "CAT-ENERG", "subcategory_id": "SUB-ENERG-REG", "description": "Régulateur stabilisateur de tension Roch 1000W et plus pour protéger frigos, TV et climatiseurs.", "image": "/assets/togo_catalog/tg-30.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-30.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Énergie, Solaire & Électricité", "category": "Solaire, Batteries, Groupes & Régulateurs", "subcategory": "Régulateurs de Tension"}, {"id": "tg-31", "sku": "TG-31", "brand": "Roch", "title": "Ventilateur Rechargeable Roch 18\" avec Télécommande", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-RECH", "description": "Ventilateur rechargeable Roch 18 pouces avec télécommande, port USB et batterie longue autonomie.", "image": "/assets/togo_catalog/tg-31.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-31.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Rechargeables"}, {"id": "tg-32", "sku": "TG-32", "brand": "Roch", "title": "Téléviseurs TV Roch LED / Smart TV", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-TECH", "category_id": "CAT-TV", "subcategory_id": "SUB-TV-HD", "description": "Gamme complète de téléviseurs Roch LED et Smart TV disponibles en stock local à Lomé.", "image": "/assets/togo_catalog/tg-32.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-32.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "TV, Audio, IT & Télécoms", "category": "Téléviseurs & Supports TV", "subcategory": "TV LED & Smart TV HD / Full HD"}, {"id": "tg-33", "sku": "TG-33", "brand": "Roch", "title": "Cuisinières à Gaz avec Four Haute Qualité", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Cuisinières à gaz 4 feux avec grand four vitré haute qualité, finition blanche ou inox.", "image": "/assets/togo_catalog/tg-33.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-33.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-34", "sku": "TG-34", "brand": "Roch", "title": "Cuisinière et Fours à Gaz Roch (Inox / Noir)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CUISSON", "subcategory_id": "SUB-CUIS-GAZ", "description": "Cuisinière à gaz Roch avec four intégré et couvercle verre, robuste et économique.", "image": "/assets/togo_catalog/tg-34.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-34.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Cuisinières, Plaques & Fours", "subcategory": "Cuisinières & Plaques à Gaz"}, {"id": "tg-35", "sku": "TG-35", "brand": "Sharp", "title": "Micro-Onde Sharp Digital", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-MICRO-GRILL", "description": "Four à micro-ondes Sharp original haute durabilité, chauffe rapide et décongélation homogène.", "image": "/assets/togo_catalog/tg-35.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-35.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Micro-Ondes & Micro-Ondes Grill"}, {"id": "tg-36", "sku": "TG-36", "brand": "Roch", "title": "Congélateur Vertical Armoire Roch", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-VERT", "description": "Congélateur vertical armoire Roch grande capacité finition silver/inox.", "image": "/assets/togo_catalog/tg-36.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-36.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Verticaux (Armoires)"}, {"id": "tg-37", "sku": "TG-37", "brand": "Roch", "title": "Food Processor / Robot Mixeur Roch RFP-750", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-PEM-CUIS", "description": "Robot multifonction / hachoir inox Roch RFP-750 en promotion pour préparation culinaire rapide.", "image": "/assets/togo_catalog/tg-37.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-37.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Blenders, Mixeurs & Bouilloires"}, {"id": "tg-38", "sku": "TG-38", "brand": "Roch", "title": "Congélateur Couché Coffre Roch", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-HORIZ", "description": "Congélateur coffre horizontal Roch tropicalisé, disponible en plusieurs litrages à Lomé.", "image": "/assets/togo_catalog/tg-38.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-38.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Horizontaux (Coffres)"}, {"id": "tg-39", "sku": "TG-39", "brand": "Roch", "title": "Congélateurs Vitrés Commerciaux Roch RIR-670 / 538L", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-FROID-PRO", "subcategory_id": "SUB-CONGEL-VIT", "description": "Congélateur coffre vitré coulissant Roch RIR-670 (538L) pour glaciers, supérettes et alimentations.", "image": "/assets/togo_catalog/tg-39.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-39.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Froid Commercial & Vitrines Réfrigérées", "subcategory": "Congélateurs Vitrés Commerciaux"}, {"id": "tg-40", "sku": "TG-40", "brand": "Nasco", "title": "Bouilloire Électrique / Chauffe-Eau Nasco KE-1708", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-PEM-CUIS", "description": "Bouilloire électrique sans fil Nasco KE-1708 arrêt automatique, pratique au quotidien.", "image": "/assets/togo_catalog/tg-40.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-40.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Blenders, Mixeurs & Bouilloires"}, {"id": "tg-41", "sku": "TG-41", "brand": "Nasco", "title": "Réfrigérateurs Nasco & Hisense 2 Portes", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-2P", "description": "Réfrigérateurs 2 portes Nasco & Hisense finition grise moderne, disponibles à Lomé.", "image": "/assets/togo_catalog/tg-41.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-41.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs 1 & 2 Portes"}, {"id": "tg-42", "sku": "TG-42", "brand": "Roch", "title": "Grands Réfrigérateurs Multi-Portes Roch Side-by-Side", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-INV", "description": "Grand réfrigérateur américain multi-portes Roch finition verre noir, très grande capacité.", "image": "/assets/togo_catalog/tg-42.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-42.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs Inverter & Grande Capacité"}, {"id": "tg-43", "sku": "TG-43", "brand": "Roch", "title": "Système Audio Woofer Home Cinéma Roch", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-TECH", "category_id": "CAT-AUDIO", "subcategory_id": "SUB-AUDIO-SYS", "description": "Système audio Woofer Roch Bluetooth / USB / FM haute puissance pour maison et événements.", "image": "/assets/togo_catalog/tg-43.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-43.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "TV, Audio, IT & Télécoms", "category": "Audio, Smartphones & Chargeurs", "subcategory": "Enceintes Bluetooth & Woofers"}, {"id": "tg-44", "sku": "TG-44", "brand": "Sharp", "title": "Réfrigérateurs J-Tech Inverter Sharp", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-REFRIG", "subcategory_id": "SUB-REFRIG-INV", "description": "Réfrigérateurs Sharp J-Tech Inverter basse consommation, plusieurs capacités en stock.", "image": "/assets/togo_catalog/tg-44.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-44.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Réfrigérateurs Domestiques", "subcategory": "Réfrigérateurs Inverter & Grande Capacité"}, {"id": "tg-45", "sku": "TG-45", "brand": "EQUIPEMENTS EXPERT", "title": "Équipements d'Irrigation Agricole Mobile", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-AGRI", "category_id": "CAT-AGRI-EQ", "subcategory_id": "SUB-AGRI-IRRIG", "description": "Système d'irrigation agricole mobile sur roues avec canon d'arrosage pour exploitations et fermes.", "image": "/assets/togo_catalog/tg-45.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-45.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Agriculture, Agro-Industrie & Élevage", "category": "Tracteurs, Irrigation & Agro-Transformation", "subcategory": "Pompes Solaires & Motoculteurs"}, {"id": "tg-46", "sku": "TG-46", "brand": "Lovol", "title": "Tracteur Agricole Lovol Neuf", "price_fcfa": 25000000, "price_label": "25 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-AGRI", "category_id": "CAT-AGRI-EQ", "subcategory_id": "SUB-AGRI-IRRIG", "description": "Tracteur agricole Lovol haute puissance avec cabine confort, disponible sur commande et livraison Togo/Afrique.", "image": "/assets/togo_catalog/tg-46.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-46.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Agriculture, Agro-Industrie & Élevage", "category": "Tracteurs, Irrigation & Agro-Transformation", "subcategory": "Pompes Solaires & Motoculteurs"}, {"id": "tg-47", "sku": "TG-47", "brand": "EQUIPEMENTS EXPERT", "title": "Four Rotatif de Boulangerie Compact Inox", "price_fcfa": 9000000, "price_label": "9 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-BOUL", "subcategory_id": "SUB-BOUL-ROT", "description": "Four rotatif professionnel en inox pour boulangeries et pâtisseries, cuisson homogène haute cadence.", "image": "/assets/togo_catalog/tg-47.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-47.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Fours & Équipements de Boulangerie", "subcategory": "Fours Rotatifs de Boulangerie"}, {"id": "tg-48", "sku": "TG-48", "brand": "EQUIPEMENTS EXPERT", "title": "Four Rotatif de Boulangerie Haute Capacité", "price_fcfa": 13000000, "price_label": "13 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-BOUL", "subcategory_id": "SUB-BOUL-ROT", "description": "Four rotatif industriel grande capacité pour production intensive de pain et viennoiseries.", "image": "/assets/togo_catalog/tg-48.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-48.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Fours & Équipements de Boulangerie", "subcategory": "Fours Rotatifs de Boulangerie"}, {"id": "tg-49", "sku": "TG-49", "brand": "EQUIPEMENTS EXPERT", "title": "Four pour Boulangerie Turque (Expédition Incluse)", "price_fcfa": 13000000, "price_label": "13 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-BOUL", "subcategory_id": "SUB-BOUL-ROT", "description": "Four professionnel de boulangerie Turque neuf avec expédition et accompagnement à l'installation.", "image": "/assets/togo_catalog/tg-49.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-49.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Fours & Équipements de Boulangerie", "subcategory": "Fours Rotatifs de Boulangerie"}, {"id": "tg-50", "sku": "TG-50", "brand": "EQUIPEMENTS EXPERT", "title": "Four de Boulangerie Turque Inox Pro (Expédition Incluse)", "price_fcfa": 13000000, "price_label": "13 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-BOUL", "subcategory_id": "SUB-BOUL-ROT", "description": "Four de boulangerie Turque structure tout inox, rendement élevé, expédition incluse.", "image": "/assets/togo_catalog/tg-50.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-50.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Fours & Équipements de Boulangerie", "subcategory": "Fours Rotatifs de Boulangerie"}, {"id": "tg-51", "sku": "TG-51", "brand": "LG", "title": "TV Originales LG & Samsung UHD 4K AI ThinQ", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-TECH", "category_id": "CAT-TV", "subcategory_id": "SUB-TV-4K", "description": "Téléviseurs originaux LG UHD AI ThinQ et Samsung Smart TV 4K neufs scellés avec garantie.", "image": "/assets/togo_catalog/tg-51.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-51.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "TV, Audio, IT & Télécoms", "category": "Téléviseurs & Supports TV", "subcategory": "Smart TV Android / WebOS 4K UHD"}, {"id": "tg-52", "sku": "TG-52", "brand": "EQUIPEMENTS EXPERT", "title": "Ligne Complète Équipements de Production de Boulangerie", "price_fcfa": 25000000, "price_label": "25 000 000 FCFA", "division_id": "EQUIPMENT", "sector_id": "SEC-CHR", "category_id": "CAT-BOUL", "subcategory_id": "SUB-BOUL-ROT", "description": "Pack clé en main de boulangerie industrielle : pétrin, diviseuse, façonneuse, chambre de pousse et four rotatif.", "image": "/assets/togo_catalog/tg-52.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-52.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Hôtellerie, Restauration & Boulangerie (CHR)", "category": "Fours & Équipements de Boulangerie", "subcategory": "Fours Rotatifs de Boulangerie"}, {"id": "tg-53", "sku": "TG-53", "brand": "Sharp", "title": "Congélateur Couché Sharp CF 320 (280 L — Japan Technology)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-HORIZ", "description": "Congélateur coffre horizontal Sharp CF 320 capacité 280 litres, technologie japonaise, basse consommation.", "image": "/assets/togo_catalog/tg-53.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-53.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Horizontaux (Coffres)"}, {"id": "tg-54", "sku": "TG-54", "brand": "Sharp", "title": "Climatiseur Split Sharp (Prix Promotion)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CLIM", "subcategory_id": "SUB-CLIM-INV", "description": "Climatiseurs Split muraux Sharp originaux en promotion, refroidissement rapide et durable.", "image": "/assets/togo_catalog/tg-54.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-54.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Climatiseurs", "subcategory": "Climatiseurs Split Inverter (R32 / R410)"}, {"id": "tg-55", "sku": "TG-55", "brand": "Sharp", "title": "Machine à Laver Frontale Sharp Inox", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-LAV", "subcategory_id": "SUB-LAV-FRONT", "description": "Machine à laver automatique hublot frontal Sharp finition inox, programmes rapides et économiques.", "image": "/assets/togo_catalog/tg-55.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-55.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Machines à Laver", "subcategory": "Lave-Linge Frontaux & Inverter"}, {"id": "tg-56", "sku": "TG-56", "brand": "Roch", "title": "Brasseur d'Air de Plafond Roch (24\" / 36\" / 56\")", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-VENT", "subcategory_id": "SUB-VENT-MUR", "description": "Brasseurs d'air de plafond Roch disponibles en 24, 36 et 56 pouces pour maison, commerce et bureau.", "image": "/assets/togo_catalog/tg-56.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-56.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Ventilateurs & Humidificateurs", "subcategory": "Ventilateurs Muraux & Plafond"}, {"id": "tg-57", "sku": "TG-57", "brand": "Roch", "title": "Mixeurs / Blenders Roch avec Broyeur", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-PEM-CUIS", "description": "Blender mixeur électrique Roch 2-en-1 avec bol broyeur intégré pour épices, jus et smoothies.", "image": "/assets/togo_catalog/tg-57.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-57.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Blenders, Mixeurs & Bouilloires"}, {"id": "tg-58", "sku": "TG-58", "brand": "Roch", "title": "Climatiseur Split Mural Roch (Prix Promotion)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CLIM", "subcategory_id": "SUB-CLIM-FIX", "description": "Gamme de climatiseurs Split muraux Roch en promotion, tropicalisés pour climat ouest-africain.", "image": "/assets/togo_catalog/tg-58.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-58.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Climatiseurs", "subcategory": "Climatiseurs Split Fixes & Anti-Corrosion"}, {"id": "tg-59", "sku": "TG-59", "brand": "Roch", "title": "Micro-Onde Roch 20 L (Compact)", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-MICRO", "subcategory_id": "SUB-MICRO-GRILL", "description": "Four à micro-ondes Roch 20 litres pratique, fiable et économique, disponible à Lomé.", "image": "/assets/togo_catalog/tg-59.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-59.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Micro-Ondes & Petit Électroménager", "subcategory": "Micro-Ondes & Micro-Ondes Grill"}, {"id": "tg-60", "sku": "TG-60", "brand": "Roch", "title": "Congélateur Coffre Roch Compact", "price_fcfa": 0, "price_label": "Sur devis · WhatsApp", "division_id": "EQUIPMENT", "sector_id": "SEC-MAISON", "category_id": "CAT-CONGEL", "subcategory_id": "SUB-CONGEL-HORIZ", "description": "Congélateur coffre horizontal Roch robuste, excellente autonomie en cas de coupure de courant.", "image": "/assets/togo_catalog/tg-60.jpg?v=67", "fallback_image": "/assets/togo_catalog/tg-60.jpg?v=67", "country": "TG", "city": "Lomé, Togo", "vendor": "EQUIPEMENTS EXPERT (Togo)", "whatsapp": "22892366789", "stock_local": true, "division": "EQUIPMENT — Machines, Matériels, Équipements & Outils", "sector": "Maison, Électroménager & Confort", "category": "Congélateurs Domestiques", "subcategory": "Congélateurs Horizontaux (Coffres)"}];

  // R67: Preserve & classify ALL existing native products by country (ONLY those with valid photos — ZERO deletion, ZERO fake cloning!)
  let NATIVE_PRODUCTS = [];
  let __nativeBridgeLoaded = false;

  const COUNTRY_MATCHERS = [
    ['TG', /\btogo\b|lom[eé]|^tg$/i],
    ['SN', /s[eé]n[eé]gal|dakar|^sn$/i],
    ['ML', /\bmali\b|bamako|^ml$/i],
    ['BJ', /b[eé]nin|cotonou|porto-novo|^bj$/i],
    ['BF', /burkina|ouagadougou|bobo|^bf$/i],
    ['CI', /c[oô]te\s*d['’]?ivoire|abidjan|ivoire|^ci$/i],
    ['GM', /gambi[ea]|banjul|^gm$/i],
    ['GH', /\bghana\b|accra|kumasi|^gh$/i],
    ['NE', /\bniger\b(?!ia)|niamey|^ne$/i],
    ['GN', /guin[eé]e|conakry|^gn$/i],
    ['CM', /cameroun|cameroon|douala|yaound[eé]|^cm$/i],
    ['NG', /nigeria|lagos|abuja|^ng$/i]
  ];

  function detectCountryCode(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    for (let i = 0; i < COUNTRY_MATCHERS.length; i++) {
      if (COUNTRY_MATCHERS[i][1].test(s)) return COUNTRY_MATCHERS[i][0];
    }
    return '';
  }

  function classifyToTaxonomy(title, desc, rawCat) {
    const t = String((title || '') + ' ' + (desc || '') + ' ' + (rawCat || '')).toLowerCase();
    const pick = (divId, secId, catId, subId) => ({
      division_id: divId,
      sector_id: secId,
      category_id: catId,
      subcategory_id: subId,
      division: (TAXONOMY.divisions[divId] || {}).name || '',
      sector: (TAXONOMY.sectors[secId] || {}).name || '',
      category: (TAXONOMY.categories[catId] || {}).name || '',
      subcategory: (TAXONOMY.subcategories[subId] || {}).name || ''
    });
    if (/boulanger|rotatif|p[eé]trin|fa[cç]onneuse/.test(t)) return pick('EQUIPMENT','SEC-CHR','CAT-BOUL','SUB-BOUL-ROT');
    if (/vitrine.*r[eé]frig|r[eé]frig.*vitr/.test(t)) return pick('EQUIPMENT','SEC-CHR','CAT-FROID-PRO','SUB-REFRIG-VIT');
    if (/cong[eé]l.*vitr|vitr.*cong[eé]l/.test(t)) return pick('EQUIPMENT','SEC-CHR','CAT-FROID-PRO','SUB-CONGEL-VIT');
    if (/armoire.*clim|clim.*armoire|48\s*000/.test(t)) return pick('EQUIPMENT','SEC-CHR','CAT-CLIM-PRO','SUB-CLIM-ARM');
    if (/cong[eé]l|freezer/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-CONGEL', /debout|vertical|tiroir|armoire/.test(t) ? 'SUB-CONGEL-VERT' : 'SUB-CONGEL-HORIZ');
    if (/r[eé]frig|frigo|fridge/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-REFRIG', /inverter|side|multi/.test(t) ? 'SUB-REFRIG-INV' : (/combin/.test(t) ? 'SUB-REFRIG-COMB' : 'SUB-REFRIG-2P'));
    if (/clim|split|btu|air\s*cond/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-CLIM', /inverter/.test(t) ? 'SUB-CLIM-INV' : (/portable|mobile/.test(t) ? 'SUB-CLIM-PORT' : 'SUB-CLIM-FIX'));
    if (/ventil|brasseur|humidif|refroidisseur|fan/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-VENT', /recharg/.test(t) ? 'SUB-VENT-RECH' : (/plafond|mural|brasseur/.test(t) ? 'SUB-VENT-MUR' : (/humidif|refroid/.test(t) ? 'SUB-HUM-REFR' : 'SUB-VENT-PIED')));
    if (/laver|lave-linge|washing/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-LAV', /double\s*bac|semi/.test(t) ? 'SUB-LAV-SEMI' : (/s[eé]ch/.test(t) ? 'SUB-LAV-SECH' : 'SUB-LAV-FRONT'));
    if (/micro-?onde|microwave/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-MICRO','SUB-MICRO-GRILL');
    if (/cuisin|plaque.*[aà]\s*gaz|four|hotte|stove|gazini/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-CUISSON', /encastr|hotte/.test(t) ? 'SUB-CUIS-ENCAST' : (/four\s*[eé]lect/.test(t) ? 'SUB-CUIS-FOUR' : 'SUB-CUIS-GAZ'));
    if (/blender|mixeur|bouilloire|food\s*proc|hachoir|cafeti|fer\s*[aà]\s*repass|grille|petit.*[eé]lectro/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-MICRO','SUB-PEM-CUIS');
    if (/aspirateur|nettoyeur/.test(t)) return pick('EQUIPMENT','SEC-MAISON','CAT-ASPIR','SUB-ASPIR-BIDON');
    if (/\btv\b|t[eé]l[eé]vis|smart\s*tv|ecran|support\s*tv/.test(t)) return pick('EQUIPMENT','SEC-TECH','CAT-TV', /4k|uhd/.test(t) ? 'SUB-TV-4K' : (/support/.test(t) ? 'SUB-TV-ACC' : 'SUB-TV-HD'));
    if (/woofer|soundbar|enceinte|audio|hp|smartphone|iphone|tecno|chargeur|tablette|pc|ordinateur|imprimante/.test(t)) return pick('EQUIPMENT','SEC-TECH','CAT-AUDIO', /woofer|sound|enceinte|audio|boomer/.test(t) ? 'SUB-AUDIO-SYS' : 'SUB-MOB-ACC');
    if (/solaire|batterie|onduleur|panneau|groupe\s*[eé]lectrog|g[eé]n[eé]rateur|r[eé]gulateur|stabilisateur/.test(t)) return pick('EQUIPMENT','SEC-ENERG','CAT-ENERG', /groupe|g[eé]n[eé]rat/.test(t) ? 'SUB-ENERG-GRP' : (/r[eé]gulat|stabil/.test(t) ? 'SUB-ENERG-REG' : 'SUB-ENERG-BAT'));
    if (/tracteur|irrigat|agric|motocult|moulin|broyeur\s*agric|semoir|ferme/.test(t)) return pick('EQUIPMENT','SEC-AGRI','CAT-AGRI-EQ','SUB-AGRI-IRRIG');
    if (/h[oô]pit|m[eé]dic|[eé]chograph|lit\s*m[eé]dic|st[eé]ril|clinique|sant[eé]|tensio/.test(t)) return pick('EQUIPMENT','SEC-SANTE','CAT-MED-DIAG','SUB-MED-ECHO');
    if (/labo|microscop|centrifuge|analyseur|vaccin/.test(t)) return pick('EQUIPMENT','SEC-LABO','CAT-LAB-ANAL','SUB-LAB-MICRO');
    if (/b[eé]tonni|chantier|btp|compacteur|marteau|perceuse|outillage|groupe\s*soud|tron[cç]onn/.test(t)) return pick('EQUIPMENT','SEC-BTP','CAT-BTP-ENG','SUB-BTP-BETON');
    if (/compresseur|souder|atelier|machine-outil|industr|presse|tour/.test(t)) return pick('EQUIPMENT','SEC-INDUS','CAT-IND-MACH','SUB-IND-COMP');
    if (/forage|pompe\s*immerg|mine|concass/.test(t)) return pick('EQUIPMENT','SEC-MINES','CAT-MINES-EQ','SUB-MINES-FOR');
    if (/transpalette|chariot|garage|auto|moto|pneu|cric|voiture/.test(t)) return pick('EQUIPMENT','SEC-TRANS','CAT-TRANS-EQ','SUB-TRANS-CHAR');
    if (/cam[eé]ra|vid[eé]osurv|s[eé]curit|extincteur|alarme|epi|casque/.test(t)) return pick('EQUIPMENT','SEC-SECU','CAT-SECU-EQ','SUB-SECU-CCTV');
    if (/ciment|fer\s*[aà]\s*b[eé]ton|acier|t[oô]le|carreau|peinture|brique/.test(t)) return pick('MATERIALS','SEC-MAT-GROS','CAT-GROS-OEUV','SUB-MAT-CIM');
    if (/c[aâ]ble|plomberie|tuyau|sanitaire|robinet/.test(t)) return pick('MATERIALS','SEC-MAT-SEC','CAT-SEC-OEUV','SUB-MAT-PLOMB');
    if (/matelas|literie|oreiller|drap/.test(t)) return pick('MATERIALS','SEC-LITERIE','CAT-LITERIE','SUB-MAT-ORTHO');
    if (/bureau|fauteuil\s*bureau|chaise\s*bureau/.test(t)) return pick('MATERIALS','SEC-MOB-BUR','CAT-BUREAU','SUB-MOB-BUR');
    if (/salon|canap|fauteuil|chambre|table\s*[aà]\s*manger|armoire|meuble/.test(t)) return pick('MATERIALS','SEC-MOB-MAIS','CAT-SALON','SUB-MOB-SALON');
    return pick('EQUIPMENT','SEC-MAISON','CAT-MICRO','SUB-PEM-CUIS');
  }

  function normalizeNativeItem(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    const title = String(raw.title || raw.name || raw.nom || '').trim();
    if (!title || title.length < 2) return null;
    const img = String(raw.image || raw.img || raw.photo || raw.thumbnail || (Array.isArray(raw.images) ? raw.images[0] : '') || '').trim();
    // Only preserve products that actually have a real photo (not empty, not placeholder svg)
    if (!img || /^data:image\/svg/i.test(img) || /placeholder|no-image/i.test(img)) return null;
    let cCode = detectCountryCode(raw.country || raw.country_code || raw.pays || raw.city || raw.location || raw.badge || '');
    if (!cCode) cCode = 'INTL';
    const cInfo = COUNTRIES.find(c => c.code === cCode) || { code: cCode, name: cCode, city: cCode, currency: 'FCFA' };
    const priceNum = Number(String(raw.price_fcfa || raw.price || raw.prix || '').replace(/[^\d]/g, '')) || 0;
    const priceLabel = raw.price_label || (priceNum > 0 ? priceNum.toLocaleString('fr-FR') + ' ' + (raw.currency || cInfo.currency || 'FCFA') : 'Sur devis');
    const tax = classifyToTaxonomy(title, raw.description || raw.desc || '', raw.category || raw.sector || '');
    return Object.assign({
      id: String(raw.id || ('nat-' + cCode.toLowerCase() + '-' + idx)),
      sku: String(raw.sku || ('NAT-' + cCode + '-' + idx)),
      brand: String(raw.brand || raw.marque || inferBrand({ title })).trim(),
      title: title,
      price_fcfa: priceNum,
      price_label: priceLabel,
      description: String(raw.description || raw.desc || '').trim(),
      image: img,
      fallback_image: img,
      country: cCode,
      city: String(raw.city || (cInfo.city + ', ' + cInfo.name)),
      vendor: String(raw.vendor || raw.supplier || raw.seller || ('Fournisseur Vérifié (' + cInfo.name + ')')),
      whatsapp: String(raw.whatsapp || (cCode === 'TG' ? '22892366789' : (cCode === 'ML' ? '22370077581' : '22892366789'))),
      stock_local: (raw.stock_local === false || /import|commande|order|intl|sur\s*commande/i.test(String(raw.availability || raw.mode || raw.stock_type || raw.type || raw.badge || ''))) ? false : true,
      availability: (raw.stock_local === false || /import|commande|order|intl|sur\s*commande/i.test(String(raw.availability || raw.mode || raw.stock_type || raw.type || raw.badge || ''))) ? 'import' : 'local',
      is_native: true
    }, tax);
  }

  function mergeNativeList(arr) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    const existingKeys = new Set(NATIVE_PRODUCTS.map(p => (p.country + '|' + p.title.toLowerCase().slice(0, 42))));
    let added = 0;
    arr.forEach((raw, i) => {
      const item = normalizeNativeItem(raw, NATIVE_PRODUCTS.length + i + 1);
      if (!item) return;
      const key = item.country + '|' + item.title.toLowerCase().slice(0, 42);
      if (existingKeys.has(key)) return;
      existingKeys.add(key);
      NATIVE_PRODUCTS.push(item);
      added++;
    });
    return added;
  }

  function collectLiveNativeProducts() {
    let added = 0;
    // 1. Global arrays if exposed by the native app
    ['PRODUCTS', 'CATALOG_PRODUCTS', 'EQM_PRODUCTS', 'ALL_PRODUCTS', '__EQUIPMALL_PRODUCTS__'].forEach(k => {
      try { if (Array.isArray(window[k])) added += mergeNativeList(window[k]); } catch (_) {}
    });
    // 2. Admin published products
    try {
      const adm = JSON.parse(localStorage.getItem('eqm_admin_products_v48') || '[]');
      if (Array.isArray(adm)) added += mergeNativeList(adm);
    } catch (_) {}
    // 3. Live DOM native product cards (outside #eqm-regional-hub) that have a real loaded photo
    try {
      const cards = document.querySelectorAll('.eqm-home-products > *, .product-card, [data-product-id]');
      const domItems = [];
      cards.forEach((card, idx) => {
        if (card.closest('#eqm-regional-hub') || card.closest('#eqm-r63-modal')) return;
        const imgEl = card.querySelector('img');
        if (!imgEl || !imgEl.src || /^data:image\/svg/i.test(imgEl.src)) return;
        if (imgEl.complete && imgEl.naturalWidth === 0) return;
        const text = (card.innerText || '').trim();
        if (text.length < 4) return;
        const lines = text.split('\n').map(s => s.trim()).filter(Boolean);
        let badgeCountry = '';
        let title = '';
        let priceStr = '';
        lines.forEach(ln => {
          if (!badgeCountry && detectCountryCode(ln)) badgeCountry = ln;
          else if (!priceStr && /\d[\d\s.,]{2,}\s*(xof|fcfa|cfa|ghs|ngn|gmd|gnf|\$|€)/i.test(ln)) priceStr = ln;
          else if (!title && ln.length >= 4 && !/local|import|stock|commander|panier/i.test(ln)) title = ln;
        });
        if (title && badgeCountry) {
          domItems.push({
            id: card.getAttribute('data-product-id') || ('dom-' + idx),
            title: title,
            price_label: priceStr || 'Sur devis',
            price_fcfa: Number((priceStr || '').replace(/[^\d]/g, '')) || 0,
            country: badgeCountry,
            image: imgEl.src
          });
        }
      });
      added += mergeNativeList(domItems);
    } catch (_) {}
    return added;
  }

  function loadNativeCatalogBridge() {
    if (__nativeBridgeLoaded) return;
    __nativeBridgeLoaded = true;
    fetch('/assets/native-catalog-bridge.json?v=68', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        const added = mergeNativeList(Array.isArray(data) ? data : (data && data.products ? data.products : []));
        if (added > 0) {
          try { renderHub(false); } catch (_) {}
        }
      })
      .catch(() => {});
  }

  function getCountryProducts(code) {
    const seen = new Set();
    const out = [];
    const pushUnique = (p) => {
      const key = (p.country || 'INTL') + '|' + String(p.title || p.id || '').toLowerCase().trim().slice(0, 48);
      if (seen.has(key)) return;
      seen.add(key);
      out.push(p);
    };
    const INTL_MULTI_SECTORS = PAN_APPLIANCES.filter(p => p.id && p.id.startsWith('pan-sec-'));
    if (code === 'ALL') {
      TG_PRODUCTS.forEach(pushUnique);
      SN_PRODUCTS.forEach(pushUnique);
      ML_PRODUCTS.forEach(pushUnique);
      NATIVE_PRODUCTS.forEach(pushUnique);
      INTL_MULTI_SECTORS.forEach(p => pushUnique(Object.assign({}, p, { country: 'INTL', city: 'Livraison Internationale' })));
      return out;
    }
    if (code === 'TG') TG_PRODUCTS.forEach(pushUnique);
    else if (code === 'SN') SN_PRODUCTS.forEach(pushUnique);
    else if (code === 'ML') ML_PRODUCTS.forEach(pushUnique);
    // Add all real preserved native products belonging to this specific country + native international import-on-order products
    NATIVE_PRODUCTS.filter(p => p.country === code || p.country === 'INTL').forEach(pushUnique);
    return out;
  }

  function parseNumericPrice(p) {
    if (typeof p.price === 'number' && p.price > 0) return p.price;
    const m = String(p.price_label || '').replace(/\s+/g, '').match(/(\d{4,})/);
    return m ? parseInt(m[1], 10) : 999999999;
  }

  function inferBrand(p) {
    if (p.brand && p.brand.trim()) return p.brand.trim();
    const t = String(p.title || '').toLowerCase();
    if (/\blg\b/.test(t)) return 'LG';
    if (/sharp/.test(t)) return 'Sharp';
    if (/samsung/.test(t)) return 'Samsung';
    if (/hyundai/.test(t)) return 'Hyundai';
    if (/tecno/.test(t)) return 'Tecno';
    if (/iphone|apple|macbook|ipad/.test(t)) return 'Apple';
    if (/roch/.test(t)) return 'Roch';
    if (/binatone/.test(t)) return 'Binatone';
    if (/nexon/.test(t)) return 'Nexon';
    if (/symphony/.test(t)) return 'Symphony';
    if (/n[eé]on/.test(t)) return 'Néon';
    if (/elcon/.test(t)) return 'Elcon';
    if (/nasco/.test(t)) return 'Nasco';
    if (/hisense/.test(t)) return 'Hisense';
    if (/lovol/.test(t)) return 'Lovol';
    if (/hexa/.test(t)) return 'Hexa';
    if (/nakuwat/.test(t)) return 'Nakuwat';
    return 'EQUIPMALL';
  }

  function buildCommercialDesc(p) {
    const base = String(p.description || '').replace(/\.\.\.+$/, '').trim();
    if (base.length >= 45) return base;
    const brand = inferBrand(p);
    return `${p.title} (${brand}) — ${p.subcategory || p.category}. Équipement certifié, contrôle qualité inclus, disponible en stock local avec garantie constructeur et livraison rapide.`;
  }

  function makeStudioFallbackSVG(title, sub) {
    const t = String(title || 'Équipement EQUIPMALL').toLowerCase();
    let label = 'ÉQUIPEMENT PRO', color = '#4F46E5', icon = 'M12 6v12M6 12h12';
    if (/frigo|réfrig|refrig/.test(t)) { label = 'RÉFRIGÉRATEUR'; color = '#0284C7'; icon = 'M7 4h10v16H7zM7 11h10M10 7v2M10 14v3'; }
    else if (/congél|congel|freezer/.test(t)) { label = 'CONGÉLATEUR'; color = '#0369A1'; icon = 'M5 8h14v10H5zM5 11h14M10 9.5h4'; }
    else if (/clim|split|ac /.test(t)) { label = 'CLIMATISEUR'; color = '#0EA5E9'; icon = 'M4 7h16v6H4zM7 16l-1 3M12 16v3M17 16l1 3'; }
    else if (/laver|wash/.test(t)) { label = 'MACHINE À LAVER'; color = '#4F46E5'; icon = 'M6 4h12v16H6zM12 13a4 4 0 1 0 0-0.01'; }
    else if (/cuisin|four|gaz|micro|cook|blender|bouill/.test(t)) { label = 'CUISINE & FOUR'; color = '#EA580C'; icon = 'M6 5h12v14H6zM6 9h12M9 13h6v4H9z'; }
    else if (/tv|télé|tele|audio|woofer|boomer|iphone|tecno|samsung/.test(t)) { label = 'TV · AUDIO · TECH'; color = '#0F172A'; icon = 'M4 6h16v10H4zM9 19h6M12 16v3'; }
    else if (/ventil|humidif|fan|cooler/.test(t)) { label = 'VENTILATION'; color = '#0D9488'; icon = 'M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M12 18v3'; }
    else if (/solaire|batt|groupe|électrog/.test(t)) { label = 'ÉNERGIE & SOLAIRE'; color = '#D97706'; icon = 'M13 3L4 14h7l-1 7 9-11h-7z'; }
    else if (/hôpit|hopit|médic|medic|écho|echo|stéril|labo|microscop/.test(t)) { label = 'SANTÉ & LABO'; color = '#059669'; icon = 'M12 5v14M5 12h14'; }
    const shortTitle = String(title || '').replace(/[<>&"']/g, '').slice(0, 34);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#F1F5F9"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="240" r="96" fill="${color}" fill-opacity="0.09"/><g fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(348,188) scale(4.3)"><path d="${icon}"/></g><text x="400" y="405" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" font-weight="800" letter-spacing="2.5" fill="${color}">${label}</text><text x="400" y="452" text-anchor="middle" font-family="system-ui,sans-serif" font-size="25" font-weight="700" fill="#0F172A">${shortTitle}</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  // R66: Unified 2-Strip Official Logos (1. Partenaires, Institutions & Paiements | 2. Marques Officielles)
  // Large, crisp sizing for effortless mobile & desktop readability
  const PARTNER_ALL_LOGOS = [
    // Institutions internationales & banques de développement
    { label: 'World Bank Group', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/World_Bank_Group_logo.svg', color: '#002244', h: 38, mw: 180 },
    { label: 'Afreximbank', img: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Afreximbank_Logo_RGB.jpg', color: '#006837', h: 42, mw: 170 },
    { label: 'BAD · AfDB', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Afrikanische_Entwicklungsbank.svg', color: '#007A3D', h: 40, mw: 160 },
    { label: 'BOAD', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo-West-African-Development-Bank.svg', color: '#003399', h: 40, mw: 160 },
    { label: 'EXIM Bank', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/EXIM_Bank_Logo.svg', color: '#0B3D91', h: 38, mw: 160 },
    // Opérateurs Mobile Money (Afrique de l'Ouest & Centrale)
    { label: 'Wave', img: 'https://play-lh.googleusercontent.com/Ww3DM3gzdtQM-NW_fvF_T3Qx9b3ibO_xS6me6N1zr3kV3nwqtkLNiTZ9mPuNU76mFYIxapl2jF5sJRaTQy_GbQ', color: '#1DC4FF', h: 34, mw: 44, showName: true },
    { label: 'Orange Money', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_logo.svg', color: '#FF7900', h: 34, mw: 44, showName: true },
    { label: 'MTN MoMo', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/MTN_Logo.svg', color: '#CA8A04', h: 34, mw: 56, showName: true },
    { label: 'Moov Money', img: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Moov_Money_Flooz.png', color: '#0055A4', h: 34, mw: 52, showName: true },
    { label: 'Mixx by Yas', img: 'https://play-lh.googleusercontent.com/OPMkOUH2zRXVuyDwVxgf6WMK5TPQ12c8GdUX9TkmVt7_PIej2uKfxmQnpr4YnzMfhD0Jm91Gin43zYPVm0T_6Q=w240-h480-rw', color: '#0EA5E9', h: 34, mw: 44, showName: true },
    { label: 'Yas', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yas_Tanzania.svg', color: '#0284C7', h: 34, mw: 96 },
    { label: 'Airtel Money', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Airtel_logo.svg', color: '#E11D48', h: 34, mw: 56, showName: true },
    // Transferts internationaux & Cartes bancaires
    { label: 'PayPal', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/PayPal.svg', color: '#003087', h: 32, mw: 140 },
    { label: 'Western Union', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Western_Union_current_logo.svg', color: '#B45309', h: 34, mw: 165 },
    { label: 'MoneyGram', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/MoneyGram_Logo.svg', color: '#EA580C', h: 32, mw: 155 },
    { label: 'Ria Money Transfer', img: 'https://thumb.wikimedia.org/wikipedia/en/thumb/9/9b/Ria_Money_Transfer_logo.svg/330px-Ria_Money_Transfer_logo.svg.png', color: '#FF6100', h: 34, mw: 130 },
    { label: 'Visa', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Visa_Inc._logo.svg', color: '#1A1F71', h: 30, mw: 115 },
    { label: 'Mastercard', img: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg', color: '#EB001B', h: 34, mw: 80 },
    { label: 'SikaCash', img: '', color: '#059669' },
    { label: 'Wari', img: '', color: '#16A34A' }
  ];

  const BRAND_LOGOS = [
    { key: 'Apple', label: 'APPLE', img: '/assets/partners/apple-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Binatone', label: 'BINATONE', img: '/assets/partners/binatone-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Bmw', label: 'BMW', img: '/assets/partners/bmw-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Bosch', label: 'BOSCH', img: '/assets/partners/bosch-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Caterpillar', label: 'CATERPILLAR', img: '/assets/partners/caterpillar-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Cisco', label: 'CISCO', img: '/assets/partners/cisco-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Corinox', label: 'CORINOX', img: '/assets/partners/corinox-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Cummins', label: 'CUMMINS', img: '/assets/partners/cummins-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Dell', label: 'DELL', img: '/assets/partners/dell-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Dewalt', label: 'DEWALT', img: '/assets/partners/dewalt-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Efsane', label: 'EFSANE', img: '/assets/partners/efsane-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Hisense', label: 'HISENSE', img: '/assets/partners/hisense-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Hp', label: 'HP', img: '/assets/partners/hp-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Hyundai', label: 'HYUNDAI', img: '/assets/partners/hyundai-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Idea Generator', label: 'IDEA GENERATOR', img: '/assets/partners/idea-generator-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Infinix', label: 'INFINIX', img: '/assets/partners/infinix-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Itel', label: 'ITEL', img: '/assets/partners/itel-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Jinkosolar', label: 'JINKOSOLAR', img: '/assets/partners/jinkosolar-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Kohler', label: 'KOHLER', img: '/assets/partners/kohler-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Kolleksan', label: 'KOLLEKSAN', img: '/assets/partners/kolleksan-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Komatsu', label: 'KOMATSU', img: '/assets/partners/komatsu-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Lenovo', label: 'LENOVO', img: '/assets/partners/lenovo-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Lg', label: 'LG', img: '/assets/partners/lg-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Lovol', label: 'LOVOL', img: '/assets/partners/lovol-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Mahindra', label: 'MAHINDRA', img: '/assets/partners/mahindra-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Makita', label: 'MAKITA', img: '/assets/partners/makita-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Massey Ferguson', label: 'MASSEY FERGUSON', img: '/assets/partners/massey-ferguson-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Memak', label: 'MEMAK', img: '/assets/partners/memak-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Mikrotik', label: 'MIKROTIK', img: '/assets/partners/mikrotik-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Oppo', label: 'OPPO', img: '/assets/partners/oppo-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Osimo', label: 'OSIMO', img: '/assets/partners/osimo-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Pimak', label: 'PIMAK', img: '/assets/partners/pimak-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Roch', label: 'ROCH', img: '/assets/partners/roch-official.webp?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Samsung', label: 'SAMSUNG', img: '/assets/partners/samsung-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Sany', label: 'SANY', img: '/assets/partners/sany-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Schneider Electric', label: 'SCHNEIDER ELECTRIC', img: '/assets/partners/schneider-electric-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Semixglobal', label: 'SEMIXGLOBAL', img: '/assets/partners/semixglobal-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Sharp', label: 'SHARP', img: '/assets/partners/sharp-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Sinotruk', label: 'SINOTRUK', img: '/assets/partners/sinotruk-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Tcl', label: 'TCL', img: '/assets/partners/tcl-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Tecno', label: 'TECNO', img: '/assets/partners/tecno-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Victron Energy', label: 'VICTRON ENERGY', img: '/assets/partners/victron-energy-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Xcmg', label: 'XCMG', img: '/assets/partners/xcmg-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Xiaomi', label: 'XIAOMI', img: '/assets/partners/xiaomi-official.svg?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Yuzuak', label: 'YUZUAK', img: '/assets/partners/yuzuak-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
    { key: 'Zte', label: 'ZTE', img: '/assets/partners/zte-official.png?v=79', color: '#0F172A', h: 32, mw: 145 },
  ];

  function renderLogoContent(item) {
    const h = item.h || 34;
    const mw = item.mw || 150;
    if (item.img) {
      const nameHtml = item.showName
        ? `<span style="font-size:14px;font-weight:800;color:#1E293B;white-space:nowrap;">${item.label}</span>`
        : '';
      return `<img src="${item.img}" alt="${item.label}" loading="lazy" style="height:${h}px;max-width:${mw}px;width:auto;object-fit:contain;display:block;border-radius:6px;${item.scale ? `transform:scale(${item.scale});` : ''}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" /><span style="display:none;font-weight:800;font-size:15px;color:${item.color};white-space:nowrap;">${item.label}</span>${nameHtml}`;
    }
    return `<span style="font-weight:900;font-size:16px;letter-spacing:.05em;color:${item.color};white-space:nowrap;">${item.label}</span>`;
  }

  const NEEDS_SHORTCUTS = [
    { id: 'ALL', label: 'Tout voir' },
    { id: 'FROID', label: '❄️ Froid & Congélateurs', match: p => /congél|frigo|réfrig|froid|vitrine/i.test(p.title + ' ' + p.category) },
    { id: 'CLIM', label: '💨 Climatisation', match: p => /clim|split|ventil|humidif|refroid/i.test(p.title + ' ' + p.category) },
    { id: 'CUISINE', label: '🔥 Cuisine & Fours', match: p => /cuisin|four|gaz|micro|blender|bouill|mixeur|cuisine/i.test(p.title + ' ' + p.category) },
    { id: 'TV', label: '📺 TV, Audio & Tech', match: p => /tv|télé|audio|woofer|boomer|iphone|samsung|tecno|support tv/i.test(p.title + ' ' + p.category) },
    { id: 'CHR', label: '🥖 Boulangerie & Pro', match: p => p.sector_id === 'SEC-CHR' || /boulanger|rotatif|vitrine|armoire/i.test(p.title) },
    { id: 'SANTE', label: '🏥 Santé & Labo', match: p => p.sector_id === 'SEC-SANTE' || p.sector_id === 'SEC-LABO' },
    { id: 'ENERGIE', label: '⚡ Énergie & Solaire', match: p => p.sector_id === 'SEC-ENERGIE' }
  ];

  function injectCSS() {
    if (document.getElementById('eqm-r63-reg-css')) return;
    const st = document.createElement('style');
    st.id = 'eqm-r63-reg-css';
    st.textContent = `
      html, body { overflow-x: clip !important; touch-action: manipulation pinch-zoom; }
      .eqm-r63-brands-wrap, #eqm-r70-footer-partners { contain: layout paint; }
      .eqm-r63-marquee { will-change: transform; }
      @media (max-width: 768px) {
        .eqm-r63-grid:not(.eqm-grid-vertical) {
          display: flex !important;
          flex-wrap: nowrap !important;
          overflow-x: auto !important;
          gap: 12px !important;
          padding-bottom: 8px;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }
        .eqm-r63-grid:not(.eqm-grid-vertical) .eqm-r63-card {
          flex: 0 0 235px !important;
          min-width: 235px !important;
          scroll-snap-align: start;
        }
      }
      .eqm-pd-photo { position: relative; cursor: zoom-in; }
      .eqm-pd-zoom-hint {
        position: absolute; bottom: 8px; right: 8px; background: rgba(15,23,42,.78);
        color: #fff; font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px;
        pointer-events: none;
      }
      .eqm-zoom-bg {
        position: fixed; inset: 0; z-index: 100005; background: rgba(2,6,23,.94);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
      }
      .eqm-zoom-bar {
        position: fixed; top: 12px; left: 12px; right: 12px; z-index: 100006;
        display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
      }
      .eqm-zoom-controls { display: flex; gap: 6px; align-items: center; }
      .eqm-zoom-btn {
        background: rgba(255,255,255,.16); color: #fff; border: 1px solid rgba(255,255,255,.28);
        padding: 7px 12px; border-radius: 999px; font-size: 13px; font-weight: 800; cursor: pointer;
      }
      .eqm-zoom-stage {
        width: 100%; height: 100%; overflow: auto; display: flex; align-items: center; justify-content: center;
        padding: 64px 16px 24px; box-sizing: border-box; touch-action: pinch-zoom pan-x pan-y;
      }
      .eqm-zoom-stage img {
        max-width: 92vw; max-height: 82vh; object-fit: contain; background: #fff; border-radius: 12px;
        transition: transform .18s ease; transform-origin: center center; cursor: zoom-in;
      }
      .eqm-home-divisions, [data-eqm-r59-hidden="1"], #eqm-r54-fab, #eqm-multiadmin-r48 { display: none !important; }
      #eqm-r70-footer-partners {
        max-width: 1280px; margin: 44px auto 24px; padding: 24px 20px 26px;
        background: linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%);
        border: 1px solid #E2E8F0; border-radius: 18px;
        box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04);
        overflow: hidden; box-sizing: border-box;
      }
      #eqm-r70-footer-partners .eqm-r70-fp-head {
        display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between;
        gap: 8px; margin-bottom: 14px;
      }
      #eqm-r70-footer-partners .eqm-r70-fp-title {
        font-size: 13px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase;
        color: #4F46E5; margin: 0;
      }
      #eqm-r70-footer-partners .eqm-r70-fp-sub {
        font-size: 12.5px; color: #64748B; font-weight: 500;
      }
      .eqm-r71-calc {
        margin: 12px 0; padding: 14px; border-radius: 14px;
        background: #F8FAFC; border: 1px solid #E2E8F0;
      }
      .eqm-r71-calc-title {
        font-size: 12.5px; font-weight: 800; color: #0F172A; text-transform: uppercase;
        letter-spacing: .04em; margin: 0 0 10px; display: flex; align-items: center; gap: 6px;
      }
      .eqm-r71-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
      @media (max-width: 560px) { .eqm-r71-row { grid-template-columns: 1fr; } }
      .eqm-r71-field label { display: block; font-size: 11px; font-weight: 700; color: #475569; margin-bottom: 3px; }
      .eqm-r71-field select, .eqm-r71-field input {
        width: 100%; padding: 8px 10px; border: 1px solid #CBD5E1; border-radius: 9px;
        font-size: 12.5px; background: #fff; color: #0F172A; box-sizing: border-box;
      }
      .eqm-r71-paybox { display: flex; flex-direction: column; gap: 6px; margin: 8px 0; }
      .eqm-r71-payopt {
        display: flex; align-items: flex-start; gap: 8px; padding: 9px 10px;
        border: 1.5px solid #CBD5E1; border-radius: 10px; background: #fff; cursor: pointer;
        font-size: 12px; color: #0F172A; transition: border-color .15s, background .15s;
      }
      .eqm-r71-payopt.active { border-color: #4F46E5; background: #EEF2FF; }
      .eqm-r71-payopt.disabled { opacity: .55; cursor: not-allowed; background: #F1F5F9; border-style: dashed; }
      .eqm-r71-opts { display: flex; flex-direction: column; gap: 5px; margin: 8px 0; font-size: 12px; color: #334155; }
      .eqm-r71-opts label { display: flex; align-items: center; gap: 7px; cursor: pointer; }
      .eqm-r71-summary {
        margin-top: 8px; padding: 10px 12px; border-radius: 10px;
        background: #0F172A; color: #F8FAFC; font-size: 12px;
      }
      .eqm-r71-sumline { display: flex; justify-content: space-between; margin-bottom: 4px; color: #CBD5E1; }
      .eqm-r71-sumtot {
        display: flex; justify-content: space-between; padding-top: 6px; margin-top: 4px;
        border-top: 1px solid rgba(255,255,255,.15); font-size: 14px; font-weight: 800; color: #fff;
      }
      .eqm-r71-alert {
        font-size: 11.5px; padding: 7px 10px; border-radius: 8px; margin-bottom: 8px; line-height: 1.4;
      }
      .eqm-r71-alert-ok { background: #ECFDF5; color: #065F46; border: 1px solid #A7F3D0; }
      .eqm-r71-alert-warn { background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A; }
      .eqm-r71-alert-info { background: #EEF2FF; color: #3730A3; border: 1px solid #C7D2FE; }
      .eqm-r71-btn-loi {
        width: 100%; margin-top: 8px; padding: 10px 14px; border-radius: 10px;
        border: 1.5px solid #4F46E5; background: #fff; color: #4F46E5;
        font-size: 12.5px; font-weight: 800; cursor: pointer;
      }
      .eqm-r71-btn-loi:hover { background: #EEF2FF; }
      .eqm-loi-bg {
        position: fixed; inset: 0; z-index: 100001; background: rgba(15,23,42,.72);
        display: flex; align-items: center; justify-content: center; padding: 14px; overflow-y: auto;
      }
      .eqm-loi-modal {
        background: #fff; border-radius: 18px; max-width: 680px; width: 100%;
        max-height: 92vh; overflow-y: auto; padding: 18px; box-shadow: 0 24px 60px rgba(0,0,0,.35);
      }
      .eqm-loi-sig {
        width: 100%; height: 120px; border: 1.5px dashed #94A3B8; border-radius: 10px;
        background: #F8FAFC; touch-action: none; cursor: crosshair; display: block;
      }
      #eqm-regional-hub {
        display: block !important; width: 100% !important; max-width: 1240px !important;
        grid-column: 1 / -1 !important; flex: 0 0 100% !important;
        margin: 14px auto 24px !important; padding: 20px 16px;
        background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px;
        box-shadow: 0 4px 20px rgba(15,23,42,.04);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
        color: #0F172A; box-sizing: border-box;
      }
      #eqm-regional-hub * { box-sizing: border-box; }
      .eqm-r63-head {
        display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
        gap: 10px; margin-bottom: 16px;
      }
      .eqm-r63-eyebrow {
        font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
        color: #4F46E5; margin-bottom: 3px;
      }
      .eqm-r63-title {
        margin: 0; font-size: 21px; font-weight: 800; color: #0F172A; letter-spacing: -.02em; line-height: 1.25;
      }
      .eqm-r63-sub {
        margin-top: 4px; font-size: 13px; color: #64748B; line-height: 1.45; max-width: 720px;
      }
      .eqm-r63-badge {
        display: inline-flex; align-items: center; gap: 6px;
        background: #F8FAFC; color: #0F172A; border: 1px solid #E2E8F0;
        padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap;
      }
      .eqm-r63-badge-dot { width: 7px; height: 7px; border-radius: 50%; background: #10B981; }

      /* Unified 2-Strip Official Logos Marquee (R66 — Large & Readable) */
      #eqm-partners-marquee, [data-eqm-legacy-partners-hidden="1"] { display: none !important; }
      .eqm-r63-brands-wrap {
        margin-bottom: 18px; padding: 14px 0 12px;
        border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0;
        overflow: hidden; position: relative;
      }
      .eqm-r63-brands-label {
        font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase;
        color: #4F46E5; margin-bottom: 10px; display: flex; align-items: center; gap: 6px;
      }
      .eqm-r63-marquee {
        display: flex; align-items: center; gap: 14px; width: max-content;
        animation: eqm-brand-scroll 30s linear infinite;
        padding: 2px 0;
      }
      .eqm-r63-marquee-partners {
        animation: eqm-brand-scroll 48s linear infinite;
      }
      .eqm-r63-brands-wrap:hover .eqm-r63-marquee { animation-play-state: paused; }
      @keyframes eqm-brand-scroll {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      .eqm-r63-brand-btn {
        flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
        min-height: 58px; min-width: 112px;
        background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 14px;
        padding: 10px 20px; cursor: pointer; transition: all .16s ease;
        box-shadow: 0 2px 6px rgba(15,23,42,.04);
      }
      .eqm-r63-brand-btn:hover { border-color: #4F46E5; transform: translateY(-1px); box-shadow: 0 6px 14px rgba(79,70,229,.12); }
      .eqm-r63-brand-btn.active { border-color: #4F46E5; background: #EEF2FF; box-shadow: 0 0 0 2px rgba(79,70,229,.22); }

      /* 4 Divisions Cards */
      .eqm-r63-divs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;
      }
      .eqm-r63-div-card {
        text-align: left; background: #F8FAFC; border: 1.5px solid #E2E8F0; border-radius: 14px;
        padding: 13px 14px; cursor: pointer; transition: all .16s ease;
        display: flex; flex-direction: column; gap: 6px; min-width: 0;
      }
      .eqm-r63-div-card:hover { border-color: #A5B4FC; background: #FFFFFF; }
      .eqm-r63-div-card.active {
        background: #FFFFFF; border-color: #4F46E5;
        box-shadow: 0 6px 16px rgba(79,70,229,.10);
      }
      .eqm-r63-div-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .eqm-r63-div-ico {
        width: 34px; height: 34px; border-radius: 10px;
        background: #EEF2FF; color: #4F46E5; display: inline-flex; align-items: center; justify-content: center;
      }
      .eqm-r63-div-card.active .eqm-r63-div-ico { background: #4F46E5; color: #FFFFFF; }
      .eqm-r63-div-name { font-size: 13.5px; font-weight: 700; color: #0F172A; line-height: 1.25; }
      .eqm-r63-div-meta { font-size: 11.5px; font-weight: 600; color: #64748B; }
      .eqm-r63-div-card.active .eqm-r63-div-meta { color: #4F46E5; }

      /* Sectors Box */
      .eqm-r63-sec-box {
        background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px;
        padding: 11px 12px; margin-bottom: 12px;
      }
      .eqm-r63-sec-label {
        font-size: 11px; font-weight: 700; color: #64748B; text-transform: uppercase;
        letter-spacing: .05em; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;
      }
      .eqm-r63-pills { display: flex; flex-wrap: wrap; gap: 7px; }
      .eqm-r63-pill {
        background: #FFFFFF; color: #334155; border: 1px solid #CBD5E1; border-radius: 999px;
        padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer;
        transition: all .14s ease; white-space: nowrap;
      }
      .eqm-r63-pill:hover { border-color: #4F46E5; color: #4F46E5; }
      .eqm-r63-pill.active { background: #0F172A; color: #FFFFFF; border-color: #0F172A; }

      /* Quick Needs & Countries */
      .eqm-r63-strip {
        display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none;
        padding-bottom: 4px; margin-bottom: 10px;
      }
      .eqm-r63-strip::-webkit-scrollbar { display: none; }
      .eqm-r63-chip {
        flex: 0 0 auto; background: #FFFFFF; color: #334155; border: 1px solid #E2E8F0;
        border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600;
        cursor: pointer; transition: all .14s ease; white-space: nowrap;
      }
      .eqm-r63-chip:hover { border-color: #94A3B8; }
      .eqm-r63-chip.active { background: #4F46E5; color: #FFFFFF; border-color: #4F46E5; }
      .eqm-r63-chip.need.active { background: #0F172A; color: #FFFFFF; border-color: #0F172A; }

      /* Filters + Sort Bar */
      .eqm-r63-filters {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-bottom: 16px;
      }
      .eqm-r63-field label {
        display: block; font-size: 11px; font-weight: 700; color: #64748B; margin-bottom: 4px;
      }
      .eqm-r63-sel, .eqm-r63-inp {
        width: 100%; padding: 8px 10px; border: 1px solid #CBD5E1; border-radius: 10px;
        font-size: 12.5px; color: #0F172A; background: #FFFFFF; outline: none;
      }
      .eqm-r63-sel:focus, .eqm-r63-inp:focus { border-color: #4F46E5; box-shadow: 0 0 0 3px rgba(79,70,229,.1); }

      /* Uniform Premium Product Cards */
      .eqm-r63-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(235px, 1fr)); gap: 14px;
      }
      .eqm-r63-card {
        background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; overflow: hidden;
        display: flex; flex-direction: column; transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
        cursor: pointer;
      }
      .eqm-r63-card:hover { transform: translateY(-3px); box-shadow: 0 12px 26px rgba(15,23,42,.08); border-color: #C7D2FE; }
      .eqm-r63-imgbox {
        position: relative; width: 100%; height: 196px; aspect-ratio: 4 / 3;
        background: linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%);
        display: flex; align-items: center; justify-content: center; overflow: hidden;
        border-bottom: 1px solid #E2E8F0; padding: 12px; box-sizing: border-box;
      }
      @media (max-width: 768px) { .eqm-r63-imgbox { height: 168px; padding: 10px; } }
      .eqm-r63-imgbox img {
        width: 100%; height: 100%; object-fit: contain; object-position: center;
        filter: drop-shadow(0 4px 10px rgba(15,23,42,.06));
        transition: transform .25s ease;
      }
      .eqm-r79-multi-badge {
        position: absolute; bottom: 8px; right: 8px;
        background: rgba(15,23,42,.82); color: #fff; font-size: 10.5px; font-weight: 800;
        padding: 3px 8px; border-radius: 999px; backdrop-filter: blur(4px);
      }
      .eqm-pd-gallery-wrap { display: flex; flex-direction: column; gap: 8px; }
      .eqm-pd-thumbs {
        display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 4px;
        -webkit-overflow-scrolling: touch;
      }
      .eqm-pd-thumb {
        width: 58px; height: 58px; flex: 0 0 58px; border-radius: 10px; overflow: hidden;
        border: 2px solid #E2E8F0; background: #F8FAFC; padding: 3px; cursor: pointer;
        box-sizing: border-box; transition: border-color .15s ease, transform .15s ease;
      }
      .eqm-pd-thumb.active { border-color: #4F46E5; transform: translateY(-1px); }
      .eqm-pd-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }
      .eqm-pd-addphoto-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
      .eqm-pd-addphoto-btn {
        background: #EEF2FF; color: #4338CA; border: 1px dashed #818CF8;
        border-radius: 9px; padding: 6px 11px; font-size: 11.5px; font-weight: 800;
        cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      }
      .eqm-zoom-nav {
        position: fixed; top: 50%; transform: translateY(-50%); z-index: 100001;
        width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(255,255,255,.35);
        background: rgba(15,23,42,.75); color: #fff; font-size: 20px; font-weight: 800; cursor: pointer;
      }
      .eqm-r63-card:hover .eqm-r63-imgbox img { transform: scale(1.03); }
      .eqm-r63-tag-loc {
        position: absolute; top: 8px; left: 8px;
        background: rgba(15,23,42,.84); color: #FFFFFF; backdrop-filter: blur(4px);
        font-size: 10.5px; font-weight: 700; padding: 3px 8px; border-radius: 999px;
      }
      .eqm-r63-tag-brand {
        position: absolute; top: 8px; right: 8px;
        background: #F8FAFC; color: #0F172A; border: 1px solid #E2E8F0;
        font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 999px;
      }
      .eqm-r63-body { padding: 12px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
      .eqm-r63-crumb {
        font-size: 10.5px; font-weight: 600; color: #4F46E5;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .eqm-r63-pname {
        font-size: 14px; font-weight: 700; color: #0F172A; line-height: 1.3;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .eqm-r63-pdesc {
        font-size: 11.5px; color: #64748B; line-height: 1.4;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .eqm-r63-foot {
        margin-top: auto; padding-top: 10px; display: flex; align-items: center; justify-content: space-between; gap: 6px;
        border-top: 1px solid #F1F5F9;
      }
      .eqm-r63-price { font-size: 14.5px; font-weight: 800; color: #0F172A; }
      .eqm-r63-actions { display: flex; gap: 5px; }
      .eqm-r63-btn-view {
        background: #F1F5F9; color: #0F172A; border: none; border-radius: 8px;
        padding: 7px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .eqm-r63-btn-view:hover { background: #E2E8F0; }
      .eqm-r63-btn-cart {
        background: #4F46E5; color: #FFFFFF; border: none; border-radius: 8px;
        padding: 7px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .eqm-r63-btn-cart:hover { background: #4338CA; }

      .eqm-r63-more-wrap { text-align: center; margin-top: 16px; }
      .eqm-r63-more {
        background: #0F172A; color: #FFFFFF; border: none; border-radius: 999px;
        padding: 10px 22px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      .eqm-r63-more:hover { background: #4F46E5; }

      /* Full Product Detail Modal */
      .eqm-pd-bg {
        position: fixed; inset: 0; background: rgba(15,23,42,.65); backdrop-filter: blur(4px);
        z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 14px;
        overflow-y: auto;
      }
      .eqm-pd-modal {
        background: #FFFFFF; color: #0F172A; width: 100%; max-width: 820px; max-height: 92vh;
        overflow-y: auto; border-radius: 18px; padding: 20px;
        box-shadow: 0 25px 60px rgba(15,23,42,.3);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      }
      .eqm-pd-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 20px; align-items: start; }
      .eqm-pd-photo {
        aspect-ratio: 4 / 3; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;
        display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden;
      }
      .eqm-pd-photo img { width: 100%; height: 100%; object-fit: contain; }
      .eqm-pd-trust {
        display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 12px;
      }
      .eqm-pd-trust span {
        background: #F0FDF4; color: #166534; border: 1px solid #BBF7D0;
        font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px;
      }
      .eqm-pd-specs {
        width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 12px;
      }
      .eqm-pd-specs td { padding: 6px 8px; border-bottom: 1px solid #F1F5F9; }
      .eqm-pd-specs td:first-child { color: #64748B; font-weight: 600; width: 42%; }
      .eqm-pd-specs td:last-child { color: #0F172A; font-weight: 700; }
      .eqm-pd-ctas { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
      .eqm-pd-btn-primary {
        background: #4F46E5; color: #FFFFFF; border: none; border-radius: 11px;
        padding: 11px 14px; font-size: 13px; font-weight: 700; cursor: pointer;
      }
      .eqm-pd-btn-primary:hover { background: #4338CA; }
      .eqm-pd-btn-wa {
        background: #16A34A; color: #FFFFFF; border: none; border-radius: 11px;
        padding: 11px 14px; font-size: 13px; font-weight: 700; cursor: pointer;
        text-align: center; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      }
      .eqm-pd-btn-wa:hover { background: #15803D; }
      .eqm-pd-rel {
        margin-top: 18px; padding-top: 14px; border-top: 1px solid #E2E8F0;
      }
      .eqm-pd-rel-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 8px; }
      .eqm-pd-rel-card {
        border: 1px solid #E2E8F0; border-radius: 10px; padding: 8px; cursor: pointer; background: #F8FAFC;
      }
      .eqm-pd-rel-card:hover { border-color: #4F46E5; background: #FFFFFF; }

      /* Global Search Instant Dropdown */
      #eqm-r63-search-dd {
        position: absolute; z-index: 99990; background: #FFFFFF; border: 1px solid #CBD5E1;
        border-radius: 14px; box-shadow: 0 16px 40px rgba(15,23,42,.18);
        max-height: 380px; overflow-y: auto; padding: 8px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      }
      .eqm-r63-sitem {
        display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 10px; cursor: pointer;
      }
      .eqm-r63-sitem:hover { background: #F1F5F9; }
      .eqm-r63-sitem img { width: 46px; height: 36px; object-fit: contain; border-radius: 6px; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 2px; }

      /* Toast */
      #eqm-r63-toast {
        position: fixed; bottom: 78px; right: 16px; z-index: 100000;
        background: #0F172A; color: #FFFFFF; padding: 10px 16px; border-radius: 12px;
        font-size: 12.5px; font-weight: 700; box-shadow: 0 10px 25px rgba(15,23,42,.25);
        display: none;
      }

      @media (max-width: 900px) {
        #eqm-regional-hub { width: calc(100% - 16px) !important; margin: 10px 8px 18px !important; padding: 14px 12px !important; border-radius: 14px; }
        .eqm-r63-title { font-size: 18px; }
        .eqm-r63-divs { display: flex; overflow-x: auto; scrollbar-width: none; gap: 9px; padding-bottom: 2px; }
        .eqm-r63-divs::-webkit-scrollbar { display: none; }
        .eqm-r63-div-card { flex: 0 0 175px; padding: 11px 12px; }
        .eqm-r63-pills { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
        .eqm-r63-pills::-webkit-scrollbar { display: none; }
        .eqm-r63-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .eqm-r63-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .eqm-r63-body { padding: 9px; }
        .eqm-r63-price { font-size: 13px; }
        .eqm-r63-btn-view { display: none; }
        .eqm-pd-grid { grid-template-columns: 1fr; gap: 14px; }
        .eqm-pd-ctas { grid-template-columns: 1fr; }
        .eqm-pd-rel-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(st);
  }

  function showToast(msg) {
    let t = document.getElementById('eqm-r63-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'eqm-r63-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.display = 'none'; }, 2800);
  }

  function addToCart(p, cInfo) {
    const cart = JSON.parse(localStorage.getItem('eqm_cart_r63') || '[]');
    const existing = cart.find(i => i.id === p.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: p.id, title: p.title, price: parseNumericPrice(p), price_label: p.price_label, country: cInfo.code, image: p.image || '', qty: 1 });
    localStorage.setItem('eqm_cart_r63', JSON.stringify(cart));
    const totalQty = cart.reduce((s, i) => s + (i.qty || 1), 0);
    // Update native header cart badge if present
    document.querySelectorAll('header a, header button').forEach(el => {
      if (el.querySelector('svg') && /^\d+$/.test((el.textContent || '').trim())) {
        const badge = el.querySelector('span');
        if (badge) badge.textContent = String(totalQty);
      }
    });
    showToast(`✓ Ajouté au panier (${totalQty}) — ${p.title.slice(0, 36)}`);
  }


  const CAPITAL_BY_CODE = {
    TG: 'Lomé', SN: 'Dakar', ML: 'Bamako', BJ: 'Cotonou', CI: 'Abidjan',
    GH: 'Accra', BF: 'Ouagadougou', GN: 'Conakry', GM: 'Banjul', NG: 'Lagos / Abuja',
    NE: 'Niamey', CM: 'Douala / Yaoundé', INTL: 'International'
  };
  const NEIGHBORS_MAP = {
    TG: ['BJ', 'GH', 'BF'], BJ: ['TG', 'NG', 'BF', 'NE'], GH: ['TG', 'CI', 'BF'],
    CI: ['GH', 'BF', 'ML', 'GN'], BF: ['TG', 'BJ', 'GH', 'CI', 'ML', 'NE'],
    ML: ['SN', 'CI', 'BF', 'GN', 'NE'], SN: ['GM', 'ML', 'GN'], GM: ['SN'],
    GN: ['SN', 'ML', 'CI'], NG: ['BJ', 'NE', 'CM']
  };
  const DEST_COUNTRIES = [
    { code: 'TG', flag: '🇹🇬', name: 'Togo', capital: 'Lomé' },
    { code: 'BJ', flag: '🇧🇯', name: 'Bénin', capital: 'Cotonou' },
    { code: 'SN', flag: '🇸🇳', name: 'Sénégal', capital: 'Dakar' },
    { code: 'ML', flag: '🇲🇱', name: 'Mali', capital: 'Bamako' },
    { code: 'CI', flag: '🇨🇮', name: "Côte d'Ivoire", capital: 'Abidjan' },
    { code: 'BF', flag: '🇧🇫', name: 'Burkina Faso', capital: 'Ouagadougou' },
    { code: 'GH', flag: '🇬🇭', name: 'Ghana', capital: 'Accra' },
    { code: 'GN', flag: '🇬🇳', name: 'Guinée', capital: 'Conakry' },
    { code: 'GM', flag: '🇬🇲', name: 'Gambie', capital: 'Banjul' },
    { code: 'NG', flag: '🇳🇬', name: 'Nigeria', capital: 'Lagos / Abuja' },
    { code: 'NE', flag: '🇳🇪', name: 'Niger', capital: 'Niamey' },
    { code: 'CM', flag: '🇨🇲', name: 'Cameroun', capital: 'Douala / Yaoundé' },
    { code: 'INTL', flag: '🌍', name: 'Autre pays (Export / Diaspora)', capital: 'Destination internationale' }
  ];

  function fmtFcfa(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  }

  function computeOrderLogistics(p, originCode, destCode, zoneType, qty, addIns, addTech, freightMode) {
    const unit = Number(p.price_fcfa) || 0;
    const subtotal = unit * qty;
    const isImport = p.stock_local === false;
    const sameCountry = !isImport && originCode === destCode;
    const isCapital = sameCountry && zoneType === 'capital';
    const isNonCapital = sameCountry && zoneType === 'interior';
    const isCrossBorder = !isImport && !sameCountry;
    const isNeighbor = isCrossBorder && (NEIGHBORS_MAP[originCode] || []).includes(destCode);

    let scenario = 'capital';
    let shipCost = 0;
    let shipLabel = 'Livraison urbaine (Capitale)';
    let eta = '24h – 48h';
    let codAllowed = false;
    let alertClass = 'eqm-r71-alert-ok';
    let alertText = '';

    if (isCapital) {
      scenario = 'capital';
      shipCost = subtotal > 0 ? (subtotal >= 250000 ? 0 : 2000) : 0;
      shipLabel = shipCost === 0 ? `Livraison capitale (${CAPITAL_BY_CODE[destCode] || 'Capitale'}) — Offerte` : `Livraison locale (${CAPITAL_BY_CODE[destCode] || 'Capitale'})`;
      eta = '24h – 48h';
      codAllowed = true;
      alertClass = 'eqm-r71-alert-ok';
      alertText = `✅ Produit en stock local (${CAPITAL_BY_CODE[originCode] || originCode}) : vous pouvez choisir le paiement à la livraison (espèces en capitale) OU payer avant la livraison (Mobile Money, Carte, PayPal, Escrow).`;
    } else if (isNonCapital) {
      scenario = 'interior';
      shipCost = subtotal > 0 ? Math.max(2500, Math.round(subtotal * 0.10)) : 5000;
      shipLabel = 'Transport autocar hors capitale (10 %, min. 2 500 FCFA)';
      eta = '24h – 72h (Gare routière / Autocar)';
      codAllowed = false;
      alertClass = 'eqm-r71-alert-warn';
      alertText = '🚌 Livraison hors capitale : frais de transport autocar de 10 % appliqués. Le paiement à la livraison est réservé à la capitale — prépaiement requis avant expédition.';
    } else if (isCrossBorder) {
      scenario = 'cross_border';
      const pct = isNeighbor ? 0.12 : 0.16;
      const floor = isNeighbor ? 10000 : 18000;
      shipCost = subtotal > 0 ? Math.max(floor, Math.round(subtotal * pct)) : floor;
      shipLabel = isNeighbor
        ? `Expédition transfrontalière pays voisin (${originCode} → ${destCode})`
        : `Expédition régionale / internationale (${originCode} → ${destCode})`;
      eta = isNeighbor ? '2 – 4 jours ouvrés' : '4 – 8 jours ouvrés';
      codAllowed = false;
      alertClass = 'eqm-r71-alert-info';
      alertText = `🌍 Achat transfrontalier (${originCode} → ${destCode}) : paiement intégral requis (prix local + frais d'expédition jusqu'à destination) via Mobile Money, Carte, PayPal, Escrow ou Transfert international.`;
    } else {
      scenario = 'import';
      const rate = freightMode === 'air' ? 0.25 : 0.14;
      shipCost = subtotal > 0 ? Math.max(25000, Math.round(subtotal * rate)) : 0;
      shipLabel = freightMode === 'air' ? 'Estimation Fret Aérien Express + Dédouanement' : 'Estimation Fret Maritime Groupage (CBM) + Douane';
      eta = freightMode === 'air' ? '5 – 10 jours ouvrés' : '15 – 30 jours ouvrés';
      codAllowed = false;
      alertClass = 'eqm-r71-alert-info';
      alertText = '✈️ Produit sur importation / sourcing usine : cotation Landed Cost + Lettre d’Intention d’Achat (LOI) signée avec QR Code.';
    }

    const insCost = addIns ? (subtotal > 0 ? Math.max(1500, Math.round(subtotal * 0.015)) : 0) : 0;
    const techCost = addTech ? 15000 : 0;
    const total = subtotal + shipCost + insCost + techCost;

    return {
      scenario, unit, subtotal, shipCost, shipLabel, insCost, techCost, total,
      eta, codAllowed, alertClass, alertText
    };
  }

  function openLOIModal(p, cInfo, calc, destCountryObj, destCity, qty, waNum) {
    const old = document.querySelector('.eqm-loi-bg');
    if (old) old.remove();
    const now = new Date();
    const pad2 = n => String(n).padStart(2, '0');
    const loiRef = `EQM-LOI-${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}-${Math.floor(1000 + Math.random()*9000)}`;
    const dateStr = `${pad2(now.getDate())}/${pad2(now.getMonth()+1)}/${now.getFullYear()}`;
    const fb = makeStudioFallbackSVG(p.title, p.category);
    let photos = getProductPhotos(p, fb);
    let activePhotoIdx = 0;
    const imgSrc = photos[0] || fb;
    const qrPayload = encodeURIComponent(`EQUIPMALL LOI | Ref:${loiRef} | Produit:${p.title.slice(0,40)} | Qte:${qty} | Dest:${destCity},${destCountryObj.name} | Date:${dateStr}`);
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=6&data=${qrPayload}`;

    const bg = document.createElement('div');
    bg.className = 'eqm-loi-bg';
    bg.innerHTML = `
      <div class="eqm-loi-modal" role="dialog" aria-modal="true" aria-label="Lettre d'Intention d'Achat EQUIPMALL">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:800;color:#4F46E5;letter-spacing:.06em;">EQUIPMALL · DOCUMENT OFFICIEL SOURCING &amp; IMPORT</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#0F172A;">Lettre d'Intention d'Achat (LOI)</h3>
          </div>
          <button type="button" id="eqm-loi-close" style="background:#F1F5F9;border:none;width:32px;height:32px;border-radius:50%;cursor:pointer;font-weight:800;">✕</button>
        </div>

        <div style="display:flex;gap:12px;align-items:center;padding:10px;border:1px solid #E2E8F0;border-radius:12px;background:#F8FAFC;margin-bottom:12px;flex-wrap:wrap;">
          <img src="${imgSrc}" alt="" style="width:82px;height:66px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid #E2E8F0;padding:3px;" onerror="this.onerror=null;this.src='${fb}';" />
          <div style="flex:1;min-width:170px;">
            <div style="font-size:11px;font-weight:800;color:#4F46E5;">Réf. ${loiRef} · ${dateStr}</div>
            <div style="font-size:14px;font-weight:800;color:#0F172A;">${p.title}</div>
            <div style="font-size:12px;color:#475569;">Qté : <strong>${qty}</strong> · Destination : <strong>${destCity} (${destCountryObj.name})</strong></div>
            <div style="font-size:12px;color:#0F172A;font-weight:700;margin-top:2px;">Estimation : ${calc.subtotal > 0 ? fmtFcfa(calc.total) : 'Sur devis Landed Cost'}</div>
          </div>
          <img src="${qrImgUrl}" alt="QR Code LOI" style="width:74px;height:74px;border-radius:8px;border:1px solid #CBD5E1;background:#fff;" />
        </div>

        <div class="eqm-r71-row">
          <div class="eqm-r71-field"><label>Nom complet / Entreprise *</label><input id="loi-buyer" type="text" placeholder="Ex: Kossi Mensah / Société BTP SARL" /></div>
          <div class="eqm-r71-field"><label>WhatsApp / Téléphone *</label><input id="loi-phone" type="tel" placeholder="Ex: +228 90 00 00 00" /></div>
        </div>
        <div class="eqm-r71-row">
          <div class="eqm-r71-field"><label>Incoterm / Mode souhaité</label>
            <select id="loi-inco">
              <option value="DDP (Livré clé en main à destination)">DDP — Livré clé en main à destination</option>
              <option value="CIF (Port / Aéroport de destination)">CIF — Port / Aéroport de destination</option>
              <option value="FOB (Usine / Port d'embarquement)">FOB — Usine / Port d'embarquement</option>
            </select>
          </div>
          <div class="eqm-r71-field"><label>Délai / Observations</label><input id="loi-note" type="text" placeholder="Ex: Besoin urgent, contrôle SGS souhaité..." /></div>
        </div>

        <div style="margin:10px 0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <label style="font-size:11.5px;font-weight:800;color:#0F172A;">✍️ Signature manuscrite de l'acheteur (au doigt ou à la souris)</label>
            <button type="button" id="loi-clear-sig" style="background:none;border:none;color:#DC2626;font-size:11.5px;font-weight:700;cursor:pointer;">Effacer</button>
          </div>
          <canvas id="loi-sig-canvas" class="eqm-loi-sig" width="600" height="120"></canvas>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" id="loi-print-btn" class="eqm-pd-btn-primary" style="flex:1;">📄 Télécharger / Imprimer la LOI</button>
          <button type="button" id="loi-wa-btn" class="eqm-pd-btn-wa" style="flex:1;border:none;cursor:pointer;">💬 Envoyer la LOI sur WhatsApp</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);

    const canvas = bg.querySelector('#loi-sig-canvas');
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let drawing = false, hasSig = false;

    function getPos(ev) {
      const r = canvas.getBoundingClientRect();
      const pt = ev.touches ? ev.touches[0] : ev;
      return { x: (pt.clientX - r.left) * (canvas.width / r.width), y: (pt.clientY - r.top) * (canvas.height / r.height) };
    }
    const startDraw = (e) => { drawing = true; hasSig = true; const pos = getPos(e); ctx.beginPath(); ctx.moveTo(pos.x, pos.y); e.preventDefault(); };
    const moveDraw = (e) => { if (!drawing) return; const pos = getPos(e); ctx.lineTo(pos.x, pos.y); ctx.stroke(); e.preventDefault(); };
    const endDraw = () => { drawing = false; };
    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', endDraw);
    canvas.addEventListener('touchstart', startDraw, { passive: false });
    canvas.addEventListener('touchmove', moveDraw, { passive: false });
    canvas.addEventListener('touchend', endDraw);

    bg.querySelector('#loi-clear-sig').onclick = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); hasSig = false; };
    bg.querySelector('#eqm-loi-close').onclick = () => bg.remove();
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };

    bg.querySelector('#loi-print-btn').onclick = () => {
      const buyer = (bg.querySelector('#loi-buyer').value || '').trim() || 'Client EQUIPMALL';
      const phone = (bg.querySelector('#loi-phone').value || '').trim() || 'Non renseigné';
      const inco = bg.querySelector('#loi-inco').value;
      const note = (bg.querySelector('#loi-note').value || '').trim() || 'RAS';
      const sigData = hasSig ? canvas.toDataURL('image/png') : '';
      const w = window.open('', '_blank');
      if (!w) { showToast('Autorisez les fenêtres pop-up pour imprimer la LOI.'); return; }
      w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${loiRef}</title>
        <style>body{font-family:system-ui,sans-serif;max-width:740px;margin:24px auto;color:#0F172A;padding:16px;}
        .hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #4F46E5;padding-bottom:12px;margin-bottom:18px;}
        table{width:100%;border-collapse:collapse;margin:14px 0;} td,th{border:1px solid #CBD5E1;padding:8px 10px;text-align:left;font-size:13px;}
        th{background:#F1F5F9;}</style></head><body>
        <div class="hdr"><div><strong style="color:#4F46E5;font-size:18px;">EQUIPMALL · HORIZONXPERT</strong><br><small>Lettre d'Intention d'Achat (LOI) — Réf. ${loiRef}</small></div>
        <img src="${qrImgUrl}" width="96" height="96" /></div>
        <p><strong>Date :</strong> ${dateStr} &nbsp;|&nbsp; <strong>Acheteur :</strong> ${buyer} &nbsp;|&nbsp; <strong>Contact :</strong> ${phone}</p>
        <div style="display:flex;gap:14px;align-items:center;border:1px solid #E2E8F0;padding:10px;border-radius:10px;">
          <img src="${imgSrc}" style="width:110px;height:84px;object-fit:contain;" />
          <div><strong>${p.title}</strong><br>Quantité : ${qty} · Destination : ${destCity}, ${destCountryObj.name}<br>Incoterm : ${inco} · Estimation : <strong>${calc.subtotal > 0 ? fmtFcfa(calc.total) : 'Sur devis Landed Cost'}</strong></div>
        </div>
        <table><tr><th>Détail</th><th>Valeur</th></tr>
        <tr><td>Mode logistique</td><td>${calc.shipLabel} (${calc.eta})</td></tr>
        <tr><td>Observations</td><td>${note}</td></tr>
        <tr><td>Clause</td><td>Lettre d'intention d'achat (LOI) émise via EQUIPMALL pour cotation officielle et sécurisation Escrow.</td></tr></table>
        <div style="margin-top:20px;"><strong>Signature de l'acheteur :</strong><br>
        ${sigData ? `<img src="${sigData}" style="max-height:95px;border-bottom:1px solid #94A3B8;margin-top:6px;" />` : '<div style="height:60px;border-bottom:1px solid #94A3B8;width:260px;"></div>'}
        </div><script>window.onload=function(){window.print();};</script></body></html>`);
      w.document.close();
    };

    bg.querySelector('#loi-wa-btn').onclick = () => {
      const buyer = (bg.querySelector('#loi-buyer').value || '').trim() || 'Client EQUIPMALL';
      const phone = (bg.querySelector('#loi-phone').value || '').trim() || '';
      const inco = bg.querySelector('#loi-inco').value;
      const note = (bg.querySelector('#loi-note').value || '').trim();
      const msg = [
        `📄 LETTRE D'INTENTION D'ACHAT (LOI) — ${loiRef}`,
        `Produit : ${p.title} (Qté : ${qty})`,
        `Origine : ${cInfo.name} → Destination : ${destCity}, ${destCountryObj.name}`,
        `Incoterm : ${inco}`,
        `Estimation : ${calc.subtotal > 0 ? fmtFcfa(calc.total) : 'Sur devis Landed Cost'}`,
        `Acheteur : ${buyer}${phone ? ' (' + phone + ')' : ''}`,
        hasSig ? 'Signature manuscrite : Apposée en ligne ✅' : 'Signature : En attente',
        note ? `Note : ${note}` : ''
      ].filter(Boolean).join('\n');
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    };
  }


  /* === R79 Multi-Photo Commercial Gallery Manager === */
  const K_GAL = 'eqm_r77_product_galleries';
  function loadGalleries() {
    try { return JSON.parse(localStorage.getItem(K_GAL) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveGalleries(map) {
    try { localStorage.setItem(K_GAL, JSON.stringify(map)); } catch (_) { showToast('Espace local plein : privilégiez des photos compressées ou URL.'); }
  }
  function getProductKey(p) {
    return String((p && (p.id || p.title)) || 'item').slice(0, 90);
  }
  function getProductPhotos(p, fb) {
    const map = loadGalleries();
    const key = getProductKey(p);
    const custom = Array.isArray(map[key]) ? map[key].filter(Boolean) : [];
    const base = [];
    if (p && Array.isArray(p.images)) p.images.forEach(u => { if (u) base.push(u); });
    if (p && p.image && !base.includes(p.image)) base.unshift(p.image);
    const merged = [];
    custom.concat(base).forEach(u => { if (u && !merged.includes(u)) merged.push(u); });
    if (!merged.length && fb) merged.push(fb);
    return merged;
  }
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => resolve(String(fr.result || ''));
        im.onload = () => {
          const MAX = 900;
          let w = im.naturalWidth || 800, h = im.naturalHeight || 600;
          if (w > MAX || h > MAX) {
            if (w >= h) { h = Math.round(h * MAX / w); w = MAX; }
            else { w = Math.round(w * MAX / h); h = MAX; }
          }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(im, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.82));
        };
        im.src = String(fr.result || '');
      };
      fr.readAsDataURL(file);
    });
  }
  window.EQM_OPEN_ZOOM = openPhotoZoomLightbox;
  window.EQM_GALLERIES = {
    getProductKey,
    getPhotos: getProductPhotos,
    compressImageFile,
    addPhotos: (key, urls) => {
      const map = loadGalleries();
      const cur = Array.isArray(map[key]) ? map[key] : [];
      (urls || []).forEach(u => { if (u && !cur.includes(u)) cur.push(u); });
      map[key] = cur;
      saveGalleries(map);
      return cur;
    },
    removePhoto: (key, url) => {
      const map = loadGalleries();
      if (!Array.isArray(map[key])) return [];
      map[key] = map[key].filter(u => u !== url);
      saveGalleries(map);
      return map[key];
    },
    setPrimary: (key, url) => {
      const map = loadGalleries();
      const cur = Array.isArray(map[key]) ? map[key].filter(u => u !== url) : [];
      cur.unshift(url);
      map[key] = cur;
      saveGalleries(map);
      return cur;
    }
  };

  function openPhotoZoomLightbox(srcOrList, title, startIdx) {
    const old = document.querySelector('.eqm-zoom-bg');
    if (old) old.remove();
    const list = Array.isArray(srcOrList) && srcOrList.length ? srcOrList : [srcOrList];
    let idx = Math.max(0, Math.min(list.length - 1, startIdx || 0));
    let scale = 1;
    const bg = document.createElement('div');
    bg.className = 'eqm-zoom-bg';
    bg.innerHTML = `
      <div class="eqm-zoom-bar">
        <div style="color:#fff;font-size:13px;font-weight:700;max-width:52vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${(title || 'Photo produit').replace(/</g,'&lt;')} <span id="eqm-z-cnt" style="opacity:.75;font-weight:600;">${list.length > 1 ? `(${idx+1}/${list.length})` : ''}</span>
        </div>
        <div class="eqm-zoom-controls">
          <button type="button" class="eqm-zoom-btn" id="eqm-z-out">−</button>
          <button type="button" class="eqm-zoom-btn" id="eqm-z-reset">1×</button>
          <button type="button" class="eqm-zoom-btn" id="eqm-z-in">+</button>
          <button type="button" class="eqm-zoom-btn" id="eqm-z-close" style="background:#DC2626;border-color:#DC2626;">✕</button>
        </div>
      </div>
      ${list.length > 1 ? '<button type="button" class="eqm-zoom-nav" id="eqm-z-prev" style="left:12px;">‹</button><button type="button" class="eqm-zoom-nav" id="eqm-z-next" style="right:12px;">›</button>' : ''}
      <div class="eqm-zoom-stage"><img id="eqm-z-img" src="${list[idx]}" alt="" /></div>
    `;
    document.body.appendChild(bg);
    const img = bg.querySelector('#eqm-z-img');
    const rst = bg.querySelector('#eqm-z-reset');
    const cnt = bg.querySelector('#eqm-z-cnt');
    function applyZoom(s) {
      scale = Math.max(1, Math.min(3.5, s));
      img.style.transform = `scale(${scale})`;
      img.style.cursor = scale > 1 ? 'zoom-out' : 'zoom-in';
      rst.textContent = `${scale.toFixed(scale % 1 === 0 ? 0 : 1)}×`;
    }
    function showIdx(nextI) {
      idx = (nextI + list.length) % list.length;
      img.src = list[idx];
      if (cnt && list.length > 1) cnt.textContent = `(${idx + 1}/${list.length})`;
      applyZoom(1);
    }
    const prevBtn = bg.querySelector('#eqm-z-prev');
    const nextBtn = bg.querySelector('#eqm-z-next');
    if (prevBtn) prevBtn.onclick = (e) => { e.stopPropagation(); showIdx(idx - 1); };
    if (nextBtn) nextBtn.onclick = (e) => { e.stopPropagation(); showIdx(idx + 1); };
    bg.querySelector('#eqm-z-in').onclick = () => applyZoom(scale + 0.75);
    bg.querySelector('#eqm-z-out').onclick = () => applyZoom(scale - 0.75);
    rst.onclick = () => applyZoom(scale === 1 ? 2 : 1);
    img.onclick = () => applyZoom(scale === 1 ? 2.2 : 1);
    bg.querySelector('#eqm-z-close').onclick = () => bg.remove();
    bg.onclick = (e) => { if (e.target === bg || e.target.classList.contains('eqm-zoom-stage')) bg.remove(); };
  }

  function openProductSheet(p, cInfo) {
    const old = document.querySelector('.eqm-pd-bg');
    if (old) old.remove();
    const brand = inferBrand(p);
    const desc = buildCommercialDesc(p);
    const fb = makeStudioFallbackSVG(p.title, p.category);
    const imgSrc = p.image || fb;
    const waNum = (p.whatsapp && p.whatsapp !== '22890000000') ? p.whatsapp : (cInfo.code === 'TG' ? '22892366789' : (cInfo.code === 'SN' ? '221770992932' : (cInfo.code === 'ML' ? '22370077581' : '22892366789')));
    const waText = encodeURIComponent(`Bonjour EQUIPMALL, je souhaite commander : ${p.title} (${p.price_label}) — Livraison : ${cInfo.city}, ${cInfo.name}.`);
    const waUrl = `https://wa.me/${waNum}?text=${waText}`;

    const allInCountry = getCountryProducts(state.country);
    const related = allInCountry.filter(x => x.id !== p.id && (x.category_id === p.category_id || x.sector_id === p.sector_id)).slice(0, 3);

    const bg = document.createElement('div');
    bg.className = 'eqm-pd-bg';
    bg.innerHTML = `
      <div class="eqm-pd-modal" role="dialog" aria-modal="true" aria-label="${p.title.replace(/"/g, '&quot;')}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#4F46E5;">${p.sector} › ${p.category} › ${p.subcategory}</div>
          <button type="button" id="eqm-pd-close" style="background:#F1F5F9;border:none;width:32px;height:32px;border-radius:50%;cursor:pointer;font-weight:800;font-size:14px;">✕</button>
        </div>

        <div class="eqm-pd-grid">
          <div class="eqm-pd-gallery-wrap">
            <div class="eqm-pd-photo" id="eqm-pd-photo-zoom" title="Cliquer pour zoomer la photo">
              <img id="eqm-pd-main-img" src="${imgSrc}" alt="${p.title.replace(/"/g, '&quot;')}" data-fb="${fb}" onerror="if(!this.dataset.eqmRetry&&this.getAttribute('src').startsWith('/assets/')){this.dataset.eqmRetry='1';this.src=this.getAttribute('src').replace(/^\/assets\//,'assets/');return;}this.onerror=null;this.src=this.dataset.fb;" />
              <span class="eqm-pd-zoom-hint">🔍 Zoomer${photos.length > 1 ? ` · ${photos.length} photos` : ''}</span>
            </div>
            <div class="eqm-pd-thumbs" id="eqm-pd-thumbs"></div>
            <div class="eqm-pd-addphoto-row">
              <label class="eqm-pd-addphoto-btn">
                📷 + Ajouter des photos
                <input type="file" id="eqm-pd-addphoto-inp" accept="image/*" multiple style="display:none;" />
              </label>
              <span style="font-size:11px;color:#64748B;">Multi-angles · Zoom HD</span>
            </div>
          </div>
          <div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
              <span style="background:${p.stock_local === false ? '#4338CA' : '#0F172A'};color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;">${p.stock_local === false ? `✈️ Sur commande · Import (${cInfo.flag} ${cInfo.name})` : `${cInfo.flag} ${cInfo.name} · Stock Local`}</span>
              <span style="background:#EEF2FF;color:#4F46E5;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;">${brand}</span>
            </div>
            <h3 style="margin:0 0 8px;font-size:19px;font-weight:800;line-height:1.25;color:#0F172A;">${p.title}</h3>
            <div style="font-size:22px;font-weight:900;color:#4F46E5;margin-bottom:6px;">${p.price_label}</div>
            <div class="eqm-pd-trust">
              ${p.stock_local === false
                ? '<span>✈️ Import direct usine</span><span>🛡️ Contrôle qualité SGS</span><span>🚢 Délai 7–21 jours</span>'
                : '<span>✓ Disponible en stock</span><span>🛡️ Garantie 12–24 mois</span><span>🚚 Livraison 24h–48h</span>'}
            </div>
            <p style="font-size:13px;color:#475569;line-height:1.55;margin:0 0 10px;">${desc}</p>

            <table class="eqm-pd-specs">
              <tr><td>Marque</td><td>${brand}</td></tr>
              <tr><td>Catégorie</td><td>${p.category} — ${p.subcategory}</td></tr>
              <tr><td>Origine stock</td><td>${p.stock_local === false ? `Import usine / Sourcing → ${cInfo.name}` : `Partenaire local (${cInfo.city}, ${cInfo.name})`}</td></tr>
            </table>

            <div class="eqm-r71-calc" id="eqm-r71-calc">
              <div class="eqm-r71-calc-title">🚚 Calculateur Livraison, Fret &amp; Paiement</div>
              <div class="eqm-r71-row">
                <div class="eqm-r71-field">
                  <label for="eqm-r71-dest-country">Pays de livraison</label>
                  <select id="eqm-r71-dest-country">
                    ${DEST_COUNTRIES.map(dc => `<option value="${dc.code}" ${dc.code === cInfo.code ? 'selected' : ''}>${dc.flag} ${dc.name}</option>`).join('')}
                  </select>
                </div>
                <div class="eqm-r71-field" id="eqm-r71-zone-wrap">
                  <label for="eqm-r71-zone">Zone de livraison</label>
                  <select id="eqm-r71-zone">
                    <option value="capital">Capitale (${CAPITAL_BY_CODE[cInfo.code] || cInfo.city})</option>
                    <option value="interior">Hors capitale / Intérieur (+10 % autocar)</option>
                  </select>
                </div>
              </div>
              <div class="eqm-r71-row">
                <div class="eqm-r71-field">
                  <label for="eqm-r71-city">Ville exacte de livraison</label>
                  <input id="eqm-r71-city" type="text" value="${CAPITAL_BY_CODE[cInfo.code] || cInfo.city}" placeholder="Ex: Lomé, Kara, Cotonou..." />
                </div>
                <div class="eqm-r71-field">
                  <label for="eqm-r71-qty">Quantité</label>
                  <input id="eqm-r71-qty" type="number" min="1" max="99" value="1" />
                </div>
              </div>
              <div class="eqm-r71-field" id="eqm-r71-freight-wrap" style="display:none;margin-bottom:8px;">
                <label for="eqm-r71-freight-mode">Mode de fret international</label>
                <select id="eqm-r71-freight-mode">
                  <option value="sea">🚢 Fret Maritime / Groupage Conteneur (économique)</option>
                  <option value="air">✈️ Fret Aérien Express (rapide)</option>
                </select>
              </div>

              <div id="eqm-r71-alert" class="eqm-r71-alert eqm-r71-alert-ok"></div>

              <div class="eqm-r71-paybox" id="eqm-r71-paybox">
                <label class="eqm-r71-payopt active" id="eqm-r71-opt-cod">
                  <input type="radio" name="eqm-r71-pay" value="cod" checked />
                  <div><strong>💵 Paiement à la livraison (Espèces)</strong><br><span style="font-size:11px;color:#475569;" id="eqm-r71-cod-note">Uniquement pour stock local en capitale.</span></div>
                </label>
                <label class="eqm-r71-payopt" id="eqm-r71-opt-prepay">
                  <input type="radio" name="eqm-r71-pay" value="prepay" />
                  <div><strong>💳 Payer avant la livraison (En ligne / Escrow)</strong><br><span style="font-size:11px;color:#475569;">Mobile Money · Carte Visa/Mastercard · PayPal · Escrow · Transfert international (MTCN)</span></div>
                </label>
              </div>

              <div class="eqm-r71-opts">
                <label><input type="checkbox" id="eqm-r71-ins" /> 🛡️ Assurance transport &amp; casse (+1,5 %)</label>
                <label><input type="checkbox" id="eqm-r71-tech" /> 🔧 Installation par un technicien certifié (+15 000 FCFA)</label>
              </div>

              <div class="eqm-r71-summary" id="eqm-r71-summary"></div>
            </div>

            <div class="eqm-pd-ctas">
              <button type="button" class="eqm-pd-btn-primary" id="eqm-pd-add-cart">🛒 Ajouter au panier</button>
              <a class="eqm-pd-btn-wa" id="eqm-pd-wa-link" href="${waUrl}" target="_blank" rel="noopener">💬 Commander sur WhatsApp</a>
            </div>
            <button type="button" class="eqm-r71-btn-loi" id="eqm-r71-open-loi">✍️ Générer une Lettre d'Intention d'Achat (LOI · Photo + Signature + QR)</button>
          </div>
        </div>

        ${related.length ? `
          <div class="eqm-pd-rel">
            <div style="font-size:12px;font-weight:800;color:#0F172A;text-transform:uppercase;letter-spacing:.05em;">Produits similaires</div>
            <div class="eqm-pd-rel-grid">
              ${related.map((r, ri) => {
                const rfb = makeStudioFallbackSVG(r.title, r.category);
                return `
                  <div class="eqm-pd-rel-card" data-rel="${ri}">
                    <div style="aspect-ratio:4/3;background:#fff;border-radius:7px;display:flex;align-items:center;justify-content:center;padding:4px;margin-bottom:6px;">
                      <img src="${r.image || rfb}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" data-fb="${rfb}" onerror="this.onerror=null;this.src=this.dataset.fb;" />
                    </div>
                    <div style="font-size:12px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
                    <div style="font-size:12px;font-weight:800;color:#4F46E5;margin-top:2px;">${r.price_label}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    document.body.appendChild(bg);
    bg.querySelector('#eqm-pd-close').onclick = () => bg.remove();
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    const selCountry = bg.querySelector('#eqm-r71-dest-country');
    const selZone = bg.querySelector('#eqm-r71-zone');
    const zoneWrap = bg.querySelector('#eqm-r71-zone-wrap');
    const inpCity = bg.querySelector('#eqm-r71-city');
    const inpQty = bg.querySelector('#eqm-r71-qty');
    const freightWrap = bg.querySelector('#eqm-r71-freight-wrap');
    const selFreight = bg.querySelector('#eqm-r71-freight-mode');
    const alertEl = bg.querySelector('#eqm-r71-alert');
    const optCod = bg.querySelector('#eqm-r71-opt-cod');
    const optPrepay = bg.querySelector('#eqm-r71-opt-prepay');
    const radCod = optCod.querySelector('input');
    const radPrepay = optPrepay.querySelector('input');
    const codNote = bg.querySelector('#eqm-r71-cod-note');
    const chkIns = bg.querySelector('#eqm-r71-ins');
    const chkTech = bg.querySelector('#eqm-r71-tech');
    const sumEl = bg.querySelector('#eqm-r71-summary');
    const waLink = bg.querySelector('#eqm-pd-wa-link');
    let lastCalc = null;

    function updateCalcUI() {
      const dCode = selCountry.value;
      const destObj = DEST_COUNTRIES.find(x => x.code === dCode) || DEST_COUNTRIES[0];
      const isSameLocal = p.stock_local !== false && dCode === cInfo.code;
      zoneWrap.style.display = isSameLocal ? '' : 'none';
      freightWrap.style.display = p.stock_local === false ? '' : 'none';
      if (isSameLocal) {
        selZone.options[0].textContent = `Capitale (${destObj.capital})`;
      }
      const qty = Math.max(1, Math.min(99, parseInt(inpQty.value, 10) || 1));
      const calc = computeOrderLogistics(p, cInfo.code, dCode, selZone.value, qty, chkIns.checked, chkTech.checked, selFreight.value);
      lastCalc = calc;

      alertEl.className = 'eqm-r71-alert ' + calc.alertClass;
      alertEl.textContent = calc.alertText;

      if (calc.codAllowed) {
        radCod.disabled = false;
        optCod.classList.remove('disabled');
        codNote.textContent = `Disponible en espèces à ${destObj.capital} uniquement.`;
      } else {
        radCod.disabled = true;
        radPrepay.checked = true;
        optCod.classList.add('disabled');
        codNote.textContent = 'Indisponible hors capitale, en transfrontalier ou sur import.';
      }
      optCod.classList.toggle('active', radCod.checked && !radCod.disabled);
      optPrepay.classList.toggle('active', radPrepay.checked);

      const cityVal = (inpCity.value || '').trim() || destObj.capital;
      const payLabel = radCod.checked && !radCod.disabled
        ? 'Paiement à la livraison (Espèces — Capitale)'
        : 'Prépaiement avant livraison (Mobile Money / Carte / PayPal / Escrow / Transfert MTCN)';

      const lines = [
        `<div class="eqm-r71-sumline"><span>Produit × ${qty}</span><span>${calc.subtotal > 0 ? fmtFcfa(calc.subtotal) : p.price_label}</span></div>`,
        `<div class="eqm-r71-sumline"><span>${calc.shipLabel}</span><span>${calc.shipCost > 0 ? fmtFcfa(calc.shipCost) : (calc.scenario === 'capital' ? 'Offerte' : 'Sur devis')}</span></div>`
      ];
      if (calc.insCost > 0) lines.push(`<div class="eqm-r71-sumline"><span>Assurance transport (1,5 %)</span><span>${fmtFcfa(calc.insCost)}</span></div>`);
      if (calc.techCost > 0) lines.push(`<div class="eqm-r71-sumline"><span>Installation technicien certifié</span><span>${fmtFcfa(calc.techCost)}</span></div>`);
      lines.push(`<div class="eqm-r71-sumline"><span>Délai estimé</span><span>${calc.eta}</span></div>`);
      lines.push(`<div class="eqm-r71-sumtot"><span>Total estimé</span><span>${calc.subtotal > 0 ? fmtFcfa(calc.total) : 'Sur devis'}</span></div>`);
      sumEl.innerHTML = lines.join('');

      const waMsg = [
        `Bonjour EQUIPMALL, je souhaite commander : ${p.title} (Qté : ${qty})`,
        `Origine : ${cInfo.name} → Livraison : ${cityVal}, ${destObj.name}`,
        `Transport : ${calc.shipLabel} (${calc.shipCost > 0 ? fmtFcfa(calc.shipCost) : 'Offerte / Sur devis'})`,
        `Paiement choisi : ${payLabel}`,
        calc.insCost > 0 ? `Assurance transport : +${fmtFcfa(calc.insCost)}` : '',
        calc.techCost > 0 ? `Installation technicien : +${fmtFcfa(calc.techCost)}` : '',
        `Total estimé : ${calc.subtotal > 0 ? fmtFcfa(calc.total) : 'Sur devis'}`
      ].filter(Boolean).join('\n');
      waLink.href = `https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`;
    }

    selCountry.onchange = () => {
      const destObj = DEST_COUNTRIES.find(x => x.code === selCountry.value) || DEST_COUNTRIES[0];
      inpCity.value = destObj.capital;
      updateCalcUI();
    };
    selZone.onchange = () => {
      const destObj = DEST_COUNTRIES.find(x => x.code === selCountry.value) || DEST_COUNTRIES[0];
      if (selZone.value === 'capital') inpCity.value = destObj.capital;
      else if (inpCity.value === destObj.capital) inpCity.value = '';
      updateCalcUI();
    };
    [inpCity, inpQty, selFreight, chkIns, chkTech, radCod, radPrepay].forEach(el => {
      el.addEventListener('change', updateCalcUI);
      el.addEventListener('input', updateCalcUI);
    });
    updateCalcUI();

    bg.querySelector('#eqm-r71-open-loi').onclick = () => {
      const destObj = DEST_COUNTRIES.find(x => x.code === selCountry.value) || DEST_COUNTRIES[0];
      const cityVal = (inpCity.value || '').trim() || destObj.capital;
      const qty = Math.max(1, Math.min(99, parseInt(inpQty.value, 10) || 1));
      openLOIModal(p, cInfo, lastCalc, destObj, cityVal, qty, waNum);
    };

    const zBox = bg.querySelector('#eqm-pd-photo-zoom');
    const mainImgEl = bg.querySelector('#eqm-pd-main-img');
    const thumbsEl = bg.querySelector('#eqm-pd-thumbs');
    function renderThumbs() {
      if (!thumbsEl) return;
      if (photos.length <= 1) { thumbsEl.style.display = 'none'; return; }
      thumbsEl.style.display = 'flex';
      thumbsEl.innerHTML = photos.map((src, i) =>
        `<button type="button" class="eqm-pd-thumb ${i === activePhotoIdx ? 'active' : ''}" data-ti="${i}" title="Photo ${i+1}"><img src="${src}" alt="" /></button>`
      ).join('');
      thumbsEl.querySelectorAll('.eqm-pd-thumb').forEach(btn => {
        btn.onclick = () => {
          activePhotoIdx = parseInt(btn.getAttribute('data-ti'), 10) || 0;
          if (mainImgEl) mainImgEl.src = photos[activePhotoIdx];
          renderThumbs();
        };
      });
    }
    renderThumbs();
    const addPhotoInp = bg.querySelector('#eqm-pd-addphoto-inp');
    if (addPhotoInp) {
      addPhotoInp.onchange = async () => {
        const files = Array.from(addPhotoInp.files || []);
        if (!files.length) return;
        const encoded = [];
        for (const f of files) {
          try { encoded.push(await compressImageFile(f)); } catch (_) {}
        }
        if (encoded.length) {
          window.EQM_GALLERIES.addPhotos(getProductKey(p), encoded);
          photos = getProductPhotos(p, fb);
          activePhotoIdx = photos.length - encoded.length;
          if (mainImgEl) mainImgEl.src = photos[activePhotoIdx];
          renderThumbs();
          showToast(`✅ ${encoded.length} photo(s) ajoutée(s) au produit`);
        }
      };
    }
    if (zBox) zBox.onclick = () => openPhotoZoomLightbox(photos, p.title, activePhotoIdx);
    bg.querySelector('#eqm-pd-add-cart').onclick = () => addToCart(p, cInfo);
    bg.querySelectorAll('[data-rel]').forEach(el => {
      el.onclick = () => {
        const rp = related[Number(el.dataset.rel)];
        const rc = COUNTRIES.find(c => c.code === (rp.country || cInfo.code)) || cInfo;
        openProductSheet(rp, rc);
      };
    });
  }

  const DIV_ICONS = {
    EQUIPMENT: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    MATERIALS: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    GLOBAL_TRADE: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    INTELLIGENCE: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
  };

  const DIV_SHORT = {
    EQUIPMENT: 'Équipements & Machines',
    MATERIALS: 'Matériaux & Mobilier',
    GLOBAL_TRADE: 'Global Trade & Services',
    INTELLIGENCE: 'Intelligence & FinTech'
  };

  let state = {
    country: 'ALL',
    availability: 'ALL',
    division_id: 'EQUIPMENT',
    sector_id: 'ALL',
    category_id: 'ALL',
    subcategory_id: 'ALL',
    brand: 'ALL',
    need: 'ALL',
    sort: 'featured',
    q: '',
    limit: 12
  };

  function upgradeNativeInstitutionsStrip() {
    // R66: Consolidate all partner/institution strips into our 2 clean, large marquees inside #eqm-regional-hub
    const extra = document.querySelectorAll('#eqm-partners-marquee, .partners-strip, .partner-marquee, [data-partners-marquee]');
    extra.forEach(el => {
      if (!el.closest('#eqm-regional-hub')) {
        el.setAttribute('data-eqm-legacy-partners-hidden', '1');
        el.style.setProperty('display', 'none', 'important');
      }
    });
    const root = document.getElementById('app') || document.body;
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = w.nextNode())) {
      if (/PARTENAIRES\s*&\s*INSTITUTIONS\s*INTERNATIONALES/i.test(n.nodeValue || '')) {
        let box = n.parentElement;
        while (box && box.parentElement && box.parentElement !== root && box.parentElement !== document.body && (box.textContent || '').length < 450) {
          const cls = String(box.className || '');
          if (/card|section|panel|strip|wrap|box/i.test(cls) || /EXIMBANK|Afreximbank|Nicelia|World\s*Bank/i.test(box.textContent || '')) {
            // Walk up one more if parent is a small wrapper holding only this heading + strip
            if (box.parentElement && (box.parentElement.textContent || '').length < 450 && !box.parentElement.querySelector('#eqm-regional-hub')) {
              box = box.parentElement;
            }
            break;
          }
          box = box.parentElement;
        }
        if (box && !box.closest('#eqm-regional-hub') && !box.querySelector('#eqm-regional-hub')) {
          box.setAttribute('data-eqm-legacy-partners-hidden', '1');
          box.style.setProperty('display', 'none', 'important');
        }
        break;
      }
    }
  }

  function polishNativeGlobalCopy() {
    const root = document.getElementById('app') || document.body;
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = walker.nextNode())) {
      const v = n.nodeValue || '';
      if (/10\s*pays\s*actifs\s*·\s*4\s*Divisions/i.test(v)) {
        n.nodeValue = v.replace(/10\s*pays\s*actifs\s*·\s*4\s*Divisions/gi, 'Marchés locaux & livraison internationale');
      }
    }
  }

  function hideRedundantNativeFourSectorsGrids(root) {
    if (!root) return;
    // 1) Hide all .eqm-home-divisions outside our hub
    root.querySelectorAll('.eqm-home-divisions').forEach(el => {
      if (el.closest('#eqm-regional-hub')) return;
      el.setAttribute('data-eqm-r59-hidden', '1');
      el.style.setProperty('display', 'none', 'important');
      const nextSib = el.nextElementSibling;
      if (nextSib && nextSib.id !== 'eqm-regional-hub') {
        const nt = (nextSib.textContent || '');
        if (/Construction\s*&\s*BTP/i.test(nt) && /Agriculture\s*&\s*agro-industrie/i.test(nt) && !/Produits\s*Stock\s*Local/i.test(nt)) {
          nextSib.setAttribute('data-eqm-r59-hidden', '1');
          nextSib.style.setProperty('display', 'none', 'important');
        }
      }
    });
    // 2) Hide any other native 4-sector division card strip (e.g. "Équipements & Machines · 4 secteurs ›" under "Tous (766)")
    // Strictly never touch country filter bars or product cards (FCFA / XOF / Produits Stock Local)
    root.querySelectorAll('div, section').forEach(el => {
      if (el.closest('#eqm-regional-hub, #eqm-r70-footer-partners') || el.getAttribute('data-eqm-r59-hidden') === '1') return;
      const txt = (el.textContent || '').trim();
      if (txt.length < 30 || txt.length > 420) return;
      if (/FCFA|XOF|Produits\s*Stock\s*Local/i.test(txt)) return;
      const hasLegacy4Sec = /Équipements\s*&\s*Machines/i.test(txt) && /Matériaux\s*&/i.test(txt) && /4\s*secteurs/i.test(txt);
      const hasLegacySecPills = /Construction\s*&\s*BTP/i.test(txt) && /Industrie\s*&\s*fabrication/i.test(txt) && /Agriculture\s*&\s*agro-industrie/i.test(txt);
      if (hasLegacy4Sec || hasLegacySecPills) {
        // Only hide the tightest container wrapping those cards/pills (not a parent holding products)
        const childMatches = Array.from(el.children).some(ch => {
          const ct = (ch.textContent || '').trim();
          return (hasLegacy4Sec && /Équipements\s*&\s*Machines/i.test(ct) && /Matériaux\s*&/i.test(ct) && /4\s*secteurs/i.test(ct))
            || (hasLegacySecPills && /Construction\s*&\s*BTP/i.test(ct) && /Agriculture\s*&\s*agro-industrie/i.test(ct));
        });
        if (!childMatches) {
          el.setAttribute('data-eqm-r59-hidden', '1');
          el.style.setProperty('display', 'none', 'important');
        }
      }
    });
  }

  function findNativeFourSectorsAnchor() {
    const root = document.getElementById('app') || document.body;
    if (!root) return { anchorParent: null, anchorBefore: null };

    hideRedundantNativeFourSectorsGrids(root);

    const homeDivs = root.querySelector('.eqm-home-divisions');
    if (homeDivs && homeDivs.parentNode && !homeDivs.closest('#eqm-regional-hub')) {
      return { anchorParent: homeDivs.parentNode, anchorBefore: homeDivs };
    }

    const w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n2;
    while ((n2 = w2.nextNode())) {
      if (/Produits\s*Stock\s*Local/i.test(n2.nodeValue || '')) {
        let blk = n2.parentElement;
        while (blk && blk.parentElement && blk.parentElement !== root && blk.parentElement !== document.body && (blk.textContent || '').trim().length < 120) {
          blk = blk.parentElement;
        }
        if (blk && blk.parentNode && !blk.closest('#eqm-regional-hub')) {
          return { anchorParent: blk.parentNode, anchorBefore: blk };
        }
      }
    }
    return { anchorParent: null, anchorBefore: null };
  }

  function repairBrokenProductImages() {
    document.querySelectorAll('#app img, main img').forEach(img => {
      if (img.closest('#eqm-regional-hub, #eqm-pro-ads-strip, .eqm-iab-wrap, .eqm-iab-card, .eqm-iab-imgwrap, .eqm-ads-banner, .eqm-partners-wrap, header, nav, footer')) return;
      if (img.dataset.eqmImgChecked === '1') return;
      const rawSrc = img.getAttribute('src') || '';
      if (!rawSrc || rawSrc.startsWith('data:') || /ad-|logo|pwa-|icon|og-image|wikimedia|clearbit|simpleicons/i.test(rawSrc)) {
        img.dataset.eqmImgChecked = '1';
        return;
      }
      const fix = () => {
        const cur = img.getAttribute('src') || '';
        if (!img.dataset.eqmRelRetry && cur.startsWith('/assets/')) {
          img.dataset.eqmRelRetry = '1';
          img.src = cur.replace(/^\/assets\//, 'assets/');
          return;
        }
        if (img.naturalWidth === 0) {
          const card = img.closest('article, .card, .product-card');
          const heading = card ? card.querySelector('h3, h4, .title, .name, strong') : null;
          const title = (img.alt && img.alt.trim()) || (heading && heading.textContent.trim()) || 'Équipement EQUIPMALL';
          img.src = makeStudioFallbackSVG(title);
          img.style.objectFit = 'contain';
          img.style.background = '#FFFFFF';
        }
      };
      img.dataset.eqmImgChecked = '1';
      img.addEventListener('error', fix, { once: true });
    });
  }

  // Hook main top header search bar directly into the 119+ SN/ML/Global products
  function bindMainSearchBar() {
    const inp = document.querySelector('header input[type="search"], header input[placeholder*="Rechercher"], input[placeholder*="Rechercher produits"]');
    if (!inp || inp.dataset.eqmR63Bound === '1') return;
    inp.dataset.eqmR63Bound = '1';

    let dd = document.getElementById('eqm-r63-search-dd');
    if (!dd) {
      dd = document.createElement('div');
      dd.id = 'eqm-r63-search-dd';
      dd.style.display = 'none';
      document.body.appendChild(dd);
    }

    function positionDD() {
      const r = inp.getBoundingClientRect();
      dd.style.left = Math.max(8, r.left + window.scrollX) + 'px';
      dd.style.top = (r.bottom + window.scrollY + 6) + 'px';
      dd.style.width = Math.min(window.innerWidth - 16, Math.max(300, r.width)) + 'px';
    }

    function updateDD() {
      const q = (inp.value || '').trim().toLowerCase();
      if (q.length < 2) { dd.style.display = 'none'; return; }
      const pool = getCountryProducts('ALL');
      const hits = pool.filter(p => `${p.title} ${inferBrand(p)} ${p.sector} ${p.category} ${p.subcategory} ${p.description || ''}`.toLowerCase().includes(q)).slice(0, 8);
      if (!hits.length) { dd.style.display = 'none'; return; }
      positionDD();
      dd.innerHTML = `<div style="font-size:11px;font-weight:700;color:#64748B;padding:4px 8px 6px;">Produits disponibles (${hits.length}+ résultats)</div>` +
        hits.map((p, i) => {
          const c = COUNTRIES.find(x => x.code === (p.country || 'SN')) || COUNTRIES[0];
          const fb = makeStudioFallbackSVG(p.title, p.category);
          return `
            <div class="eqm-r63-sitem" data-hit="${i}">
              <img src="${p.image || fb}" alt="" data-fb="${fb}" onerror="this.onerror=null;this.src=this.dataset.fb;" />
              <div style="min-width:0;flex:1;">
                <div style="font-size:12.5px;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.title}</div>
                <div style="font-size:11px;color:#64748B;">${c.flag} ${c.name} · ${p.category}</div>
              </div>
              <div style="font-size:12.5px;font-weight:800;color:#4F46E5;white-space:nowrap;">${p.price_label}</div>
            </div>
          `;
        }).join('');
      dd.style.display = 'block';
      dd.querySelectorAll('[data-hit]').forEach(el => {
        el.onclick = () => {
          const p = hits[Number(el.dataset.hit)];
          const c = COUNTRIES.find(x => x.code === (p.country || 'SN')) || COUNTRIES[0];
          dd.style.display = 'none';
          openProductSheet(p, c);
        };
      });
    }

    inp.addEventListener('input', updateDD);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim().length >= 2) {
        dd.style.display = 'none';
        state.country = 'ALL';
        state.division_id = 'ALL';
        state.sector_id = 'ALL';
        state.category_id = 'ALL';
        state.subcategory_id = 'ALL';
        state.need = 'ALL';
        state.brand = 'ALL';
        state.q = inp.value.trim();
        const qBox = document.getElementById('eqm-c-q');
        if (qBox) qBox.value = state.q;
        mountAndRenderHub(true);
        const hub = document.getElementById('eqm-regional-hub');
        if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    document.addEventListener('click', (e) => {
      if (e.target !== inp && !dd.contains(e.target)) dd.style.display = 'none';
    });
  }

  function isHomeRoute() {
    const h = (window.location.hash || '').trim().toLowerCase();
    return !h || h === '#' || h === '#/' || h === '#/home' || h === '#/home/';
  }

  function mountAndRenderHub(forceRedraw) {
    if (!isHomeRoute()) {
      const existing = document.getElementById('eqm-regional-hub');
      if (existing) existing.style.display = 'none';
      return;
    }
    const existingShow = document.getElementById('eqm-regional-hub');
    if (existingShow) existingShow.style.display = '';
    const { anchorParent, anchorBefore } = findNativeFourSectorsAnchor();
    let sec = document.getElementById('eqm-regional-hub');

    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'eqm-regional-hub';
      sec.setAttribute('aria-label', 'Explorer par Division et Secteur');
      if (anchorParent && anchorBefore) {
        anchorParent.insertBefore(sec, anchorBefore);
      } else {
        const main = document.querySelector('#app main') || document.querySelector('main');
        if (main) main.insertBefore(sec, main.firstChild);
        else document.body.appendChild(sec);
      }
      forceRedraw = true;
    } else if (anchorParent && anchorBefore && sec.parentNode !== anchorParent) {
      anchorParent.insertBefore(sec, anchorBefore);
    }

    if (!forceRedraw && sec.dataset.rendered === '1') return;
    sec.dataset.rendered = '1';


    const brandHtml = BRAND_LOGOS.concat(BRAND_LOGOS).map(b =>
      `<button type="button" class="eqm-r63-brand-btn" data-brand-logo="${b.key}" title="Filtrer ${b.label}">${renderLogoContent(b)}</button>`
    ).join('');

    sec.innerHTML = `
      <div class="eqm-r63-head">
        <div>
          <div class="eqm-r63-eyebrow">EQUIPMALL GLOBAL MARKETPLACE</div>
          <h2 class="eqm-r63-title">Explorer par Division &amp; Secteur</h2>
          <div class="eqm-r63-sub">Équipements, matériaux, commerce international &amp; services — disponible localement et en livraison internationale.</div>
        </div>
        <span class="eqm-r63-badge"><span class="eqm-r63-badge-dot"></span><span id="eqm-rg-total"></span></span>
      </div>

      <div class="eqm-r63-brands-wrap" aria-label="Marques officielles">
        <div class="eqm-r63-brands-label">Marques Officielles</div>
        <div class="eqm-r63-marquee" id="eqm-r63-marquee">${brandHtml}</div>
      </div>

      <div class="eqm-r63-divs" id="eqm-r63-divs"></div>

      <div class="eqm-r63-sec-box">
        <div class="eqm-r63-sec-label">
          <span id="eqm-r63-sec-heading">Secteurs</span>
          <span id="eqm-r63-sec-count"></span>
        </div>
        <div class="eqm-r63-pills" id="eqm-r63-sec-pills"></div>
      </div>

      <div class="eqm-r63-strip" id="eqm-r63-needs"></div>
      <div class="eqm-r63-strip" id="eqm-r68-avail"></div>
      <div class="eqm-r63-strip" id="eqm-rg-countries"></div>

      <div class="eqm-r63-filters">
        <div class="eqm-r63-field">
          <label for="eqm-c-cat">Catégorie</label>
          <select id="eqm-c-cat" class="eqm-r63-sel"></select>
        </div>
        <div class="eqm-r63-field">
          <label for="eqm-c-sub">Sous-catégorie</label>
          <select id="eqm-c-sub" class="eqm-r63-sel"></select>
        </div>
        <div class="eqm-r63-field">
          <label for="eqm-c-brand">Marque</label>
          <select id="eqm-c-brand" class="eqm-r63-sel"></select>
        </div>
        <div class="eqm-r63-field">
          <label for="eqm-c-sort">Trier par</label>
          <select id="eqm-c-sort" class="eqm-r63-sel">
            <option value="featured">Pertinence</option>
            <option value="price_asc">Prix croissant ↑</option>
            <option value="price_desc">Prix décroissant ↓</option>
            <option value="brand_az">Marque A → Z</option>
          </select>
        </div>
        <div class="eqm-r63-field">
          <label for="eqm-c-q">Recherche rapide</label>
          <input id="eqm-c-q" class="eqm-r63-inp" placeholder="Frigo, clim, four, LG..." />
        </div>
      </div>

      <div class="eqm-r63-grid" id="eqm-rg-grid"></div>
      <div class="eqm-r63-more-wrap" id="eqm-r63-more-wrap"></div>
    `;

    bindAndRender();
  }

  function bindAndRender() {
    const divsEl = document.getElementById('eqm-r63-divs');
    const secPillsEl = document.getElementById('eqm-r63-sec-pills');
    const secHeading = document.getElementById('eqm-r63-sec-heading');
    const secCount = document.getElementById('eqm-r63-sec-count');
    const needsEl = document.getElementById('eqm-r63-needs');
    const availEl = document.getElementById('eqm-r68-avail');
    const ctryEl = document.getElementById('eqm-rg-countries');
    const catSel = document.getElementById('eqm-c-cat');
    const subSel = document.getElementById('eqm-c-sub');
    const brandSel = document.getElementById('eqm-c-brand');
    const sortSel = document.getElementById('eqm-c-sort');
    const qInp = document.getElementById('eqm-c-q');
    const gridEl = document.getElementById('eqm-rg-grid');
    const totalEl = document.getElementById('eqm-rg-total');
    const moreWrap = document.getElementById('eqm-r63-more-wrap');
    const marqueeEl = document.getElementById('eqm-r63-marquee');
    if (!divsEl || !gridEl) return;

    if (qInp && state.q) qInp.value = state.q;
    if (sortSel) sortSel.value = state.sort;

    if (marqueeEl) {
      marqueeEl.querySelectorAll('[data-brand-logo]').forEach(btn => {
        btn.onclick = () => {
          const b = btn.dataset.brandLogo;
          state.brand = (state.brand === b) ? 'ALL' : b;
          state.division_id = 'ALL';
          state.sector_id = 'ALL';
          state.category_id = 'ALL';
          state.subcategory_id = 'ALL';
          state.need = 'ALL';
          state.limit = 12;
          refreshAll();
        };
      });
    }

    function syncBrandLogosActive() {
      if (!marqueeEl) return;
      marqueeEl.querySelectorAll('[data-brand-logo]').forEach(btn => {
        btn.classList.toggle('active', state.brand.toLowerCase() === btn.dataset.brandLogo.toLowerCase());
      });
    }

    function renderDivisions() {
      const allSecs = Object.values(TAXONOMY.sectors);
      divsEl.innerHTML = Object.values(TAXONOMY.divisions).map(d => {
        const cnt = allSecs.filter(s => s.division_id === d.id).length;
        const active = state.division_id === d.id ? 'active' : '';
        return `
          <button type="button" class="eqm-r63-div-card ${active}" data-div="${d.id}">
            <div class="eqm-r63-div-top">
              <span class="eqm-r63-div-ico">${DIV_ICONS[d.id] || ''}</span>
              <span style="font-size:11px;color:#94A3B8;font-weight:700;">›</span>
            </div>
            <div class="eqm-r63-div-name">${DIV_SHORT[d.id] || d.name}</div>
            <div class="eqm-r63-div-meta">${cnt} secteurs</div>
          </button>
        `;
      }).join('');
      divsEl.querySelectorAll('[data-div]').forEach(btn => {
        btn.onclick = () => {
          state.division_id = (state.division_id === btn.dataset.div) ? 'ALL' : btn.dataset.div;
          state.sector_id = 'ALL';
          state.category_id = 'ALL';
          state.subcategory_id = 'ALL';
          state.need = 'ALL';
          state.limit = 12;
          refreshAll();
        };
      });
    }

    function renderSectors() {
      const secs = Object.values(TAXONOMY.sectors).filter(s =>
        state.division_id === 'ALL' || s.division_id === state.division_id
      );
      secHeading.textContent = state.division_id === 'ALL'
        ? 'Tous les secteurs'
        : `Secteurs · ${DIV_SHORT[state.division_id] || state.division_id}`;
      secCount.textContent = `${secs.length} secteurs`;

      const pool = getCountryProducts(state.country);
      secPillsEl.innerHTML = [
        `<button type="button" class="eqm-r63-pill ${state.sector_id === 'ALL' ? 'active' : ''}" data-sec="ALL">Tous</button>`
      ].concat(secs.map(s => {
        const c = pool.filter(p => p.sector_id === s.id).length;
        return `<button type="button" class="eqm-r63-pill ${state.sector_id === s.id ? 'active' : ''}" data-sec="${s.id}">${s.name}${c ? ' (' + c + ')' : ''}</button>`;
      })).join('');
      secPillsEl.querySelectorAll('[data-sec]').forEach(btn => {
        btn.onclick = () => {
          state.sector_id = btn.dataset.sec;
          state.category_id = 'ALL';
          state.subcategory_id = 'ALL';
          state.need = 'ALL';
          state.limit = 12;
          refreshAll();
        };
      });
    }

    function renderNeeds() { if (state.division_id !== "ALL" && state.division_id !== "EQUIPMENT") { needsEl.style.display = "none"; return; } needsEl.style.display = "";
      needsEl.innerHTML = NEEDS_SHORTCUTS.map(n =>
        `<button type="button" class="eqm-r63-chip need ${state.need === n.id ? 'active' : ''}" data-need="${n.id}">${n.label}</button>`
      ).join('');
      needsEl.querySelectorAll('[data-need]').forEach(btn => {
        btn.onclick = () => {
          state.need = btn.dataset.need;
          if (state.need !== 'ALL') {
            state.division_id = 'ALL';
            state.sector_id = 'ALL';
            state.category_id = 'ALL';
            state.subcategory_id = 'ALL';
          }
          state.limit = 12;
          refreshAll();
        };
      });
    }

    function renderCountries() {
      const allCnt = getCountryProducts('ALL').length;
      const pills = [`<button type="button" class="eqm-r63-chip ${state.country === 'ALL' ? 'active' : ''}" data-c="ALL">🌍 Tous les pays (${allCnt})</button>`]
        .concat(COUNTRIES.map(c => {
          const cnt = getCountryProducts(c.code).length;
          return `<button type="button" class="eqm-r63-chip ${state.country === c.code ? 'active' : ''}" data-c="${c.code}">${c.flag} ${c.name} (${cnt})</button>`;
        }));
      ctryEl.innerHTML = pills.join('');
      ctryEl.querySelectorAll('[data-c]').forEach(btn => {
        btn.onclick = () => {
          state.country = btn.dataset.c;
          state.limit = 12;
          refreshAll();
        };
      });
    }

    function renderCascadeSelects() {
      const validSecIds = new Set(
        Object.values(TAXONOMY.sectors)
          .filter(s => state.division_id === 'ALL' || s.division_id === state.division_id)
          .map(s => s.id)
      );
      const cats = Object.values(TAXONOMY.categories).filter(c =>
        state.sector_id !== 'ALL' ? c.sector_id === state.sector_id : validSecIds.has(c.sector_id)
      );
      if (state.category_id !== 'ALL' && !cats.some(c => c.id === state.category_id)) state.category_id = 'ALL';
      catSel.innerHTML = `<option value="ALL">Toutes les catégories</option>` +
        cats.map(c => `<option value="${c.id}" ${state.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('');

      const validCatIds = new Set(cats.map(c => c.id));
      const subs = Object.values(TAXONOMY.subcategories).filter(sc =>
        state.category_id !== 'ALL' ? sc.category_id === state.category_id : validCatIds.has(sc.category_id)
      );
      if (state.subcategory_id !== 'ALL' && !subs.some(sc => sc.id === state.subcategory_id)) state.subcategory_id = 'ALL';
      subSel.innerHTML = `<option value="ALL">Toutes les sous-catégories</option>` +
        subs.map(sc => `<option value="${sc.id}" ${state.subcategory_id === sc.id ? 'selected' : ''}>${sc.name}</option>`).join('');

      const brandSet = new Set(['LG', 'Sharp', 'Roch', 'Samsung', 'Hyundai', 'Tecno', 'Apple', 'Binatone', 'Nexon', 'Symphony']);
      getCountryProducts(state.country).forEach(p => { const b = inferBrand(p); if (b) brandSet.add(b); });
      brandSel.innerHTML = '<option value="ALL">Toutes les marques</option>' +
        Array.from(brandSet).sort().map(b =>
          `<option value="${b}" ${state.brand.toLowerCase() === b.toLowerCase() ? 'selected' : ''}>${b}</option>`
        ).join('');
    }

    function renderProducts() {
      const all = getCountryProducts(state.country);
      const q = (state.q || '').trim().toLowerCase();
      const needObj = NEEDS_SHORTCUTS.find(n => n.id === state.need);

      if (availEl) {
        const avOpts = [
          { id: 'ALL', label: 'Tous les stocks' },
          { id: 'local', label: '✅ Disponible localement' },
          { id: 'import', label: '✈️ Sur commande · Import' }
        ];
        availEl.innerHTML = avOpts.map(a =>
          `<button type="button" class="eqm-r63-chip ${state.availability === a.id ? 'active' : ''}" data-avail="${a.id}">${a.label}</button>`
        ).join('');
        availEl.querySelectorAll('[data-avail]').forEach(btn => {
          btn.onclick = () => {
            state.availability = btn.dataset.avail;
            state.limit = 12;
            refreshAll();
          };
        });
      }
      let filtered = all.filter(p => {
        if (state.availability === 'local' && p.stock_local === false) return false;
        if (state.availability === 'import' && p.stock_local !== false) return false;
        if (state.division_id !== 'ALL' && p.division_id !== state.division_id) return false;
        if (state.sector_id !== 'ALL' && p.sector_id !== state.sector_id) return false;
        if (state.category_id !== 'ALL' && p.category_id !== state.category_id) return false;
        if (state.subcategory_id !== 'ALL' && p.subcategory_id !== state.subcategory_id) return false;
        if (state.brand !== 'ALL' && inferBrand(p).toLowerCase() !== state.brand.toLowerCase()) return false;
        if (needObj && needObj.match && !needObj.match(p)) return false;
        if (q) {
          const hay = `${p.title} ${inferBrand(p)} ${p.sector} ${p.category} ${p.subcategory} ${p.description || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (state.sort === 'price_asc') filtered = filtered.slice().sort((a, b) => parseNumericPrice(a) - parseNumericPrice(b));
      else if (state.sort === 'price_desc') filtered = filtered.slice().sort((a, b) => parseNumericPrice(b) - parseNumericPrice(a));
      else if (state.sort === 'brand_az') filtered = filtered.slice().sort((a, b) => inferBrand(a).localeCompare(inferBrand(b)));

      const cLabel = state.country === 'ALL' ? 'Tous les pays' : ((COUNTRIES.find(c => c.code === state.country) || {}).name || state.country);
      totalEl.textContent = `${filtered.length} offre${filtered.length > 1 ? 's' : ''} · ${cLabel}`;

      if (!filtered.length) {
        gridEl.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:28px 14px;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:14px;">
            <div style="font-weight:700;font-size:14.5px;color:#0F172A;margin-bottom:4px;">Aucune offre sur ce filtre précis</div>
            <div style="font-size:12.5px;color:#64748B;margin-bottom:12px;">Réinitialisez les filtres pour parcourir l'ensemble du catalogue disponible.</div>
            <button type="button" id="eqm-r63-reset" class="eqm-r63-more">Voir tout le catalogue</button>
          </div>
        `;
        const rb = document.getElementById('eqm-r63-reset');
        if (rb) rb.onclick = () => {
          state.country = 'ALL'; state.division_id = 'ALL'; state.sector_id = 'ALL';
          state.category_id = 'ALL'; state.subcategory_id = 'ALL'; state.brand = 'ALL';
          state.need = 'ALL'; state.availability = 'ALL'; state.q = ''; qInp.value = '';
          refreshAll();
        };
        moreWrap.innerHTML = '';
        return;
      }

      const slice = filtered.slice(0, state.limit);
      gridEl.innerHTML = slice.map((p, idx) => {
        const cInfo = COUNTRIES.find(c => c.code === (p.country || (state.country !== 'ALL' ? state.country : 'SN'))) || COUNTRIES[0];
        const brand = inferBrand(p);
        const fb = makeStudioFallbackSVG(p.title, p.category);
        const cardPhotos = getProductPhotos(p, fb);
        const imgSrc = cardPhotos[0] || fb;
        const desc = buildCommercialDesc(p);
        return `
          <article class="eqm-r63-card" data-open="${idx}">
            <div class="eqm-r63-imgbox">
              <img src="${imgSrc}" alt="${p.title.replace(/"/g, '&quot;')}" loading="lazy" data-fb="${fb}" onerror="if(!this.dataset.eqmRetry&&this.getAttribute('src').startsWith('/assets/')){this.dataset.eqmRetry='1';this.src=this.getAttribute('src').replace(/^\/assets\//,'assets/');return;}this.onerror=null;this.src=this.dataset.fb;" />
              <span class="eqm-r63-tag-loc" style="${p.stock_local === false ? 'background:rgba(67,56,202,.92);' : ''}">${p.stock_local === false ? '✈️ Sur commande · Import' : `${cInfo.flag} ${cInfo.code} · Local`}</span>
              <span class="eqm-r63-tag-brand">${brand}</span>
              ${cardPhotos.length > 1 ? `<span class="eqm-r79-multi-badge">📷 ${cardPhotos.length}</span>` : ''}
            </div>
            <div class="eqm-r63-body">
              <div class="eqm-r63-crumb">${p.sector} › ${p.category}</div>
              <div class="eqm-r63-pname">${p.title}</div>
              <div class="eqm-r63-pdesc">${desc}</div>
              <div class="eqm-r63-foot">
                <span class="eqm-r63-price">${p.price_label}</span>
                <div class="eqm-r63-actions">
                  <button type="button" class="eqm-r63-btn-view" data-view="${idx}">Détails</button>
                  <button type="button" class="eqm-r63-btn-cart" data-cart="${idx}" title="Ajouter au panier">🛒</button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');

      gridEl.querySelectorAll('[data-open]').forEach(card => {
        card.onclick = (e) => {
          const i = Number(card.dataset.open);
          const p = slice[i];
          const cInfo = COUNTRIES.find(c => c.code === (p.country || (state.country !== 'ALL' ? state.country : 'SN'))) || COUNTRIES[0];
          if (e.target.closest('[data-cart]')) {
            e.stopPropagation();
            addToCart(p, cInfo);
            return;
          }
          openProductSheet(p, cInfo);
        };
      });

      if (filtered.length > state.limit) {
        moreWrap.innerHTML = `<button type="button" id="eqm-r63-more-btn" class="eqm-r63-more">Afficher plus (${filtered.length - state.limit} offres)</button>`;
        document.getElementById('eqm-r63-more-btn').onclick = () => {
          state.limit += 16;
          renderProducts();
        };
      } else {
        moreWrap.innerHTML = '';
      }
    }

    function refreshAll() {
      syncBrandLogosActive();
      renderDivisions();
      renderSectors();
      renderNeeds();
      renderCountries();
      renderCascadeSelects();
      renderProducts();
    }

    catSel.onchange = () => { state.category_id = catSel.value; state.subcategory_id = 'ALL'; state.limit = 12; refreshAll(); };
    subSel.onchange = () => { state.subcategory_id = subSel.value; state.limit = 12; renderProducts(); };
    brandSel.onchange = () => { state.brand = brandSel.value; state.limit = 12; refreshAll(); };
    sortSel.onchange = () => { state.sort = sortSel.value; renderProducts(); };
    qInp.oninput = () => { state.q = qInp.value; state.limit = 12; renderProducts(); };

    refreshAll();
  }

  function normalizeHomeRoute() {
    const h = (window.location.hash || '').toLowerCase();
    if (h === '#/home' || h === '#/home/' || h === '#home') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        window.location.hash = '';
      } catch (e) {
        window.location.href = window.location.pathname;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function installHomeRouteGuard() {
    if (window.__EQM_HOME_GUARD_R64) return;
    window.__EQM_HOME_GUARD_R64 = true;
    normalizeHomeRoute();
    window.addEventListener('hashchange', normalizeHomeRoute);
    document.addEventListener('click', (e) => {
      const target = e.target && e.target.closest ? e.target.closest('a, button') : null;
      if (!target) return;
      const href = (target.getAttribute('href') || '').trim().toLowerCase();
      const route = (target.getAttribute('data-route') || '').trim().toLowerCase();
      const txt = (target.textContent || '').trim().toLowerCase();
      const inNav = !!target.closest('nav, footer, header, .bottom-nav, .mobile-nav');
      if (href === '#/home' || href === '#home' || route === 'home' || (inNav && (txt === 'accueil' || txt === 'home'))) {
        if (window.location.hash && window.location.hash !== '#') {
          e.preventDefault();
          e.stopPropagation();
          window.location.href = window.location.pathname;
        }
      }
    }, true);
  }


  function mountFooterPartnersStrip() {
    if (!isHomeRoute()) {
      const old = document.getElementById('eqm-r70-footer-partners');
      if (old) old.style.display = 'none';
      return;
    }
    let sec = document.getElementById('eqm-r70-footer-partners');
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'eqm-r70-footer-partners';
      sec.setAttribute('aria-label', 'Partenaires, Institutions et Moyens de Paiement');
      const partnersHtml = PARTNER_ALL_LOGOS.concat(PARTNER_ALL_LOGOS).map(p =>
        `<span class="eqm-r63-brand-btn" style="cursor:default;" title="${p.label}">${renderLogoContent(p)}</span>`
      ).join('');
      sec.innerHTML = `
        <div class="eqm-r70-fp-head">
          <h3 class="eqm-r70-fp-title">Partenaires, Institutions &amp; Paiements</h3>
          <span class="eqm-r70-fp-sub">Banques de développement, Mobile Money &amp; transferts internationaux</span>
        </div>
        <div style="overflow:hidden;">
          <div class="eqm-r63-marquee eqm-r63-marquee-partners">${partnersHtml}</div>
        </div>
      `;
    }
    sec.style.display = '';
    const footer = document.querySelector('footer.footer, #app footer, footer');
    if (footer && footer.parentNode) {
      if (sec.nextSibling !== footer) footer.parentNode.insertBefore(sec, footer);
    } else {
      const root = document.querySelector('#app main') || document.getElementById('app') || document.body;
      if (root && sec.parentNode !== root) root.appendChild(sec);
    }
  }

  function boot() {
    installHomeRouteGuard();
    injectCSS();
    window.EQM_REGIONAL = {
      version: 'R79', ensureMounted: () => { if (isHomeRoute() === false) return; if (document.getElementById('eqm-regional-hub') === null) mountAndRenderHub(true); if (document.getElementById('eqm-r70-footer-partners') === null) mountFooterPartnersStrip(); hideRedundantNativeFourSectorsGrids(document.getElementById('app') || document.body); },
      taxonomy: TAXONOMY,
      countries: COUNTRIES,
      getCountryProducts,
      jumpToCountry: (code) => {
        state.country = code || 'ALL';
        state.division_id = 'ALL';
        state.sector_id = 'ALL';
        state.category_id = 'ALL';
        state.subcategory_id = 'ALL';
        state.need = 'ALL';
        state.brand = 'ALL';
        state.limit = 12;
        mountAndRenderHub(true);
        const el = document.getElementById('eqm-regional-hub');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    polishNativeGlobalCopy();
    upgradeNativeInstitutionsStrip();
    mountAndRenderHub(true);
    mountFooterPartnersStrip();
    repairBrokenProductImages();
    bindMainSearchBar();

    [350, 1200].forEach(ms => setTimeout(() => {
      polishNativeGlobalCopy();
    upgradeNativeInstitutionsStrip();
      const a = findNativeFourSectorsAnchor();
      const sec = document.getElementById('eqm-regional-hub');
      if (!sec) mountAndRenderHub(true);
      else if (a.anchorParent && a.anchorBefore && sec.nextSibling !== a.anchorBefore) a.anchorParent.insertBefore(sec, a.anchorBefore);
      mountFooterPartnersStrip();
      repairBrokenProductImages();
      bindMainSearchBar();
    }, ms));

    // R79 Strict Zero-Cascade Stability: NO continuous MutationObserver on #app!
    // One clean settled check after SPA initial mount + hashchange only.
    [900, 1600, 2600].forEach(ms => setTimeout(() => {
      if (!isHomeRoute()) return;
      if (!document.getElementById('eqm-regional-hub')) { mountAndRenderHub(true); }
      hideRedundantNativeFourSectorsGrids(document.getElementById('app') || document.body);
      if (!document.getElementById('eqm-r70-footer-partners')) mountFooterPartnersStrip();
    }, ms));
    window.addEventListener('hashchange', () => setTimeout(() => {
      mountAndRenderHub(false);
      mountFooterPartnersStrip();
      repairBrokenProductImages();
      bindMainSearchBar();
    }, 120));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
