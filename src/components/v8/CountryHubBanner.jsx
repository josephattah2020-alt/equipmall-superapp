import React from 'react';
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
      label: `Tout le portail`,
      sub: `Toutes offres ${code}`,
      count: stats.total,
      dot: '#818CF8',
    },
    {
      id: 'local',
      label: `Stock local ${name}`,
      sub: `Disponible sur place`,
      count: stats.local,
      dot: '#10B981',
    },
    {
      id: 'on_order',
      label: `Sur commande / Devis`,
      sub: `Livraison dédiée ${code}`,
      count: stats.onOrder,
      dot: '#F59E0B',
    },
    {
      id: 'international',
      label: `Sourcing mondial`,
      sub: `Import vers ${name}`,
      count: stats.international,
      dot: '#38BDF8',
    },
  ];

  return (
    <section
      aria-label={`Portail pays EQUIPMALL ${name}`}
      style={{
        background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 58%, #3730A3 100%)',
        borderRadius: 18,
        padding: '14px 16px',
        color: '#FFFFFF',
        boxShadow: '0 10px 28px rgba(30, 27, 75, 0.22)',
        border: '1px solid rgba(199, 210, 254, 0.22)',
        display: 'grid',
        gap: 12,
      }}
    >
      {/* Ligne 1 : Identité Portail Pays + Actions promo */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'grid', gap: 3, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.22)',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                color: '#A7F3D0',
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              ● PORTAIL PAYS ACTIF • .{codeLower}
            </span>
            <span
              style={{
                padding: '3px 8px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                fontSize: 10.5,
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
              fontSize: 18,
              lineHeight: 1.2,
              fontWeight: 900,
              letterSpacing: '-0.01em',
              color: '#FFFFFF',
            }}
          >
            {flag} EQUIPMALL {name.toUpperCase()} — {hub.hubCity}
          </h2>
          <div style={{ fontSize: 12, color: '#C7D2FE', lineHeight: 1.35 }}>
            {hub.tagline}
          </div>
        </div>

        {/* Boutons d'action promotion pays */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            onClick={() => onCopyLink?.(shareUrl, code)}
            style={{
              padding: '7px 11px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.28)',
              background: 'rgba(255,255,255,0.14)',
              color: '#FFFFFF',
              fontSize: 12,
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
              border: '1px solid rgba(52, 211, 153, 0.5)',
              background: '#059669',
              color: '#FFFFFF',
              fontSize: 12,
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
              border: '1px solid rgba(251, 191, 36, 0.5)',
              background: 'rgba(245, 158, 11, 0.2)',
              color: '#FEF3C7',
              fontSize: 12,
              fontWeight: 800,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            💬 {hub.whatsappDisplay}
          </a>
        </div>
      </div>

      {/* Ligne 2 : 4 compteurs interactifs (clic = filtre instantané) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: 8,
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
              onClick={() => onSelectOfferMode?.(fc.id)}
              style={{
                textAlign: 'left',
                padding: '9px 11px',
                borderRadius: 12,
                border: isActive
                  ? '1.5px solid #A5B4FC'
                  : '1px solid rgba(255,255,255,0.16)',
                background: isActive
                  ? 'rgba(255,255,255,0.22)'
                  : 'rgba(15, 23, 42, 0.28)',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'grid',
                gap: 2,
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: '#E0E7FF' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: fc.dot, display: 'inline-block' }} />
                  {fc.label}
                </span>
                <strong style={{ fontSize: 15, fontWeight: 900, color: '#FFFFFF' }}>
                  {fc.count}
                </strong>
              </div>
              <span style={{ fontSize: 10.5, color: '#C7D2FE' }}>{fc.sub}</span>
            </button>
          );
        })}
      </div>

      {/* Ligne 3 : Barre de bascule rapide multi-pays (.tg / .ml / .bj / .ci...) */}
      {quickList.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 2,
            scrollbarWidth: 'none',
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: '#A5B4FC', whiteSpace: 'nowrap', marginRight: 2 }}>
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
                  border: active
                    ? '1px solid #FFFFFF'
                    : '1px solid rgba(255,255,255,0.2)',
                  background: active ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                  color: active ? '#1E1B4B' : '#E0E7FF',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {c.flag} {c.nameFr} .{cCode.toLowerCase()}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
