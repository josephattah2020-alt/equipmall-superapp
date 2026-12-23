import React, { useMemo, useState } from 'react';

const HISTORY_KEY = 'eqm15_search_history';

function readHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(raw) ? raw.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveHistory(term) {
  const clean = String(term || '').trim();
  if (clean.length < 2) return readHistory();
  const next = [clean, ...readHistory().filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export default function UniversalSearchV15({
  query,
  onQueryChange,
  onSubmitSearch,
  activeMarket,
  onSelectScope,
  offerModeFilter,
  onSelectOfferMode,
  universe,
  onSelectUniverse,
  channelCounts = { total: 0, direct: 0, mkt: 0 },
  catalogProducts = [],
  onOpenToolsSheet,
}) {
  const [scope, setScope] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [focused, setFocused] = useState(false);
  const [history, setHistory] = useState(() => readHistory());

  const suggestions = useMemo(() => {
    const q = String(query || '').trim().toLowerCase();
    if (q.length < 2) return [];
    const seen = new Set();
    const out = [];
    for (const p of catalogProducts) {
      const name = String(p?.name || '').trim();
      if (!name) continue;
      if (name.toLowerCase().includes(q) && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        out.push(name);
        if (out.length >= 5) break;
      }
    }
    return out;
  }, [query, catalogProducts]);

  const scopes = [
    { id: 'all', label: 'Tout' },
    { id: 'products', label: 'Produits' },
    { id: 'industry', label: 'Machines' },
    { id: 'services', label: 'Services' },
    { id: 'directory', label: 'Fournisseurs' },
    { id: 'rfq', label: 'Projets' },
  ];

  const triggerSearch = (value) => {
    const v = value !== undefined ? value : query;
    if (v && String(v).trim().length >= 2) {
      setHistory(saveHistory(v));
    }
    setFocused(false);
    onSubmitSearch?.();
  };

  const handleScopeClick = (id) => {
    setScope(id);
    onSelectScope?.(id);
  };

  return (
    <section className="v15-search-card" aria-label="Recherche universelle EQUIPMALL">
      <h1 className="v15-search-title">Que recherchez-vous aujourd&apos;hui ?</h1>

      <div style={{ position: 'relative' }}>
        <div className="v15-search-input-wrap">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') triggerSearch();
            }}
            onChange={(e) => onQueryChange?.(e.target.value)}
            placeholder="Produit, machine, service, fournisseur..."
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange?.('')}
              aria-label="Effacer la recherche"
              style={{ border: 'none', background: 'transparent', color: '#64748b', fontWeight: 900, cursor: 'pointer', padding: '0 4px' }}
            >
              ✕
            </button>
          )}
          <button type="button" className="v15-search-submit" onClick={() => triggerSearch()}>
            Rechercher
          </button>
        </div>

        {/* Suggestions en direct & historique reel */}
        {focused && (suggestions.length > 0 || (history.length > 0 && !query)) && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 'calc(100% + 6px)',
              zIndex: 60,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
              padding: 8,
              display: 'grid',
              gap: 4,
            }}
          >
            {suggestions.length > 0 ? (
              <>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#64748b', padding: '2px 6px', textTransform: 'uppercase' }}>
                  Suggestions catalogue
                </div>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseDown={() => {
                      onQueryChange?.(s);
                      triggerSearch(s);
                    }}
                    style={{
                      textAlign: 'left',
                      border: 'none',
                      background: 'transparent',
                      padding: '7px 8px',
                      borderRadius: 9,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: '#0f172a',
                      cursor: 'pointer',
                    }}
                  >
                    🔍 {s}
                  </button>
                ))}
              </>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 6px' }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                    Recherches récentes
                  </span>
                  <button
                    type="button"
                    onMouseDown={() => {
                      localStorage.removeItem(HISTORY_KEY);
                      setHistory([]);
                    }}
                    style={{ border: 'none', background: 'transparent', color: '#ea580c', fontSize: 10.5, fontWeight: 800, cursor: 'pointer' }}
                  >
                    Effacer
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '2px 4px' }}>
                  {history.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onMouseDown={() => {
                        onQueryChange?.(h);
                        triggerSearch(h);
                      }}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 999,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: '#334155',
                        cursor: 'pointer',
                      }}
                    >
                      ↺ {h}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Onglets de perimetre (Tout / Produits / Machines / Services / Fournisseurs / Projets) */}
      <div className="v15-pill-row">
        {scopes.map((s) => {
          const isActive =
            (s.id === 'all' && scope === 'all' && activeMarket === 'all') ||
            scope === s.id ||
            activeMarket === s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`v15-scope-pill ${isActive ? 'active' : ''}`}
              onClick={() => handleScopeClick(s.id)}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Ligne Recherche avancee (depliable haut-bas + raccourcis filtres reels) */}
      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 9, display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>Recherche avancée</span>
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            style={{ border: 'none', background: 'transparent', color: '#4338ca', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}
          >
            {showAdvanced ? 'Masquer ▴' : 'Provenance & Options ▾'}
          </button>
        </div>

        <div className="v15-pill-row">
          <button
            type="button"
            className={`v15-adv-chip ${offerModeFilter === 'local' ? 'active' : ''}`}
            onClick={() => onSelectOfferMode?.(offerModeFilter === 'local' ? 'all' : 'local')}
          >
            Disponibilité · Stock local
          </button>
          <button
            type="button"
            className={`v15-adv-chip ${offerModeFilter === 'on_order' ? 'active' : ''}`}
            onClick={() => onSelectOfferMode?.(offerModeFilter === 'on_order' ? 'all' : 'on_order')}
          >
            Sur devis
          </button>
          <button
            type="button"
            className={`v15-adv-chip ${offerModeFilter === 'international' ? 'active' : ''}`}
            onClick={() => onSelectOfferMode?.(offerModeFilter === 'international' ? 'all' : 'international')}
          >
            Origine · Import
          </button>
          <button
            type="button"
            className="v15-adv-chip"
            onClick={() => onOpenToolsSheet?.()}
          >
            Pays & Préférences
          </button>
        </div>

        {/* Separation stricte des 3 provenances (Lot V15.0-D) */}
        {showAdvanced && (
          <div style={{ display: 'grid', gap: 6, padding: '9px 10px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
              Provenance des offres (3 registres distincts)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className={`v15-adv-chip ${universe === 'all' ? 'active' : ''}`}
                onClick={() => onSelectUniverse?.('all')}
              >
                Tout ({channelCounts.total})
              </button>
              <button
                type="button"
                className={`v15-adv-chip ${universe === 'equipmall_direct' ? 'active' : ''}`}
                onClick={() => onSelectUniverse?.('equipmall_direct')}
              >
                EQUIPMALL Direct ({channelCounts.direct})
              </button>
              <button
                type="button"
                className={`v15-adv-chip ${universe === 'marketplace' ? 'active' : ''}`}
                onClick={() => onSelectUniverse?.('marketplace')}
              >
                Vendeurs Tiers ({channelCounts.mkt})
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
