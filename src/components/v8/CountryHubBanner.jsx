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
    {
      id: 'all',
      label: 'Tout le portail',
      sub: `Offres ${code}`,
      count: stats.total,
      dot: '#818CF8',
    },
    {
      id: 'local',
      label: `Stock local ${name}`,
      sub: 'Disponible sur place',
      count: stats.local,
      dot: '#10B981',
    },
    {
      id: 'on_order',
      label: 'Sur commande / Devis',
      sub: `Livraison ${code}`,
      count: stats.onOrder,
      dot: '#F59E0B',
    },
    {
      id: 'international',
      label: 'Sourcing mondial',
      sub: `Import vers ${name}`,
      count: stats.international,
      dot: '#38BDF8',
    },
  ];

  const handleKpiClick = (id) => {
    onSelectOfferMode?.(id);
    const el = document.getElementById('eqm8-catalog-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label={`Portail pays EQUIPMALL ${name}`}
      style={{
        background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 58%, #312E81 100%)',
        borderRadius: 18,
        padding: '12px 13px',
        color: '#FFFFFF',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.18)',
        border: '1px solid rgba(199, 210, 254, 0.2)',
        display: 'grid',
        gap: 10,
        overflow: 'hidden',
      }}
    >
      {/* Ligne 1 : En-tete compact + bouton accordeon haut-bas */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'grid', gap: 3, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '2.5px 8px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.18)',
                border: '1px solid rgba(52, 211, 153, 0.4)',
                color: '#A7F3D0',
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              <span className="eqm14-live-dot" />
              PORTAIL .{codeLower}
            </span>
            <span
              style={{
                padding: '2.5px 7px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.1)',
                fontSize: 10,
                fontWeight: 700,
                color: '#E0E7FF',
              }}
            >
              {hub.domainPreview} · {currency}
            </span>
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: 15.5,
              lineHeight: 1.2,
              fontWeight: 900,
              letterSpacing: '-0.01em',
              color: '#FFFFFF',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {flag} EQUIPMALL {name.toUpperCase()} — {hub.hubCity}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.22)',
            background: expanded ? 'rgba(234,88,12,0.24)' : 'rgba(255,255,255,0.1)',
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: 800,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {expanded ? 'Réduire ▴' : 'Actions ▾'}
        </button>
      </div>

      {/* Tiroir vertical depliable haut-bas (slogan + partage + WhatsApp) */}
      {expanded && (
        <div
          style={{
            display: 'grid',
            gap: 9,
            padding: '10px 11px',
            borderRadius: 12,
            background: 'rgba(15, 23, 42, 0.38)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div style={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.4 }}>
            {hub.tagline}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              onClick={() => onCopyLink?.(shareUrl, code)}
              style={{
                padding: '7px 11px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.26)',
                background: 'rgba(255,255,255,0.12)',
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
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
                border: '1px solid rgba(52, 211, 153, 0.45)',
                background: '#059669',
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 800,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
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
                border: '1px solid rgba(251, 191, 36, 0.45)',
                background: 'rgba(245, 158, 11, 0.2)',
                color: '#FEF3C7',
                fontSize: 11.5,
                fontWeight: 800,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              💬 {hub.whatsappDisplay}
            </a>
          </div>
        </div>
      )}

      {/* Ligne 2 : Bande KPI interactive glissante gauche-droite (snap + peek) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'nowrap',
          gap: 8,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          paddingBottom: 2,
        }}
      >
        {filterCards.map((fc) => {
          const isActive =
            offerModeFilter === fc.id ||
            (fc.id === 'on_order' && offerModeFilter === 'quote_sourcing');
          return (
            <button
              key={fc.id}
              type="button"
              onClick={() => handleKpiClick(fc.id)}
              style={{
                flex: '0 0 156px',
                scrollSnapAlign: 'start',
                textAlign: 'left',
                padding: '9px 10px',
                borderRadius: 12,
                border: isActive
                  ? '1.5px solid #FB923C'
                  : '1px solid rgba(255,255,255,0.14)',
                background: isActive
                  ? 'rgba(234, 88, 12, 0.24)'
                  : 'rgba(15, 23, 42, 0.34)',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'grid',
                gap: 2,
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, color: '#E0E7FF' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: fc.dot, flexShrink: 0 }} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 94 }}>
                    {fc.label}
                  </span>
                </span>
                <strong style={{ fontSize: 15, fontWeight: 900, color: '#FFFFFF' }}>
                  {fc.count}
                </strong>
              </div>
              <span style={{ fontSize: 10, color: '#CBD5E1' }}>{fc.sub}</span>
            </button>
          );
        })}
      </div>

      {/* Ligne 3 : Bascule rapide multi-pays glissante gauche-droite */}
      {quickList.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: 1,
            scrollbarWidth: 'none',
          }}
        >
          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#A5B4FC', whiteSpace: 'nowrap', flexShrink: 0 }}>
            Portails :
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
                  padding: '4.5px 9px',
                  borderRadius: 999,
                  border: active
                    ? '1px solid #FFFFFF'
                    : '1px solid rgba(255,255,255,0.18)',
                  background: active ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                  color: active ? '#0F172A' : '#E0E7FF',
                  fontSize: 11,
                  fontWeight: 800,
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
    </section>
  );
}
