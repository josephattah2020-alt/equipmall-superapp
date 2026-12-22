/**
 * EQUIPMALL V12.27 — Opérations Serveur 100 % Supabase + Hygiène stricte localStorage
 * Sépare strictement :
 *  - Clés UI légitimes (conservées dans le navigateur : langue, devise, pays, zoom, panier brouillon, session auth, ID visiteur anonyme)
 *  - Clés métier obsolètes (migrées vers Supabase et purgeables en 1 clic)
 */

export const ALLOWED_UI_LOCALSTORAGE_KEYS = new Set<string>([
  'eqm_v89_country',
  'eqm_v89_currency',
  'eqm_v89_lang',
  'eqm_v9_ui_zoom',
  'eqm_v85_cart',
  'eqm_v11_auth_user',
  'eqm_v12_anon_visitor_id',
  'eqm_v8_manual_country_override',
  'eqm_v8_persona',
]);

export function inspectLocalStorageHygiene(): {
  allowedUi: Array<{ key: string; bytes: number }>;
  legacyBusiness: Array<{ key: string; bytes: number }>;
} {
  const allowedUi: Array<{ key: string; bytes: number }> = [];
  const legacyBusiness: Array<{ key: string; bytes: number }> = [];
  if (typeof window === 'undefined') return { allowedUi, legacyBusiness };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) || '';
      const bytes = key.length + val.length;
      if (ALLOWED_UI_LOCALSTORAGE_KEYS.has(key) || key.startsWith('sb-')) {
        allowedUi.push({ key, bytes });
      } else if (key.startsWith('eqm_') || key.startsWith('equipmall_') || key.startsWith('eule_')) {
        legacyBusiness.push({ key, bytes });
      }
    }
  } catch {}
  return {
    allowedUi: allowedUi.sort((a, b) => b.bytes - a.bytes),
    legacyBusiness: legacyBusiness.sort((a, b) => b.bytes - a.bytes),
  };
}

export function purgeLegacyBusinessLocalStorage(): { removedKeys: string[] } {
  const { legacyBusiness } = inspectLocalStorageHygiene();
  const removedKeys: string[] = [];
  try {
    for (const item of legacyBusiness) {
      localStorage.removeItem(item.key);
      removedKeys.push(item.key);
    }
  } catch {}
  return { removedKeys };
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

async function callRpc<T>(fnName: string, body: Record<string, unknown> = {}): Promise<{ ok: boolean; data?: T; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: 'Variables Supabase absentes.' };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return {
        ok: false,
        error:
          res.status === 404
            ? `Fonction SQL ${fnName} introuvable : exécutez EQUIPMALL_V12_27_ADMIN_FULL_SERVER_OPS.sql dans Supabase.`
            : `HTTP ${res.status}: ${txt.slice(0, 160)}`,
      };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau Supabase' };
  }
}

export async function fetchFullServerOps() {
  return callRpc<Record<string, any>>('admin_get_full_server_ops');
}

export async function updateOrgKyb(orgId: string, kybStatus: string, level: number) {
  return callRpc('admin_update_org_kyb', { p_org_id: orgId, p_kyb_status: kybStatus, p_verification_level: level });
}

export async function updateLeadStatus(leadId: string, status: string) {
  return callRpc('admin_update_lead_status', { p_lead_id: leadId, p_status: status });
}

export async function updateRfqStatus(rfqId: string, status: string) {
  return callRpc('admin_update_rfq_status', { p_rfq_id: rfqId, p_status: status });
}

export async function toggleMarketplaceVertical(slug: string, isEnabled: boolean) {
  return callRpc('admin_toggle_marketplace_vertical', { p_slug: slug, p_is_enabled: isEnabled });
}

export async function updateAffiliateCommission(id: string, status: string) {
  return callRpc('admin_update_affiliate_commission', { p_id: id, p_status: status });
}
