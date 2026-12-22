import React, { useState } from 'react';

/**
 * EQUIPMALL V12.15 — Zéro faux logo, zéro partenariat inventé.
 * - Uniquement de vrais logos SVG vectoriels officiels pour les marques distribuées/sourcées.
 * - Si un logo ne charge pas, la carte est masquée proprement (jamais de rectangle texte bricolé).
 * - Suppression totale du faux bandeau "Institutions / Bailleurs".
 * - Barre compacte et sobre des moyens de paiement acceptés.
 */
const REAL_CATALOG_BRANDS = [
  { name: 'Bosch', tag: 'Outillage & Pro', svg: 'https://cdn.simpleicons.org/bosch/EA0016' },
  { name: 'Schneider Electric', tag: 'Électricité & Solaire', svg: 'https://cdn.simpleicons.org/schneiderelectric/3DCD58' },
  { name: 'Samsung', tag: 'Électroménager & Tech', svg: 'https://cdn.simpleicons.org/samsung/1428A0' },
  { name: 'LG', tag: 'Froid & Climatisation', svg: 'https://cdn.simpleicons.org/lg/A50034' },
  { name: 'Caterpillar', tag: 'BTP & Groupes', svg: 'https://cdn.simpleicons.org/caterpillar/111827' },
  { name: 'John Deere', tag: 'Agriculture', svg: 'https://cdn.simpleicons.org/johndeere/367C2B' },
  { name: 'Toyota', tag: 'Utilitaires & Flottes', svg: 'https://cdn.simpleicons.org/toyota/EB0A1E' },
  { name: 'HP', tag: 'Informatique Pro', svg: 'https://cdn.simpleicons.org/hp/0096D6' },
  { name: 'Dell', tag: 'Postes & Serveurs', svg: 'https://cdn.simpleicons.org/dell/007DB8' },
  { name: 'Cisco', tag: 'Réseaux & Télécoms', svg: 'https://cdn.simpleicons.org/cisco/1BA0D7' },
  { name: 'Xiaomi', tag: 'Smart Tech', svg: 'https://cdn.simpleicons.org/xiaomi/FF6900' },
];

const PAYMENT_METHODS = [
  { name: 'Mixx by Yas (T-Money)', region: 'Togo' },
  { name: 'Moov Money (Flooz)', region: 'Togo · UEMOA' },
  { name: 'Wave', region: 'UEMOA' },
  { name: 'Orange Money', region: 'Afrique', svg: 'https://cdn.simpleicons.org/orange/FF7900' },
  { name: 'MTN MoMo', region: 'Afrique' },
  { name: 'Visa', region: 'Carte 3DS', svg: 'https://cdn.simpleicons.org/visa/1A1F71' },
  { name: 'Mastercard', region: 'Carte 3DS', svg: 'https://cdn.simpleicons.org/mastercard/EB001B' },
  { name: 'PayGate / FedaPay', region: 'Séquestre' },
];

function RealBrandPill({ item, onSelectBrand }) {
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
        padding: '10px 14px',
        borderRadius: 12,
        border: '1px solid #E2E8F0',
        background: '#FFFFFF',
        cursor: onSelectBrand ? 'pointer' : 'default',
        flexShrink: 0,
        boxShadow: '0 1px 3px rgba(15,23,42,0.04)',
      }}
    >
      <img
        src={item.svg}
        alt={item.name}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{ width: 24, height: 24, objectFit: 'contain', display: 'block' }}
      />
      <span style={{ textAlign: 'left', lineHeight: 1.15 }}>
        <strong style={{ display: 'block', fontSize: 12.5, fontWeight: 800, color: '#0F172A' }}>
          {item.name}
        </strong>
        <small style={{ display: 'block', fontSize: 10.5, color: '#64748B' }}>{item.tag}</small>
      </span>
    </button>
  );
}

function PaymentBadge({ item }) {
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
  // Suppression totale du bandeau institutions (évite les faux logos / partenariats non signés)
  if (variant === 'institutions') {
    return null;
  }

  if (variant === 'payments') {
    return (
      <section
        aria-label="Moyens de paiement acceptés"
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
            Paiements Mobile Money & Cartes pris en charge
          </strong>
          <span style={{ fontSize: 11.5, color: '#64748B' }}>
            Transactions sécurisées · Togo, UEMOA & International
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {PAYMENT_METHODS.map((pm) => (
            <PaymentBadge key={pm.name} item={pm} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Marques disponibles en catalogue ou sur sourcing"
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
          Marques disponibles en catalogue & sur commande
        </strong>
        <span style={{ fontSize: 11.5, color: '#64748B' }}>
          Cliquez sur une marque pour filtrer
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {REAL_CATALOG_BRANDS.map((b) => (
          <RealBrandPill key={b.name} item={b} onSelectBrand={onSelectBrand} />
        ))}
      </div>
    </section>
  );
}
