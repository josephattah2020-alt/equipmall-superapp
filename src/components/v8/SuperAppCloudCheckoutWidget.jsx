import React, { useState } from 'react';
import { submitDirectOrderCloud } from '../../services/superAppRealtimeEngine';

const fmt = (n) => `${Math.round(Number(n || 0)).toLocaleString('fr-FR')} FCFA`;

const PAYMENT_CHANNELS = [
  { id: 'MIXX_YAS_TMONEY', label: 'Mixx by Yas (TMoney) — +228 92 36 67 89' },
  { id: 'MOOV_FLOOZ', label: 'Moov Money (Flooz) — +228 98 67 59 20' },
  { id: 'ORANGE_MONEY', label: 'Orange Money Mali — +223 70 07 75 81' },
  { id: 'WAVE', label: 'Wave UEMOA — +228 92 36 67 89' },
  { id: 'VIREMENT_OHADA', label: 'Virement Bancaire OHADA (RIB sur Proforma)' },
];

export default function SuperAppCloudCheckoutWidget({ productTitle, quantity = 1, amountXof = 0, onClose, onToast }) {
  const [form, setForm] = useState({
    buyerName: '',
    buyerPhone: '',
    buyerCountry: 'Togo',
    paymentChannel: 'MIXX_YAS_TMONEY',
    txReference: '',
    proofImageUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleProof = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setForm((p) => ({ ...p, proofImageUrl: String(r.result || '') }));
    r.readAsDataURL(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.buyerName.trim() || !form.buyerPhone.trim() || !form.txReference.trim()) {
      if (onToast) onToast('Renseignez votre nom, téléphone et la référence SMS de transfert.');
      return;
    }
    setSubmitting(true);
    const { order, cloudOk } = await submitDirectOrderCloud({
      buyerName: form.buyerName,
      buyerPhone: form.buyerPhone,
      buyerCountry: form.buyerCountry,
      productTitle: productTitle || 'Commande Équipement EQUIPMALL',
      quantity,
      amountXof,
      paymentChannel: form.paymentChannel,
      txReference: form.txReference,
      proofImageUrl: form.proofImageUrl,
    });
    setSubmitting(false);
    setConfirmedOrder({ order, cloudOk });
    if (onToast) {
      onToast(
        cloudOk
          ? `✅ Commande ${order.order_ref} reçue en direct dans l’Admin Cloud !`
          : `✅ Commande ${order.order_ref} enregistrée.`
      );
    }
  };

  return (
    <div style={{ marginTop: 12, background: '#f8fafc', border: '2px solid #5B21B6', borderRadius: 14, padding: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong style={{ fontSize: 13.5, color: '#130D2E' }}>
          💳 Paiement Mobile Money Direct (Séquestre MTCN — 0 % frais API)
        </strong>
        {onClose && (
          <button type="button" onClick={onClose} style={{ border: 'none', background: '#e2e8f0', borderRadius: 6, padding: '3px 8px', fontWeight: 900, cursor: 'pointer' }}>✕</button>
        )}
      </div>

      {confirmedOrder ? (
        <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: 12, padding: 12, fontSize: 13, color: '#065f46', display: 'grid', gap: 6 }}>
          <strong>✅ Preuve de paiement transmise à EQUIPMALL !</strong>
          <div>Réf. Commande : <strong>{confirmedOrder.order.order_ref}</strong></div>
          <div>Code Séquestre MTCN (à conserver jusqu’à la livraison) : <strong style={{ color: '#EA580C', fontSize: 15 }}>{confirmedOrder.order.mtcn_code}</strong></div>
          <div style={{ fontSize: 12 }}>Dès vérification de votre référence <strong>{confirmedOrder.order.tx_reference}</strong> par notre équipe, le séquestre est activé et la livraison est déclenchée.</div>
          <a
            href={`https://wa.me/22892366789?text=${encodeURIComponent(`Bonjour EQUIPMALL, je viens de soumettre la commande ${confirmedOrder.order.order_ref} (${fmt(amountXof)}) · Réf paiement : ${confirmedOrder.order.tx_reference}`)}`}
            target="_blank"
            rel="noreferrer"
            style={{ justifySelf: 'start', marginTop: 4, padding: '8px 12px', borderRadius: 8, background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 12, textDecoration: 'none' }}
          >
            💬 Confirmer sur WhatsApp EQUIPMALL
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
          <div style={{ fontSize: 12, color: '#334155', background: '#fff', padding: 9, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            1. Effectuez le dépôt de <strong>{fmt(amountXof)}</strong> ({quantity} × {productTitle}) sur le canal choisi.<br />
            2. Saisissez la référence SMS (ou capture d’écran) ci-dessous pour recevoir votre code séquestre <strong>MTCN</strong>.
          </div>
          <select value={form.paymentChannel} onChange={(e) => setForm({ ...form, paymentChannel: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 700 }}>
            {PAYMENT_CHANNELS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8 }}>
            <input required placeholder="Nom complet / Société *" value={form.buyerName} onChange={(e) => setForm({ ...form, buyerName: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input required placeholder="Téléphone / WhatsApp *" value={form.buyerPhone} onChange={(e) => setForm({ ...form, buyerPhone: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input required placeholder="Référence transaction SMS *" value={form.txReference} onChange={(e) => setForm({ ...form, txReference: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
            <input placeholder="Pays" value={form.buyerCountry} onChange={(e) => setForm({ ...form, buyerCountry: e.target.value })} style={{ padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              📎 Capture reçu paiement (optionnel) :
              <input type="file" accept="image/*" onChange={handleProof} style={{ marginLeft: 6, fontSize: 11.5 }} />
            </label>
            {form.proofImageUrl && <img loading="lazy" decoding="async" src={form.proofImageUrl} alt="Reçu" style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 6 }} />}
          </div>
          <button type="submit" disabled={submitting} style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
            {submitting ? '⏳ Enregistrement Cloud...' : '🔒 Valider & Obtenir mon Code Séquestre MTCN'}
          </button>
        </form>
      )}
    </div>
  );
}
