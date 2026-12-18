/**
 * EQUIPMALL V9.0 ENTERPRISE — Moteur Natif & Transversal Unifié
 * Relie en temps réel la Vitrine V8/V9 et la Tour de Contrôle Admin :
 * - Escrow / MTCN / Commandes + Signature SHA-256 + Proforma/Facture imprimable
 * - Publications / Actualités + Bibliothèque Média + SAV / Litiges + Affiliation + Multi-Rôles
 * - Thèmes live (CSS variables) + Activation ON/OFF des Marketplaces
 * - DevOps (API Keys, Webhooks, Feature Flags, Export backend-config.js, Test Supabase CORE)
 * - Cybersécurité CISO/SOC (Audit signé SHA-256, Blocages IP/Comptes, Politique PIN/MFA)
 * - SEO Dynamique (JSON-LD + OpenGraph) + RGPD/UEMOA
 */

export const EQM_SYNC_EVENT = 'eqm-v9-sync';

function emitSync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EQM_SYNC_EVENT));
  }
}

export function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function lsSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emitSync();
  } catch {}
}

/** Signature cryptographique SHA-256 (Web Crypto API avec fallback déterministe sur HTTP local) */
export async function sha256Hex(message: string): Promise<string> {
  const input = String(message || '');
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(input);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {}
  // Fallback déterministe 64 hex chars (pour environnements non-HTTPS)
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  return (part + part + part + part).slice(0, 64);
}

/** Générateur de code MTCN Séquestre EQUIPMALL */
export function generateMtcnCode(): string {
  const rand = Math.floor(100000000 + Math.random() * 900000000);
  return `EQM-${String(rand).slice(0, 3)}-${String(rand).slice(3, 6)}-${String(rand).slice(6, 9)}`;
}

/* =========================
   1. COMMANDES ESCROW & PROFORMA PDF
   ========================= */
export interface EscrowOrderV9 {
  id: string;
  mtcn: string;
  createdAt: string;
  buyerName: string;
  buyerPhone: string;
  buyerCountry: string;
  currency: string;
  paymentMethod: string;
  items: Array<{ name: string; qty: number; priceXof: number; sellerName?: string }>;
  totalXof: number;
  status: 'escrow_pending' | 'escrow_funded' | 'shipped' | 'released' | 'disputed' | 'refunded';
  sha256: string;
}

const ORDERS_KEY = 'eqm_v9_escrow_orders';

export function loadEscrowOrders(): EscrowOrderV9[] {
  return lsGet<EscrowOrderV9[]>(ORDERS_KEY, []);
}

export async function createEscrowOrder(input: Omit<EscrowOrderV9, 'id' | 'mtcn' | 'createdAt' | 'sha256' | 'status'>): Promise<EscrowOrderV9> {
  const id = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const mtcn = generateMtcnCode();
  const createdAt = new Date().toISOString();
  const payload = `${id}|${mtcn}|${input.buyerCountry}|${input.totalXof}|${createdAt}`;
  const sha256 = await sha256Hex(payload);
  const order: EscrowOrderV9 = {
    ...input,
    id,
    mtcn,
    createdAt,
    status: 'escrow_funded',
    sha256,
  };
  const next = [order, ...loadEscrowOrders()];
  lsSet(ORDERS_KEY, next);
  appendSignedSecurityAudit('ESCROW_ORDER_CREATED', 'buyer', `Commande ${id} · MTCN ${mtcn} · ${input.totalXof} FCFA`);
  return order;
}

export function updateEscrowOrderStatus(orderId: string, status: EscrowOrderV9['status'], actor = 'super_admin'): EscrowOrderV9[] {
  const next = loadEscrowOrders().map((o) => (o.id === orderId ? { ...o, status } : o));
  lsSet(ORDERS_KEY, next);
  appendSignedSecurityAudit('ESCROW_STATUS_UPDATED', actor, `Commande ${orderId} → ${status}`);
  return next;
}

/** Ouvre une fenêtre propre d'impression / PDF pour Proforma, Facture ou Reçu Escrow */
export function printProformaInvoice(order: EscrowOrderV9): void {
  if (typeof window === 'undefined') return;
  const rows = order.items
    .map(
      (it) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0">${it.name}</td>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center">${it.qty}</td>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">${Number(it.priceXof || 0).toLocaleString('fr-FR')} FCFA</td>
          <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700">${(Number(it.priceXof || 0) * it.qty).toLocaleString('fr-FR')} FCFA</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Facture Proforma EQUIPMALL — ${order.id}</title>
<style>body{font-family:Inter,Arial,sans-serif;color:#0f172a;padding:28px;max-width:820px;margin:0 auto}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #4c1d95;padding-bottom:14px;margin-bottom:18px}
.badge{display:inline-block;background:#ede9fe;color:#4c1d95;padding:4px 10px;border-radius:999px;font-weight:800;font-size:12px}
table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}
th{background:#f8fafc;padding:9px 8px;text-align:left;border-bottom:2px solid #cbd5e1}
.hash{font-family:monospace;font-size:10px;background:#f1f5f9;padding:8px;border-radius:8px;word-break:break-all;margin-top:16px}
@media print{.no-print{display:none}}</style></head>
<body>
<div class="hdr">
  <div>
    <h1 style="margin:0;color:#4c1d95;font-size:24px">EQUIPMALL — HORIZONXPERT</h1>
    <div style="font-size:12px;color:#475569;margin-top:4px">RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014</div>
    <div style="font-size:12px;color:#475569">Tél : +228 92 36 67 89 · +228 98 67 59 20 · Mali : +223 70 07 75 81</div>
    <div style="font-size:12px;color:#475569">Email : horizonxpert1@gmail.com</div>
  </div>
  <div style="text-align:right">
    <div class="badge">REÇU / PROFORMA SÉQUESTRE</div>
    <div style="font-weight:800;font-size:15px;margin-top:6px">N° ${order.id}</div>
    <div style="font-size:12px;color:#475569">Date : ${new Date(order.createdAt).toLocaleString('fr-FR')}</div>
    <div style="font-size:12px;color:#047857;font-weight:800">MTCN Séquestre : ${order.mtcn}</div>
  </div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#f8fafc;padding:12px;border-radius:10px;font-size:13px">
  <div><strong>Client :</strong> ${order.buyerName || 'Client EQUIPMALL'}<br><strong>Tél :</strong> ${order.buyerPhone || '—'}</div>
  <div><strong>Pays destination :</strong> ${order.buyerCountry} (${order.currency})<br><strong>Paiement :</strong> ${order.paymentMethod}</div>
</div>
<table>
  <thead><tr><th>Désignation</th><th style="text-align:center">Qté</th><th style="text-align:right">P.U.</th><th style="text-align:right">Total</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div style="text-align:right;margin-top:16px;font-size:18px;font-weight:900;color:#4c1d95">
  TOTAL SÉQUESTRE : ${order.totalXof.toLocaleString('fr-FR')} FCFA
</div>
<div class="hash"><strong>Empreinte cryptographique SHA-256 (Preuve d'intégrité EQUIPMALL) :</strong><br>${order.sha256}</div>
<div style="margin-top:18px;text-align:center" class="no-print">
  <button onclick="window.print()" style="background:#4c1d95;color:#fff;border:none;padding:10px 20px;border-radius:10px;font-weight:800;cursor:pointer">🖨️ Imprimer / Enregistrer en PDF</button>
</div>
</body></html>`;
  const w = window.open('', '_blank', 'width=860,height=740');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}

/* =========================
   2. PUBLICATIONS / ACTUALITÉS & MÉDIAS
   ========================= */
export interface SitePublicationV9 {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  imageUrl?: string;
  author: string;
  publishedAt: string;
  published: boolean;
}

const PUBS_KEY = 'eqm_v9_publications';
const SEED_PUBS: SitePublicationV9[] = [
  {
    id: 'PUB-1',
    title: 'Déploiement EQUIPMALL sur 10 Pays Pilotes & Ouverture Mondiale',
    category: 'Écosystème',
    summary: 'Offres locales en stock sur 10 pays d’Afrique de l’Ouest et sourcing/import mondial ouvert à tous les pays.',
    body: 'EQUIPMALL déploie son architecture multi-pays : 10 pays pilotes disposent à la fois d’offres locales vérifiées et de l’import sur mesure, tandis que 239 autres pays peuvent déjà importer, demander un devis LOI et commander en direct.',
    author: 'Direction HorizonXpert',
    publishedAt: new Date().toISOString(),
    published: true,
  },
  {
    id: 'PUB-2',
    title: 'Protection Séquestre MTCN & e-Livret Progressif V3.0',
    category: 'Finance & Sécurité',
    summary: 'Comment le code MTCN sécurise chaque paiement FedaPay et comment l’e-Livret facilite l’acquisition d’équipements.',
    body: 'Toutes les transactions sur EQUIPMALL peuvent être protégées par séquestre avec code MTCN libéré à la réception conforme. L’e-Livret est exclusivement réservé aux offres locales à prix fixe pour une transparence totale.',
    author: 'Pôle Conformité & Séquestre',
    publishedAt: new Date().toISOString(),
    published: true,
  },
];

export function loadPublications(): SitePublicationV9[] {
  return lsGet<SitePublicationV9[]>(PUBS_KEY, SEED_PUBS);
}

export function savePublications(list: SitePublicationV9[]): void {
  lsSet(PUBS_KEY, list);
}

export interface MediaAssetV9 {
  id: string;
  title: string;
  type: 'image' | 'video' | 'document';
  url: string;
  verified: boolean;
  addedAt: string;
}

const MEDIA_KEY = 'eqm_v9_media_library';
export function loadMediaLibrary(): MediaAssetV9[] {
  return lsGet<MediaAssetV9[]>(MEDIA_KEY, [
    { id: 'MED-1', title: 'Logo Officiel EQUIPMALL (Clair)', type: 'image', url: '/assets/logo-light.svg', verified: true, addedAt: new Date().toISOString() },
    { id: 'MED-2', title: 'Logo Officiel EQUIPMALL (Sombre)', type: 'image', url: '/assets/logo.svg', verified: true, addedAt: new Date().toISOString() },
  ]);
}
export function saveMediaLibrary(list: MediaAssetV9[]): void {
  lsSet(MEDIA_KEY, list);
}

/* =========================
   3. SAV, LITIGES & MÉDIATION (SYNCHRONISÉ VITRINE <-> ADMIN)
   ========================= */
export interface DisputeTicketV9 {
  id: string;
  orderRef: string;
  mtcn?: string;
  subject: string;
  description: string;
  reporter: string;
  status: 'open' | 'investigating' | 'resolved' | 'refunded';
  resolutionNote?: string;
  createdAt: string;
}

const DISPUTES_KEY = 'eqm_v9_disputes';
export function loadDisputes(): DisputeTicketV9[] {
  return lsGet<DisputeTicketV9[]>(DISPUTES_KEY, []);
}
export function saveDisputes(list: DisputeTicketV9[]): void {
  lsSet(DISPUTES_KEY, list);
}

/* =========================
   4. AFFILIATION & MULTI-RÔLES
   ========================= */
export interface AffiliateProfileV9 {
  code: string;
  clicks: number;
  conversions: number;
  commissionRate: number;
  earnedXof: number;
}
const AFF_KEY = 'eqm_v9_affiliate';
export function loadAffiliateProfile(): AffiliateProfileV9 {
  return lsGet<AffiliateProfileV9>(AFF_KEY, {
    code: 'EQM-PARTNER-228',
    clicks: 14,
    conversions: 2,
    commissionRate: 5,
    earnedXof: 45000,
  });
}
export function saveAffiliateProfile(p: AffiliateProfileV9): void {
  lsSet(AFF_KEY, p);
}

const ROLES_KEY = 'eqm_v9_user_roles';
export function loadUserRoles(): string[] {
  return lsGet<string[]>(ROLES_KEY, ['buyer']);
}
export function saveUserRoles(roles: string[]): void {
  lsSet(ROLES_KEY, roles);
}

/* =========================
   5. THÈME LIVE & MARKETPLACES ON/OFF (ADMIN -> VITRINE)
   ========================= */
export interface ThemePaletteV9 {
  id: string;
  name: string;
  headerBg: string;
  accent: string;
  heroFrom: string;
  heroMid: string;
  heroTo: string;
}

export const THEME_PALETTES_V9: ThemePaletteV9[] = [
  { id: 'vivid_violet', name: 'EQUIPMALL Officiel (Violet & Orange Vif)', headerBg: '#130d2e', accent: '#ea580c', heroFrom: '#181234', heroMid: '#5b21b6', heroTo: '#7c3aed' },
  { id: 'horizon_indigo', name: 'Horizon Indigo Flagship', headerBg: '#0f172a', accent: '#4f46e5', heroFrom: '#0f172a', heroMid: '#1e1b4b', heroTo: '#3730a3' },
  { id: 'emerald_africa', name: 'Émeraude Business Afrique', headerBg: '#052e16', accent: '#047857', heroFrom: '#064e3b', heroMid: '#047857', heroTo: '#0d9488' },
  { id: 'gold_obsidian', name: 'Obsidienne & Or Premium', headerBg: '#111827', accent: '#d97706', heroFrom: '#111827', heroMid: '#312e81', heroTo: '#b45309' },
  { id: 'ocean_trade', name: 'Océan Commerce Maritime', headerBg: '#0c192c', accent: '#0284c7', heroFrom: '#0c4a6e', heroMid: '#0369a1', heroTo: '#1d4ed8' },
  { id: 'crimson_pro', name: 'Industrie & Énergie Rouge', headerBg: '#18181b', accent: '#dc2626', heroFrom: '#18181b', heroMid: '#7f1d1d', heroTo: '#b91c1c' },
];

const THEME_KEY = 'eqm_v9_theme_id';
export function getActiveThemeId(): string {
  return lsGet<string>(THEME_KEY, 'vivid_violet');
}
export function applyThemePaletteLive(paletteId?: string): ThemePaletteV9 {
  const id = paletteId || getActiveThemeId();
  const pal = THEME_PALETTES_V9.find((p) => p.id === id) || THEME_PALETTES_V9[0];
  if (paletteId) lsSet(THEME_KEY, pal.id);
  if (typeof document !== 'undefined') {
    const r = document.documentElement.style;
    r.setProperty('--eqm-header-bg', pal.headerBg);
    r.setProperty('--eqm-accent', pal.accent);
    r.setProperty('--eqm-hero-from', pal.heroFrom);
    r.setProperty('--eqm-hero-mid', pal.heroMid);
    r.setProperty('--eqm-hero-to', pal.heroTo);
  }
  return pal;
}

const MKT_TOGGLES_KEY = 'eqm_v9_marketplace_toggles';
export function loadMarketplaceToggles(): Record<string, boolean> {
  return lsGet<Record<string, boolean>>(MKT_TOGGLES_KEY, {
    products: true,
    industrial: true,
    materials: true,
    parts: true,
    services: true,
    rental: true,
    logistics: true,
    projects: true,
    jobs: true,
    digital: true,
  });
}
export function saveMarketplaceToggles(map: Record<string, boolean>): void {
  lsSet(MKT_TOGGLES_KEY, map);
}

/* =========================
   6. DEVOPS (API KEYS, WEBHOOKS, FEATURE FLAGS, BACKEND-CONFIG.JS)
   ========================= */
export interface FeatureFlagsV9 {
  pwaInstall: boolean;
  rgpdBanner: boolean;
  aiCopilot: boolean;
  escrowFedaPay: boolean;
  affiliation: boolean;
  connectUserHub: boolean;
  publicationsPublic: boolean;
  seoJsonLd: boolean;
}
const FLAGS_KEY = 'eqm_v9_feature_flags';
export const DEFAULT_FEATURE_FLAGS: FeatureFlagsV9 = {
  pwaInstall: true,
  rgpdBanner: true,
  aiCopilot: true,
  escrowFedaPay: true,
  affiliation: true,
  connectUserHub: true,
  publicationsPublic: true,
  seoJsonLd: true,
};
export function loadFeatureFlagsV9(): FeatureFlagsV9 {
  return { ...DEFAULT_FEATURE_FLAGS, ...lsGet<Partial<FeatureFlagsV9>>(FLAGS_KEY, {}) };
}
export function saveFeatureFlagsV9(flags: FeatureFlagsV9): void {
  lsSet(FLAGS_KEY, flags);
}

export interface ApiKeyEntryV9 {
  id: string;
  label: string;
  prefix: string;
  env: 'live' | 'sandbox';
  scopes: string[];
  active: boolean;
  createdAt: string;
}
export interface WebhookEntryV9 {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  lastStatus?: string;
}

const API_KEYS_KEY = 'eqm_v9_api_keys';
const WEBHOOKS_KEY = 'eqm_v9_webhooks';

export function loadApiKeys(): ApiKeyEntryV9[] {
  return lsGet<ApiKeyEntryV9[]>(API_KEYS_KEY, [
    { id: 'KEY-1', label: 'EQUIPMALL Storefront Public', prefix: 'eqm_live_9a4f...', env: 'live', scopes: ['catalog:read', 'rfq:write'], active: true, createdAt: new Date().toISOString() },
  ]);
}
export function saveApiKeys(list: ApiKeyEntryV9[]): void {
  lsSet(API_KEYS_KEY, list);
}
export function loadWebhooks(): WebhookEntryV9[] {
  return lsGet<WebhookEntryV9[]>(WEBHOOKS_KEY, [
    { id: 'WH-1', url: 'https://equipmall-horizonxpert.netlify.app/.netlify/functions/webhook-orders', events: ['order.created', 'escrow.released'], active: true, lastStatus: '200 OK' },
  ]);
}
export function saveWebhooks(list: WebhookEntryV9[]): void {
  lsSet(WEBHOOKS_KEY, list);
}

/* =========================
   7. CYBERSÉCURITÉ CISO / SOC & AUDIT SIGNÉ SHA-256
   ========================= */
export interface SignedAuditEntryV9 {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
  hash: string;
}
const SEC_AUDIT_KEY = 'eqm_v9_signed_audit';
export function loadSignedSecurityAudit(): SignedAuditEntryV9[] {
  return lsGet<SignedAuditEntryV9[]>(SEC_AUDIT_KEY, []);
}
export async function appendSignedSecurityAudit(action: string, actor: string, details: string): Promise<void> {
  const prev = loadSignedSecurityAudit();
  const prevHash = prev[0]?.hash || 'GENESIS';
  const ts = new Date().toISOString();
  const hash = await sha256Hex(`${prevHash}|${ts}|${action}|${actor}|${details}`);
  const entry: SignedAuditEntryV9 = { id: `AUD-${Date.now().toString(36)}`, timestamp: ts, action, actor, details, hash };
  lsSet(SEC_AUDIT_KEY, [entry, ...prev].slice(0, 150));
}

export interface SecurityPolicyV9 {
  adminPin: string;
  requirePinOnOpen: boolean;
  antiBypassStrict: boolean;
  mfaRequiredForPayouts: boolean;
  blockedIps: string[];
  blockedAccounts: string[];
}
const SEC_POLICY_KEY = 'eqm_v9_security_policy';
export function loadSecurityPolicy(): SecurityPolicyV9 {
  return lsGet<SecurityPolicyV9>(SEC_POLICY_KEY, {
    adminPin: '2025',
    requirePinOnOpen: true,
    antiBypassStrict: true,
    mfaRequiredForPayouts: true,
    blockedIps: [],
    blockedAccounts: [],
  });
}
export function saveSecurityPolicy(p: SecurityPolicyV9): void {
  lsSet(SEC_POLICY_KEY, p);
}

/* =========================
   8. HUB INTÉGRATIONS MONDIALES & TEST SUPABASE CORE
   ========================= */
export interface IntegrationItemV9 {
  id: string;
  name: string;
  category: 'Paiements & Mobile Money' | 'Cloud, IA & Données' | 'Communication & CRM' | 'Logistique & Douane' | 'Analytics & Sécurité';
  enabled: boolean;
  endpointOrKey: string;
  mode: 'live' | 'sandbox';
  notes: string;
}

const INTEGRATIONS_KEY = 'eqm_v9_world_integrations';
export const DEFAULT_INTEGRATIONS_V9: IntegrationItemV9[] = [
  { id: 'supabase', name: 'Supabase EQUIPMALL-CORE', category: 'Cloud, IA & Données', enabled: true, endpointOrKey: 'https://yutawfvcbolsgnhjimsr.supabase.co', mode: 'live', notes: 'Base principale + Auth + Realtime + EULE' },
  { id: 'fedapay', name: 'FedaPay (Mobile Money & Cartes UEMOA)', category: 'Paiements & Mobile Money', enabled: true, endpointOrKey: 'pk_live_fedapay_config', mode: 'sandbox', notes: 'TMoney/Mixx, Flooz, MTN MoMo, Visa/Mastercard' },
  { id: 'kkiapay', name: 'KkiaPay (Afrique de l’Ouest)', category: 'Paiements & Mobile Money', enabled: false, endpointOrKey: '', mode: 'sandbox', notes: 'Passerelle secours Bénin/Togo/CI/Sénégal' },
  { id: 'cinetpay', name: 'CinetPay (Multi-pays Afrique)', category: 'Paiements & Mobile Money', enabled: false, endpointOrKey: '', mode: 'sandbox', notes: 'Wave, Orange Money, MTN, Moov 10 pays' },
  { id: 'stripe', name: 'Stripe International (EUR/USD/GBP)', category: 'Paiements & Mobile Money', enabled: false, endpointOrKey: '', mode: 'sandbox', notes: 'Paiements diaspora, Europe, Amériques' },
  { id: 'paypal', name: 'PayPal / Wise B2B', category: 'Paiements & Mobile Money', enabled: false, endpointOrKey: '', mode: 'sandbox', notes: 'Virements internationaux fournisseurs' },
  { id: 'ai_copilot', name: 'Gemini / OpenAI Copilote IA', category: 'Cloud, IA & Données', enabled: true, endpointOrKey: '/.netlify/functions/ai-copilot', mode: 'live', notes: 'Assistant recherche, RFQ & audit catalogue' },
  { id: 'cloudinary', name: 'Cloudinary / S3 CDN Médias', category: 'Cloud, IA & Données', enabled: false, endpointOrKey: '', mode: 'live', notes: 'Optimisation images WebP & vidéos' },
  { id: 'whatsapp_cloud', name: 'WhatsApp Business Cloud API', category: 'Communication & CRM', enabled: true, endpointOrKey: '+228 92 36 67 89', mode: 'live', notes: 'Notifications commandes, devis & support' },
  { id: 'resend_smtp', name: 'Resend / Brevo (Emails Transactionnels)', category: 'Communication & CRM', enabled: false, endpointOrKey: 'horizonxpert1@gmail.com', mode: 'live', notes: 'Factures PDF, KYC, confirmations Escrow' },
  { id: 'telegram_soc', name: 'Telegram Bot Alertes SOC & Commandes', category: 'Communication & CRM', enabled: false, endpointOrKey: '', mode: 'live', notes: 'Alertes instantanées PDG / Cybersécurité' },
  { id: 'dhl_maersk', name: 'DHL / Maersk / AGL Tracking Webhook', category: 'Logistique & Douane', enabled: false, endpointOrKey: '', mode: 'sandbox', notes: 'Suivi conteneurs, groupage aérien & maritime' },
  { id: 'ga4', name: 'Google Analytics 4 (GA4)', category: 'Analytics & Sécurité', enabled: false, endpointOrKey: 'G-XXXXXXXXXX', mode: 'live', notes: 'Suivi trafic & tunnels de conversion' },
  { id: 'meta_pixel', name: 'Meta Pixel (Facebook / Instagram Ads)', category: 'Analytics & Sécurité', enabled: false, endpointOrKey: '', mode: 'live', notes: 'Retargeting & campagnes d’acquisition' },
  { id: 'sentry', name: 'Sentry (Monitoring Erreurs Frontend)', category: 'Analytics & Sécurité', enabled: false, endpointOrKey: '', mode: 'live', notes: 'Détection crashs mobile Android/iOS' },
  { id: 'turnstile', name: 'Cloudflare Turnstile / WAF Anti-Bot', category: 'Analytics & Sécurité', enabled: true, endpointOrKey: 'active-edge-shield', mode: 'live', notes: 'Protection formulaires RFQ, Auth & API' },
];

export function loadWorldIntegrations(): IntegrationItemV9[] {
  return lsGet<IntegrationItemV9[]>(INTEGRATIONS_KEY, DEFAULT_INTEGRATIONS_V9);
}
export function saveWorldIntegrations(list: IntegrationItemV9[]): void {
  lsSet(INTEGRATIONS_KEY, list);
}

export async function testSupabaseCoreHealth(url: string, anonKey?: string): Promise<{ ok: boolean; status: number; latencyMs: number; message: string }> {
  const cleanUrl = String(url || 'https://yutawfvcbolsgnhjimsr.supabase.co').replace(/\/+$/, '');
  const t0 = performance.now();
  try {
    const res = await fetch(`${cleanUrl}/rest/v1/`, {
      method: 'GET',
      headers: anonKey ? { apikey: anonKey, Authorization: `Bearer ${anonKey}` } : {},
    });
    const latencyMs = Math.round(performance.now() - t0);
    return {
      ok: res.status < 500,
      status: res.status,
      latencyMs,
      message: res.status === 200 ? 'Connexion Supabase CORE active' : `Réponse REST HTTP ${res.status} (${latencyMs} ms)`,
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      latencyMs: Math.round(performance.now() - t0),
      message: `Hors-ligne ou CORS bloqué : ${err?.message || 'vérifiez la connexion'}`,
    };
  }
}

export function exportBackendConfigJs(): void {
  const integrations = loadWorldIntegrations();
  const supa = integrations.find((i) => i.id === 'supabase');
  const feda = integrations.find((i) => i.id === 'fedapay');
  const content = `// EQUIPMALL V9.0 — Configuration Publique générée le ${new Date().toISOString()}
window.EQUIPMALL_BACKEND_CONFIG = {
  supabaseUrl: ${JSON.stringify(supa?.endpointOrKey || 'https://yutawfvcbolsgnhjimsr.supabase.co')},
  fedapayMode: ${JSON.stringify(feda?.mode || 'sandbox')},
  whatsappDirect: "+22892366789",
  whatsappMali: "+22370077581",
  supportEmail: "horizonxpert1@gmail.com",
  rccm: "TG-LFW-01-2025-A10-00914",
  nif: "1002020014",
  activeIntegrations: ${JSON.stringify(integrations.filter((i) => i.enabled).map((i) => i.id))},
  featureFlags: ${JSON.stringify(loadFeatureFlagsV9(), null, 2)}
};
`;
  const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'backend-config.js';
  a.click();
}

/* =========================
   9. SEO DYNAMIQUE (JSON-LD + OPENGRAPH)
   ========================= */
export function injectDynamicSeoMeta(opts: { title?: string; description?: string; product?: { name: string; brand?: string; priceXof?: number; image?: string } | null }): void {
  if (typeof document === 'undefined') return;
  if (opts.title) document.title = opts.title;
  const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  const desc = opts.description || 'EQUIPMALL — Écosystème multi-pays de commerce, sourcing industriel, offres locales, import, RFQ/LOI et e-Livret.';
  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', opts.title || 'EQUIPMALL — HorizonXpert Ecosystem');
  setMeta('property', 'og:description', desc);

  const ldId = 'eqm-v9-jsonld';
  let script = document.getElementById(ldId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = ldId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const ldObj = opts.product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: opts.product.name,
        brand: { '@type': 'Brand', name: opts.product.brand || 'EQUIPMALL' },
        image: opts.product.image || undefined,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'XOF',
          price: opts.product.priceXof || 0,
          availability: 'https://schema.org/InStock',
        },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'EQUIPMALL — HorizonXpert',
        url: 'https://equipmall-horizonxpert.netlify.app',
        email: 'horizonxpert1@gmail.com',
        telephone: '+228 92 36 67 89',
      };
  script.textContent = JSON.stringify(ldObj);
}
