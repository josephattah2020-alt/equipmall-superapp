import React, { useMemo, useState } from 'react';
import { buildBrandShareUrl } from '../../services/countryRouter.ts';

/**
 * EQUIPMALL V12.19 — Zéro faux logo, uniquement les marques réelles du catalogue.
 * - N'invente aucun logo ni partenariat institutionnel.
 * - Affiche dynamiquement les vraies marques présentes dans `brandsList` (avec leur compteur réel).
 * - Utilise un vrai icône SVG officiel (SimpleIcons) uniquement si la marque en possède un vérifié ;
 *   en cas d'échec réseau/bloqueur, bascule proprement en pastille typographique sobre (zéro carré bricolé).
 * - Chaque marque est un vrai lien partageable (`?brand=...`) regroupant toutes ses offres.
 */
const VERIFIED_SVG_MAP = {
  bosch: 'https://cdn.simpleicons.org/bosch/EA0016',
  'schneider electric': 'https://cdn.simpleicons.org/schneiderelectric/3DCD58',
  schneider: 'https://cdn.simpleicons.org/schneiderelectric/3DCD58',
  samsung: 'https://cdn.simpleicons.org/samsung/1428A0',
  lg: 'https://cdn.simpleicons.org/lg/A50034',
  caterpillar: 'https://cdn.simpleicons.org/caterpillar/111827',
  cat: 'https://cdn.simpleicons.org/caterpillar/111827',
  'john deere': 'https://cdn.simpleicons.org/johndeere/367C2B',
  toyota: 'https://cdn.simpleicons.org/toyota/EB0A1E',
  hp: 'https://cdn.simpleicons.org/hp/0096D6',
  dell: 'https://cdn.simpleicons.org/dell/007DB8',
  cisco: 'https://cdn.simpleicons.org/cisco/1BA0D7',
  xiaomi: 'https://cdn.simpleicons.org/xiaomi/FF6900',
  huawei: 'https://cdn.simpleicons.org/huawei/CF0A2C',
  apple: 'https://cdn.simpleicons.org/apple/0F172A',
  lenovo: 'https://cdn.simpleicons.org/lenovo/E2231A',
  epson: 'https://cdn.simpleicons.org/epson/003399',
  makita: 'https://cdn.simpleicons.org/makita/00969E',
  sony: 'https://cdn.simpleicons.org/sony/0F172A',
  panasonic: 'https://cdn.simpleicons.org/panasonic/0054A6',
};

const PAYMENT_METHODS = [
  { name: 'Mixx by Yas (T-Money)', region: 'Togo' },
  { name: 'Moov Money (Flooz)', region: 'Togo · UEMOA' },
  { name: 'Wave', region: 'UEMOA' },
  { name: 'Orange Money', region: 'Afrique' },
  { name: 'MTN MoMo', region: 'Afrique' },
  { name: 'Visa', region: 'Carte 3DS' },
  { name: 'Mastercard', region: 'Carte 3DS' },
];

function BrandFilterLink({ name, count, isActive, onSelectBrand, countryCode }) {
  const [imgFailed, setImgFailed] = useState(false);
  const svgUrl = VERIFIED_SVG_MAP[String(name || '').trim().toLowerCase()];
  const href = buildBrandShareUrl(name, countryCode);

  return (
    <a
      href={href}
      onClick={(e) => {
        if (onSelectBrand) {
          e.preventDefault();
          onSelectBrand(name);
        }
      }}
      title={`Voir toutes les offres de la marque ${name}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 13px',
        borderRadius: 12,
        border: isActive ? '1.5px solid #4F46E5' : '1px solid #E2E8F0',
        background: isActive ? '#EEF2FF' : '#FFFFFF',
        color: isActive ? '#312E81' : '#0F172A',
        textDecoration: 'none',
        cursor: 'pointer',
        flexShrink: 0,
        boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
      }}
    >
      {svgUrl && !imgFailed && (
        <img
          src={svgUrl}
          alt={name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          style={{ width: 18, height: 18, objectFit: 'contain', display: 'block', flexShrink: 0 }}
        />
      )}
      <span style={{ fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap' }}>{name}</span>
      {typeof count === 'number' && count > 0 && (
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: isActive ? '#4338CA' : '#64748B',
            background: isActive ? '#E0E7FF' : '#F1F5F9',
            padding: '1px 6px',
            borderRadius: 999,
          }}
        >
          {count}
        </span>
      )}
    </a>
  );
}

export default function PartnerLogoMarquee({
  variant = 'brands',
  onSelectBrand,
  brandsList = [],
  activeBrand = '',
  countryCode = '',
}) {
  // Aucun bandeau "Institutions / Bailleurs" fictif
  if (variant === 'institutions') {
    return null;
  }

  if (variant === 'payments') {
    return (
      <section
        aria-label="Moyens de paiement"
        style={{
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: '12px 14px',
          display: 'grid',
          gap: 10,
          margin: '10px 0',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
          <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
            Moyens de paiement (Togo, UEMOA & International)
          </strong>
          <span style={{ fontSize: 11.5, color: '#64748B' }}>
            Selon disponibilité sur votre commande
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {PAYMENT_METHODS.map((pm) => (
            <span
              key={pm.name}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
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
              <span>{pm.name}</span>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B' }}>· {pm.region}</span>
            </span>
          ))}
        </div>
      </section>
    );
  }

  const displayBrands = useMemo(() => {
    if (Array.isArray(brandsList) && brandsList.length > 0) {
      return brandsList
        .filter(([n]) => n && String(n).trim().length > 0)
        .slice(0, 24)
        .map(([name, count]) => ({ name: String(name), count: Number(count) || 0 }));
    }
    return [];
  }, [brandsList]);

  if (displayBrands.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Filtrer par marque du catalogue"
      style={{
        background: '#F8FAFC',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '12px 14px',
        display: 'grid',
        gap: 10,
        margin: '10px 0',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
          Marques présentes au catalogue
        </strong>
        <span style={{ fontSize: 11.5, color: '#64748B' }}>
          Chaque lien regroupe toutes les offres de la marque
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {displayBrands.map((b) => (
          <BrandFilterLink
            key={b.name}
            name={b.name}
            count={b.count}
            isActive={activeBrand.trim().toLowerCase() === b.name.trim().toLowerCase()}
            onSelectBrand={onSelectBrand}
            countryCode={countryCode}
          />
        ))}
      </div>
    </section>
  );
}
