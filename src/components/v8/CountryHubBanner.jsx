import React, { useState } from 'react';
import {
  buildCountryShareUrl,
  buildCountryWhatsAppShareLink,
  getCountryHubProfile,
} from '../../services/countryRouter.ts';

const QUICK_COUNTRY_CODES = ['TG', 'ML', 'BJ', 'CI', 'SN', 'BF', 'GH', 'NE', 'NG', 'CM'];

export default function CountryHubBanner({
  activeCountry,
  currency,
  pilotCountries = [],
  stats = { total: 0, local: 0, onOrder: 0, international: 0 },
  offerModeFilter = 'all',
  onSelectOfferMode,
  onSelectCountry,
  onCopyLink,
}) {
  const [expanded, setExpanded] = useState(false);

  const code = String(activeCountry?.code || 'TG').toUpperCase();
  const codeLower = code.toLowerCase();
  const name = activeCountry?.nameFr || code;
  const flag = activeCountry?.flag || '🌍';
  const hub = getCountryHubProfile(code, name);
  const shareUrl = buildCountryShareUrl(code);
  const waShareHref = buildCountryWhatsAppShareLink(activeCountry || { code, nameFr: name, flag });
  const waAdvisorHref = `https://wa.me/${hub.whatsapp}?text=${encodeURIComponent(
    `Bonjour EQUIPMALL ${name} (.${codeLower}), je souhaite des informations sur les offres disponibles localement ou sur commande.`
  )}`;

  const quickList = React.useMemo(() => {
    const byCode = new Map(pilotCountries.map((c) => [String(c.code).toUpperCase(), c]));
    const ordered = QUICK_COUNTRY_CODES.map((c) => byCode.get(c)).filter(Boolean);
    if (ordered.length > 0) return ordered;
    return pilotCountries.slice(0, 10);
  }, [pilotCountries]);

  const filterCards = [
    { id: 'all', label: 'Toutes les offres', count: stats.total, dot: '#4338ca' },
    { id: 'local', label: 'Stock local', count: stats.local, dot: '#059669' },
    { id: 'on_order', label: 'Sur commande', count: stats.onOrder, dot: '#d97706' },
    { id: 'international', label: 'Sourcing mondial', count: stats.international, dot: '#0284c7' },
  ];

  const handleKpiClick = (id) => {
    onSelectOfferMode?.(id);
    const el = document.getElementById('eqm8-catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="v15-country-card" aria-label={`Tableau de bord pays EQUIPMALL ${name}`}>
      {/* En-tete sobre & bouton depliable haut-bas */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'grid', gap: 3, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 9px',
                borderRadius: 999,
                background: '#dcfce7',
                color: '#047857',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
              }}
            >
              <span className="eqm14-live-dot" />
              PORTAIL ACTIF · {code}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>
              {hub.domainPreview} · {currency}
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: 17.5, fontWeight: 900, color: '#0f172a', lineHeight: 1.2 }}>
            {flag} EQUIPMALL {name}
          </h2>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            {hub.hubCity} · Marché national
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label="Afficher ou masquer les options du portail pays"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: '1px solid #e5e7eb',
            background: expanded ? '#eef2ff' : '#f8fafc',
            color: expanded ? '#4338ca' : '#334155',
            fontSize: 14,
            fontWeight: 900,
            cursor: 'pointer',
            flexShrink: 0,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </div>

      {/* 4 tuiles KPI tactiles (clic = filtre immediat sur le catalogue) */}
      <div className="v15-country-kpi-grid">
        {filterCards.map((fc) => {
          const isActive =
            offerModeFilter === fc.id ||
            (fc.id === 'on_order' && offerModeFilter === 'quote_sourcing');
          return (
            <button
              key={fc.id}
              type="button"
              className={`v15-kpi-tile ${isActive ? 'active' : ''}`}
              onClick={() => handleKpiClick(fc.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 600, color: '#475569' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: fc.dot, flexShrink: 0 }} />
                <span>{fc.label}</span>
              </div>
              <strong style={{ fontSize: 21, fontWeight: 900, color: '#0f172a', lineHeight: 1.15 }}>
                {fc.count}
              </strong>
            </button>
          );
        })}
      </div>

      {/* Tiroir vertical depliable : Changer de portail + Partage + WhatsApp */}
      {expanded && (
        <div style={{ display: 'grid', gap: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
          <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.4 }}>{hub.tagline}</div>

          {quickList.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 2 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#64748b', whiteSpace: 'nowrap', flexShrink: 0 }}>
                Changer de portail :
              </span>
              {quickList.map((c) => {
                const cCode = String(c.code).toUpperCase();
                const active = cCode === code;
                return (
                  <button
                    key={cCode}
                    type="button"
                    onClick={() => onSelectCountry?.(cCode)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 999,
                      border: active ? '1px solid #0f172a' : '1px solid #e2e8f0',
                      background: active ? '#0f172a' : '#f8fafc',
                      color: active ? '#ffffff' : '#334155',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {c.flag || '🌍'} {c.nameFr || cCode} .{cCode.toLowerCase()}
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              onClick={() => onCopyLink?.(shareUrl, code)}
              style={{
                padding: '7px 11px',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#0f172a',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              🔗 Copier lien .{codeLower}
            </button>
            <a
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '7px 11px',
                borderRadius: 10,
                border: '1px solid #a7f3d0',
                background: '#dcfce7',
                color: '#047857',
                fontSize: 11.5,
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              📲 Promouvoir {code}
            </a>
            <a
              href={waAdvisorHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '7px 11px',
                borderRadius: 10,
                border: '1px solid #fed7aa',
                background: '#fff7ed',
                color: '#c2410c',
                fontSize: 11.5,
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              💬 {hub.whatsappDisplay}
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
