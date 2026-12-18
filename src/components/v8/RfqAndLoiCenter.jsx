import React, { useEffect, useState } from 'react';
import { addQuoteToRfq, loadRfqRequests, saveRfqRequest } from '../../services/ecosystemRegistry.ts';

/**
 * EQUIPMALL V8.1 — Centre de Demandes Inversées (RFQ) & Lettre d'Intention (LOI)
 * Formulaires inline natifs, parcours simple mobile-first en 3 étapes.
 */
export default function RfqAndLoiCenter({ initialProduct = null, defaultCountry = 'TG', isSellerMode = false, onCreated, onNotify }) {
  const [rfqs, setRfqs] = useState(() => loadRfqRequests());
  const [showForm, setShowForm] = useState(Boolean(initialProduct));
  const [replyingId, setReplyingId] = useState(null);
  const [loiPreview, setLoiPreview] = useState(null);
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    title: initialProduct ? `Besoin : ${initialProduct.name}` : '',
    description: initialProduct
      ? `Demande de cotation officielle pour ${initialProduct.name} (${initialProduct.division || 'Équipement'}).`
      : '',
    quantity: 1,
    destinationCountry: defaultCountry,
    destinationCity: defaultCountry === 'TG' ? 'Lomé' : '',
    buyerName: '',
    buyerContact: '',
    requiresLoi: true,
    targetBudgetXof: '',
  });

  useEffect(() => {
    if (initialProduct) {
      setShowForm(true);
      setForm((prev) => ({
        ...prev,
        title: `Besoin : ${initialProduct.name}`,
        description: `Demande de cotation officielle pour ${initialProduct.name} (${initialProduct.division || 'Équipement'}).`,
        destinationCountry: defaultCountry,
      }));
    }
  }, [initialProduct?.id, defaultCountry]);

  const [quoteDraft, setQuoteDraft] = useState({
    sellerName: '',
    channel: 'marketplace',
    unitPriceXof: '',
    incoterm: 'CIF',
    leadTimeDays: 14,
    warrantyMonths: 12,
    notes: '',
  });

  const handlePublishRfq = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.buyerName.trim() || !form.buyerContact.trim()) {
      setFeedback('Renseigne le besoin, ton nom/entreprise et un contact.');
      return;
    }
    const created = saveRfqRequest({
      title: form.title.trim(),
      description: form.description.trim() || form.title.trim(),
      marketplaceSlug: initialProduct?.marketplaceSlug || 'industrial',
      division: initialProduct?.division || 'Équipements professionnels',
      quantity: Math.max(1, Number(form.quantity) || 1),
      destinationCountry: form.destinationCountry,
      destinationCity: form.destinationCity.trim() || 'Capitale',
      buyerName: form.buyerName.trim(),
      buyerContact: form.buyerContact.trim(),
      requiresLoi: Boolean(form.requiresLoi),
      targetBudgetXof: Number(form.targetBudgetXof) || undefined,
      status: 'open',
    });
    setRfqs(loadRfqRequests());
    setShowForm(false);
    setFeedback(`Demande publiée${created.loiReference ? ` (${created.loiReference})` : ''}.`);
    if (created.requiresLoi) setLoiPreview(created);
  };

  const handleSubmitQuote = (e, rfqId) => {
    e.preventDefault();
    if (!quoteDraft.sellerName.trim() || !Number(quoteDraft.unitPriceXof)) return;
    const updated = addQuoteToRfq(rfqId, {
      sellerName: quoteDraft.sellerName.trim(),
      channel: quoteDraft.channel,
      unitPriceXof: Number(quoteDraft.unitPriceXof),
      incoterm: quoteDraft.incoterm,
      leadTimeDays: Number(quoteDraft.leadTimeDays) || 14,
      warrantyMonths: Number(quoteDraft.warrantyMonths) || 12,
      notes: quoteDraft.notes.trim(),
    });
    setRfqs(updated);
    setReplyingId(null);
    setQuoteDraft({ sellerName: '', channel: 'marketplace', unitPriceXof: '', incoterm: 'CIF', leadTimeDays: 14, warrantyMonths: 12, notes: '' });
    setFeedback('Cotation transmise à l’acheteur.');
  };

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>📑 Demandes inversées (RFQ) & Lettres d’Intention (LOI)</h3>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Publie un besoin précis — les fournisseurs qualifiés et EQUIPMALL Direct te répondent avec une cotation.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          style={{
            padding: '8px 14px',
            borderRadius: 12,
            border: 'none',
            background: '#4f46e5',
            color: '#fff',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {showForm ? 'Fermer le formulaire' : '+ Publier un besoin'}
        </button>
      </div>

      {feedback && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
          ✓ {feedback}
        </div>
      )}

      {showForm && (
        <form onSubmit={handlePublishRfq} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 10 }}>
          <input
            type="text"
            placeholder="Ex : 20 broyeurs de manioc 500 kg/h avec installation au Togo"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            style={{ padding: 10, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            required
          />
          <textarea
            rows={2}
            placeholder="Détails techniques, capacité, alimentation (diesel/électrique), délai souhaité..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ padding: 10, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
            <input
              type="number"
              min={1}
              placeholder="Quantité"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            <input
              type="text"
              placeholder="Pays (ex: TG, GH, BJ, CI)"
              value={form.destinationCountry}
              onChange={(e) => setForm({ ...form, destinationCountry: e.target.value.toUpperCase() })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            <input
              type="text"
              placeholder="Ville de livraison"
              value={form.destinationCity}
              onChange={(e) => setForm({ ...form, destinationCity: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            <input
              type="number"
              placeholder="Budget indicatif FCFA (opt.)"
              value={form.targetBudgetXof}
              onChange={(e) => setForm({ ...form, targetBudgetXof: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
            <input
              type="text"
              placeholder="Nom / Entreprise / Institution"
              value={form.buyerName}
              onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              required
            />
            <input
              type="text"
              placeholder="Téléphone WhatsApp ou Email"
              value={form.buyerContact}
              onChange={(e) => setForm({ ...form, buyerContact: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              required
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#334155', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={form.requiresLoi}
              onChange={(e) => setForm({ ...form, requiresLoi: e.target.checked })}
            />
            Générer une Lettre d’Intention d’Achat (LOI) pour cotation industrielle / dossier de financement
          </label>
          <button
            type="submit"
            style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            Envoyer aux fournisseurs qualifiés
          </button>
        </form>
      )}

      {/* Aperçu LOI imprimable */}
      {loiPreview && (
        <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 14, padding: 14, display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13, color: '#92400e' }}>📄 Lettre d’Intention d’Achat — {loiPreview.loiReference}</strong>
            <button type="button" onClick={() => setLoiPreview(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}>✕</button>
          </div>
          <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.5, background: '#fff', padding: 12, borderRadius: 10, border: '1px solid #fde68a' }}>
            Nous soussignés, <strong>{loiPreview.buyerName}</strong> ({loiPreview.buyerContact}), confirmons notre intention ferme de recevoir une cotation détaillée (proforma) via <strong>EQUIPMALL</strong> pour : <strong>{loiPreview.quantity} × {loiPreview.title}</strong>, destination <strong>{loiPreview.destinationCity} ({loiPreview.destinationCountry})</strong>. Ce document vaut justificatif de consultation pour le fournisseur et le montage de dossier de financement.
          </div>
        </div>
      )}

      {/* Liste des demandes RFQ */}
      <div style={{ display: 'grid', gap: 10 }}>
        {rfqs.map((r) => (
          <div key={r.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{r.title}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Qté : {r.quantity} · 📍 {r.destinationCity} ({r.destinationCountry}) · Par {r.buyerName}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {r.requiresLoi && (
                  <button
                    type="button"
                    onClick={() => setLoiPreview(r)}
                    style={{ padding: '4px 9px', borderRadius: 999, border: '1px solid #f59e0b', background: '#fffbeb', color: '#92400e', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                  >
                    📄 Voir LOI
                  </button>
                )}
                <span style={{ padding: '4px 9px', borderRadius: 999, background: '#eef2ff', color: '#3730a3', fontSize: 11, fontWeight: 700 }}>
                  {r.quotes.length} cotation{r.quotes.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: '#475569' }}>{r.description}</div>

            {r.quotes.length > 0 && (
              <div style={{ display: 'grid', gap: 6, background: '#f8fafc', padding: 10, borderRadius: 10 }}>
                {r.quotes.map((q) => (
                  <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 12 }}>
                    <span>
                      <strong>{q.sellerName}</strong> ({q.channel === 'equipmall_direct' ? 'EQUIPMALL Direct' : 'Marketplace'}) · {q.incoterm} · {q.leadTimeDays}j
                    </span>
                    <strong style={{ color: '#4f46e5' }}>{q.unitPriceXof.toLocaleString('fr-FR')} FCFA / unité</strong>
                  </div>
                ))}
              </div>
            )}

            {isSellerMode && (
              replyingId === r.id ? (
                <form onSubmit={(e) => handleSubmitQuote(e, r.id)} style={{ display: 'grid', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                    <input
                      type="text"
                      placeholder="Nom de votre entreprise"
                      value={quoteDraft.sellerName}
                      onChange={(e) => setQuoteDraft({ ...quoteDraft, sellerName: e.target.value })}
                      style={{ padding: 8, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
                      required
                    />
                    <input
                      type="number"
                      placeholder="Prix unitaire FCFA"
                      value={quoteDraft.unitPriceXof}
                      onChange={(e) => setQuoteDraft({ ...quoteDraft, unitPriceXof: e.target.value })}
                      style={{ padding: 8, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
                      required
                    />
                    <select
                      value={quoteDraft.incoterm}
                      onChange={(e) => setQuoteDraft({ ...quoteDraft, incoterm: e.target.value })}
                      style={{ padding: 8, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
                    >
                      {['EXW', 'FOB', 'CIF', 'DAP', 'DDP'].map((inc) => <option key={inc} value={inc}>{inc}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#059669', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                      Envoyer la cotation
                    </button>
                    <button type="button" onClick={() => setReplyingId(null)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12, cursor: 'pointer' }}>
                      Annuler
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <button
                    type="button"
                    onClick={() => setReplyingId(r.id)}
                    style={{ padding: '6px 12px', borderRadius: 9, border: '1px solid #059669', background: '#ecfdf5', color: '#065f46', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Répondre avec une cotation
                  </button>
                </div>
              )
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
