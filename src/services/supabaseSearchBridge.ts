// EQUIPMALL V15.1 — Pont hybride Recherche PostgreSQL pg_trgm (Supabase RPC)
// Utilise les litteraux directs import.meta.env.VITE_SUPABASE_* pour Vite 8.

export interface ServerSearchHit {
  id: string;
  title: string;
  category: string;
  sector: string;
  marketplace_slug: string;
  country_code: string;
  currency: string;
  price: number | null;
  availability_status: string;
  provenance_type: 'direct_owned' | 'admin_seed' | 'third_party';
  relevance_score: number;
}

export async function searchCatalogServerPgTrgm(params: {
  query: string;
  country?: string;
  marketplace?: string;
  availability?: string;
  provenance?: string;
  limit?: number;
}): Promise<ServerSearchHit[] | null> {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey || typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1600);

  try {
    const res = await fetch(`${String(url).replace(/\/$/, '')}/rest/v1/rpc/search_equipmall_catalog`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({
        p_query: params.query || '',
        p_country: params.country || null,
        p_marketplace: params.marketplace || null,
        p_availability: params.availability || null,
        p_provenance: params.provenance || null,
        p_limit: params.limit || 40,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? (data as ServerSearchHit[]) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
