export const DIVISIONS_15 = [
  { code: '01', icon: '🏠', label: 'Équipements domestiques & électroménagers', short: 'Domestique & Électro' },
  { code: '02', icon: '🪑', label: 'Mobilier, meubles & aménagement', short: 'Mobilier & Aménagement' },
  { code: '03', icon: '💻', label: 'Informatique, électronique & télécommunications', short: 'IT, Électronique & Télécom' },
  { code: '04', icon: '⚡', label: 'Électricité, énergie & solutions solaires', short: 'Électricité & Solaire' },
  { code: '05', icon: '🏗️', label: 'Construction, bâtiment & travaux publics', short: 'Construction & BTP' },
  { code: '06', icon: '🏭', label: 'Machines, équipements & installations industrielles', short: 'Machines Industrielles' },
  { code: '07', icon: '🌾', label: 'Agriculture, élevage & agro-industrie', short: 'Agriculture & Agro' },
  { code: '08', icon: '🚛', label: 'Transport, automobile & mobilité', short: 'Transport & Auto' },
  { code: '09', icon: '🔧', label: "Outillage, quincaillerie & équipements d'atelier", short: 'Outillage & Atelier' },
  { code: '10', icon: '🧱', label: 'Matières premières, matériaux & fournitures industrielles', short: 'Matières Premières' },
  { code: '11', icon: '⚙️', label: 'Pièces de rechange, composants & accessoires', short: 'Pièces & Composants' },
  { code: '12', icon: '🏥', label: 'Équipements médicaux, laboratoire & santé', short: 'Médical & Santé' },
  { code: '13', icon: '🍽️', label: 'Équipements commerciaux, hôteliers & restauration', short: 'Commerce, Hôtel & CHR' },
  { code: '14', icon: '🛡️', label: 'Sécurité, protection & environnement', short: 'Sécurité & Environnement' },
  { code: '15', icon: '🎓', label: 'Équipements éducatifs, scientifiques & institutionnels', short: 'Éducation & Institutions' },
];

export const DIVS = DIVISIONS_15.map((d) => d.label);

export const OFFICIAL_SECTORS = [
  'Gros électroménager',
  'Petit électroménager',
  'Audiovisuel',
  'Climatisation',
  'Confort domestique',
  'Mobilier résidentiel',
  'Mobilier professionnel',
  'Mobilier commercial',
  'Mobilier institutionnel',
  'Agencement',
  'Informatique',
  'Réseaux',
  'Télécommunications',
  'Électronique',
  'Sécurité numérique',
  'Production énergétique',
  'Stockage énergétique',
  'Distribution électrique',
  'Installation électrique',
  'Éclairage',
  'Énergie renouvelable',
  'Gros œuvre',
  'Second œuvre',
  'Menuiserie',
  'Plomberie',
  'Étanchéité',
  'Travaux publics',
  'Machines de production',
  'Machines de conditionnement',
  'Équipements de manutention',
  'Équipements hydrauliques',
  'Équipements pneumatiques',
  'Traitement industriel',
  'Machinisme agricole',
  'Matériel agricole',
  'Irrigation',
  'Élevage',
  'Aquaculture',
  'Transformation agroalimentaire',
  'Intrants agricoles',
  'Véhicules légers',
  'Véhicules lourds',
  'Deux-roues & Tricycles',
  'Transport logistique',
  'Mobilité électrique',
  'Équipements de transport & Garage',
  'Outillage manuel',
  'Outillage électrique',
  'Outillage pneumatique',
  'Quincaillerie',
  "Équipement d'atelier",
  'Métrologie',
  'Matières premières métalliques',
  'Matières premières plastiques',
  'Matières premières ligneuses',
  'Matières premières minérales',
  'Matières chimiques industrielles',
  'Textiles industriels',
  'Matières premières agricoles',
  'Pièces automobiles',
  'Pièces industrielles',
  'Pièces électriques',
  'Pièces électroniques',
  'Pièces agricoles',
  'Accessoires',
  'Consommables techniques',
  'Équipements hospitaliers',
  'Diagnostic médical',
  'Laboratoire',
  'Équipements dentaires',
  'Consommables médicaux',
  'Stérilisation',
  'Équipements de cuisine professionnelle',
  'Réfrigération commerciale',
  'Équipements de magasin',
  'Équipements hôteliers',
  'Buanderie professionnelle',
  'Équipements de restauration',
  'Protection individuelle (EPI)',
  'Sécurité incendie',
  'Surveillance',
  'Protection industrielle',
  'Environnement',
  "Traitement de l'eau",
  'Mobilier scolaire',
  'Matériel pédagogique',
  'Laboratoires éducatifs',
  'Équipements sportifs',
  'Équipements administratifs',
  'Ateliers de formation',
];

export const COMPLEMENTARY_AXES = {
  conditions: ['Neuf', 'Occasion', 'Reconditionné'],
  saleModes: ['Achat', 'Location', 'Leasing'],
  availability: ['Disponible localement', 'Sur commande / Import', 'Précommande B2B'],
};

export const norm = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export const tokens = (value) => norm(value).split(/\s+/).filter(Boolean);

export function uniqueValues(arr = []) {
  return [...new Set(arr.map((v) => String(v || '').trim()).filter(Boolean))];
}

export function resolveTaxCode(taxonomy, division, sector, cat, subcat) {
  const divs = taxonomy?.divisions || [];
  const dObj = divs.find((d) => d.label === division || d.code === division);
  if (!dObj) return '';
  const sObj = (dObj.sectors || []).find((s) => s.label === sector || s.code === sector);
  if (!sObj) return dObj.code;
  const cObj = (sObj.categories || []).find((c) => c.name === cat || c.code === cat);
  if (!cObj) return sObj.code;
  const scObj = (cObj.subcategories || []).find(
    (sc) => (typeof sc === 'string' ? sc === subcat : sc.name === subcat || sc.code === subcat)
  );
  if (scObj && typeof scObj === 'object' && scObj.code) return scObj.code;
  return cObj.code || sObj.code;
}

export function matchesProduct(product, query) {
  const words = tokens(query);
  if (!words.length) return true;
  const p = product || {};
  const haystack = norm(
    [
      p.name,
      p.desc,
      p.description,
      p.taxCode,
      p.divisionCode,
      p.division,
      p.sector,
      p.cat,
      p.category,
      p.subcat,
      p.subcategory,
      p.brand,
      p.manufacturer,
      p.seller,
      p.country,
      p.origin,
      p.city,
      p.condition,
      p.saleMode,
      p.availabilityType,
      Array.isArray(p.usageTags) ? p.usageTags.join(' ') : p.usageTags,
    ]
      .filter(Boolean)
      .join(' ')
  );
  return words.every((w) => haystack.includes(w));
}
