/**
 * EQUIPMALL V11.4 — Pont Live Non-Destructif V6 → V11
 * Connecte en temps réel les outils historiques V6 (Import CSV en masse, CMS Bandeaux/Annonces,
 * Payouts UEMOA & Remboursements partiels, Anti-Fraude Vendeurs, Thème Couleurs & PIN Maître)
 * au moteur V11 sans supprimer ni casser aucun module existant.
 */

export const K_V6_PUB = 'eqm_v6_published_products';
export const K_V6_CMS = 'eqm_v6_cms_entries';
export const K_V6_THEME = 'eqm_v6_theme_cfg';
export const K_V11_PAYOUTS = 'eqm_v11_uemoa_payouts';
export const K_V11_FRAUD = 'eqm_v11_fraud_blocklist';
export const V6_BRIDGE_EVENT = 'eqm-v6-v11-bridge-updated';

export interface CmsBannerItem {
  id: string;
  title: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  tone: 'violet' | 'orange' | 'emerald' | 'navy';
  active: boolean;
  updatedAt: string;
}

export interface UemoaPayoutRecord {
  id: string;
  beneficiaryName: string;
  country: string;
  channel: string;
  accountRef: string;
  amountXof: number;
  type: 'PAYOUT_VENDEUR' | 'REMBOURSEMENT_PARTIEL';
  mtcnRef?: string;
  status: 'EN_ATTENTE' | 'VALIDÉ_PAYÉ';
  createdAt: string;
}

export interface FraudBlockEntry {
  id: string;
  identifier: string; // email, téléphone ou nom entreprise
  reason: string;
  active: boolean;
  createdAt: string;
}

function emitBridgeUpdate(): void {
  try {
    window.dispatchEvent(new Event(V6_BRIDGE_EVENT));
  } catch {}
}

/* 1. IMPORT CSV EN MASSE & PUBLICATIONS V6 → CATALOGUE LIVE 10 MARKETPLACES */
export function loadV6PublishedRawCatalog(): any[] {
  try {
    const raw = localStorage.getItem(K_V6_PUB);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x: any) => x && (x.title || x.name))
      .map((x: any, idx: number) => ({
        id: String(x.id || `V6CSV-${idx + 1}`),
        title: String(x.title || x.name),
        name: String(x.title || x.name),
        category: String(x.division || x.category || 'Machines, équipements & industrie'),
        division: String(x.division || x.category || 'Machines, équipements & industrie'),
        sector: String(x.sector || x.category || 'Catalogue V6/CSV'),
        marketplace: String(x.marketplace || x.targetMarketplace || 'products'),
        targetMarketplace: String(x.marketplace || x.targetMarketplace || 'products'),
        price: Number(x.price || x.priceXof || 0) > 0 ? Number(x.price || x.priceXof) : null,
        price_xof: Number(x.price || x.priceXof || 0) > 0 ? Number(x.price || x.priceXof) : null,
        currency: 'XOF',
        country: String(x.country || 'TG'),
        city: String(x.city || 'Lomé'),
        stock: Number(x.stock || 5),
        image: String(x.image || x.img || '/assets/marketplaces/items/preset-ind-01.jpg'),
        img: String(x.image || x.img || '/assets/marketplaces/items/preset-ind-01.jpg'),
        description: String(x.description || `${x.title || x.name} — importé depuis le Studio CSV/V6 EQUIPMALL.`),
        vendor: String(x.vendor || 'EQUIPMALL Direct (Import CSV)'),
        isLocalOffer: true,
        isV6BridgeSynced: true,
        offerType: Number(x.price || x.priceXof || 0) > 0 ? 'DIRECT' : 'QUOTE',
      }));
  } catch {
    return [];
  }
}

export function importCsvTextToLiveCatalog(params: {
  csvText: string;
  marketplace: string;
  division: string;
  defaultCountry?: string;
}): { imported: number; total: number } {
  const lines = String(params.csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return { imported: 0, total: 0 };

  let existing: any[] = [];
  try {
    const raw = localStorage.getItem(K_V6_PUB);
    if (raw) existing = JSON.parse(raw);
    if (!Array.isArray(existing)) existing = [];
  } catch {
    existing = [];
  }

  const added: any[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Ignorer la ligne d'en-tête si détectée
    if (i === 0 && /titre|title|nom|produit/i.test(line) && /prix|price/i.test(line)) continue;
    const sep = line.includes(';') ? ';' : line.includes('\t') ? '\t' : ',';
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    const title = cols[0];
    if (!title) continue;
    const price = Number(String(cols[1] || '0').replace(/[^\d.]/g, '')) || 0;
    const city = cols[2] || 'Lomé';
    const country = cols[3] || params.defaultCountry || 'TG';
    const image = cols[4] || '/assets/marketplaces/items/preset-ind-01.jpg';
    const description = cols[5] || `${title} — importé en masse (CSV) et synchronisé SEO.`;

    added.push({
      id: `CSV-${Date.now().toString(36).toUpperCase()}-${i}`,
      title,
      price,
      city,
      country,
      image,
      description,
      marketplace: params.marketplace || 'products',
      division: params.division || 'Machines, équipements & industrie',
      stock: 10,
      createdAt: new Date().toISOString(),
    });
  }

  const next = [...added, ...existing];
  try {
    localStorage.setItem(K_V6_PUB, JSON.stringify(next));
  } catch {}
  emitBridgeUpdate();
  return { imported: added.length, total: next.length };
}

export function clearV6ImportedProducts(): void {
  try {
    localStorage.setItem(K_V6_PUB, JSON.stringify([]));
  } catch {}
  emitBridgeUpdate();
}

/* 2. CMS BANDEAUX & ANNONCES LIVE SUR L'ACCUEIL */
export function loadCmsBanners(): CmsBannerItem[] {
  try {
    const raw = localStorage.getItem(K_V6_CMS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveCmsBanners(list: CmsBannerItem[]): void {
  try {
    localStorage.setItem(K_V6_CMS, JSON.stringify(list));
  } catch {}
  emitBridgeUpdate();
}

/* 3. PAYOUTS UEMOA & REMBOURSEMENTS PARTIELS (FINANCE V6 → V11) */
export function loadUemoaPayouts(): UemoaPayoutRecord[] {
  try {
    const raw = localStorage.getItem(K_V11_PAYOUTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [
    {
      id: 'PAY-UEMOA-01',
      beneficiaryName: 'HorizonXpert Togo — Compte Séquestre',
      country: 'Togo',
      channel: 'TMoney / PayGate Global',
      accountRef: '+228 92 36 67 89',
      amountXof: 250000,
      type: 'PAYOUT_VENDEUR',
      mtcnRef: 'MTCN-TG-2026',
      status: 'VALIDÉ_PAYÉ',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function saveUemoaPayouts(list: UemoaPayoutRecord[]): void {
  try {
    localStorage.setItem(K_V11_PAYOUTS, JSON.stringify(list));
  } catch {}
  emitBridgeUpdate();
}

/* 4. ANTI-FRAUDE & SUSPENSION VENDEURS EN TEMPS RÉEL */
export function loadFraudBlocklist(): FraudBlockEntry[] {
  try {
    const raw = localStorage.getItem(K_V11_FRAUD);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveFraudBlocklist(list: FraudBlockEntry[]): void {
  try {
    localStorage.setItem(K_V11_FRAUD, JSON.stringify(list));
  } catch {}
  emitBridgeUpdate();
}

export function isSellerBlockedByAntiFraud(candidates: Array<string | undefined>): FraudBlockEntry | null {
  const list = loadFraudBlocklist().filter((x) => x.active);
  if (!list.length) return null;
  const normCandidates = candidates.filter(Boolean).map((c) => String(c).trim().toLowerCase());
  for (const entry of list) {
    const needle = entry.identifier.trim().toLowerCase();
    if (!needle) continue;
    if (normCandidates.some((c) => c.includes(needle) || needle.includes(c))) {
      return entry;
    }
  }
  return null;
}

/* 5. APPLICATION THÈME COULEURS LIVE V6/V11 */
export function applySavedThemeToCss(): void {
  if (typeof document === 'undefined') return;
  try {
    const raw = localStorage.getItem(K_V6_THEME);
    if (!raw) return;
    const theme = JSON.parse(raw);
    if (theme.primary) document.documentElement.style.setProperty('--eqm-primary', theme.primary);
    if (theme.accent) document.documentElement.style.setProperty('--eqm-accent', theme.accent);
    if (theme.navy) document.documentElement.style.setProperty('--eqm-navy', theme.navy);
  } catch {}
}
