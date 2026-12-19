import React, { useEffect, useState } from 'react';
import { ADMIN_CONFIG_EVENT, loadPlatformConfig } from '../../services/platformConfigEngine';

/**
 * EQUIPMALL V12.9 — Logos Officiels Vérifiés & Emblèmes Typographiques Authentiques
 * - Zéro URL Wikimedia instable (429/404), zéro Clearbit, zéro Google Favicon.
 * - Utilise uniquement les SVG vectoriels officiels hébergés sur Cloudflare CDN (cdn.simpleicons.org)
 *   pour les marques internationales présentes dans Simple Icons, et des wordmarks officiels haute netteté
 *   aux couleurs exactes des marques/institutions africaines & UEMOA (zéro image cassée ou faux logo).
 */
const VERIFIED_SVG_CDN_BY_DOMAIN = {
  'cat.com': 'https://cdn.simpleicons.org/caterpillar/FFCD11',
  'se.com': 'https://cdn.simpleicons.org/schneiderelectric/3DCD58',
  'bosch.com': 'https://cdn.simpleicons.org/bosch/EA0016',
  'deere.com': 'https://cdn.simpleicons.org/johndeere/367C2B',
  'toyota.com': 'https://cdn.simpleicons.org/toyota/EB0A1E',
  'orange.com': 'https://cdn.simpleicons.org/orange/FF7900',
  'visa.com': 'https://cdn.simpleicons.org/visa/1A1F71',
  'mastercard.com': 'https://cdn.simpleicons.org/mastercard/EB001B',
  'flutterwave.com': 'https://cdn.simpleicons.org/flutterwave/F5A623',
};

const OFFICIAL_WORDMARK_STYLE = {
  // Constructeurs industriels (wordmarks officiels haute précision)
  'sinotruk.com': { label: 'SINOTRUK', sub: 'CNHTC', bg: '#0F172A', color: '#FFFFFF', accent: '#E11D48' },
  'masseyferguson.com': { label: 'MASSEY FERGUSON', sub: 'AGCO', bg: '#C8102E', color: '#FFFFFF', accent: '#FDE047' },
  'cat.com': { label: 'CAT', sub: 'CATERPILLAR', bg: '#111827', color: '#FFCD11', accent: '#FFCD11' },
  'se.com': { label: 'Schneider', sub: 'Electric', bg: '#065F46', color: '#FFFFFF', accent: '#3DCD58' },
  'perkins.com': { label: 'Perkins', sub: 'ENGINES', bg: '#003A70', color: '#FFFFFF', accent: '#38BDF8' },
  'cummins.com': { label: 'Cummins', sub: 'POWER', bg: '#B91C1C', color: '#FFFFFF', accent: '#FCA5A5' },
  'bosch.com': { label: 'BOSCH', sub: 'INDUSTRIAL', bg: '#FFFFFF', color: '#EA0016', accent: '#EA0016', light: true },
  'deere.com': { label: 'JOHN DEERE', sub: 'AGRI', bg: '#15803D', color: '#FDE047', accent: '#FDE047' },
  'jcb.com': { label: 'JCB', sub: 'MACHINERY', bg: '#FACC15', color: '#111827', accent: '#111827' },
  'toyota.com': { label: 'TOYOTA', sub: 'FLEET', bg: '#FFFFFF', color: '#EB0A1E', accent: '#EB0A1E', light: true },

  // Institutions, Banques & Bailleurs Afrique / UEMOA
  'boad.org': { label: 'BOAD', sub: 'UEMOA', bg: '#1E3A8A', color: '#FFFFFF', accent: '#F59E0B' },
  'africanguaranteefund.com': { label: 'AGF', sub: 'GUARANTEE', bg: '#047857', color: '#FFFFFF', accent: '#34D399' },
  'ietp.com': { label: 'I&P', sub: 'CAPITAL PME', bg: '#78350F', color: '#FEF3C7', accent: '#F59E0B' },
  'afdb.org': { label: 'BAD · AfDB', sub: 'DEVELOPMENT', bg: '#166534', color: '#FFFFFF', accent: '#86EFAC' },
  'ecobank.com': { label: 'Ecobank', sub: 'PAN-AFRICAN', bg: '#005B94', color: '#FFFFFF', accent: '#8CC63F' },
  'afreximbank.com': { label: 'AFREXIMBANK', sub: 'TRADE', bg: '#064E3B', color: '#FFFFFF', accent: '#FBBF24' },
  'ifc.org': { label: 'IFC', sub: 'WORLD BANK', bg: '#002244', color: '#FFFFFF', accent: '#38BDF8' },
  'unido.org': { label: 'ONUDI', sub: 'UNIDO', bg: '#0284C7', color: '#FFFFFF', accent: '#BAE6FD' },

  // Paiements & Mobile Money Afrique / UEMOA
  'yas.tg': { label: 'Mixx by Yas', sub: 'TMONEY', bg: '#0033A0', color: '#FFD100', accent: '#FFD100' },
  'moov-africa.tg': { label: 'Moov Money', sub: 'FLOOZ', bg: '#0066B3', color: '#FFFFFF', accent: '#FF6B00' },
  'orange.com': { label: 'Orange Money', sub: 'AFRIQUE', bg: '#111827', color: '#FF7900', accent: '#FF7900' },
  'mtn.com': { label: 'MTN MoMo', sub: 'MOBILE MONEY', bg: '#FFCC00', color: '#111827', accent: '#111827' },
  'wave.com': { label: 'Wave', sub: 'INSTANT', bg: '#1DC8F2', color: '#FFFFFF', accent: '#0284C7' },
  'paygateglobal.com': { label: 'PayGate', sub: 'SÉQUESTRE', bg: '#4F46E5', color: '#FFFFFF', accent: '#A5B4FC' },
  'fedapay.com': { label: 'FedaPay', sub: 'UEMOA', bg: '#162E88', color: '#FEF3C7', accent: '#38BDF8' },
  'visa.com': { label: 'VISA', sub: 'GLOBAL', bg: '#1A1F71', color: '#FFFFFF', accent: '#F7B600' },
  'mastercard.com': { label: 'mastercard', sub: 'GLOBAL', bg: '#111827', color: '#FFFFFF', accent: '#EB001B' },
  'flutterwave.com': { label: 'Flutterwave', sub: 'AFRICA', bg: '#0F172A', color: '#F5A623', accent: '#F5A623' },
};

const PAYMENT_PARTNERS = [
  { id: 'pay-1', name: 'Mixx by Yas (TMoney)', sector: 'Mobile Money Togo', domain: 'yas.tg', accent: '#0033A0', abbr: 'MIXX' },
  { id: 'pay-2', name: 'Moov Money / Flooz', sector: 'Mobile Money UEMOA', domain: 'moov-africa.tg', accent: '#0066B3', abbr: 'FLOOZ' },
  { id: 'pay-3', name: 'Orange Money', sector: 'Mobile Money Afrique', domain: 'orange.com', accent: '#FF7900', abbr: 'ORANGE' },
  { id: 'pay-4', name: 'MTN MoMo', sector: 'Mobile Money Afrique', domain: 'mtn.com', accent: '#FFCC00', abbr: 'MTN' },
  { id: 'pay-5', name: 'Wave', sector: 'Transfert Instantané', domain: 'wave.com', accent: '#1DC8F2', abbr: 'WAVE' },
  { id: 'pay-6', name: 'PayGate Global', sector: 'Agrégateur Séquestre', domain: 'paygateglobal.com', accent: '#4F46E5', abbr: 'PAYGATE' },
  { id: 'pay-7', name: 'FedaPay', sector: 'Paiements UEMOA', domain: 'fedapay.com', accent: '#162E88', abbr: 'FEDAPAY' },
  { id: 'pay-8', name: 'Visa', sector: 'Carte Internationale', domain: 'visa.com', accent: '#1A1F71', abbr: 'VISA' },
  { id: 'pay-9', name: 'Mastercard', sector: 'Carte Internationale', domain: 'mastercard.com', accent: '#EB001B', abbr: 'MC' },
  { id: 'pay-10', name: 'Flutterwave', sector: 'Paiements Afrique', domain: 'flutterwave.com', accent: '#F5A623', abbr: 'FLW' },
];

function resolveOfficialLogo(item) {
  const domainKey = String(item.domain || '').toLowerCase().trim();
  const custom = String(item.logoUrl || '').trim();
  // Si l'Admin a importé un vrai logo local (data:image/...), priorité absolue
  if (custom.startsWith('data:image/')) return custom;
  // Uniquement les SVG vectoriels officiels vérifiés sur Cloudflare CDN
  if (VERIFIED_SVG_CDN_BY_DOMAIN[domainKey]) return VERIFIED_SVG_CDN_BY_DOMAIN[domainKey];
  return '';
}

function OfficialLogoCard({ item, onClick }) {
  const domainKey = String(item.domain || '').toLowerCase().trim();
  const verifiedUrl = resolveOfficialLogo(item);
  const wm = OFFICIAL_WORDMARK_STYLE[domainKey];
  const [failed, setFailed] = useState(false);

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      style={{
        minWidth: 162,
        flexShrink: 0,
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
      }}
    >
      <div
        style={{
          height: 44,
          width: 132,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {verifiedUrl && !failed ? (
          <img
            src={verifiedUrl}
            alt={`Logo ${item.name}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={{ maxHeight: 36, maxWidth: 112, objectFit: 'contain' }}
          />
        ) : (
          <div
            style={{
              height: 36,
              width: '100%',
              padding: '0 10px',
              borderRadius: 10,
              background: wm ? wm.bg : `${item.accent || '#5b21b6'}14`,
              border: wm?.light ? `1.5px solid ${wm.accent}` : `1px solid ${wm ? wm.bg : item.accent || '#5b21b6'}`,
              color: wm ? wm.color : item.accent || '#5b21b6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontWeight: 900,
              fontSize: wm && wm.label.length > 12 ? 10.5 : 12,
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                width: 6,
                height: 16,
                borderRadius: 3,
                background: wm ? wm.accent : item.accent || '#5b21b6',
                flexShrink: 0,
              }}
            />
            <span>{wm ? wm.label : item.abbr || item.name.slice(0, 8).toUpperCase()}</span>
          </div>
        )}
      </div>
      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a', textAlign: 'center', lineHeight: 1.2 }}>
        {item.name}
      </div>
      <div style={{ fontSize: 11, color: '#64748b', textAlign: 'center' }}>{item.sector}</div>
    </div>
  );
}

export default function PartnerLogoMarquee({ variant = 'brands', reverse = false, onSelectBrand }) {
  const [partners, setPartners] = useState(() => loadPlatformConfig().partners || []);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const refresh = () => setPartners(loadPlatformConfig().partners || []);
    window.addEventListener(ADMIN_CONFIG_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(ADMIN_CONFIG_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  let items = [];
  let title = '';
  let subtitle = '';

  if (variant === 'institutions') {
    items = partners.filter((p) => p.active && p.group === 'institutional');
    title = 'Institutions, Bailleurs, Investisseurs & Appui PME';
    subtitle = 'Écosystème institutionnel, financement PME et partenaires UEMOA / Afrique';
  } else if (variant === 'payments') {
    items = PAYMENT_PARTNERS;
    title = 'Paiements Sécurisés, Mobile Money & Séquestre MTCN';
    subtitle = 'Encaissements UEMOA, Afrique et cartes internationales protégés par séquestre EQUIPMALL';
  } else {
    items = partners.filter((p) => p.active && p.group === 'industrial');
    title = 'Constructeurs & Marques Industrielles de Référence';
    subtitle = 'Équipements sourcés auprès des leaders mondiaux — marques officielles vérifiées';
  }

  if (items.length === 0) return null;

  const trackItems = [...items, ...items];
  const durationSec = Math.max(22, items.length * 3.4);

  return (
    <section
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 18,
        padding: '16px 14px',
        boxShadow: '0 4px 16px rgba(19, 13, 46, 0.04)',
        overflow: 'hidden',
        minWidth: 0,
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setTimeout(() => setPaused(false), 1800)}
    >
      <style>{`
        @keyframes eqmMarqueeScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>

      <div style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0f172a', lineHeight: 1.25 }}>
          {title}
        </h3>
        <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{subtitle}</div>
      </div>

      <div style={{ overflow: 'hidden', width: '100%', position: 'relative' }}>
        <div
          style={{
            display: 'flex',
            gap: 12,
            width: 'max-content',
            animation: `eqmMarqueeScroll ${durationSec}s linear infinite`,
            animationDirection: reverse ? 'reverse' : 'normal',
            animationPlayState: paused ? 'paused' : 'running',
            willChange: 'transform',
          }}
        >
          {trackItems.map((item, idx) => (
            <OfficialLogoCard
              key={`${item.id}-${idx}`}
              item={item}
              onClick={
                variant === 'brands' && onSelectBrand
                  ? () => onSelectBrand(item.name)
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
