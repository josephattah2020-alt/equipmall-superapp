import React, { useState } from 'react';
import {
  loadCustomOffers,
  loadLifecycleRequests,
  loadOrgCapabilities,
  loadRfqRequests,
  ORG_CAPABILITY_LABELS,
  saveCustomOffer,
  saveOrgCapabilities,
} from '../../services/ecosystemRegistry.ts';

/**
 * EQUIPMALL V8.1 — Espace Compte Unique Multi-Rôles (Buyer / Seller / Business Center)
 * Une même entreprise active plusieurs activités sans multiplier ses comptes.
 */
export default function AccountCentersHub({ products = [], defaultCountry = 'TG', onOfferAdded, onOfferPublished, onNotify }) {
  const [capabilities, setCapabilities] = useState(() => loadOrgCapabilities());
  const [activeTab, setActiveTab] = useState('buyer');
  const [customOffers, setCustomOffers] = useState(() => loadCustomOffers());
  const [feedback, setFeedback] = useState('');

  const [offerForm, setOfferForm] = useState({
    productId: products[0]?.id || '',
    sellerName: '',
    sellerCountry: defaultCountry,
    sellerCity: defaultCountry === 'TG' ? 'Lomé' : '',
    pricingMode: 'public',
    priceXof: '',
    stockStatus: 'in_stock',
    leadTimeDays: 3,
    warrantyMonths: 12,
  });

  const rfqs = loadRfqRequests();
  const lifecycle = loadLifecycleRequests();

  const toggleCapability = (cap) => {
    const exists = capabilities.includes(cap);
    const next = exists ? capabilities.filter((c) => c !== cap) : [...capabilities, cap];
    setCapabilities(saveOrgCapabilities(next.length ? next : ['buyer']));
  };

  const handleAddOffer = (e) => {
    e.preventDefault();
    const target = products.find((p) => p.id === offerForm.productId) || products[0];
    if (!target || !offerForm.sellerName.trim()) {
      setFeedback('Sélectionne un produit de référence et indique le nom de ta boutique/entreprise.');
      return;
    }
    const created = saveCustomOffer({
      productId: target.id,
      channel: 'marketplace',
      marketplaceSlug: target.marketplaceSlug || 'products',
      sellerName: offerForm.sellerName.trim(),
      sellerCountry: offerForm.sellerCountry.toUpperCase(),
      sellerCity: offerForm.sellerCity.trim(),
      sellerVerified: true,
      sellerRating: 4.8,
      pricingMode: offerForm.pricingMode,
      priceXof: offerForm.pricingMode === 'public' ? Math.max(0, Number(offerForm.priceXof) || 0) : 0,
      currency: 'XOF',
      stockStatus: offerForm.stockStatus,
      leadTimeDays: Number(offerForm.leadTimeDays) || 3,
      warrantyMonths: Number(offerForm.warrantyMonths) || 12,
      incoterm: offerForm.stockStatus === 'import' ? 'CIF' : 'EXW',
      condition: 'new',
    });
    setCustomOffers(loadCustomOffers());
    setFeedback(`Offre publiée sur "${target.name}" sans dupliquer la fiche produit.`);
    setOfferForm({ ...offerForm, priceXof: '' });
    onOfferAdded?.(created);
    onOfferPublished?.(created);
    onNotify?.('Offre publiée dans le comparateur Marketplace.');
  };

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {/* Onglets simples (3 centres) */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[
          ['buyer', '🛍️ Buyer Center'],
          ['seller', '🏪 Seller Center'],
          ['roles', '🏢 Mon Entreprise & Rôles'],
        ].map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setActiveTab(k)}
            style={{
              padding: '8px 13px',
              borderRadius: 12,
              border: '1px solid ' + (activeTab === k ? '#4f46e5' : '#e2e8f0'),
              background: activeTab === k ? '#eef2ff' : '#fff',
              color: activeTab === k ? '#3730a3' : '#334155',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      {feedback && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600 }}>
          ✓ {feedback}
        </div>
      )}

      {activeTab === 'buyer' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 10 }}>
          <h4 style={{ margin: 0, fontSize: 15, color: '#0f172a' }}>Mes activités acheteur</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#4f46e5' }}>{rfqs.length}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Demandes de devis (RFQ)</div>
            </div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{lifecycle.length}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Dossiers Finance / SAV</div>
            </div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{capabilities.length}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>Rôles actifs sur mon compte</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'seller' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 12 }}>
          <div>
            <h4 style={{ margin: 0, fontSize: 15, color: '#0f172a' }}>Publier une offre Marketplace sur un produit de référence</h4>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              Votre offre s’ajoute automatiquement au comparateur face à EQUIPMALL Direct et aux autres vendeurs.
            </div>
          </div>
          <form onSubmit={handleAddOffer} style={{ display: 'grid', gap: 9 }}>
            <select
              value={offerForm.productId}
              onChange={(e) => setOfferForm({ ...offerForm, productId: e.target.value })}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            >
              {products.slice(0, 80).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.taxCode})
                </option>
              ))}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
              <input
                type="text"
                placeholder="Nom de votre magasin / société"
                value={offerForm.sellerName}
                onChange={(e) => setOfferForm({ ...offerForm, sellerName: e.target.value })}
                style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
                required
              />
              <select
                value={offerForm.pricingMode}
                onChange={(e) => setOfferForm({ ...offerForm, pricingMode: e.target.value })}
                style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              >
                <option value="public">Prix public fixe</option>
                <option value="rfq_loi">Sur devis / LOI</option>
                <option value="contract">Prix contractuel B2B</option>
              </select>
              {offerForm.pricingMode === 'public' && (
                <input
                  type="number"
                  placeholder="Prix FCFA"
                  value={offerForm.priceXof}
                  onChange={(e) => setOfferForm({ ...offerForm, priceXof: e.target.value })}
                  style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
                  required
                />
              )}
              <input
                type="text"
                placeholder="Pays (TG, GH, BJ...)"
                value={offerForm.sellerCountry}
                onChange={(e) => setOfferForm({ ...offerForm, sellerCountry: e.target.value })}
                style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              />
            </div>
            <button
              type="submit"
              style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#059669', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
            >
              Publier mon offre sur la Marketplace
            </button>
          </form>

          {customOffers.length > 0 && (
            <div style={{ fontSize: 12, color: '#475569' }}>
              <strong>Mes offres publiées ({customOffers.length}) :</strong>{' '}
              {customOffers.slice(0, 4).map((o) => `${o.sellerName} (${o.priceXof > 0 ? `${o.priceXof.toLocaleString('fr-FR')} FCFA` : 'Sur devis'})`).join(' · ')}
            </div>
          )}
        </div>
      )}

      {activeTab === 'roles' && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 10 }}>
          <div>
            <h4 style={{ margin: 0, fontSize: 15, color: '#0f172a' }}>Un seul compte, plusieurs activités</h4>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              Activez uniquement les rôles dont votre entreprise a besoin : votre interface s’adapte automatiquement.
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
            {Object.entries(ORG_CAPABILITY_LABELS).map(([cap, meta]) => {
              const active = capabilities.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => toggleCapability(cap)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 11px',
                    borderRadius: 11,
                    border: '1px solid ' + (active ? '#4f46e5' : '#e2e8f0'),
                    background: active ? '#eef2ff' : '#fff',
                    color: active ? '#312e81' : '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {active ? '✓ ' : '+ '}{meta.icon} {meta.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
