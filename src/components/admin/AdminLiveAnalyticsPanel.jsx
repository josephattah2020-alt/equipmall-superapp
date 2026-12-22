import React, { useCallback, useEffect, useState } from 'react';
import { fetchLiveAnalyticsSummary } from '../../services/liveAnalyticsTracker.ts';

const EVENT_LABELS = {
  page_view: '👁️ Visite page',
  product_view: '📦 Produit vu',
  search: '🔎 Recherche',
  brand_click: '🏷️ Marque',
  country_switch: '🌍 Changement pays',
  marketplace_open: '🏬 Marketplace',
  whatsapp_click: '💬 Clic WhatsApp',
  rfq_open: '📑 Devis / RFQ',
  cart_add: '🛒 Ajout panier',
};

function flagFor(code) {
  const cc = String(code || '').toUpperCase();
  if (cc.length !== 2 || !/^[A-Z]{2}$/.test(cc)) return '🌍';
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export default function AdminLiveAnalyticsPanel() {
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  const load = useCallback(async (periodDays) => {
    setLoading(true);
    setError('');
    const res = await fetchLiveAnalyticsSummary(periodDays);
    if (!res.ok) {
      setError(res.error || 'Impossible de charger les statistiques.');
      setLoading(false);
      return;
    }
    setStats(res.data || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(days);
  }, [days, load]);

  const k = stats?.kpis || {};

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
          color: '#fff',
          borderRadius: 16,
          padding: 16,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#93c5fd', textTransform: 'uppercase' }}>
            Supabase EQUIPMALL-CORE · Temps Réel Multi-Appareils
          </div>
          <h2 style={{ margin: '4px 0 2px', fontSize: 19 }}>📊 Visiteurs & Trafic Live</h2>
          <div style={{ fontSize: 12, color: '#cbd5e1' }}>
            Vraies visites externes : pays, villes, produits consultés, recherches, sources (WhatsApp, Facebook, Google) et appareils.
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          {[
            [1, '24h'],
            [7, '7j'],
            [30, '30j'],
            [90, '90j'],
          ].map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              onClick={() => setDays(val)}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                border: days === val ? '1px solid #38bdf8' : '1px solid #334155',
                background: days === val ? '#0284c7' : '#1e293b',
                color: '#fff',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {lbl}
            </button>
          ))}
          <button
            type="button"
            onClick={() => load(days)}
            style={{
              padding: '6px 12px',
              borderRadius: 9,
              border: 'none',
              background: '#10b981',
              color: '#fff',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🔄 Actualiser
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: 12, borderRadius: 12, fontSize: 13, fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      {loading && !stats && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, textAlign: 'center', color: '#475569', fontWeight: 700 }}>
          Chargement des visites en direct depuis Supabase…
        </div>
      )}

      {stats && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            {[
              ['Visiteurs uniques', k.unique_visitors ?? 0, '#4f46e5'],
              ['Sessions', k.unique_sessions ?? 0, '#0f766e'],
              ['Pages vues', k.page_views ?? 0, '#0284c7'],
              ['Produits vus', k.product_views ?? 0, '#ea580c'],
              ['Recherches', k.searches ?? 0, '#7c3aed'],
              ['Clics WhatsApp', k.whatsapp_clicks ?? 0, '#16a34a'],
            ].map(([label, val, color]) => (
              <div key={label} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{label}</div>
                <div style={{ fontSize: 26, fontWeight: 900, color, marginTop: 4 }}>{Number(val).toLocaleString('fr-FR')}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
            {/* Pays */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>🌍 Où se trouvent vos visiteurs (Pays)</h3>
              {(stats.by_country || []).length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748b' }}>Aucune visite enregistrée sur cette période.</div>
              ) : (
                <div style={{ display: 'grid', gap: 6 }}>
                  {stats.by_country.map((r) => (
                    <div key={r.country_code} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 8px', background: '#f8fafc', borderRadius: 8 }}>
                      <span><strong>{flagFor(r.country_code)} {r.country_code}</strong></span>
                      <span style={{ color: '#334155', fontWeight: 700 }}>{r.visitors} vis. · {r.events} actions</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Villes */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>📍 Villes détectées</h3>
              {(stats.by_city || []).length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748b' }}>Les villes apparaîtront dès les prochaines visites géolocalisées.</div>
              ) : (
                <div style={{ display: 'grid', gap: 6 }}>
                  {stats.by_city.map((r, i) => (
                    <div key={`${r.city}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 8px', background: '#f8fafc', borderRadius: 8 }}>
                      <span>{flagFor(r.country_code)} <strong>{r.city}</strong></span>
                      <span style={{ color: '#334155', fontWeight: 700 }}>{r.visitors} vis. · {r.events} actions</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sources & Appareils */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>📣 Sources d'arrivée & Appareils</h3>
              <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                {(stats.by_source || []).map((r) => (
                  <div key={r.source} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 8px', background: '#f8fafc', borderRadius: 8 }}>
                    <strong>{r.source}</strong>
                    <span style={{ color: '#0f766e', fontWeight: 700 }}>{r.visitors} vis. ({r.events})</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(stats.by_device || []).map((d, i) => (
                  <span key={i} style={{ fontSize: 11.5, fontWeight: 700, padding: '4px 9px', borderRadius: 999, background: '#eef2ff', color: '#3730a3' }}>
                    {d.device_type} · {d.os_name} ({d.visitors})
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
            {/* Top Produits */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>📦 Produits les plus consultés</h3>
              {(stats.top_products || []).length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748b' }}>Aucune fiche produit ouverte sur cette période.</div>
              ) : (
                <div style={{ display: 'grid', gap: 6 }}>
                  {stats.top_products.map((p, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12.5, padding: '6px 8px', background: '#f8fafc', borderRadius: 8 }}>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>{p.product_name}{p.brand_name ? ` (${p.brand_name})` : ''}</span>
                      <span style={{ whiteSpace: 'nowrap', color: '#ea580c', fontWeight: 800 }}>{p.views} vues</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Top Recherches & Marques */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>🔎 Mots-clés recherchés & Marques</h3>
              {(stats.top_searches || []).length === 0 && (stats.top_brands || []).length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748b' }}>Aucune recherche ni clic marque sur cette période.</div>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {(stats.top_searches || []).map((q, i) => (
                    <div key={`q-${i}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '5px 8px', background: '#faf5ff', borderRadius: 8 }}>
                      <span>« <strong>{q.query}</strong> »</span>
                      <span style={{ color: '#7c3aed', fontWeight: 800 }}>{q.count}×</span>
                    </div>
                  ))}
                  {(stats.top_brands || []).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                      {stats.top_brands.map((b, i) => (
                        <span key={`b-${i}`} style={{ fontSize: 11.5, fontWeight: 700, padding: '4px 9px', borderRadius: 999, background: '#ecfdf5', color: '#065f46' }}>
                          {b.brand_name} ({b.hits})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Flux en direct */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 14 }}>⚡ Flux en direct (60 dernières actions)</h3>
            {(stats.recent_events || []).length === 0 ? (
              <div style={{ fontSize: 12, color: '#64748b' }}>Aucun événement enregistré pour l'instant.</div>
            ) : (
              <div style={{ display: 'grid', gap: 6, maxHeight: 380, overflowY: 'auto' }}>
                {stats.recent_events.map((ev, i) => {
                  const dt = ev.created_at ? new Date(ev.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
                  const detail = ev.product_name || ev.search_query || ev.brand_name || ev.marketplace_slug || ev.page_path || '/';
                  return (
                    <div key={i} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, fontSize: 12, padding: '7px 9px', background: '#f8fafc', borderRadius: 8, border: '1px solid #f1f5f9' }}>
                      <span>
                        <strong>{EVENT_LABELS[ev.event_type] || ev.event_type}</strong> · {detail}
                      </span>
                      <span style={{ color: '#475569' }}>
                        {flagFor(ev.country_code)} {ev.city ? `${ev.city}, ` : ''}{ev.country_code || '—'} · {ev.source} · {ev.device_type} · {dt}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
