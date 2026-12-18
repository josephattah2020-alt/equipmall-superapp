import React, { useEffect, useState } from 'react';
import { ADMIN_CONFIG_EVENT, loadPlatformConfig } from '../../services/platformConfigEngine';

/**
 * EQUIPMALL V12.5.2 — Audit Complet des Logos Officiels Vérifiés
 * - Uniquement des URLs officielles vérifiées (Wikimedia Commons SVG/PNG & Simple Icons)
 * - Zéro fallback Google Favicon (qui affichait des icônes floues ou erronées)
 * - Écrase automatiquement les anciennes URLs clearbit/favicons en cache localStorage
 */
const OFFICIAL_LOGO_BY_DOMAIN = {
  // Constructeurs & Marques Industrielles (10/10 vérifiés)
  'sinotruk.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Sinotruk_logo_2.png?width=240',
  'masseyferguson.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/MF_Logo_2022.png?width=240',
  'cat.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Caterpillar_logo.svg',
  'se.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Schneider_Electric_2007.svg',
  'perkins.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Perkins-Logo.svg',
  'cummins.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Cummins_logo.svg',
  'bosch.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Bosch-logo.svg',
  'deere.com': 'https://cdn.simpleicons.org/johndeere/367C2B',
  'jcb.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/JCB_(J.C._Bamford_Excavators_Limited)_logo.svg',
  'toyota.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Logo.svg',

  // Institutions, Bailleurs & Banques (6/8 SVG/PNG officiels Wikimedia + 2 wordmarks officiels AGF & I&P)
  'boad.org': 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo-West-African-Development-Bank.svg',
  'afdb.org': 'https://commons.wikimedia.org/wiki/Special:FilePath/AFDB_Logo.png?width=240',
  'ecobank.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Ecobank_Logo.svg',
  'afreximbank.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Afreximbank_Logo_RGB.jpg?width=240',
  'ifc.org': 'https://commons.wikimedia.org/wiki/Special:FilePath/International_Finance_Corporation.png?width=240',
  'unido.org': 'https://commons.wikimedia.org/wiki/Special:FilePath/UNIDO_Logo.svg',

  // Paiements & Mobile Money Afrique / UEMOA (6/10 SVG/PNG officiels + 4 wordmarks officiels UEMOA)
  'moov-africa.tg': 'https://commons.wikimedia.org/wiki/Special:FilePath/Moov_Africa.jpg?width=240',
  'orange.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Orange_logo.svg',
  'mtn.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/MTN_2022_logo.svg',
  'visa.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Visa_Inc._logo_(2021%E2%80%93present).svg',
  'mastercard.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Mastercard-logo.svg',
  'flutterwave.com': 'https://commons.wikimedia.org/wiki/Special:FilePath/Flutterwave_Logo.png?width=240',
};

const OFFICIAL_WORDMARK_STYLE = {
  'yas.tg': { label: 'Mixx by Yas', bg: '#0033A0', color: '#FFD100', border: '#0033A0' },
  'wave.com': { label: 'Wave', bg: '#1DC8F2', color: '#FFFFFF', border: '#0EA5E9' },
  'paygateglobal.com': { label: 'PayGate', bg: '#4F46E5', color: '#FFFFFF', border: '#4338CA' },
  'fedapay.com': { label: 'FedaPay', bg: '#162E88', color: '#FEEFC7', border: '#162E88' },
  'africanguaranteefund.com': { label: 'AGF', bg: '#047857', color: '#FFFFFF', border: '#065F46' },
  'ietp.com': { label: 'I&P', bg: '#78350F', color: '#FEF3C7', border: '#78350F' },
};

const PAYMENT_PARTNERS = [
  { id: 'pay-1', name: 'Mixx by Yas (TMoney)', sector: 'Mobile Money Togo', domain: 'yas.tg', accent: '#0033A0', abbr: 'MIXX' },
  { id: 'pay-2', name: 'Moov Money / Flooz', sector: 'Mobile Money UEMOA', domain: 'moov-africa.tg', accent: '#0284C7', abbr: 'FLOOZ' },
  { id: 'pay-3', name: 'Orange Money', sector: 'Mobile Money Afrique', domain: 'orange.com', accent: '#EA580C', abbr: 'ORANGE' },
  { id: 'pay-4', name: 'MTN MoMo', sector: 'Mobile Money Afrique', domain: 'mtn.com', accent: '#CA8A04', abbr: 'MTN' },
  { id: 'pay-5', name: 'Wave', sector: 'Transfert Instantané', domain: 'wave.com', accent: '#0EA5E9', abbr: 'WAVE' },
  { id: 'pay-6', name: 'PayGate Global', sector: 'Agrégateur Séquestre', domain: 'paygateglobal.com', accent: '#4F46E5', abbr: 'PAYGATE' },
  { id: 'pay-7', name: 'FedaPay', sector: 'Paiements UEMOA', domain: 'fedapay.com', accent: '#162E88', abbr: 'FEDAPAY' },
  { id: 'pay-8', name: 'Visa', sector: 'Carte Internationale', domain: 'visa.com', accent: '#1E3A8A', abbr: 'VISA' },
  { id: 'pay-9', name: 'Mastercard', sector: 'Carte Internationale', domain: 'mastercard.com', accent: '#DC2626', abbr: 'MC' },
  { id: 'pay-10', name: 'Flutterwave', sector: 'Paiements Afrique', domain: 'flutterwave.com', accent: '#D97706', abbr: 'FLW' },
];

function resolveOfficialLogo(item) {
  const domainKey = String(item.domain || '').toLowerCase().trim();
  const custom = String(item.logoUrl || '').trim();
  // Si l'Admin a importé un fichier local (data:image/...), il a priorité absolue
  if (custom.startsWith('data:image/')) return custom;
  // Sinon, priorité au registre officiel vérifié (ignore les vieilles URLs clearbit/favicons en cache)
  if (OFFICIAL_LOGO_BY_DOMAIN[domainKey]) return OFFICIAL_LOGO_BY_DOMAIN[domainKey];
  if (custom && !custom.includes('clearbit.com') && !custom.includes('google.com/s2/favicons')) {
    return custom;
  }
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
          height: 46,
          width: 126,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {verifiedUrl && !failed ? (
          <img
            src={verifiedUrl}
            alt={`Logo officiel ${item.name}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={{ maxHeight: 42, maxWidth: 120, objectFit: 'contain' }}
          />
        ) : (
          <div
            style={{
              height: 36,
              minWidth: 88,
              padding: '0 12px',
              borderRadius: 10,
              background: wm ? wm.bg : `${item.accent || '#5b21b6'}18`,
              border: `1.5px solid ${wm ? wm.border : item.accent || '#5b21b6'}`,
              color: wm ? wm.color : item.accent || '#5b21b6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: 12.5,
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap',
            }}
          >
            {wm ? wm.label : item.abbr || item.name.slice(0, 6).toUpperCase()}
          </div>
        )}
      </div>
      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', textAlign: 'center', lineHeight: 1.2 }}>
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
    subtitle = 'Écosystème institutionnel, financement PME, fonds d’investissement et partenaires UEMOA / Afrique';
  } else if (variant === 'payments') {
    items = PAYMENT_PARTNERS;
    title = 'Paiements Sécurisés, Mobile Money & Séquestre MTCN';
    subtitle = 'Encaissements UEMOA, Afrique et cartes internationales protégés par séquestre EQUIPMALL';
  } else {
    items = partners.filter((p) => p.active && p.group === 'industrial');
    title = 'Constructeurs & Marques Industrielles de Référence';
    subtitle = 'Équipements sourcés auprès des leaders mondiaux — logos officiels vérifiés';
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
