const GENERIC_PATTERNS = [
  /photo-pending/i,
  /placeholder/i,
  /no-?image/i,
  /default[-_]?prod/i,
  /ad-container-freight/i,
  /ad-raw-materials/i,
  /ad-escrow-fintech/i,
  /ad-b2g-procurement/i,
  /category-square\//i,
  /hero-industrial/i,
  /favicon/i,
  /logo(-light)?\.svg/i,
  /^data:image\/svg/i,
  /\.svg(\?|$)/i,
];

export function buildImageUsageMap(products = []) {
  const counts = new Map();
  for (const p of products) {
    const u = String(p?.imageUrl || p?.img || '').trim();
    if (!u) continue;
    counts.set(u, (counts.get(u) || 0) + 1);
  }
  return counts;
}

export function classifyProductImage(product, usageMap = null) {
  const url = String(product?.imageUrl || product?.img || '').trim();
  if (!url) {
    return { isGeneric: true, reason: 'Image manquante', dupCount: 0 };
  }
  if (product?.imageStatus === 'verified_real' && !GENERIC_PATTERNS.some((re) => re.test(url))) {
    return { isGeneric: false, reason: 'Photo réelle vérifiée', dupCount: 1 };
  }
  for (const re of GENERIC_PATTERNS) {
    if (re.test(url)) {
      return { isGeneric: true, reason: 'Visuel générique / bannière', dupCount: usageMap?.get(url) || 1 };
    }
  }
  const dupCount = usageMap ? (usageMap.get(url) || 1) : 1;
  if (dupCount >= 3) {
    return { isGeneric: true, reason: `Image dupliquée (${dupCount} produits)`, dupCount };
  }
  return { isGeneric: false, reason: 'Photo produit', dupCount };
}
