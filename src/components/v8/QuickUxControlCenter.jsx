import React, { useEffect, useState } from 'react';
import PremiumBottomSheet from './PremiumBottomSheet.jsx';

export default function QuickUxControlCenter({
  activeCountry,
  currency,
  totalCartQty = 0,
  offerModeFilter = 'all',
  onSelectOfferMode,
  onNavigateTab,
  onResetFilters,
}) {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(() => {
    try {
      return localStorage.getItem('eqm14_density') === 'compact';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.body.classList.toggle('eqm14-compact', compact);
    try {
      localStorage.setItem('eqm14_density', compact ? 'compact' : 'comfort');
    } catch {
      // ignore storage quota errors
    }
  }, [compact]);

  const activeAlerts = [];
  if (totalCartQty > 0) {
    activeAlerts.push({
      id: 'cart',
      badge: 'Panier',
      tone: '#EA580C',
      text: `${totalCartQty} article(s) en attente dans votre panier.`,
      actionLabel: 'Voir',
      onClick: () => {
        setOpen(false);
        onNavigateTab?.('account');
      },
    });
  }
  if (offerModeFilter && offerModeFilter !== 'all') {
    activeAlerts.push({
      id: 'filter',
      badge: 'Filtre actif',
      tone: '#312E81',
      text: `Affichage filtré sur : ${offerModeFilter}.`,
      actionLabel: 'Réinitialiser',
      onClick: () => {
        onResetFilters?.();
        setOpen(false);
      },
    });
  }

  const badgeCount = activeAlerts.length;

  return (
    <>
      <button
        type="button"
        className="eqm14-fab-ux"
        onClick={() => setOpen(true)}
        aria-label="Filtres rapides, signalements et affichage"
      >
        <span>⚡ Filtres & Alertes</span>
        {badgeCount > 0 && <span className="eqm14-fab-badge">{badgeCount}</span>}
      </button>

      <PremiumBottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Panneau Rapide EQUIPMALL"
        subtitle={`${activeCountry?.flag || '🌍'} ${activeCountry?.nameFr || 'Portail actif'} · ${currency || 'XOF'}`}
      >
        <div style={{ display: 'grid', gap: 14 }}>
          {/* 1. Signalements contextuels reels */}
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Signalements & Activité
            </div>
            {activeAlerts.length === 0 ? (
              <div style={{ padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12, color: '#64748b' }}>
                Aucune alerte en attente sur votre session actuelle.
              </div>
            ) : (
              activeAlerts.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '9px 11px',
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'grid', gap: 2 }}>
                    <span style={{ fontSize: 10, fontWeight: 900, color: a.tone, textTransform: 'uppercase' }}>
                      ● {a.badge}
                    </span>
                    <span style={{ fontSize: 12, color: '#0f172a', fontWeight: 600 }}>{a.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={a.onClick}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 9,
                      border: 'none',
                      background: a.tone,
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {a.actionLabel}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* 2. Filtre rapide de disponibilite */}
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Disponibilité des offres
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
              {[
                { id: 'all', label: 'Tout le portail', dot: '#6366f1' },
                { id: 'local', label: 'Stock local', dot: '#10b981' },
                { id: 'on_order', label: 'Sur commande / Devis', dot: '#f59e0b' },
                { id: 'international', label: 'Sourcing mondial', dot: '#0ea5e9' },
              ].map((m) => {
                const active = offerModeFilter === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectOfferMode?.(m.id);
                      setOpen(false);
                      const el = document.getElementById('eqm8-catalog-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '9px 10px',
                      borderRadius: 11,
                      border: active ? '1.5px solid #ea580c' : '1px solid #e2e8f0',
                      background: active ? '#fff7ed' : '#ffffff',
                      color: active ? '#9a3412' : '#0f172a',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: m.dot, flexShrink: 0 }} />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Densite d'affichage (Confort vs Compact) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>Densité d'affichage</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>
                {compact ? 'Mode compact actif (plus d’offres visibles)' : 'Mode confort actif (lecture aérée)'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCompact((v) => !v)}
              style={{
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: compact ? '#312e81' : '#ffffff',
                color: compact ? '#ffffff' : '#0f172a',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {compact ? 'Compact ✓' : 'Confort'}
            </button>
          </div>

          {/* 4. Raccourcis espaces pro */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { tab: 'directory', label: 'Annuaire Pro' },
              { tab: 'rfq', label: 'Devis & LOI' },
              { tab: 'elivret', label: 'e-Livret' },
              { tab: 'industrial', label: 'Suite Industrielle' },
            ].map((s) => (
              <button
                key={s.tab}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigateTab?.(s.tab);
                }}
                style={{
                  padding: '7px 11px',
                  borderRadius: 999,
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#1e1b4b',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {s.label} →
              </button>
            ))}
          </div>
        </div>
      </PremiumBottomSheet>
    </>
  );
}
