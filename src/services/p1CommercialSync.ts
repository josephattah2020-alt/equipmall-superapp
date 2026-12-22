/**
 * EQUIPMALL V12.18 — Connecteur Supabase P1 / P2 (Zero-dépendance d'import interne)
 * Remplace progressivement les accès localStorage pour :
 *   - CRM Leads (`crm_leads`)
 *   - RFQ privés (`rfq_requests`) & Devis (`quotes`)
 *   - Messagerie B2B (`b2b_messages`)
 *   - Preuves de livraison POD (`delivery_pods`) & Equipment Passports (`equipment_passports`)
 *   - Marketplaces autonomes (`marketplace_verticals`) & Recherche plein-texte (`catalog_search_items`)
 *
 * Règle d'intégrité P0/P1 :
 * Aucune fonction ne simule une persistance réussie en cas d'erreur réseau ou de session absente.
 * Chaque appel renvoie explicitement `{ ok, persisted, data?, error? }`.
 */

export interface SyncResult<T = unknown> {
  ok: boolean;
  persisted: boolean;
  data?: T;
  error?: string;
}

export interface CrmLeadInput {
  source_channel?: 'web' | 'whatsapp' | 'email' | 'rep';
  country_code?: string;
  full_name?: string;
  company_name?: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
  product_ref?: string;
  marketplace_slug?: string;
  organization_id?: string | null;
  metadata?: Record<string, unknown>;
}

export interface RfqInput {
  country_code?: string;
  marketplace_slug?: string;
  product_ref?: string;
  title: string;
  specifications?: string;
  quantity?: number;
  unit?: string;
  target_budget_xof?: number | null;
  desired_incoterm?: string;
  desired_delivery_city?: string;
  buyer_org_id?: string | null;
  target_org_id?: string | null;
  lead_id?: string | null;
}

export interface B2bMessageInput {
  thread_key: string;
  rfq_id?: string | null;
  recipient_user_id?: string | null;
  organization_id?: string | null;
  body: string;
  attachments?: unknown[];
}

export interface CatalogSearchParams {
  q?: string;
  marketplace_slug?: string;
  country_code?: string;
  availability_status?: string;
  content_origin?: 'direct_owned' | 'admin_seed' | 'third_party';
  limit?: number;
}

function getEnvConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const url = (env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '');
  const anonKey = env.VITE_SUPABASE_ANON_KEY ?? '';
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

function genRef(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

async function restRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH';
    body?: unknown;
    accessToken?: string | null;
    preferReturn?: boolean;
  } = {},
): Promise<SyncResult<T>> {
  const cfg = getEnvConfig();
  if (!cfg) {
    return { ok: false, persisted: false, error: 'VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY manquant.' };
  }

  const headers: Record<string, string> = {
    apikey: cfg.anonKey,
    Authorization: `Bearer ${options.accessToken || cfg.anonKey}`,
    'Content-Type': 'application/json',
  };
  if (options.preferReturn) {
    headers.Prefer = 'return=representation';
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, persisted: false, error: `HTTP ${res.status}: ${errText || res.statusText}` };
    }

    const data = (await res.json().catch(() => undefined)) as T | undefined;
    return { ok: true, persisted: (options.method ?? 'GET') !== 'GET', data };
  } catch (err) {
    return {
      ok: false,
      persisted: false,
      error: err instanceof Error ? err.message : 'Erreur réseau Supabase',
    };
  }
}

export function isSupabaseConfigured(): boolean {
  return getEnvConfig() !== null;
}

// --- P1.1 CRM Leads ---
export async function submitCrmLead(
  input: CrmLeadInput,
  accessToken: string,
): Promise<SyncResult<Array<{ id: string; dossier_ref: string }>>> {
  if (!accessToken) {
    return { ok: false, persisted: false, error: 'Session utilisateur requise pour créer un lead CRM.' };
  }
  const dossier_ref = genRef('EQM-LEAD');
  return restRequest('crm_leads', {
    method: 'POST',
    accessToken,
    preferReturn: true,
    body: {
      dossier_ref,
      source_channel: input.source_channel ?? 'web',
      country_code: (input.country_code ?? 'TG').toUpperCase(),
      full_name: input.full_name ?? null,
      company_name: input.company_name ?? null,
      phone: input.phone ?? null,
      email: input.email ?? null,
      subject: input.subject ?? null,
      message: input.message ?? null,
      product_ref: input.product_ref ?? null,
      marketplace_slug: input.marketplace_slug ?? 'products',
      organization_id: input.organization_id ?? null,
      status: 'new',
      metadata: input.metadata ?? {},
    },
  });
}

// --- P1.2 RFQ privés & Devis ---
export async function submitRfqRequest(
  input: RfqInput,
  accessToken: string,
): Promise<SyncResult<Array<{ id: string; rfq_ref: string }>>> {
  if (!accessToken) {
    return { ok: false, persisted: false, error: 'Connexion requise pour soumettre une demande RFQ privée.' };
  }
  return restRequest('rfq_requests', {
    method: 'POST',
    accessToken,
    preferReturn: true,
    body: {
      rfq_ref: genRef('EQM-RFQ'),
      country_code: (input.country_code ?? 'TG').toUpperCase(),
      marketplace_slug: input.marketplace_slug ?? 'industrial',
      product_ref: input.product_ref ?? null,
      title: input.title,
      specifications: input.specifications ?? null,
      quantity: input.quantity ?? 1,
      unit: input.unit ?? 'unit',
      target_budget_xof: input.target_budget_xof ?? null,
      desired_incoterm: input.desired_incoterm ?? null,
      desired_delivery_city: input.desired_delivery_city ?? null,
      buyer_org_id: input.buyer_org_id ?? null,
      target_org_id: input.target_org_id ?? null,
      lead_id: input.lead_id ?? null,
      status: 'open',
    },
  });
}

export async function listMyRfqs(accessToken: string): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise.' };
  return restRequest('rfq_requests?order=created_at.desc&limit=100', { accessToken });
}

export async function listQuotesForRfq(rfqId: string, accessToken: string): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise.' };
  return restRequest(`quotes?rfq_id=eq.${encodeURIComponent(rfqId)}&order=created_at.desc`, { accessToken });
}

// --- P1.3 Messagerie B2B ---
export async function listThreadMessages(threadKey: string, accessToken: string): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise.' };
  return restRequest(
    `b2b_messages?thread_key=eq.${encodeURIComponent(threadKey)}&order=created_at.asc&limit=200`,
    { accessToken },
  );
}

export async function sendB2bMessage(
  input: B2bMessageInput,
  accessToken: string,
): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise pour envoyer un message.' };
  return restRequest('b2b_messages', {
    method: 'POST',
    accessToken,
    preferReturn: true,
    body: {
      thread_key: input.thread_key,
      rfq_id: input.rfq_id ?? null,
      recipient_user_id: input.recipient_user_id ?? null,
      organization_id: input.organization_id ?? null,
      body: input.body,
      attachments: input.attachments ?? [],
    },
  });
}

// --- P1.4 Preuves de livraison POD & Equipment Passport ---
export async function listMyDeliveryPods(accessToken: string): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise.' };
  return restRequest('delivery_pods?order=created_at.desc&limit=100', { accessToken });
}

export async function listMyEquipmentPassports(accessToken: string): Promise<SyncResult<unknown[]>> {
  if (!accessToken) return { ok: false, persisted: false, error: 'Connexion requise.' };
  return restRequest('equipment_passports?order=created_at.desc&limit=100', { accessToken });
}

// --- P2 Marketplaces autonomes & Recherche plein-texte serveur ---
export async function listMarketplaceVerticals(): Promise<SyncResult<unknown[]>> {
  return restRequest('marketplace_verticals?is_enabled=eq.true&order=sort_order.asc');
}

export async function searchCatalogServer(params: CatalogSearchParams = {}): Promise<SyncResult<unknown[]>> {
  const qs = new URLSearchParams();
  qs.set('is_active', 'eq.true');
  if (params.q && params.q.trim()) {
    qs.set('search_vector', `fts(simple).${params.q.trim().replace(/\s+/g, ' & ')}`);
  }
  if (params.marketplace_slug) qs.set('marketplace_slug', `eq.${params.marketplace_slug}`);
  if (params.country_code) qs.set('country_code', `eq.${params.country_code.toUpperCase()}`);
  if (params.availability_status) qs.set('availability_status', `eq.${params.availability_status}`);
  if (params.content_origin) qs.set('content_origin', `eq.${params.content_origin}`);
  qs.set('limit', String(Math.min(Math.max(params.limit ?? 40, 1), 100)));
  qs.set('order', 'updated_at.desc');

  return restRequest(`catalog_search_items?${qs.toString()}`);
}
