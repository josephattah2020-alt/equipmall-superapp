import React, { useEffect } from 'react';

export default function PremiumBottomSheet({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="eqm14-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Panneau EQUIPMALL'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="eqm14-sheet-panel">
        <div className="eqm14-sheet-handle" />
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div style={{ minWidth: 0 }}>
            {title && (
              <div style={{ fontSize: 15.5, fontWeight: 900, color: '#0f172a', lineHeight: 1.25 }}>
                {title}
              </div>
            )}
            {subtitle && (
              <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                {subtitle}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            style={{
              width: 30,
              height: 30,
              borderRadius: 999,
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              color: '#334155',
              fontWeight: 900,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
