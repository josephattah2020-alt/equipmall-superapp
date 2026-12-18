import { recordEarnCommissionFromOrder } from './earnAffiliateEngine';
/**
 * EQUIPMALL V12.3 — SuperApp Cloud Realtime Engine (0 FCFA d'API externe)
 * 1. Encaissement Direct Mobile Money / Virement avec preuve & référence SMS -> Validation Admin -> Code MTCN
 * 2. Messagerie B2B Multi-Appareils synchronisée sur Supabase (trade_messages)
 * 3. Synchronisation Cloud des POD Livreurs (delivery_pods)
 * 4. Capture PWA Install Prompt (Installation App Android en 1 clic)
 */
import { getSupabaseEnv, loadAuthUser } from './equipmallCloudSync';

export const SUPERAPP_EVENT = 'eqm-v12-3-superapp-updated';
export const CLOUD_ORDERS_KEY = 'eqm_v12_3_cloud_orders';
export const CLOUD_MESSAGES_KEY = 'eqm_v12_3_cloud_messages';

function restHeaders(preferMerge = false): Record<string, string> {
  const env = getSupabaseEnv();
  const user = loadAuthUser();
  const h: Record<string, string> = {
    apikey: env.anonKey,
    'Content-Type': 'application/json',
  };
  if (user?.accessToken) h.Authorization = `Bearer ${user.accessToken}`;
  else if (env.anonKey.startsWith('eyJ')) h.Authorization = `Bearer ${env.anonKey}`;
  if (preferMerge) h.Prefer = 'resolution=merge-duplicates';
  return h;
}

function readLocal<T>(key: string, fb: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fb;
}

function writeLocal(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    window.dispatchEvent(new CustomEvent(SUPERAPP_EVENT, { detail: { key } }));
  } catch {}
}

/* ============================================================================
 * 1. COMMANDES & PAIEMENT MOBILE MONEY DIRECT (OPÉRATIONNEL JOUR 1 SANS PSP)
 * ============================================================================ */

export interface DirectOrderRecord {
  id: string;
  order_ref: string;
  buyer_name: string;
  buyer_phone: string;
  buyer_country: string;
  product_title: string;
  quantity: number;
  amount_xof: number;
  payment_channel: 'MIXX_YAS_TMONEY' | 'MOOV_FLOOZ' | 'WAVE' | 'ORANGE_MONEY' | 'VIREMENT_OHADA';
  tx_reference: string;
  proof_image_url?: string;
  mtcn_code: string;
  status: 'EN_VERIFICATION' | 'PAYEE_SEQUESTRE_ACTIF' | 'LIVREE_LIBEREE';
  created_at: string;
  synced_cloud?: boolean;
}

export function loadLocalCloudOrders(): DirectOrderRecord[] {
  return readLocal<DirectOrderRecord[]>(CLOUD_ORDERS_KEY, []);
}

export async function submitDirectOrderCloud(input: {
  buyerName: string;
  buyerPhone: string;
  buyerCountry: string;
  productTitle: string;
  quantity: number;
  amountXof: number;
  paymentChannel: DirectOrderRecord['payment_channel'];
  txReference: string;
  proofImageUrl?: string;
}): Promise<{ order: DirectOrderRecord; cloudOk: boolean }> {
  const mtcn = `MTCN-${Math.floor(100000 + Math.random() * 899999)}`;
  const order: DirectOrderRecord = {
    id: `ord_${Date.now()}`,
    order_ref: `CMD-EQM-${Math.floor(10000 + Math.random() * 89999)}`,
    buyer_name: input.buyerName.trim(),
    buyer_phone: input.buyerPhone.trim(),
    buyer_country: input.buyerCountry || 'Togo',
    product_title: input.productTitle.trim(),
    quantity: Math.max(1, Number(input.quantity || 1)),
    amount_xof: Math.max(0, Math.round(Number(input.amountXof || 0))),
    payment_channel: input.paymentChannel,
    tx_reference: input.txReference.trim(),
    proof_image_url: input.proofImageUrl || '',
    mtcn_code: mtcn,
    status: 'EN_VERIFICATION',
    created_at: new Date().toISOString(),
    synced_cloud: false,
  };

  let cloudOk = false;
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      const res = await fetch(`${env.url}/rest/v1/orders_escrow`, {
        method: 'POST',
        headers: restHeaders(true),
        body: JSON.stringify({
          id: order.id,
          order_ref: order.order_ref,
          buyer_name: order.buyer_name,
          buyer_phone: order.buyer_phone,
          buyer_country: order.buyer_country,
          product_title: order.product_title,
          quantity: order.quantity,
          amount_xof: order.amount_xof,
          payment_channel: order.payment_channel,
          tx_reference: order.tx_reference,
          proof_image_url: order.proof_image_url,
          mtcn_code: order.mtcn_code,
          status: order.status,
        }),
      });
      cloudOk = res.ok;
      order.synced_cloud = cloudOk;
    } catch {}
  }

  writeLocal(CLOUD_ORDERS_KEY, [order, ...loadLocalCloudOrders()].slice(0, 120));
  return { order, cloudOk };
}

export async function fetchCloudOrders(): Promise<DirectOrderRecord[]> {
  const local = loadLocalCloudOrders();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const res = await fetch(`${env.url}/rest/v1/orders_escrow?select=*&order=created_at.desc&limit=60`, {
      headers: restHeaders(false),
    });
    if (!res.ok) return local;
    const rows: DirectOrderRecord[] = await res.json();
    if (!Array.isArray(rows)) return local;
    const map = new Map<string, DirectOrderRecord>();
    local.forEach((o) => map.set(o.id, o));
    rows.forEach((r) => map.set(r.id, { ...r, synced_cloud: true }));
    const merged = Array.from(map.values()).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    writeLocal(CLOUD_ORDERS_KEY, merged);
    return merged;
  } catch {
    return local;
  }
}

export async function updateCloudOrderStatus(
  id: string,
  status: DirectOrderRecord['status']
): Promise<boolean> {
  const next = loadLocalCloudOrders().map((o) => (o.id === id ? { ...o, status } : o));
  writeLocal(CLOUD_ORDERS_KEY, next);
  const env = getSupabaseEnv();
  if (!env.configured) return false;
  try {
    const res = await fetch(`${env.url}/rest/v1/orders_escrow?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: restHeaders(false),
      body: JSON.stringify({ status }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/* ============================================================================
 * 2. MESSAGERIE B2B MULTI-APPAREILS (trade_messages)
 * ============================================================================ */

export interface CloudTradeMessage {
  id: string;
  sender_name: string;
  sender_phone: string;
  sender_role: 'buyer' | 'seller' | 'admin';
  product_title: string;
  message_body: string;
  created_at: string;
  synced_cloud?: boolean;
}

export function loadLocalCloudMessages(): CloudTradeMessage[] {
  return readLocal<CloudTradeMessage[]>(CLOUD_MESSAGES_KEY, []);
}

export async function sendTradeMessageCloud(input: {
  senderName: string;
  senderPhone: string;
  senderRole: 'buyer' | 'seller' | 'admin';
  productTitle: string;
  messageBody: string;
}): Promise<{ msg: CloudTradeMessage; cloudOk: boolean }> {
  const msg: CloudTradeMessage = {
    id: `msg_${Date.now()}`,
    sender_name: input.senderName.trim() || 'Client EQUIPMALL',
    sender_phone: input.senderPhone.trim(),
    sender_role: input.senderRole,
    product_title: input.productTitle.trim() || 'Demande générale',
    message_body: input.messageBody.trim(),
    created_at: new Date().toISOString(),
    synced_cloud: false,
  };

  let cloudOk = false;
  const env = getSupabaseEnv();
  if (env.configured) {
    try {
      const res = await fetch(`${env.url}/rest/v1/trade_messages`, {
        method: 'POST',
        headers: restHeaders(true),
        body: JSON.stringify({
          id: msg.id,
          sender_name: msg.sender_name,
          sender_phone: msg.sender_phone,
          sender_role: msg.sender_role,
          product_title: msg.product_title,
          message_body: msg.message_body,
        }),
      });
      cloudOk = res.ok;
      msg.synced_cloud = cloudOk;
    } catch {}
  }

  writeLocal(CLOUD_MESSAGES_KEY, [msg, ...loadLocalCloudMessages()].slice(0, 150));
  return { msg, cloudOk };
}

export async function fetchTradeMessagesCloud(): Promise<CloudTradeMessage[]> {
  const local = loadLocalCloudMessages();
  const env = getSupabaseEnv();
  if (!env.configured) return local;
  try {
    const res = await fetch(`${env.url}/rest/v1/trade_messages?select=*&order=created_at.desc&limit=80`, {
      headers: restHeaders(false),
    });
    if (!res.ok) return local;
    const rows: CloudTradeMessage[] = await res.json();
    if (!Array.isArray(rows)) return local;
    const map = new Map<string, CloudTradeMessage>();
    local.forEach((m) => map.set(m.id, m));
    rows.forEach((r) => map.set(r.id, { ...r, synced_cloud: true }));
    const merged = Array.from(map.values()).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    writeLocal(CLOUD_MESSAGES_KEY, merged);
    return merged;
  } catch {
    return local;
  }
}

/* ============================================================================
 * 3. INSTALLATION PWA EN 1 CLIC (ANDROID / CHROME)
 * ============================================================================ */

let deferredPwaPrompt: any = null;

export function initPwaInstallCapture(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (e: any) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    window.dispatchEvent(new CustomEvent('eqm-pwa-install-ready'));
  });
}

export function canTriggerPwaInstall(): boolean {
  return Boolean(deferredPwaPrompt);
}

export async function triggerPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPwaPrompt) return 'unavailable';
  try {
    deferredPwaPrompt.prompt();
    const res = await deferredPwaPrompt.userChoice;
    deferredPwaPrompt = null;
    return res?.outcome === 'accepted' ? 'accepted' : 'dismissed';
  } catch {
    return 'unavailable';
  }
}
