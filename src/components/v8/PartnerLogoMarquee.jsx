import React, { useState } from 'react';

const REAL_BRAND_LOGOS = [
  { name: 'Bosch', tag: 'Outillage & Pro', svg: 'https://cdn.simpleicons.org/bosch/EA0016' },
  { name: 'Schneider Electric', tag: 'Énergie & Solaire', svg: 'https://cdn.simpleicons.org/schneiderelectric/3DCD58' },
  { name: 'Samsung', tag: 'Électroménager & Tech', svg: 'https://cdn.simpleicons.org/samsung/1428A0' },
  { name: 'LG', tag: 'Froid & Climatisation', svg: 'https://cdn.simpleicons.org/lg/A50034' },
  { name: 'Caterpillar', tag: 'BTP & Groupes', svg: 'https://cdn.simpleicons.org/caterpillar/111827' },
  { name: 'John Deere', tag: 'Agriculture', svg: 'https://cdn.simpleicons.org/johndeere/367C2B' },
  { name: 'Toyota', tag: 'Utilitaires & Flottes', svg: 'https://cdn.simpleicons.org/toyota/EB0A1E' },
  { name: 'Siemens', tag: 'Industrie & Automatisme', svg: 'https://cdn.simpleicons.org/siemens/009999' },
  { name: 'HP', tag: 'Informatique Pro', svg: 'https://cdn.simpleicons.org/hp/0096D6' },
  { name: 'Dell', tag: 'Postes & Serveurs', svg: 'https://cdn.simpleicons.org/dell/007DB8' },
  { name: 'Cisco', tag: 'Réseaux & Télécoms', svg: 'https://cdn.simpleicons.org/cisco/1BA0D7' },
  { name: 'Lenovo', tag: 'Bureautique Pro', svg: 'https://cdn.simpleicons.org/lenovo/E2231A' },
  { name: 'Epson', tag: 'Impression & Scan', svg: 'https://cdn.simpleicons.org/epson/003399' },
  { name: 'Xiaomi', tag: 'Smart Tech', svg: 'https://cdn.simpleicons.org/xiaomi/FF6900' },
  { name: 'Huawei', tag: 'Télécoms & Solaire', svg: 'https://cdn.simpleicons.org/huawei/CF0A2C' },
  { name: 'Philips', tag: 'Éclairage & Santé', svg: 'https://cdn.simpleicons.org/philips/0B5ED7' },
  { name: 'Panasonic', tag: 'Électronique & Pro', svg: 'https://cdn.simpleicons.org/panasonic/0054A6' },
  { name: 'Sony', tag: 'Audio & Vidéo Pro', svg: 'https://cdn.simpleicons.org/sony/0F172A' },
];

const PAYMENT_METHODS = [
  { name: 'Mixx by Yas (T-Money)', region: 'Togo' },
  { name: 'Moov Money (Flooz)', region: 'Togo · UEMOA' },
  { name: 'Wave', region: 'UEMOA' },
  { name: 'Orange Money', region: 'Afrique', svg: 'https://cdn.simpleicons.org/orange/FF7900' },
  { name: 'MTN MoMo', region: 'Afrique' },
  { name: 'Visa', region: 'Carte 3DS', svg: 'https://cdn.simpleicons.org/visa/1A1F71' },
  { name: 'Mastercard', region: 'Carte 3DS', svg: 'https://cdn.simpleicons.org/mastercard/EB001B' },
];

function BrandCard({ item, onSelectBrand }) {
  const [failed, setFailed] = useState(false);
  if (failed || !item.svg) return null;

  return (
    <button
      type="button"
      onClick={() => onSelectBrand?.(item.name)}
      title={`Voir les produits ${item.name}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        borderRadius: 14,
        border: '1px solid #E2E8F0',
        background: '#FFFFFF',
        cursor: 'pointer',
        flexShrink: 0,
        boxShadow: '0 1px 3px rgba(15,23,42,0.05)',
      }}
    >
      <img
        src={item.svg}
        alt={item.name}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{ width: 26, height: 26, objectFit: 'contain', display: 'block', flexShrink: 0 }}
      />
      <span style={{ textAlign: 'left', lineHeight: 1.15 }}>
        <strong style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>
          {item.name}
        </strong>
        <small style={{ display: 'block', fontSize: 10.5, color: '#64748B', whiteSpace: 'nowrap' }}>
          {item.tag}
        </small>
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
        gap: 7,
        padding: '7px 12px',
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
          style={{ width: 18, height: 18, objectFit: 'contain', display: 'block' }}
        />
      )}
      <span>{item.name}</span>
      <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B' }}>· {item.region}</span>
    </span>
  );
}

export default function PartnerLogoMarquee({ variant = 'brands', onSelectBrand }) {
  if (variant === 'institutions') return null;

  if (variant === 'payments') {
    return (
      <section
        aria-label="Moyens de paiement"
        style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: '12px 14px', margin: '10px 0', display: 'grid', gap: 10 }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
          <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
            Moyens de paiement (Togo, UEMOA & International)
          </strong>
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {PAYMENT_METHODS.map((pm) => (
            <PaymentPill key={pm.name} item={pm} />
          ))}
        </div>
      </section>
    );
  }

  const doubled = [...REAL_BRAND_LOGOS, ...REAL_BRAND_LOGOS];

  return (
    <section
      aria-label="Marques disponibles en catalogue ou sur sourcing"
      style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: '14px', margin: '12px 0', overflow: 'hidden' }}
    >
      <style>{`
        @keyframes eqmRealLogoScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .eqm-real-marquee-track {
          display: flex;
          gap: 10px;
          width: max-content;
          animation: eqmRealLogoScroll 38s linear infinite;
        }
        .eqm-real-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <strong style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
          Marques disponibles en catalogue & sur commande
        </strong>
        <span style={{ fontSize: 11.5, color: '#64748B' }}>
          Cliquez sur une marque pour filtrer
        </span>
      </div>
      <div style={{ overflow: 'hidden', width: '100%' }}>
        <div className="eqm-real-marquee-track">
          {doubled.map((b, i) => (
            <BrandCard key={`${b.name}-${i}`} item={b} onSelectBrand={onSelectBrand} />
          ))}
        </div>
      </div>
    </section>
  );
}
