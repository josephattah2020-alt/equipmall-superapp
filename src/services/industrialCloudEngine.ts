/**
 * EQUIPMALL V12.0 — Moteur Industriel B2B & Synchronisation Cloud Bidirectionnelle
 * 1. Sync bidirectionnelle Supabase (EQUIPMALL-CORE) <-> localStorage
 * 2. Générateur Documents Commerciaux OHADA (Proforma, PO, Reçu MTCN, BL) imprimables PDF + QR
 * 3. Calculateur Coût Rendu Industriel (FOB -> CIF/DDP Port de Lomé & Corridors UEMOA)
 * 4. Suivi Expéditions Conteneur/BL, Tickets SAV/Maintenance, Appels d'Offres & Dossier Leasing PME
 */

import { getSupabaseEnv, loadAuthUser } from './equipmallCloudSync';

export const INDUSTRIAL_EVENT = 'eqm-v12-industrial-updated';
export const OHADA_DOCS_KEY = 'eqm_v12_ohada_documents';
export const SHIPMENTS_KEY = 'eqm_v12_shipments';
export const SAV_TICKETS_KEY = 'eqm_v12_sav_tickets';
export const INDUSTRIAL_RFQS_KEY = 'eqm_v12_industrial_rfqs';
export const CLOUD_SYNC_META_KEY = 'eqm_v12_cloud_sync_meta';

const DIRECTORY_KEY = 'eqm_v10_pagesjaunes_directory';
const SELLER_LISTINGS_KEY = 'eqm_v11_seller_listings';
const ADMIN_CONFIG_KEY = 'eqm_v11_platform_admin_config';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallback;
}

function writeJson(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new CustomEvent(INDUSTRIAL_EVENT, { detail: { key } }));
  } catch {}
}

function buildRestHeaders(useAuth = false): Record<string, string> {
  const env = getSupabaseEnv();
  const user = loadAuthUser();
  const headers: Record<string, string> = {
    apikey: env.anonKey,
    'Content-Type': 'application/json',
  };
  if (useAuth && user?.accessToken) {
    headers.Authorization = `Bearer ${user.accessToken}`;
  } else if (env.anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${env.anonKey}`;
  }
  return headers;
}

/* ============================================================================
 * 1. SYNCHRONISATION CLOUD BIDIRECTIONNELLE (EQUIPMALL-CORE)
 * ============================================================================ */

export interface CloudSyncStatus {
  connected: boolean;
  latencyMs: number;
  directoryCount: number;
  sellerListingsCount: number;
  configSynced: boolean;
  lastSyncAt: string;
  note: string;
}

export function loadLastCloudSyncStatus(): CloudSyncStatus {
  return readJson<CloudSyncStatus>(CLOUD_SYNC_META_KEY, {
    connected: false,
    latencyMs: 0,
    directoryCount: 0,
    sellerListingsCount: 0,
    configSynced: false,
    lastSyncAt: '',
    note: 'En attente de synchronisation Cloud.',
  });
}

export async function syncAllFromSupabaseCloud(): Promise<CloudSyncStatus> {
  const env = getSupabaseEnv();
  const started = Date.now();
  if (!env.configured) {
    const status: CloudSyncStatus = {
      connected: false,
      latencyMs: 0,
      directoryCount: 0,
      sellerListingsCount: 0,
      configSynced: false,
      lastSyncAt: new Date().toISOString(),
      note: 'Variables VITE_SUPABASE_URL / ANON_KEY non détectées.',
    };
    writeJson(CLOUD_SYNC_META_KEY, status);
    return status;
  }

  try {
    const headers = buildRestHeaders(false);
    const [dirRes, sellRes, cfgRes] = await Promise.all([
      fetch(`${env.url}/rest/v1/directory_listings?select=*&order=created_at.desc`, { headers }),
      fetch(`${env.url}/rest/v1/seller_listings?select=*&status=eq.published&order=created_at.desc`, { headers }),
      fetch(`${env.url}/rest/v1/platform_admin_config?id=eq.global&select=*`, { headers }),
    ]);

    const latencyMs = Date.now() - started;
    let directoryCount = 0;
    let sellerListingsCount = 0;
    let configSynced = false;

    if (dirRes.ok) {
      const cloudDirs = await dirRes.json();
      if (Array.isArray(cloudDirs)) {
        directoryCount = cloudDirs.length;
        if (cloudDirs.length > 0) {
          const localDirs = readJson<any[]>(DIRECTORY_KEY, []);
          const byId = new Map<string, any>();
          localDirs.forEach((d) => { if (d?.id) byId.set(d.id, d); });
          cloudDirs.forEach((cd: any) => {
            if (!cd?.id) return;
            byId.set(cd.id, {
              id: cd.id,
              name: cd.name,
              role: cd.role || 'Acteur Industriel',
              country: cd.country || 'Togo',
              city: cd.city || 'Lomé',
              address: cd.address || '',
              gps: cd.gps_lat && cd.gps_lng ? { lat: cd.gps_lat, lng: cd.gps_lng } : undefined,
              hours: cd.hours || 'Lun-Sam 08h-18h',
              phone: cd.phone || '',
              whatsapp: cd.whatsapp || '',
              website: cd.website || '',
              photo: cd.photo_url || '',
              rccm: cd.rccm || '',
              nif: cd.nif || '',
              tier: cd.tier || 'free',
              verified: Boolean(cd.verified),
              specialties: Array.isArray(cd.specialties) ? cd.specialties : [],
              description: cd.description || '',
            });
          });
          localStorage.setItem(DIRECTORY_KEY, JSON.stringify(Array.from(byId.values())));
          window.dispatchEvent(new CustomEvent('eqm-directory-updated'));
        }
      }
    }

    if (sellRes.ok) {
      const cloudListings = await sellRes.json();
      if (Array.isArray(cloudListings)) {
        sellerListingsCount = cloudListings.length;
        if (cloudListings.length > 0) {
          const localListings = readJson<any[]>(SELLER_LISTINGS_KEY, []);
          const byId = new Map<string, any>();
          localListings.forEach((l) => { if (l?.id) byId.set(l.id, l); });
          cloudListings.forEach((cl: any) => {
            if (!cl?.id) return;
            byId.set(cl.id, {
              id: cl.id,
              sellerId: cl.seller_id || 'cloud',
              sellerCompany: cl.seller_company || 'Vendeur Vérifié',
              marketplace: cl.marketplace,
              division: cl.division,
              sector: cl.sector || '',
              title: cl.title,
              priceXof: Number(cl.price_xof || 0),
              stock: Number(cl.stock || 1),
              country: cl.country || 'TG',
              city: cl.city || 'Lomé',
              imageUrl: cl.image_url || '',
              description: cl.description || '',
              terms: cl.terms || '',
              planId: cl.plan_id || 'starter_pro',
              visibilityBoost: Number(cl.visibility_boost || 1),
              status: cl.status || 'published',
              createdAt: cl.created_at || new Date().toISOString(),
            });
          });
          localStorage.setItem(SELLER_LISTINGS_KEY, JSON.stringify(Array.from(byId.values())));
          window.dispatchEvent(new CustomEvent('eqm-seller-listings-updated'));
        }
      }
    }

    if (cfgRes.ok) {
      const cfgRows = await cfgRes.json();
      if (Array.isArray(cfgRows) && cfgRows[0]?.config_json) {
        const current = readJson<any>(ADMIN_CONFIG_KEY, {});
        const merged = { ...current, ...cfgRows[0].config_json };
        localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(merged));
        window.dispatchEvent(new CustomEvent('eqm-admin-config-updated'));
        configSynced = true;
      }
    }

    const ok = dirRes.ok || sellRes.ok || cfgRes.ok;
    const status: CloudSyncStatus = {
      connected: ok,
      latencyMs,
      directoryCount,
      sellerListingsCount,
      configSynced,
      lastSyncAt: new Date().toISOString(),
      note: ok
        ? `Connecté à EQUIPMALL-CORE (${latencyMs} ms) — Annuaire: ${directoryCount} · Annonces: ${sellerListingsCount}`
        : `Erreur HTTP Supabase (${dirRes.status}/${sellRes.status})`,
    };
    writeJson(CLOUD_SYNC_META_KEY, status);
    return status;
  } catch (err: any) {
    const status: CloudSyncStatus = {
      connected: false,
      latencyMs: Date.now() - started,
      directoryCount: 0,
      sellerListingsCount: 0,
      configSynced: false,
      lastSyncAt: new Date().toISOString(),
      note: `Mode hors-ligne actif (${String(err?.message || 'réseau indisponible')})`,
    };
    writeJson(CLOUD_SYNC_META_KEY, status);
    return status;
  }
}

/* ============================================================================
 * 2. CALCULATEUR COÛT RENDU INDUSTRIEL (FOB -> CIF / DDP PORT DE LOMÉ & UEMOA)
 * ============================================================================ */

export interface LandedCostInput {
  fobXof: number;
  origin: 'china' | 'europe' | 'turkey' | 'dubai' | 'india';
  corridor: 'lome_tg' | 'ouaga_bf' | 'bamako_ml' | 'niamey_ne' | 'cotonou_bj' | 'abidjan_ci' | 'dakar_sn';
  container: 'lcl' | '20ft' | '40hc' | 'roro';
  tariffClass: 'equipment_5' | 'parts_10' | 'finished_20';
}

export interface LandedCostBreakdown {
  fobXof: number;
  seaFreightXof: number;
  insuranceXof: number;
  cifXof: number;
  customsDutyXof: number;
  rsPcsXof: number;
  vatXof: number;
  portHandlingXof: number;
  inlandCorridorXof: number;
  totalDdpXof: number;
  estimatedDays: string;
  corridorLabel: string;
  originLabel: string;
}

const ORIGIN_FREIGHT_BASE: Record<LandedCostInput['origin'], { label: string; factor: number; days: number }> = {
  china: { label: 'Chine (Shanghai / Ningbo / Qingdao)', factor: 1.0, days: 38 },
  europe: { label: 'Europe (Anvers / Marseille / Hambourg)', factor: 0.85, days: 22 },
  turkey: { label: 'Turquie (Istanbul / Mersin)', factor: 0.88, days: 26 },
  dubai: { label: 'Émirats (Dubaï / Jebel Ali)', factor: 0.92, days: 30 },
  india: { label: 'Inde (Nhava Sheva / Mundra)', factor: 0.95, days: 34 },
};

const CONTAINER_COST_XOF: Record<LandedCostInput['container'], number> = {
  lcl: 650000,
  '20ft': 2350000,
  '40hc': 3850000,
  roro: 4600000,
};

const CORRIDOR_DATA: Record<LandedCostInput['corridor'], { label: string; inlandXof: number; extraDays: number }> = {
  lome_tg: { label: 'Port Autonome de Lomé — Togo (Livraison locale)', inlandXof: 185000, extraDays: 4 },
  ouaga_bf: { label: 'Corridor Lomé → Ouagadougou (Burkina Faso)', inlandXof: 1450000, extraDays: 9 },
  bamako_ml: { label: 'Corridor Lomé → Bamako (Mali)', inlandXof: 2650000, extraDays: 14 },
  niamey_ne: { label: 'Corridor Lomé → Niamey (Niger)', inlandXof: 1850000, extraDays: 11 },
  cotonou_bj: { label: 'Port de Cotonou — Bénin', inlandXof: 240000, extraDays: 5 },
  abidjan_ci: { label: "Port Autonome d'Abidjan — Côte d'Ivoire", inlandXof: 290000, extraDays: 5 },
  dakar_sn: { label: 'Port Autonome de Dakar — Sénégal', inlandXof: 310000, extraDays: 6 },
};

export function calculateIndustrialLandedCost(input: LandedCostInput): LandedCostBreakdown {
  const fob = Math.max(0, Number(input.fobXof || 0));
  const orig = ORIGIN_FREIGHT_BASE[input.origin] || ORIGIN_FREIGHT_BASE.china;
  const corr = CORRIDOR_DATA[input.corridor] || CORRIDOR_DATA.lome_tg;
  const seaFreightXof = Math.round((CONTAINER_COST_XOF[input.container] || 2350000) * orig.factor);
  const insuranceXof = Math.round((fob + seaFreightXof) * 0.008);
  const cifXof = fob + seaFreightXof + insuranceXof;

  const dutyRate = input.tariffClass === 'equipment_5' ? 0.05 : input.tariffClass === 'parts_10' ? 0.10 : 0.20;
  const customsDutyXof = Math.round(cifXof * dutyRate);
  const rsPcsXof = Math.round(cifXof * 0.018); // RS 1% + PCS UEMOA 0.8%
  const vatXof = Math.round((cifXof + customsDutyXof + rsPcsXof) * 0.18);
  const portHandlingXof = input.container === 'lcl' ? 280000 : input.container === '20ft' ? 540000 : 790000;
  const inlandCorridorXof = input.container === 'lcl' ? Math.round(corr.inlandXof * 0.45) : corr.inlandXof;
  const totalDdpXof = cifXof + customsDutyXof + rsPcsXof + vatXof + portHandlingXof + inlandCorridorXof;

  const minDays = orig.days + corr.extraDays;
  return {
    fobXof: fob,
    seaFreightXof,
    insuranceXof,
    cifXof,
    customsDutyXof,
    rsPcsXof,
    vatXof,
    portHandlingXof,
    inlandCorridorXof,
    totalDdpXof,
    estimatedDays: `${minDays} à ${minDays + 7} jours`,
    corridorLabel: corr.label,
    originLabel: orig.label,
  };
}

/* ============================================================================
 * 3. DOCUMENTS COMMERCIAUX OHADA (PDF IMPRIMABLE + QR VÉRIFICATION)
 * ============================================================================ */

export interface OhadaDocumentRecord {
  id: string;
  docNumber: string;
  docType: 'PROFORMA' | 'PO' | 'ESCROW_RECEIPT' | 'DELIVERY_NOTE' | 'LEASING_DOSSIER';
  clientName: string;
  clientCompany: string;
  clientPhone: string;
  clientCountry: string;
  itemTitle: string;
  quantity: number;
  unitPriceXof: number;
  applyVat: boolean;
  incoterm: string;
  mtcnRef?: string;
  totalXof: number;
  createdAt: string;
}

export function loadOhadaDocuments(): OhadaDocumentRecord[] {
  return readJson<OhadaDocumentRecord[]>(OHADA_DOCS_KEY, []);
}

export function createOhadaDocument(input: Omit<OhadaDocumentRecord, 'id' | 'docNumber' | 'totalXof' | 'createdAt'>): OhadaDocumentRecord {
  const prefixMap: Record<OhadaDocumentRecord['docType'], string> = {
    PROFORMA: 'PROF',
    PO: 'BDC',
    ESCROW_RECEIPT: 'SEQUESTRE',
    DELIVERY_NOTE: 'BL',
    LEASING_DOSSIER: 'LEASING',
  };
  const subtotal = Math.max(0, Number(input.unitPriceXof || 0)) * Math.max(1, Number(input.quantity || 1));
  const totalXof = input.applyVat ? Math.round(subtotal * 1.18) : subtotal;
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const record: OhadaDocumentRecord = {
    ...input,
    id: `doc_${Date.now()}`,
    docNumber: `EQM-${prefixMap[input.docType]}-${stamp}-${rand}`,
    totalXof,
    createdAt: new Date().toISOString(),
  };
  const list = [record, ...loadOhadaDocuments()].slice(0, 100);
  writeJson(OHADA_DOCS_KEY, list);
  return record;
}

export function openPrintableOhadaDocument(doc: OhadaDocumentRecord): void {
  const titleMap: Record<OhadaDocumentRecord['docType'], string> = {
    PROFORMA: 'FACTURE PROFORMA OHADA',
    PO: 'BON DE COMMANDE INDUSTRIEL (PO)',
    ESCROW_RECEIPT: 'ATTESTATION DE SÉQUESTRE & CODE MTCN',
    DELIVERY_NOTE: 'BON DE LIVRAISON & MISE EN SERVICE (POD)',
    LEASING_DOSSIER: 'DOSSIER DE FINANCEMENT / CRÉDIT-BAIL PME',
  };
  const subtotal = doc.unitPriceXof * doc.quantity;
  const vat = doc.applyVat ? Math.round(subtotal * 0.18) : 0;
  const fmt = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
  const verifyUrl = `https://equipmall-horizonxpert.netlify.app/?doc=${encodeURIComponent(doc.docNumber)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(verifyUrl)}`;

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>${doc.docNumber} — EQUIPMALL</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 24px; line-height: 1.45; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #130D2E; padding-bottom: 14px; gap: 16px; }
  .brand { font-size: 22px; font-weight: 900; color: #130D2E; }
  .badge { display: inline-block; background: #EA580C; color: #fff; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 800; margin-top: 4px; }
  .meta { font-size: 12px; color: #475569; margin-top: 6px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 18px 0; }
  .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th { background: #130D2E; color: #fff; text-align: left; padding: 10px; }
  td { border-bottom: 1px solid #e2e8f0; padding: 10px; }
  .totals { margin-left: auto; width: 300px; margin-top: 14px; font-size: 13px; }
  .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
  .grand { font-size: 16px; font-weight: 900; color: #130D2E; border-top: 2px solid #130D2E; padding-top: 8px; }
  .foot { margin-top: 28px; display: flex; justify-content: space-between; align-items: flex-end; font-size: 11.5px; color: #475569; border-top: 1px dashed #cbd5e1; padding-top: 14px; }
  .no-print { margin-bottom: 14px; }
  @media print { .no-print { display: none; } body { margin: 10mm; } }
</style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()" style="background:#5B21B6;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:800;cursor:pointer;">🖨️ Imprimer / Enregistrer en PDF</button>
  </div>
  <div class="head">
    <div>
      <div class="brand">EQUIPMALL — HORIZONXPERT</div>
      <div class="badge">${titleMap[doc.docType]}</div>
      <div class="meta">
        Siège : Adidogomé Wessomé, Lomé, Togo · Relais Mali : +223 70 07 75 81<br/>
        Tél / WhatsApp : +228 92 36 67 89 · SAV : +228 98 67 59 20 · horizonxpert1@gmail.com<br/>
        <strong>RCCM :</strong> TG-LFW-01-2025-A10-00914 · <strong>NIF :</strong> 1002020014
      </div>
    </div>
    <div style="text-align:right">
      <img src="${qrUrl}" alt="QR Verification" width="96" height="96" style="border:1px solid #e2e8f0;border-radius:8px;padding:3px;" />
      <div style="font-size:11px;font-weight:800;margin-top:4px;">N° ${doc.docNumber}</div>
      <div style="font-size:11px;color:#64748b;">Date : ${new Date(doc.createdAt).toLocaleDateString('fr-FR')}</div>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <strong>Destinataire / Client B2B</strong><br/>
      ${doc.clientCompany || doc.clientName}<br/>
      Contact : ${doc.clientName}<br/>
      Tél : ${doc.clientPhone || '—'} · Pays : ${doc.clientCountry}
    </div>
    <div class="box">
      <strong>Conditions Commerciales & Conformité</strong><br/>
      Incoterm : <strong>${doc.incoterm || 'DDP Lomé / Sur site'}</strong><br/>
      Validité : 15 jours calendaires<br/>
      ${doc.mtcnRef ? `Référence Séquestre MTCN : <strong>${doc.mtcnRef}</strong>` : 'Paiement : Séquestre EQUIPMALL / Virement / Mobile Money'}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Désignation Équipement / Prestation</th>
        <th>Qté</th>
        <th>Prix Unitaire HT</th>
        <th>Total HT</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>${doc.itemTitle}</strong></td>
        <td>${doc.quantity}</td>
        <td>${fmt(doc.unitPriceXof)}</td>
        <td>${fmt(subtotal)}</td>
      </tr>
    </tbody>
  </table>

  <div class="totals">
    <div><span>Sous-total HT</span><strong>${fmt(subtotal)}</strong></div>
    <div><span>TVA OHADA (${doc.applyVat ? '18 %' : '0 % Exonéré/Export'})</span><strong>${fmt(vat)}</strong></div>
    <div class="grand"><span>TOTAL TTC</span><span>${fmt(doc.totalXof)}</span></div>
    <div style="font-size:11px;color:#64748b;"><span>Équivalent indicatif EUR</span><span>≈ ${Math.round(doc.totalXof / 655.957).toLocaleString('fr-FR')} €</span></div>
  </div>

  ${doc.docType === 'LEASING_DOSSIER' ? `
  <div class="box" style="margin-top:16px;background:#f8fafc;">
    <strong>Synthèse Crédit-Bail / Financement PME (BOAD / Banques Partenaires UEMOA)</strong><br/>
    Apport personnel recommandé (20 %) : <strong>${fmt(doc.totalXof * 0.2)}</strong> · Montant financé (80 %) : <strong>${fmt(doc.totalXof * 0.8)}</strong><br/>
    Échéance estimée sur 36 mois (taux indicatif 9,5 % l'an) : <strong>${fmt((doc.totalXof * 0.8 * 1.15) / 36)} / mois</strong><br/>
    Garantie équipement assurée via traçabilité EQUIPMALL + Maintenance SAV certifiée.
  </div>` : ''}

  <div class="foot">
    <div>
      Document généré par <strong>EQUIPMALL V12.0 Industrial Suite</strong>.<br/>
      Vérification d'authenticité : ${verifyUrl}
    </div>
    <div style="text-align:right">
      <strong>Cachet & Signature Autorisée</strong><br/>
      Direction Commerciale HorizonXpert
    </div>
  </div>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=920,height=780');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}

/* ============================================================================
 * 4. SUIVI EXPÉDITIONS CONTENEUR / BL (PORT DE LOMÉ & CORRIDORS)
 * ============================================================================ */

export const SHIPMENT_STAGES = [
  '1. Commande Usine validée',
  '2. Inspection Qualité SGS / BV',
  '3. Embarquement Maritime (BL)',
  '4. Arrivée Port Autonome de Lomé',
  '5. Dédouanement & Corridor UEMOA',
  '6. Livraison & Mise en service',
];

export interface IndustrialShipment {
  id: string;
  blNumber: string;
  equipment: string;
  clientName: string;
  corridor: string;
  stageIndex: number;
  etaDate: string;
  updatedAt: string;
}

const DEFAULT_SHIPMENTS: IndustrialShipment[] = [
  {
    id: 'shp_demo_1',
    blNumber: 'MSCU-TG-2026-88412',
    equipment: 'Camion Benne Sinotruk HOWO 6x4 371HP',
    clientName: 'SOGEA-BTP Lomé',
    corridor: 'Port Autonome de Lomé — Togo',
    stageIndex: 3,
    etaDate: '2026-12-28',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'shp_demo_2',
    blNumber: 'CMAU-ML-2026-54109',
    equipment: 'Ligne complète de décorticage & ensachage riz 2T/h',
    clientName: 'Coopérative Agro-Sikasso (Mali)',
    corridor: 'Corridor Lomé → Bamako (Mali)',
    stageIndex: 4,
    etaDate: '2027-01-06',
    updatedAt: new Date().toISOString(),
  },
];

export function loadIndustrialShipments(): IndustrialShipment[] {
  const existing = readJson<IndustrialShipment[] | null>(SHIPMENTS_KEY, null);
  if (existing && Array.isArray(existing)) return existing;
  writeJson(SHIPMENTS_KEY, DEFAULT_SHIPMENTS);
  return DEFAULT_SHIPMENTS;
}

export function addIndustrialShipment(input: Omit<IndustrialShipment, 'id' | 'updatedAt'>): IndustrialShipment {
  const item: IndustrialShipment = {
    ...input,
    id: `shp_${Date.now()}`,
    updatedAt: new Date().toISOString(),
  };
  const next = [item, ...loadIndustrialShipments()];
  writeJson(SHIPMENTS_KEY, next);
  return item;
}

export function advanceShipmentStage(id: string): void {
  const next = loadIndustrialShipments().map((s) =>
    s.id === id
      ? { ...s, stageIndex: Math.min(SHIPMENT_STAGES.length - 1, s.stageIndex + 1), updatedAt: new Date().toISOString() }
      : s
  );
  writeJson(SHIPMENTS_KEY, next);
}

/* ============================================================================
 * 5. TICKETS SAV & MAINTENANCE INDUSTRIELLE
 * ============================================================================ */

export interface SavTicket {
  id: string;
  ticketRef: string;
  machineTitle: string;
  serialNumber: string;
  clientName: string;
  phone: string;
  city: string;
  issue: string;
  urgency: 'NORMALE' | 'URGENTE' | 'ARRÊT_USINE';
  status: 'OUVERT' | 'EN_INTERVENTION' | 'RÉSOLU';
  technician: string;
  createdAt: string;
}

export function loadSavTickets(): SavTicket[] {
  return readJson<SavTicket[]>(SAV_TICKETS_KEY, []);
}

export function createSavTicket(input: Omit<SavTicket, 'id' | 'ticketRef' | 'status' | 'technician' | 'createdAt'>): SavTicket {
  const item: SavTicket = {
    ...input,
    id: `sav_${Date.now()}`,
    ticketRef: `SAV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'OUVERT',
    technician: 'Pôle SAV EQUIPMALL (En affectation)',
    createdAt: new Date().toISOString(),
  };
  writeJson(SAV_TICKETS_KEY, [item, ...loadSavTickets()]);
  return item;
}

export function updateSavTicketStatus(id: string, status: SavTicket['status'], technician?: string): void {
  const next = loadSavTickets().map((t) =>
    t.id === id ? { ...t, status, technician: technician ?? t.technician } : t
  );
  writeJson(SAV_TICKETS_KEY, next);
}

/* ============================================================================
 * 6. APPELS D'OFFRES MULTI-FOURNISSEURS (RFQ) & COMPARATEUR D'OFFRES
 * ============================================================================ */

export interface RfqVendorBid {
  vendorName: string;
  origin: string;
  priceXof: number;
  leadTimeDays: number;
  warrantyMonths: number;
}

export interface IndustrialRfq {
  id: string;
  rfqRef: string;
  title: string;
  category: string;
  quantity: number;
  targetBudgetXof: number;
  incoterm: string;
  country: string;
  status: 'OUVERT' | 'ATTRIBUÉ';
  bids: RfqVendorBid[];
  createdAt: string;
}

const DEFAULT_RFQS: IndustrialRfq[] = [
  {
    id: 'rfq_ind_1',
    rfqRef: 'AO-EQM-2026-104',
    title: 'Groupe Électrogène Insonorisé 250 kVA + Inverseur ATS',
    category: 'Énergie & Groupes Électrogènes',
    quantity: 2,
    targetBudgetXof: 36000000,
    incoterm: 'DDP Lomé',
    country: 'Togo',
    status: 'OUVERT',
    bids: [
      { vendorName: 'EQUIPMALL Direct — HorizonXpert', origin: 'Stock Lomé', priceXof: 33500000, leadTimeDays: 5, warrantyMonths: 24 },
      { vendorName: 'PowerGen Export Turkey', origin: 'Istanbul (CIF)', priceXof: 31800000, leadTimeDays: 32, warrantyMonths: 18 },
      { vendorName: 'WestAfrica Industrial Supply', origin: 'Abidjan', priceXof: 35200000, leadTimeDays: 12, warrantyMonths: 12 },
    ],
    createdAt: new Date().toISOString(),
  },
];

export function loadIndustrialRfqs(): IndustrialRfq[] {
  const existing = readJson<IndustrialRfq[] | null>(INDUSTRIAL_RFQS_KEY, null);
  if (existing && Array.isArray(existing)) return existing;
  writeJson(INDUSTRIAL_RFQS_KEY, DEFAULT_RFQS);
  return DEFAULT_RFQS;
}

export function createIndustrialRfq(input: {
  title: string;
  category: string;
  quantity: number;
  targetBudgetXof: number;
  incoterm: string;
  country: string;
}): IndustrialRfq {
  const base = Math.max(500000, Number(input.targetBudgetXof || 5000000));
  const rfq: IndustrialRfq = {
    id: `rfq_${Date.now()}`,
    rfqRef: `AO-EQM-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
    ...input,
    status: 'OUVERT',
    bids: [
      {
        vendorName: 'EQUIPMALL Direct — HorizonXpert',
        origin: 'Sourcing Vérifié Lomé',
        priceXof: Math.round(base * 0.94),
        leadTimeDays: 14,
        warrantyMonths: 24,
      },
      {
        vendorName: 'Partenaire Usine Asie (FOB/CIF)',
        origin: 'Chine / Inspection SGS',
        priceXof: Math.round(base * 0.87),
        leadTimeDays: 42,
        warrantyMonths: 12,
      },
    ],
    createdAt: new Date().toISOString(),
  };
  writeJson(INDUSTRIAL_RFQS_KEY, [rfq, ...loadIndustrialRfqs()]);
  return rfq;
}
