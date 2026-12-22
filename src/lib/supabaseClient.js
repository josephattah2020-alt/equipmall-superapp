/**
 * EQUIPMALL V14.0.1 — Client Supabase léger (zéro dépendance npm)
 * Compatible .from(table).select/insert/upsert/update/order/limit/eq + .rpc(fn, args)
 * Utilise automatiquement le JWT de session Supabase (sb-*-auth-token) pour RLS auth.uid().
 */

function getEnv() {
  const env = (import.meta && import.meta.env) || {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return { url, anonKey };
}

function getAuthToken(fallbackAnonKey) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          const parsed = JSON.parse(window.localStorage.getItem(k) || '{}');
          if (parsed && parsed.access_token) return parsed.access_token;
        }
      }
    }
  } catch {
    // fallback to anonKey
  }
  return fallbackAnonKey;
}

function buildHeaders(anonKey, extra = {}) {
  const token = getAuthToken(anonKey);
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

class QueryBuilder {
  constructor(table) {
    this.table = table;
    this.method = 'GET';
    this.selectCols = '*';
    this.filters = [];
    this.orderClause = null;
    this.limitVal = null;
    this.payload = null;
    this.prefer = [];
  }

  select(cols = '*') {
    this.selectCols = cols;
    return this;
  }

  order(col, opts = {}) {
    this.orderClause = `${col}.${opts.ascending === false ? 'desc' : 'asc'}`;
    return this;
  }

  limit(n) {
    this.limitVal = n;
    return this;
  }

  eq(col, val) {
    this.filters.push(`${encodeURIComponent(col)}=eq.${encodeURIComponent(String(val))}`);
    return this;
  }

  insert(rows) {
    this.method = 'POST';
    this.payload = rows;
    this.prefer.push('return=representation');
    return this;
  }

  upsert(rows) {
    this.method = 'POST';
    this.payload = rows;
    this.prefer.push('resolution=merge-duplicates', 'return=representation');
    return this;
  }

  update(patch) {
    this.method = 'PATCH';
    this.payload = patch;
    this.prefer.push('return=representation');
    return this;
  }

  async execute() {
    const { url, anonKey } = getEnv();
    if (!url || !anonKey) {
      return { data: null, error: { message: 'VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY manquant' } };
    }
    const qs = [];
    if (this.method === 'GET') qs.push(`select=${encodeURIComponent(this.selectCols)}`);
    for (const f of this.filters) qs.push(f);
    if (this.orderClause) qs.push(`order=${encodeURIComponent(this.orderClause)}`);
    if (this.limitVal != null) qs.push(`limit=${this.limitVal}`);

    const endpoint = `${url}/rest/v1/${this.table}${qs.length ? `?${qs.join('&')}` : ''}`;
    const extra = this.prefer.length ? { Prefer: this.prefer.join(',') } : {};
    try {
      const resp = await fetch(endpoint, {
        method: this.method,
        headers: buildHeaders(anonKey, extra),
        body: this.payload != null ? JSON.stringify(this.payload) : undefined,
      });
      const text = await resp.text();
      const json = text ? JSON.parse(text) : null;
      if (!resp.ok) {
        return { data: null, error: { message: json?.message || json?.error || `HTTP ${resp.status}`, details: json } };
      }
      return { data: json, error: null };
    } catch (e) {
      return { data: null, error: { message: e?.message || String(e) } };
    }
  }

  then(resolve, reject) {
    return this.execute().then(resolve, reject);
  }
}

export const supabase = {
  from(table) {
    return new QueryBuilder(table);
  },
  async rpc(fnName, args = {}) {
    const { url, anonKey } = getEnv();
    if (!url || !anonKey) {
      return { data: null, error: { message: 'VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY manquant' } };
    }
    try {
      const resp = await fetch(`${url}/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: buildHeaders(anonKey),
        body: JSON.stringify(args || {}),
      });
      const text = await resp.text();
      const json = text ? JSON.parse(text) : null;
      if (!resp.ok) {
        return { data: null, error: { message: json?.message || json?.error || `HTTP ${resp.status}`, details: json } };
      }
      return { data: json, error: null };
    } catch (e) {
      return { data: null, error: { message: e?.message || String(e) } };
    }
  },
};
