/**
 * EQUIPMALL V12.26 — Client Hub API-Ready & Contrôle Écosystème (Supabase)
 * Pilote les 18 moteurs/intégrations et les 12 interrupteurs globaux depuis Supabase
 * sans jamais stocker de clé secrète en clair dans le navigateur.
 */

export interface PlatformIntegrationRow {
  provider_key: string;
  category: string;
  display_name: string;
  description?: string;
  mode: 'disabled' | 'sandbox' | 'live';
  endpoint_url?: string;
  webhook_path?: string;
  public_config: Record<string, string>;
  secret_env_name?: string;
  health_status: 'not_configured' | 'ready_for_key' | 'connected' | 'error';
  last_tested_at?: string | null;
  last_test_note?: string | null;
}

export interface PlatformFeatureRow {
  feature_key: string;
  domain: string;
  label: string;
  is_enabled: boolean;
  operational_stage: 'live' | 'beta' | 'api_ready' | 'simulation';
  notes?: string;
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
  if (!cfg) return { ok: false, error: 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquants.' };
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
            ? `Fonction SQL ${fnName} absente : exécutez EQUIPMALL_V12_26_API_READY_ADMIN_COMPLETE.sql dans Supabase.`
            : `HTTP ${res.status}: ${txt.slice(0, 160)}`,
      };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau Supabase' };
  }
}

export async function fetchPlatformControlState(): Promise<{
  ok: boolean;
  integrations: PlatformIntegrationRow[];
  features: PlatformFeatureRow[];
  error?: string;
}> {
  const res = await callRpc<{ integrations: PlatformIntegrationRow[]; features: PlatformFeatureRow[] }>('get_platform_control_state');
  if (!res.ok || !res.data) {
    return { ok: false, integrations: [], features: [], error: res.error };
  }
  return {
    ok: true,
    integrations: Array.isArray(res.data.integrations) ? res.data.integrations : [],
    features: Array.isArray(res.data.features) ? res.data.features : [],
  };
}

export async function savePlatformIntegration(input: {
  provider_key: string;
  mode: 'disabled' | 'sandbox' | 'live';
  endpoint_url?: string;
  public_config: Record<string, string>;
  health_status?: 'not_configured' | 'ready_for_key' | 'connected' | 'error';
  last_test_note?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await callRpc<{ ok: boolean; error?: string }>('upsert_platform_integration', {
    p_provider_key: input.provider_key,
    p_mode: input.mode,
    p_endpoint_url: input.endpoint_url ?? '',
    p_public_config: input.public_config ?? {},
    p_health_status: input.health_status ?? null,
    p_last_test_note: input.last_test_note ?? null,
  });
  if (!res.ok) return { ok: false, error: res.error };
  if (res.data && res.data.ok === false) return { ok: false, error: res.data.error };
  return { ok: true };
}

export async function togglePlatformFeature(feature_key: string, is_enabled: boolean): Promise<{ ok: boolean; error?: string }> {
  const res = await callRpc<{ ok: boolean; error?: string }>('toggle_platform_feature', {
    p_feature_key: feature_key,
    p_is_enabled: is_enabled,
  });
  if (!res.ok) return { ok: false, error: res.error };
  if (res.data && res.data.ok === false) return { ok: false, error: res.data.error };
  return { ok: true };
}
