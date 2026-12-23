import React, { useEffect, useState } from 'react';
import PremiumBottomSheet from './PremiumBottomSheet.jsx';

export default function ToolsAndAlertsSheetV15({
  open,
  onClose,
  activeCountry,
  currency,
  totalCartQty = 0,
  offerModeFilter = 'all',
  onSelectOfferMode,
  onResetFilters,
  onOpenHub,
  onOpenBilling,
  onOpenAi,
  onOpenCart,
  onOpenAdmin,
}) {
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
      // ignore
    }
  }, [compact]);

  return (
    <PremiumBottomSheet
      open={open}
      onClose={onClose}
      title="Explorer les outils & Alertes"
      subtitle={`${activeCountry?.flag || '🌍'} ${activeCountry?.nameFr || 'Marché actif'} · ${currency || 'XOF'}`}
    >
      <div style={{ display: 'grid', gap: 14 }}>
        {/* Outils Ecosysteme (Hub, Pro, IA, Admin) */}
        <div style={{ display: 'grid', gap: 7 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Outils EQUIPMALL
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <button
              type="button"
              onClick={() => { onClose?.(); onOpenHub?.(); }}
              style={{ textAlign: 'left', padding: '10px 11px', borderRadius: 13, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', display: 'grid', gap: 2 }}
            >
              <strong style={{ fontSize: 12.5, color: '#312e81' }}>✨ Hub Services</strong>
              <span style={{ fontSize: 11, color: '#64748b' }}>Connect, Copilote, SAV, Affiliation</span>
            </button>
            <button
              type="button"
              onClick={() => { onClose?.(); onOpenBilling?.(); }}
              style={{ textAlign: 'left', padding: '10px 11px', borderRadius: 13, border: '1px solid #fed7aa', background: '#fff7ed', cursor: 'pointer', display: 'grid', gap: 2 }}
            >
              <strong style={{ fontSize: 12.5, color: '#c2410c' }}>👑 Espace Pro</strong>
              <span style={{ fontSize: 11, color: '#64748b' }}>Abonnements, Boost & Facturation</span>
            </button>
            <button
              type="button"
              onClick={() => { onClose?.(); onOpenAi?.(); }}
              style={{ textAlign: 'left', padding: '10px 11px', borderRadius: 13, border: '1px solid #ccfbf1', background: '#f0fdfa', cursor: 'pointer', display: 'grid', gap: 2 }}
            >
              <strong style={{ fontSize: 12.5, color: '#0f766e' }}>📷 IA Photo-to-Part</strong>
              <span style={{ fontSize: 11, color: '#64748b' }}>Identifier une pièce ou machine</span>
            </button>
            <button
              type="button"
              onClick={() => { onClose?.(); onOpenAdmin?.(); }}
              style={{ textAlign: 'left', padding: '10px 11px', borderRadius: 13, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', display: 'grid', gap: 2 }}
            >
              <strong style={{ fontSize: 12.5, color: '#0f172a' }}>⚙️ Control Center</strong>
              <span style={{ fontSize: 11, color: '#64748b' }}>Accès sécurisé administration</span>
            </button>
          </div>
        </div>

        {/* Signalements reels de session */}
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Signalements de session
          </div>
          {totalCartQty > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 11px', borderRadius: 12, background: '#fff7ed', border: '1px solid #fed7aa' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#9a3412' }}>
                🛒 {totalCartQty} article(s) dans votre panier
              </span>
              <button
                type="button"
                onClick={() => { onClose?.(); onOpenCart?.(); }}
                style={{ padding: '5px 10px', borderRadius: 8, border: 'none', background: '#ea580c', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                Ouvrir
              </button>
            </div>
          ) : (
            <div style={{ padding: '9px 11px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12, color: '#64748b' }}>
              Aucune alerte en attente.
            </div>
          )}
          {offerModeFilter && offerModeFilter !== 'all' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 11px', borderRadius: 12, background: '#eef2ff', border: '1px solid #c7d2fe' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#3730a3' }}>
                Filtre actif : {offerModeFilter}
              </span>
              <button
                type="button"
                onClick={() => { onResetFilters?.(); onClose?.(); }}
                style={{ padding: '5px 10px', borderRadius: 8, border: 'none', background: '#4338ca', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                Tout afficher
              </button>
            </div>
          )}
        </div>

        {/* Densite d'affichage */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>Densité d&apos;affichage</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              {compact ? 'Mode compact (plus dense)' : 'Mode confort (aéré)'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: compact ? '#0f172a' : '#ffffff',
              color: compact ? '#ffffff' : '#0f172a',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {compact ? 'Compact ✓' : 'Confort'}
          </button>
        </div>
      </div>
    </PremiumBottomSheet>
  );
}
