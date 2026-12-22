import React, { useEffect, useMemo, useState } from 'react';

/**
 * EQUIPMALL V12.22 — Vrais logos officiels en grand format des marques publiées au catalogue.
 * - Fusionne les wordmarks officiels vérifiés (Sharp, Beko, Samsung, LG, Midea, HP, Dell, Lenovo, Apple, Cummins, Tecno...)
 *   avec les logos de marques déjà enregistrés dans /data/logos_registry.json (Roch, Nasco, etc.).
 * - Ignore totalement `institutions` (zéro faux partenaire institutionnel).
 * - Si un logo échoue au chargement, la carte est masquée proprement (jamais de faux rectangle coloré).
 */
const OFFICIAL_CATALOG_BRANDS = [
  { name: 'LOVOL', tag: 'Tracteurs & Agriculture', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Weichai_Lovol_logo.png' },
  { name: 'Oraimo', tag: 'Accessoires & Tech', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Oraimo_Logo.png' },
  { name: 'Sharp', tag: 'Électroménager & TV', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sharp_logo.svg' },
  { name: 'Beko', tag: 'Électroménager', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Beko_logo.svg' },
  { name: 'Samsung', tag: 'Électroménager & Tech', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Samsung_Logo.svg' },
  { name: 'LG', tag: 'Froid & Climatisation', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/LG_logo_(2014).svg' },
  { name: 'Midea', tag: 'Climatisation & Froid', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Midea_corporate_logo.svg' },
  { name: 'HP', tag: 'Informatique Pro', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/HP_logo_2012.svg' },
  { name: 'Dell', tag: 'Postes & Serveurs', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dell_Logo.svg' },
  { name: 'Lenovo', tag: 'Bureautique Pro', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lenovo_logo_2015.svg' },
  { name: 'Apple', tag: 'Tech & Mobile', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Apple_logo_black.svg' },
  { name: 'Tecno', tag: 'Smartphones & Tech', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tecno_Mobile_logo.svg' },
  { name: 'Cummins', tag: 'Groupes & Moteurs', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cummins_logo.svg' },
  { name: 'Bosch', tag: 'Outillage & Industrie', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bosch-logo.svg' },
  { name: 'Schneider Electric', tag: 'Énergie & Solaire', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Schneider_Electric_2007.svg' },
  { name: 'Caterpillar', tag: 'BTP & Groupes', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Caterpillar_logo.svg' },
  { name: 'Toyota', tag: 'Utilitaires & Flottes', src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Logo.svg' },
];

const PAYMENT_METHODS = [
  { name: 'Mixx by Yas (T-Money)', region: 'Togo' },
  { name: 'Moov Money (Flooz)', region: 'Togo · UEMOA' },
  { name: 'Wave', region: 'UEMOA' },
  { name: 'Orange Money', region: 'Afrique', svg: 'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_logo.svg' },
  { name: 'MTN MoMo', region: 'Afrique', svg: 'https://commons.wikimedia.org/wiki/Special:FilePath/MTN_2022_logo.svg' },
  { name: 'Visa', region: 'Carte 3DS', svg: 'https://commons.wikimedia.org/wiki/Special:FilePath/Visa_Inc._logo_(2021%E2%80%93present).svg' },
  { name: 'Mastercard', region: 'Carte 3DS', svg: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mastercard-logo.svg' },
];

function BrandLogoCard({ item, onSelectBrand }) {
  const [failed, setFailed] = useState(false);
  if (failed || !item.src) return null;

  return (
    <button
      type="button"
      onClick={() => onSelectBrand?.(item.name)}
      title={`Voir toutes les offres ${item.name}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minWidth: 152,
        height: 82,
        padding: '10px 18px',
        borderRadius: 14,
        border: '1px solid #E2E8F0',
        background: '#FFFFFF',
        cursor: 'pointer',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(15,23,42,0.05)',
      }}
    >
      <img
        src={item.src}
        alt={item.name}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{
          height: 38,
          maxWidth: 132,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
      />
      <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
        {item.name}
      </span>
    </button>
  );
}

function PaymentPill({ item }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 14px',
        borderRadius: 999,
        border: '1px solid #E2E8F0',
        background: '#FFFFFF',
        fontSize: 12,
        fontWeight: 700,
        color: '#0F172A',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      {item.svg && !failed && (
        <img
          src={item.svg}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{ height: 20, width: 'auto', maxWidth: 44, objectFit: 'contain', display: 'block' }}
        />
      )}
      <span>{item.name}</span>
      <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B' }}>· {item.region}</span>
    </span>
  );
}

export default function PartnerLogoMarquee({ variant = 'brands', onSelectBrand }) {
  const [registryBrands, setRegistryBrands] = useState([]);

  useEffect(() => {
    if (variant !== 'brands') return;
    let alive = true;
    fetch('/data/logos_registry.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        const raw = Array.isArray(d) ? d : (d.brands || d.marques || []);
        const cleaned = raw
          .map((x) => ({
            name: String(x?.name || x?.brand || x?.label || '').trim(),
            tag: String(x?.tag || x?.sector || 'Catalogue EQUIPMALL').trim(),
            src: String(x?.logo || x?.src || x?.url || x?.img || '').trim(),
          }))
          .filter(
            (x) =>
              x.name &&
              x.src &&
              !x.src.includes('clearbit.com') &&
              !x.src.includes('google.com/s2/favicons') &&
              !x.src.includes('ui-avatars.com'),
          );
        setRegistryBrands(cleaned);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [variant]);

  const mergedBrands = useMemo(() => {
    const byKey = new Map();
    for (const item of registryBrands) {
      byKey.set(item.name.toLowerCase(), item);
    }
    for (const item of OFFICIAL_CATALOG_BRANDS) {
      if (!byKey.has(item.name.toLowerCase())) {
        byKey.set(item.name.toLowerCase(), item);
      }
    }
    return Array.from(byKey.values());
  }, [registryBrands]);

  if (variant === 'institutions') return null;

  if (variant === 'payments') {
    return (
      <section
        aria-label="Moyens de paiement"
        style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: '12px 14px', margin: '10px 0', display: 'grid', gap: 10 }}
      >
        <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
          Moyens de paiement (Togo, UEMOA & International)
        </strong>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {PAYMENT_METHODS.map((pm) => (
            <PaymentPill key={pm.name} item={pm} />
          ))}
        </div>
      </section>
    );
  }

  const doubled = [...mergedBrands, ...mergedBrands];

  return (
    <section
      aria-label="Marques officielles disponibles sur EQUIPMALL"
      style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: '14px', margin: '12px 0', overflow: 'hidden' }}
    >
      <style>{`
        @keyframes eqmBigLogoScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .eqm-big-marquee-track {
          display: flex;
          gap: 12px;
          width: max-content;
          animation: eqmBigLogoScroll 42s linear infinite;
        }
        .eqm-big-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <strong style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>
          Marques disponibles sur EQUIPMALL
        </strong>
        <span style={{ fontSize: 11.5, color: '#64748B' }}>
          Cliquez sur un logo pour voir toutes les offres de la marque
        </span>
      </div>
      <div style={{ overflow: 'hidden', width: '100%' }}>
        <div className="eqm-big-marquee-track">
          {doubled.map((b, i) => (
            <BrandLogoCard key={`${b.name}-${i}`} item={b} onSelectBrand={onSelectBrand} />
          ))}
        </div>
      </div>
    </section>
  );
}
