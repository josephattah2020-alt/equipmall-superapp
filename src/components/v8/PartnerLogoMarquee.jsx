import React from 'react';

export default function PartnerLogoMarquee({ variant = 'brands', onSelectBrand, brandsList = [], activeBrand = '' }) {
  // Suppression totale des faux bandeaux défilants (Institutions / Marques fictives)
  if (variant === 'institutions') return null;
  if (variant === 'payments') return null;

  const list = Array.isArray(brandsList)
    ? brandsList.filter(([n]) => n && String(n).trim().length > 0).slice(0, 24)
    : [];
  if (list.length === 0) return null;

  return (
    <section
      aria-label="Marques du catalogue"
      style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: '12px 14px', margin: '10px 0', display: 'grid', gap: 10 }}
    >
      <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
        Marques présentes au catalogue
      </strong>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {list.map(([name, count]) => {
          const isActive = String(activeBrand || '').trim().toLowerCase() === String(name).trim().toLowerCase();
          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelectBrand?.(name)}
              style={{
                padding: '7px 13px',
                borderRadius: 12,
                border: isActive ? '1.5px solid #4F46E5' : '1px solid #E2E8F0',
                background: isActive ? '#EEF2FF' : '#FFFFFF',
                color: isActive ? '#312E81' : '#0F172A',
                fontSize: 12.5,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              {name} ({count})
            </button>
          );
        })}
      </div>
    </section>
  );
}
