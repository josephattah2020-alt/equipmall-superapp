import React from 'react';

const PROFILE_PRESETS = {
  individual: {
    label: 'Accès rapides Particulier',
    items: [
      { id: 'local', icon: '📍', label: 'Stock local immédiat', action: 'mode_local' },
      { id: 'elivret', icon: '💳', label: 'e-Livret & Tontine', action: 'tab_elivret' },
      { id: 'account', icon: '📦', label: 'Mes commandes', action: 'tab_account' },
    ],
  },
  pro_buyer: {
    label: 'Accès rapides Acheteur Pro',
    items: [
      { id: 'industry', icon: '🏭', label: 'Machines & Industrie', action: 'mkt_industry' },
      { id: 'rfq', icon: '📋', label: 'Demander un devis (RFQ)', action: 'tab_rfq' },
      { id: 'ai', icon: '📷', label: 'Sourcing IA Photo', action: 'open_ai' },
      { id: 'directory', icon: '🏢', label: 'Fournisseurs vérifiés', action: 'tab_directory' },
    ],
  },
  business: {
    label: 'Accès rapides Entreprise',
    items: [
      { id: 'rfq', icon: '📄', label: 'Appels d’offres & LOI', action: 'tab_rfq' },
      { id: 'industrial', icon: '⚙️', label: 'Suite Industrielle', action: 'tab_industrial' },
      { id: 'crossborder', icon: '🚢', label: 'Import & Coût rendu', action: 'tab_crossborder' },
      { id: 'pro', icon: '👑', label: 'Espace Pro & Boost', action: 'open_billing' },
    ],
  },
  institution: {
    label: 'Accès rapides Institution',
    items: [
      { id: 'rfq', icon: '🏛️', label: 'Marchés & LOI', action: 'tab_rfq' },
      { id: 'directory', icon: '✅', label: 'Acteurs vérifiés', action: 'tab_directory' },
      { id: 'industrial', icon: '📊', label: 'Proforma & OHADA PDF', action: 'tab_industrial' },
      { id: 'crossborder', icon: '🌍', label: 'Sourcing dédié', action: 'tab_crossborder' },
    ],
  },
};

export default function AdaptiveProfileShortcutsV15({
  persona = 'individual',
  onSelectOfferMode,
  onOpenMarket,
  onNavigateTab,
  onOpenAi,
  onOpenBilling,
}) {
  const preset = PROFILE_PRESETS[persona] || PROFILE_PRESETS.individual;

  const runAction = (action) => {
    if (action === 'mode_local') {
      onSelectOfferMode?.('local');
      const el = document.getElementById('eqm8-catalog-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action.startsWith('mkt_')) {
      onOpenMarket?.(action.replace('mkt_', ''));
    } else if (action.startsWith('tab_')) {
      onNavigateTab?.(action.replace('tab_', ''));
    } else if (action === 'open_ai') {
      onOpenAi?.();
    } else if (action === 'open_billing') {
      onOpenBilling?.();
    }
  };

  return (
    <div style={{ display: 'grid', gap: 5 }}>
      <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', paddingLeft: 2 }}>
        {preset.label}
      </div>
      <div className="v15-adaptive-strip">
        {preset.items.map((it) => (
          <button
            key={it.id}
            type="button"
            className="v15-adaptive-chip"
            onClick={() => runAction(it.action)}
          >
            <span>{it.icon}</span>
            <span>{it.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
