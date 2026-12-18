import React, { useState } from 'react';
import {
  SUBSCRIPTION_PLANS,
  FEATURE_LABELS,
  activateSubscriptionPlan,
  getPlanSpec,
  loadActiveSubscription,
  loadSubscriptionInvoices,
  printSubscriptionInvoice,
} from '../../services/subscriptionBillingEngine';

export function SubscriptionGateModal({ featureKey, onClose, onOpenBilling }) {
  if (!featureKey) return null;
  const info = FEATURE_LABELS[featureKey] || {
    title: 'Fonctionnalité Professionnelle Verrouillée',
    desc: 'Souscrivez à un abonnement EQUIPMALL Pro pour débloquer cette fonctionnalité avancée.',
    minPlan: 'business_gold',
  };
  const reqPlan = getPlanSpec(info.minPlan);
  const current = getPlanSpec(loadActiveSubscription().planId);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1400,
        background: 'rgba(15, 23, 42, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 460,
          background: '#fff',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.38)',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #130D2E 0%, #5B21B6 65%, #EA580C 100%)',
            color: '#fff',
            padding: '18px 20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 900, background: 'rgba(255,255,255,0.18)', padding: '4px 10px', borderRadius: 999 }}>
              🔒 ACCÈS RÉSERVÉ · {reqPlan.name.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={onClose}
              style={{ border: 'none', background: 'transparent', color: '#fff', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
          <h3 style={{ margin: '10px 0 4px', fontSize: 18, fontWeight: 900, lineHeight: 1.25 }}>{info.title}</h3>
          <p style={{ margin: 0, fontSize: 12.5, opacity: 0.92, lineHeight: 1.45 }}>{info.desc}</p>
        </div>

        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, fontSize: 12, color: '#334155' }}>
            <div><strong>Votre formule actuelle :</strong> {current.name} ({current.badge})</div>
            <div style={{ marginTop: 4 }}>
              <strong>Formule requise :</strong>{' '}
              <span style={{ color: reqPlan.accentColor, fontWeight: 900 }}>
                {reqPlan.name} — {reqPlan.monthlyXof.toLocaleString('fr-FR')} FCFA / mois
              </span>
            </div>
          </div>

          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#0f172a', lineHeight: 1.65 }}>
            {reqPlan.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', color: '#334155', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}
            >
              Plus tard
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenBilling) onOpenBilling(reqPlan.id);
              }}
              style={{ padding: '10px 12px', borderRadius: 10, border: 'none', background: reqPlan.accentColor, color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}
            >
              👑 Passer à {reqPlan.name} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionBillingHub({ onNotify, initialPlanId = null }) {
  const [sub, setSub] = useState(() => loadActiveSubscription());
  const [invoices, setInvoices] = useState(() => loadSubscriptionInvoices());
  const [billingCycle, setBillingCycle] = useState(sub.billingCycle || 'monthly');
  const [checkoutPlan, setCheckoutPlan] = useState(() => (initialPlanId ? getPlanSpec(initialPlanId) : null));
  const [paymentMethod, setPaymentMethod] = useState('TMoney / Mixx by Yas');
  const [companyName, setCompanyName] = useState(sub.companyName || '');
  const [nif, setNif] = useState(sub.nif || '');

  const activeSpec = getPlanSpec(sub.planId);

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    const res = activateSubscriptionPlan({
      planId: checkoutPlan.id,
      billingCycle,
      paymentMethod,
      companyName: companyName.trim() || 'Compte Professionnel EQUIPMALL',
      nif: nif.trim() || 'Non renseigné',
    });
    setSub(res.subscription);
    setInvoices(loadSubscriptionInvoices());
    setCheckoutPlan(null);
    if (onNotify) {
      onNotify(`Abonnement ${checkoutPlan.name} activé ! Toutes vos fonctionnalités et boosts SEO/Recherche sont débloqués.`);
    }
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '12px 14px 120px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* En-tête Statut Abonnement Actif */}
      <div
        style={{
          background: 'linear-gradient(135deg, #130D2E 0%, #3B0764 55%, #5B21B6 100%)',
          color: '#fff',
          borderRadius: 18,
          padding: '18px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 0.6, color: '#fdba74', textTransform: 'uppercase' }}>
            EQUIPMALL PRO & FACTURATION SAAS · CONTRÔLE AUTOMATIQUE D’ACCÈS
          </div>
          <h2 style={{ margin: '6px 0 4px', fontSize: 21, fontWeight: 900 }}>
            Formule active : {activeSpec.name} ({activeSpec.badge})
          </h2>
          <div style={{ fontSize: 12.5, opacity: 0.9 }}>
            Boost Recherche : <strong>×{activeSpec.searchBoostMultiplier}</strong> · SEO : <strong>{activeSpec.seoIndexPriority}</strong> · Réseaux Sociaux :{' '}
            <strong>{activeSpec.socialDiffusionLabel}</strong>
          </div>
        </div>

        {/* Sélecteur Mensuel / Annuel */}
        <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.14)', borderRadius: 999, padding: 4, gap: 4 }}>
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            style={{
              padding: '7px 14px',
              borderRadius: 999,
              border: 'none',
              background: billingCycle === 'monthly' ? '#fff' : 'transparent',
              color: billingCycle === 'monthly' ? '#130D2E' : '#fff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            Mensuel
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            style={{
              padding: '7px 14px',
              borderRadius: 999,
              border: 'none',
              background: billingCycle === 'annual' ? '#F97316' : 'transparent',
              color: '#fff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            Annuel (-17 %)
          </button>
        </div>
      </div>

      {/* Grille des 4 Plans */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = sub.planId === plan.id;
          const price = billingCycle === 'annual' ? plan.annualXof : plan.monthlyXof;
          return (
            <div
              key={plan.id}
              style={{
                background: '#fff',
                borderRadius: 16,
                border: plan.recommended ? `2px solid ${plan.accentColor}` : '1px solid #e2e8f0',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: plan.recommended ? '0 14px 34px rgba(234,88,12,0.14)' : '0 4px 12px rgba(15,23,42,0.04)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 900, color: '#fff', background: plan.accentColor, padding: '3px 9px', borderRadius: 999 }}>
                    {plan.badge}
                  </span>
                  {isCurrent && (
                    <span style={{ fontSize: 10.5, fontWeight: 900, color: '#166534', background: '#dcfce7', padding: '3px 8px', borderRadius: 999 }}>
                      ✓ ACTIF
                    </span>
                  )}
                </div>

                <h3 style={{ margin: '10px 0 4px', fontSize: 17, fontWeight: 900, color: '#0f172a' }}>{plan.name}</h3>
                <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>{plan.tagline}</p>

                <div style={{ margin: '12px 0', padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#0f172a' }}>
                    {price === 0 ? '0 FCFA' : `${price.toLocaleString('fr-FR')} FCFA`}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }}>
                    {price === 0 ? 'Gratuit à vie · Fonctions limitées' : billingCycle === 'annual' ? 'Facturé annuellement (2 mois offerts)' : 'Par mois · Résiliable à tout moment'}
                  </div>
                </div>

                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#1e293b', lineHeight: 1.65 }}>
                  {plan.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => {
                  if (plan.id === 'free') {
                    const res = activateSubscriptionPlan({ planId: 'free', billingCycle: 'monthly', paymentMethod: 'Gratuit' });
                    setSub(res.subscription);
                    if (onNotify) onNotify('Passage au plan Gratuit Découverte effectué.');
                  } else {
                    setCheckoutPlan(plan);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: isCurrent ? '#e2e8f0' : plan.accentColor,
                  color: isCurrent ? '#64748b' : '#fff',
                  fontWeight: 900,
                  fontSize: 12.5,
                  cursor: isCurrent ? 'default' : 'pointer',
                }}
              >
                {isCurrent ? 'Plan actuel' : plan.id === 'free' ? 'Revenir au Gratuit' : `Souscrire à ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Modale Paiement & Facturation Instantanée */}
      {checkoutPlan && (
        <div
          onClick={() => setCheckoutPlan(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 1450, background: 'rgba(15,23,42,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
        >
          <form
            onSubmit={handleConfirmPayment}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 18, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#0f172a' }}>
                Facturation — {checkoutPlan.name}
              </h3>
              <button type="button" onClick={() => setCheckoutPlan(null)} style={{ border: 'none', background: 'transparent', fontSize: 18, fontWeight: 900, cursor: 'pointer' }}>
                ✕
              </button>
            </div>

            <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 10, padding: 10, fontSize: 12.5, color: '#3b0764' }}>
              Montant à régler ({billingCycle === 'annual' ? 'Annuel -17%' : 'Mensuel'}) :{' '}
              <strong>{(billingCycle === 'annual' ? checkoutPlan.annualXof : checkoutPlan.monthlyXof).toLocaleString('fr-FR')} FCFA</strong>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, color: '#334155', marginBottom: 4 }}>Moyen de paiement</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              >
                <option value="TMoney / Mixx by Yas">TMoney / Mixx by Yas (Togo)</option>
                <option value="Moov Money / Flooz">Moov Money / Flooz</option>
                <option value="MTN MoMo / Orange Money / Wave">MTN MoMo / Orange Money / Wave (UEMOA)</option>
                <option value="Carte Bancaire Visa / Mastercard">Carte Bancaire Visa / Mastercard</option>
                <option value="Virement Bancaire / Bon de Commande B2B">Virement Bancaire / Bon de Commande B2B</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, color: '#334155', marginBottom: 4 }}>Raison sociale / Nom de facturation</label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex: Société Horizon Agro SARL"
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 800, color: '#334155', marginBottom: 4 }}>NIF / RCCM (optionnel pour facture OHADA)</label>
              <input
                value={nif}
                onChange={(e) => setNif(e.target.value)}
                placeholder="Ex: NIF 1002020014"
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              style={{ padding: '11px 14px', borderRadius: 10, border: 'none', background: checkoutPlan.accentColor, color: '#fff', fontWeight: 900, fontSize: 13.5, cursor: 'pointer', marginTop: 4 }}
            >
              ✓ Confirmer & Activer immédiatement
            </button>
          </form>
        </div>
      )}

      {/* Historique des Factures Certifiées */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 16 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15.5, fontWeight: 900, color: '#0f172a' }}>
          🧾 Historique des Factures d’Abonnement (OHADA)
        </h3>
        {invoices.length === 0 ? (
          <div style={{ fontSize: 12.5, color: '#64748b' }}>
            Aucune facture émise pour le moment. Souscrivez à un plan Starter Pro, Business Gold ou Enterprise pour générer automatiquement votre facture certifiée.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {invoices.map((inv) => (
              <div
                key={inv.invoiceNumber}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a' }}>
                    {inv.invoiceNumber} · {inv.planName} ({inv.billingCycle === 'annual' ? 'Annuel' : 'Mensuel'})
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>
                    {new Date(inv.issuedAt).toLocaleDateString('fr-FR')} · {inv.paymentMethod} · {inv.companyName}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong style={{ fontSize: 13.5, color: '#5b21b6' }}>{inv.amountXof.toLocaleString('fr-FR')} FCFA</strong>
                  <button
                    type="button"
                    onClick={() => printSubscriptionInvoice(inv)}
                    style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}
                  >
                    🖨️ Imprimer / PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
