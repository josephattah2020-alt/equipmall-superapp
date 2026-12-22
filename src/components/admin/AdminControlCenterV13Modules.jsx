import React, { useCallback, useEffect, useMemo, useState } from 'react';

function getSb() {
  const env = (import.meta && import.meta.env) || {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return url && anonKey ? { url, anonKey } : null;
}

async function rpc(fn, body = {}) {
  const cfg = getSb();
  if (!cfg) return { ok: false, error: 'Configuration Supabase absente.' };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${cfg.anonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      return {
        ok: false,
        error: res.status === 404
          ? `Exécutez EQUIPMALL_V13_0_CONTROL_CENTER_27_DOMAINS.sql dans Supabase SQL Editor.`
          : `HTTP ${res.status}`,
      };
    }
    return { ok: true, data: await res.json() };
  } catch (e) {
    return { ok: false, error: e?.message || 'Erreur réseau' };
  }
}

const AVAILABILITY_7 = [
  ['stock_equipmall', 'En stock EQUIPMALL', '#16a34a'],
  ['stock_partner', 'Stock partenaire confirmé', '#0284c7'],
  ['on_order', 'Disponible sur commande', '#7c3aed'],
  ['sourcing', 'Disponible sur sourcing', '#d97706'],
  ['import', 'Importation à organiser', '#0f766e'],
  ['quote_only', 'Sur devis', '#475569'],
  ['unavailable', 'Indisponible', '#dc2626'],
];

export default function AdminControlCenterV13Modules({ sec, products = [], onNavigate, addLog }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setError('');
    const res = await rpc('admin_get_control_center_v13');
    if (!res.ok) {
      setError(res.error || 'Erreur chargement Control Center V13');
      return;
    }
    setData(res.data || {});
  }, []);

  useEffect(() => {
    if (['alerts_center', 'search_admin', 'rbac_center', 'monetization_rules'].includes(sec)) {
      load();
    }
  }, [sec, load]);

  const inventoryStats = useMemo(() => {
    const origins = { direct_owned: 0, admin_seed: 0, third_party: 0 };
    const statuses = Object.fromEntries(AVAILABILITY_7.map(([k]) => [k, 0]));
    for (const p of products || []) {
      const origin = p.contentOrigin || (p.channel === 'marketplace' ? 'third_party' : 'direct_owned');
      if (origins[origin] !== undefined) origins[origin] += 1;
      else origins.direct_owned += 1;

      const st = p.availabilityStatus || (p.priceOnQuote ? 'quote_only' : 'on_order');
      if (statuses[st] !== undefined) statuses[st] += 1;
      else statuses.on_order += 1;
    }
    return { origins, statuses };
  }, [products]);

  if (!['alerts_center', 'search_admin', 'rbac_center', 'inventory_7_status', 'monetization_rules'].includes(sec)) {
    return null;
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {toast && <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: 10, borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}>✓ {toast}</div>}
      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: 11, borderRadius: 12, fontSize: 12.5, fontWeight: 600 }}>⚠️ {error}</div>}

      {/* 03. CENTRE DE PILOTAGE ET ALERTES */}
      {sec === 'alerts_center' && (
        <div style={card}>
          <h2 style={h2}>🚨 03. Centre de Pilotage & Alertes Opérationnelles</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            <AlertBox title="RFQ ouverts sans réponse" count={data?.alerts?.open_rfqs ?? 0} color="#ea580c" onClick={() => onNavigate?.('server_ops_10')} />
            <AlertBox title="Dossiers KYB vendeurs en attente" count={data?.alerts?.pending_kyb ?? 0} color="#d97706" onClick={() => onNavigate?.('server_ops_10')} />
            <AlertBox title="Moteurs API en attente de clé serveur" count={data?.alerts?.apis_awaiting_keys ?? 0} color="#4f46e5" onClick={() => onNavigate?.('api_hub_18')} />
          </div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
            Architecture 3 niveaux respectée : cette console pilote exclusivement l'écosystème autonome <strong>EQUIPMALL</strong> (séparé de HorizonXpert Corporate et NENYO).
          </div>
        </div>
      )}

      {/* 08. GLOBAL SEARCH ADMINISTRATION */}
      {sec === 'search_admin' && (
        <div style={card}>
          <h2 style={h2}>🔎 08. Global Search Administration</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <div style={kpiBox}><strong>{products.length}</strong><span>Fiches catalogue chargées</span></div>
            <div style={kpiBox}><strong>{data?.search_admin?.indexed_items ?? 0}</strong><span>Entrées index plein-texte Supabase</span></div>
          </div>
          <h3 style={{ margin: '10px 0 6px', fontSize: 14 }}>Mots-clés les plus recherchés par les visiteurs</h3>
          {(data?.search_admin?.top_searches || []).length === 0 ? (
            <div style={{ fontSize: 12.5, color: '#64748b' }}>Les recherches réelles des visiteurs s'afficheront ici dès la collecte Analytics Live.</div>
          ) : (
            <div style={{ display: 'grid', gap: 6 }}>
              {data.search_admin.top_searches.map((s, i) => (
                <div key={i} style={row}><span>« <strong>{s.query}</strong> »</span><strong>{s.hits}×</strong></div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 12. ROLES & PERMISSIONS CENTER (RBAC 13 ROLES) */}
      {sec === 'rbac_center' && (
        <div style={card}>
          <h2 style={h2}>🛡️ 12. Roles & Permissions Center (RBAC — 13 Rôles)</h2>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 8 }}>
            Permissions granulaires par domaine (A→G), action, pays et marketplace — isolées d'HorizonXpert Corporate et de NENYO.
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {(data?.rbac_roles || []).map((r) => (
              <div key={r.role_key} style={row}>
                <div>
                  <strong>{r.display_name}</strong> (<code>{r.role_key}</code>) {r.requires_2fa && <span style={{ fontSize: 10.5, background: '#fef3c7', color: '#92400e', padding: '2px 7px', borderRadius: 999, fontWeight: 800 }}>2FA requise</span>}
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>{r.scope_summary}</div>
                </div>
                <div style={{ fontSize: 11.5, color: '#334155', textAlign: 'right' }}>
                  <div>Domaines : <code>{(r.allowed_domains || []).join(', ')}</code></div>
                  <div>Pays : <code>{r.country_scope}</code> · Mkt : <code>{r.marketplace_scope}</code></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 16. INVENTORY (7 STATUTS) & 3 REGISTRES DE PROVENANCE */}
      {sec === 'inventory_7_status' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={card}>
            <h2 style={h2}>🗂️ Contrôle des 3 Registres de Provenance (Zéro confusion KPI)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
              <div style={kpiBox}><strong style={{ color: '#0f172a' }}>{inventoryStats.origins.direct_owned}</strong><span>Registre 1 · EQUIPMALL Direct (direct_owned)</span></div>
              <div style={kpiBox}><strong style={{ color: '#d97706' }}>{inventoryStats.origins.admin_seed}</strong><span>Registre 2 · Presets (admin_seed, hors KPIs ventes)</span></div>
              <div style={kpiBox}><strong style={{ color: '#059669' }}>{inventoryStats.origins.third_party}</strong><span>Registre 3 · Publications Tierces (third_party)</span></div>
            </div>
          </div>
          <div style={card}>
            <h2 style={h2}>📦 16. Inventaire & 7 Statuts Officiels de Disponibilité</h2>
            <div style={{ display: 'grid', gap: 6 }}>
              {AVAILABILITY_7.map(([code, label, color]) => (
                <div key={code} style={row}>
                  <span><strong style={{ color }}>{label}</strong> (<code>{code}</code>)</span>
                  <strong>{inventoryStats.statuses[code] || 0} fiches</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 20. REVENUE & MONETIZATION MANAGER */}
      {sec === 'monetization_rules' && (
        <div style={card}>
          <h2 style={h2}>💰 20. Revenue & Monetization Manager (8 Sources de Revenus)</h2>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 8 }}>
            Configurez vos taux et tarifs sans toucher au code. Chaque modification est journalisée dans <code>audit_events</code>.
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {(data?.monetization_rules || []).map((m) => (
              <div key={m.rule_key} style={row}>
                <div>
                  <strong>{m.revenue_source}</strong> · {m.pricing_model} ({m.country_scope})
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>{m.notes}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong>{Number(m.rate_or_amount_xof).toLocaleString('fr-FR')} {m.unit_label}</strong>
                  <button
                    type="button"
                    onClick={async () => {
                      await rpc('admin_update_monetization_rule', {
                        p_rule_key: m.rule_key,
                        p_rate_or_amount_xof: m.rate_or_amount_xof,
                        p_is_active: !m.is_active,
                        p_notes: m.notes,
                      });
                      const msg = `Monétisation ${m.revenue_source} → ${!m.is_active ? 'ACTIVÉE' : 'DÉSACTIVÉE'}`;
                      setToast(msg);
                      addLog?.(msg);
                      load();
                    }}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 999,
                      border: 'none',
                      background: m.is_active ? '#16a34a' : '#64748b',
                      color: '#fff',
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {m.is_active ? 'ACTIF' : 'INACTIF'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AlertBox({ title, count, color, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ textAlign: 'left', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, cursor: 'pointer' }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 900, color, marginTop: 4 }}>{count}</div>
    </button>
  );
}

const card = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 15, display: 'grid', gap: 8 };
const h2 = { margin: '0 0 6px', fontSize: 16, color: '#0f172a' };
const row = { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9', fontSize: 12.5 };
const kpiBox = { display: 'grid', gap: 3, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, fontSize: 12 };
