import { getSupabaseEnv } from './equipmallCloudSync';

export const EARN_EVENT = 'equipmall-earn-v12-6-updated';
const CFG_KEY = 'equipmall_v12_6_earn_config';
const SHOPS_KEY = 'equipmall_v12_6_earn_shops';
const MY_SHOP_KEY = 'equipmall_v12_6_my_shop_slug';
const COMMISSIONS_KEY = 'equipmall_v12_6_earn_commissions';
const PAYOUTS_KEY = 'equipmall_v12_6_earn_payouts';
const ATTR_KEY = 'equipmall_v12_6_attribution';

export interface EarnConfig {
  defaultCommissionPct: number;
  sponsorBonusPct: number;
  minPayoutXof: number;
  attributionDays: number;
}

export interface EarnShop {
  id: string;
  slug: string;
  refCode: string;
  shopName: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  bio: string;
  sponsorRefCode?: string;
  payoutChannel: string;
  payoutAccount: string;
  productIds: string[];
  active: boolean;
  createdAt: string;
}

export interface EarnCommission {
  id: string;
  shopSlug: string;
  refCode: string;
  orderRef: string;
  productTitle: string;
  buyerPhone: string;
  saleAmountXof: number;
  commissionPct: number;
  commissionXof: number;
  status: 'PENDING' | 'AVAILABLE' | 'CANCELLED';
  createdAt: string;
}

export interface EarnPayoutRequest {
  id: string;
  shopSlug: string;
  ownerName: string;
  ownerPhone: string;
  amountXof: number;
  channel: string;
  account: string;
  status: 'PENDING' | 'PAID' | 'REJECTED';
  txRef?: string;
  createdAt: string;
}

export interface EarnAttribution {
  shopSlug: string;
  refCode: string;
  capturedAt: string;
  expiresAt: string;
}

const DEFAULT_EARN_CFG: EarnConfig = {
  defaultCommissionPct: 8,
  sponsorBonusPct: 2,
  minPayoutXof: 5000,
  attributionDays: 30,
};

function emitEarnUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EARN_EVENT));
  }
}

function sbHeaders(withJson = false): Record<string, string> {
  const env = getSupabaseEnv();
  const h: Record<string, string> = { apikey: env.anonKey };
  if (!env.anonKey.startsWith('sb_publishable_')) {
    h.Authorization = `Bearer ${env.anonKey}`;
  }
  if (withJson) {
    h['Content-Type'] = 'application/json';
    h.Prefer = 'return=minimal';
  }
  return h;
}

export function slugifyShop(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || `shop-${Date.now().toString(36).slice(-4)}`;
}

export function loadEarnConfig(): EarnConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    return raw ? { ...DEFAULT_EARN_CFG, ...JSON.parse(raw) } : { ...DEFAULT_EARN_CFG };
  } catch {
    return { ...DEFAULT_EARN_CFG };
  }
}

export function saveEarnConfig(patch: Partial<EarnConfig>): EarnConfig {
  const next = { ...loadEarnConfig(), ...patch };
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  emitEarnUpdate();
  return next;
}

export function loadLocalEarnShops(): EarnShop[] {
  try {
    const raw = localStorage.getItem(SHOPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalEarnShops(shops: EarnShop[]) {
  try {
    localStorage.setItem(SHOPS_KEY, JSON.stringify(shops));
  } catch {
    // ignore
  }
}

export function getMyShopSlug(): string {
  try {
    return localStorage.getItem(MY_SHOP_KEY) || '';
  } catch {
    return '';
  }
}

export function setMyShopSlug(slug: string) {
  try {
    localStorage.setItem(MY_SHOP_KEY, slug);
  } catch {
    // ignore
  }
}

export async function fetchCloudEarnShops(): Promise<EarnShop[]> {
  const local = loadLocalEarnShops();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const res = await fetch(`${env.url}/rest/v1/earn_shops?select=*&order=created_at.desc&limit=100`, {
      headers: sbHeaders(false),
    });
    if (!res.ok) return local;
    const rows = await res.json();
    if (!Array.isArray(rows)) return local;
    const mapped: EarnShop[] = rows.map((r: any) => ({
      id: String(r.id || r.slug),
      slug: String(r.slug),
      refCode: String(r.ref_code || `EQM-${String(r.slug).toUpperCase().slice(0, 6)}`),
      shopName: String(r.shop_name || r.slug),
      ownerName: String(r.owner_name || 'E-Vendeur EQUIPMALL'),
      ownerPhone: String(r.owner_phone || ''),
      ownerEmail: String(r.owner_email || ''),
      bio: String(r.bio || ''),
      sponsorRefCode: r.sponsor_ref_code ? String(r.sponsor_ref_code) : undefined,
      payoutChannel: String(r.payout_channel || 'Mixx by Yas (TMoney)'),
      payoutAccount: String(r.payout_account || ''),
      productIds: Array.isArray(r.product_ids) ? r.product_ids : [],
      active: r.active !== false,
      createdAt: String(r.created_at || new Date().toISOString()),
    }));
    const seen = new Set(mapped.map((s) => s.slug));
    const merged = [...mapped, ...local.filter((l) => !seen.has(l.slug))];
    saveLocalEarnShops(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function upsertEarnShop(input: Partial<EarnShop> & { shopName: string; ownerName: string }): Promise<EarnShop> {
  const slug = slugifyShop(input.slug || input.shopName);
  const existing = loadLocalEarnShops().find((s) => s.slug === slug);
  const shop: EarnShop = {
    id: existing?.id || `shop_${Date.now().toString(36)}`,
    slug,
    refCode: existing?.refCode || `EQM-${slug.replace(/-/g, '').toUpperCase().slice(0, 6)}${Math.floor(10 + Math.random() * 89)}`,
    shopName: input.shopName.trim(),
    ownerName: input.ownerName.trim(),
    ownerPhone: (input.ownerPhone || existing?.ownerPhone || '').trim(),
    ownerEmail: (input.ownerEmail || existing?.ownerEmail || '').trim(),
    bio: (input.bio || existing?.bio || 'Sélection officielle d’équipements EQUIPMALL avec paiement sécurisé Escrow MTCN.').trim(),
    sponsorRefCode: (input.sponsorRefCode || existing?.sponsorRefCode || '').trim() || undefined,
    payoutChannel: input.payoutChannel || existing?.payoutChannel || 'Mixx by Yas (TMoney)',
    payoutAccount: (input.payoutAccount || existing?.payoutAccount || input.ownerPhone || '').trim(),
    productIds: Array.isArray(input.productIds) ? input.productIds : existing?.productIds || [],
    active: input.active !== false,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  const next = [shop, ...loadLocalEarnShops().filter((s) => s.slug !== slug)];
  saveLocalEarnShops(next);
  setMyShopSlug(slug);

  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      await fetch(`${env.url}/rest/v1/earn_shops?on_conflict=slug`, {
        method: 'POST',
        headers: { ...sbHeaders(true), Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          slug: shop.slug,
          ref_code: shop.refCode,
          shop_name: shop.shopName,
          owner_name: shop.ownerName,
          owner_phone: shop.ownerPhone,
          owner_email: shop.ownerEmail,
          bio: shop.bio,
          sponsor_ref_code: shop.sponsorRefCode || null,
          payout_channel: shop.payoutChannel,
          payout_account: shop.payoutAccount,
          product_ids: shop.productIds,
          active: shop.active,
        }),
      });
    } catch {
      // offline fallback
    }
  }
  emitEarnUpdate();
  return shop;
}

// Attribution 30 jours via ?shop=<slug> ou ?ref=<refCode>
export function captureUrlEarnAttribution(): { activeShopSlug: string | null; attribution: EarnAttribution | null } {
  if (typeof window === 'undefined') return { activeShopSlug: null, attribution: null };
  const params = new URLSearchParams(window.location.search);
  const shopParam = params.get('shop')?.trim() || '';
  const refParam = params.get('ref')?.trim() || '';

  if (shopParam || refParam) {
    const cfg = loadEarnConfig();
    const now = Date.now();
    const shops = loadLocalEarnShops();
    const found = shops.find(
      (s) => (shopParam && s.slug === shopParam) || (refParam && s.refCode.toUpperCase() === refParam.toUpperCase())
    );
    const attr: EarnAttribution = {
      shopSlug: shopParam || found?.slug || refParam.toLowerCase(),
      refCode: refParam || found?.refCode || `EQM-${shopParam.toUpperCase().slice(0, 6)}`,
      capturedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + cfg.attributionDays * 86400000).toISOString(),
    };
    try {
      localStorage.setItem(ATTR_KEY, JSON.stringify(attr));
    } catch {
      // ignore
    }
    return { activeShopSlug: shopParam || null, attribution: attr };
  }

  return { activeShopSlug: null, attribution: getActiveEarnAttribution() };
}

export function getActiveEarnAttribution(): EarnAttribution | null {
  try {
    const raw = localStorage.getItem(ATTR_KEY);
    if (!raw) return null;
    const attr: EarnAttribution = JSON.parse(raw);
    if (new Date(attr.expiresAt).getTime() < Date.now()) {
      localStorage.removeItem(ATTR_KEY);
      return null;
    }
    return attr;
  } catch {
    return null;
  }
}

export function loadLocalCommissions(): EarnCommission[] {
  try {
    const raw = localStorage.getItem(COMMISSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCommissions(list: EarnCommission[]) {
  try {
    localStorage.setItem(COMMISSIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function fetchCloudCommissions(): Promise<EarnCommission[]> {
  const local = loadLocalCommissions();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const res = await fetch(`${env.url}/rest/v1/earn_commissions?select=*&order=created_at.desc&limit=150`, {
      headers: sbHeaders(false),
    });
    if (!res.ok) return local;
    const rows = await res.json();
    if (!Array.isArray(rows)) return local;
    const mapped: EarnCommission[] = rows.map((r: any) => ({
      id: String(r.id),
      shopSlug: String(r.shop_slug || ''),
      refCode: String(r.ref_code || ''),
      orderRef: String(r.order_ref || ''),
      productTitle: String(r.product_title || 'Commande EQUIPMALL'),
      buyerPhone: String(r.buyer_phone || ''),
      saleAmountXof: Number(r.sale_amount_xof) || 0,
      commissionPct: Number(r.commission_pct) || 8,
      commissionXof: Number(r.commission_xof) || 0,
      status: (r.status as EarnCommission['status']) || 'PENDING',
      createdAt: String(r.created_at || new Date().toISOString()),
    }));
    const seen = new Set(mapped.map((c) => c.orderRef + ':' + c.shopSlug));
    const merged = [...mapped, ...local.filter((l) => !seen.has(l.orderRef + ':' + l.shopSlug))];
    saveLocalCommissions(merged);
    return merged;
  } catch {
    return local;
  }
}

// Enregistre une commission PENDING sur une commande attribuée (avec garde-fou anti-auto-affiliation)
export async function recordEarnCommissionFromOrder(input: {
  orderRef: string;
  productTitle: string;
  saleAmountXof: number;
  buyerPhone?: string;
}): Promise<EarnCommission | null> {
  const attr = getActiveEarnAttribution();
  if (!attr || !input.saleAmountXof || input.saleAmountXof <= 0) return null;

  const shops = loadLocalEarnShops();
  const shop = shops.find((s) => s.slug === attr.shopSlug || s.refCode === attr.refCode);
  const buyerDigits = String(input.buyerPhone || '').replace(/\D+/g, '');
  const ownerDigits = String(shop?.ownerPhone || '').replace(/\D+/g, '');

  // Anti-auto-affiliation : si même numéro de téléphone, on ignore
  if (buyerDigits && ownerDigits && buyerDigits.slice(-8) === ownerDigits.slice(-8)) {
    return null;
  }

  const cfg = loadEarnConfig();
  const pct = cfg.defaultCommissionPct;
  const commXof = Math.round((input.saleAmountXof * pct) / 100);
  const item: EarnCommission = {
    id: `comm_${Date.now().toString(36)}`,
    shopSlug: attr.shopSlug,
    refCode: attr.refCode,
    orderRef: input.orderRef,
    productTitle: input.productTitle,
    buyerPhone: input.buyerPhone || '',
    saleAmountXof: input.saleAmountXof,
    commissionPct: pct,
    commissionXof: commXof,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };

  saveLocalCommissions([item, ...loadLocalCommissions()]);
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      await fetch(`${env.url}/rest/v1/earn_commissions`, {
        method: 'POST',
        headers: sbHeaders(true),
        body: JSON.stringify({
          shop_slug: item.shopSlug,
          ref_code: item.refCode,
          order_ref: item.orderRef,
          product_title: item.productTitle,
          buyer_phone: item.buyerPhone,
          sale_amount_xof: item.saleAmountXof,
          commission_pct: item.commissionPct,
          commission_xof: item.commissionXof,
          status: item.status,
        }),
      });
    } catch {
      // offline fallback
    }
  }
  emitEarnUpdate();
  return item;
}

export async function updateEarnCommissionStatus(id: string, status: EarnCommission['status']) {
  const next = loadLocalCommissions().map((c) => (c.id === id ? { ...c, status } : c));
  saveLocalCommissions(next);
  const env = getSupabaseEnv();
  if (env.configured && /^[0-9a-f-]{36}$/i.test(id)) {
    try {
      await fetch(`${env.url}/rest/v1/earn_commissions?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: sbHeaders(true),
        body: JSON.stringify({ status }),
      });
    } catch {
      // ignore
    }
  }
  emitEarnUpdate();
}

export function loadLocalPayouts(): EarnPayoutRequest[] {
  try {
    const raw = localStorage.getItem(PAYOUTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalPayouts(list: EarnPayoutRequest[]) {
  try {
    localStorage.setItem(PAYOUTS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function fetchCloudPayouts(): Promise<EarnPayoutRequest[]> {
  const local = loadLocalPayouts();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const res = await fetch(`${env.url}/rest/v1/earn_payouts?select=*&order=created_at.desc&limit=100`, {
      headers: sbHeaders(false),
    });
    if (!res.ok) return local;
    const rows = await res.json();
    if (!Array.isArray(rows)) return local;
    const mapped: EarnPayoutRequest[] = rows.map((r: any) => ({
      id: String(r.id),
      shopSlug: String(r.shop_slug || ''),
      ownerName: String(r.owner_name || ''),
      ownerPhone: String(r.owner_phone || ''),
      amountXof: Number(r.amount_xof) || 0,
      channel: String(r.channel || 'Mixx by Yas'),
      account: String(r.account || ''),
      status: (r.status as EarnPayoutRequest['status']) || 'PENDING',
      txRef: r.tx_ref ? String(r.tx_ref) : undefined,
      createdAt: String(r.created_at || new Date().toISOString()),
    }));
    const seen = new Set(mapped.map((p) => p.id));
    const merged = [...mapped, ...local.filter((l) => !seen.has(l.id))];
    saveLocalPayouts(merged);
    return merged;
  } catch {
    return local;
  }
}

export function computeWalletBalances(shopSlug: string) {
  const comms = loadLocalCommissions().filter((c) => c.shopSlug === shopSlug);
  const payouts = loadLocalPayouts().filter((p) => p.shopSlug === shopSlug && p.status !== 'REJECTED');
  const pendingXof = comms.filter((c) => c.status === 'PENDING').reduce((s, c) => s + c.commissionXof, 0);
  const earnedAvailableXof = comms.filter((c) => c.status === 'AVAILABLE').reduce((s, c) => s + c.commissionXof, 0);
  const withdrawnOrPendingPayoutXof = payouts.reduce((s, p) => s + p.amountXof, 0);
  const availableXof = Math.max(0, earnedAvailableXof - withdrawnOrPendingPayoutXof);
  return { pendingXof, availableXof, totalEarnedXof: earnedAvailableXof, salesCount: comms.length };
}

export async function requestEarnPayout(shop: EarnShop, amountXof: number): Promise<{ ok: boolean; error?: string; payout?: EarnPayoutRequest }> {
  const cfg = loadEarnConfig();
  const bal = computeWalletBalances(shop.slug);
  if (amountXof < cfg.minPayoutXof) {
    return { ok: false, error: `Seuil minimum de retrait : ${cfg.minPayoutXof.toLocaleString('fr-FR')} FCFA.` };
  }
  if (amountXof > bal.availableXof) {
    return { ok: false, error: `Solde disponible insuffisant (${bal.availableXof.toLocaleString('fr-FR')} FCFA).` };
  }
  const payout: EarnPayoutRequest = {
    id: `pay_${Date.now().toString(36)}`,
    shopSlug: shop.slug,
    ownerName: shop.ownerName,
    ownerPhone: shop.ownerPhone,
    amountXof,
    channel: shop.payoutChannel,
    account: shop.payoutAccount || shop.ownerPhone,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  saveLocalPayouts([payout, ...loadLocalPayouts()]);
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      await fetch(`${env.url}/rest/v1/earn_payouts`, {
        method: 'POST',
        headers: sbHeaders(true),
        body: JSON.stringify({
          shop_slug: payout.shopSlug,
          owner_name: payout.ownerName,
          owner_phone: payout.ownerPhone,
          amount_xof: payout.amountXof,
          channel: payout.channel,
          account: payout.account,
          status: payout.status,
        }),
      });
    } catch {
      // offline fallback
    }
  }
  emitEarnUpdate();
  return { ok: true, payout };
}

export async function markEarnPayoutPaid(id: string, txRef: string) {
  const next = loadLocalPayouts().map((p) => (p.id === id ? { ...p, status: 'PAID' as const, txRef } : p));
  saveLocalPayouts(next);
  const env = getSupabaseEnv();
  if (env.configured && /^[0-9a-f-]{36}$/i.test(id)) {
    try {
      await fetch(`${env.url}/rest/v1/earn_payouts?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: sbHeaders(true),
        body: JSON.stringify({ status: 'PAID', tx_ref: txRef }),
      });
    } catch {
      // ignore
    }
  }
  emitEarnUpdate();
}

export function buildShopUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://equipmall-horizonxpert.netlify.app';
  return `${origin}/?shop=${encodeURIComponent(slug)}`;
}

export function buildProductPromoText(shop: EarnShop, title: string, priceXof: number): string {
  const url = buildShopUrl(shop.slug);
  const priceStr = priceXof > 0 ? `${Math.round(priceXof).toLocaleString('fr-FR')} FCFA` : 'Sur devis pro';
  return `🔥 ${title}\n💰 Prix : ${priceStr}\n🛡️ Paiement sécurisé Escrow MTCN (Mobile Money / Carte) — Livraison vérifiée EQUIPMALL\n👉 Commandez directement dans ma boutique officielle : ${url}`;
}
