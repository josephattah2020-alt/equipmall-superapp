import React, { useState } from 'react';
import { submitLoiToCloud } from '../../services/socialCatalogFeedEngine';
import SuperAppCloudCheckoutWidget from './SuperAppCloudCheckoutWidget.jsx';

const EQM_MOQ_RATES = {
  XOF: 1, FCFA: 1, XAF: 1, KMF: 0.75,
  EUR: 1 / 655.957, USD: 1 / 605, GBP: 1 / 765, CHF: 1 / 690, CAD: 1 / 435,
  GHS: 15.5 / 605, NGN: 1620 / 605, GMD: 70 / 605, GNF: 8600 / 605,
  SLE: 22.6 / 605, LRD: 192 / 605, CVE: 102 / 605, MRU: 39.8 / 605,
  MAD: 9.9 / 605, DZD: 134 / 605, TND: 3.1 / 605, EGP: 49 / 605, CNY: 7.25 / 605,
};
const formatMoqCurrency = (valXof) => {
  let cur = 'XOF';
  try { cur = (localStorage.getItem('eqm_v89_currency') || 'XOF').toUpperCase(); } catch {}
  const rate = EQM_MOQ_RATES[cur] || 1;
  const raw = Number(valXof || 0) * rate;
  const label = cur === 'XOF' || cur === 'XAF' ? 'FCFA' : cur;
  const decimals = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'GHS'].includes(cur) && raw < 1000 ? 2 : 0;
  return `${raw.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} ${label}`;
};
const fmt = formatMoqCurrency;

export default function AlibabaMoqTradeBox({ product, onToast }) {
  const basePrice = Number(product?.priceXof || product?.price || product?.offers?.[0]?.priceXof || 0);
  const [qty, setQty] = useState(1);
  const [showLoiForm, setShowLoiForm] = useState(false);
  const [showDirectPay, setShowDirectPay] = useState(false);
  const [sending, setSending] = useState(false);
  const [loi, setLoi] = useState({
    buyerName: '',
    buyerEmail: '',
    buyerPhone: '',
    country: 'Togo',
    notes: '',
    photoDataUrl: '',
  });

  if (!product) return null;

  const configuredTiers = Array.isArray(product?.moqTiers) && product.moqTiers.length > 0
    ? product.moqTiers
    : Array.isArray(product?.volumeTiers) && product.volumeTiers.length > 0
      ? product.volumeTiers
      : null;
  const tiers = configuredTiers || [
    { label: 'Tarif unitaire catalogue', min: 1, unitPrice: basePrice, badge: 'Défini par le vendeur' },
  ];

  const activeTier = [...tiers].reverse().find((t) => qty >= Number(t.min || 1)) || tiers[0];
  const totalXof = activeTier.unitPrice * qty;

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLoi((prev) => ({ ...prev, photoDataUrl: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSubmitLoi = async (e) => {
    e.preventDefault();
    if (!loi.buyerName.trim() || !loi.buyerEmail.trim()) {
      if (onToast) onToast('Indiquez votre nom et votre email pour envoyer la LOI.');
      return;
    }
    setSending(true);
    const res = await submitLoiToCloud({
      buyerName: loi.buyerName,
      buyerEmail: loi.buyerEmail,
      buyerPhone: loi.buyerPhone,
      country: loi.country,
      productTitle: product.name || product.title || 'Équipement EQUIPMALL',
      quantity: qty,
      estimatedTotalXof: totalXof,
      notes: loi.notes,
      photoDataUrl: loi.photoDataUrl,
    });
    setSending(false);
    setShowLoiForm(false);
    setLoi({ buyerName: '', buyerEmail: '', buyerPhone: '', country: 'Togo', notes: '', photoDataUrl: '' });
    if (onToast) {
      onToast(
        res.cloudOk
          ? `✅ LOI ${res.record.loi_ref} transmise en direct vers l'Admin EQUIPMALL Cloud !`
          : `✅ LOI ${res.record.loi_ref} enregistrée dans l'Admin EQUIPMALL.`
      );
    }
  };

  return (
    <div
      style={{
        marginTop: 14,
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: 16,
        display: 'grid',
        gap: 12,
      }}
    >
      {/* Bandeau Trade Assurance EQUIPMALL */}
      <div
        style={{
          background: 'linear-gradient(90deg, #130D2E 0%, #3B0764 65%, #EA580C 100%)',
          color: '#fff',
          borderRadius: 12,
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 900 }}>
          🛡️ Trade Assurance EQUIPMALL · Séquestre MTCN 100 % Protégé
        </div>
        <div style={{ fontSize: 11.5, color: '#fde68a', fontWeight: 700 }}>
          Fournisseur vérifié KYB · Expédition suivie & Garantie SAV
        </div>
      </div>

      {/* Paliers MOQ dégressifs style Alibaba */}
      {basePrice > 0 && (
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 900, color: '#130D2E', marginBottom: 8 }}>
            📦 Tarifs Dégressifs par Volume (MOQ Industriel)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {tiers.map((t) => {
              const active = activeTier.label === t.label;
              return (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setQty(t.min)}
                  style={{
                    textAlign: 'left',
                    padding: 10,
                    borderRadius: 10,
                    border: active ? '2px solid #EA580C' : '1px solid #cbd5e1',
                    background: active ? '#fff7ed' : '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b' }}>{t.label}</div>
                  <div style={{ fontSize: 13.5, fontWeight: 900, color: '#130D2E', marginTop: 2 }}>{fmt(t.unitPrice)}</div>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: '#EA580C', marginTop: 2 }}>{t.badge}</div>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 800 }}>Quantité :</span>
              <input
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
                style={{ width: 72, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontWeight: 800 }}
              />
              <span style={{ fontSize: 13, fontWeight: 900, color: '#5B21B6' }}>Total : {fmt(totalXof)}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowLoiForm((v) => !v)}
              style={{
                padding: '9px 14px',
                borderRadius: 10,
                border: 'none',
                background: '#EA580C',
                color: '#fff',
                fontWeight: 900,
                fontSize: 12.5,
                cursor: 'pointer',
              }}
            >
              📩 Envoyer LOI + Photo
            </button>
            <button type="button" onClick={() => setShowDirectPay((v) => !v)} style={{ padding: '9px 14px', borderRadius: 10, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>
              💳 Payer Mobile Money Direct (MTCN)
            </button>
          </div>
        </div>
      )}

      {showDirectPay && (
        <SuperAppCloudCheckoutWidget
          productTitle={product.name || product.title || 'Équipement EQUIPMALL'}
          quantity={qty}
          amountXof={totalXof}
          onClose={() => setShowDirectPay(false)}
          onToast={onToast}
        />
      )}

      {/* Formulaire LOI Cloud avec photo */}
      {showLoiForm && (
        <form onSubmit={handleSubmitLoi} style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: '#130D2E' }}>
            Lettre d’Intention d’Achat (LOI) — Réception instantanée Admin Cloud
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 8 }}>
            <input required placeholder="Nom & Entreprise *" value={loi.buyerName} onChange={(e) => setLoi({ ...loi, buyerName: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input required type="email" placeholder="Votre Email *" value={loi.buyerEmail} onChange={(e) => setLoi({ ...loi, buyerEmail: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input placeholder="Téléphone / WhatsApp" value={loi.buyerPhone} onChange={(e) => setLoi({ ...loi, buyerPhone: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input placeholder="Pays de livraison" value={loi.country} onChange={(e) => setLoi({ ...loi, country: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
          </div>
          <textarea rows={2} placeholder="Précisions techniques, délai souhaité, port de destination..." value={loi.notes} onChange={(e) => setLoi({ ...loi, notes: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <label style={{ fontSize: 12, fontWeight: 800, color: '#334155' }}>
              📎 Joindre photo / pièce justificative :
              <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ marginLeft: 6, fontSize: 11.5 }} />
            </label>
            {loi.photoDataUrl && <img loading="lazy" decoding="async" src={loi.photoDataUrl} alt="Pièce LOI" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1' }} />}
          </div>
          <button type="submit" disabled={sending} style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
            {sending ? '⏳ Envoi en cours...' : '✅ Transmettre la LOI à EQUIPMALL'}
          </button>
        </form>
      )}
    </div>
  );
}
