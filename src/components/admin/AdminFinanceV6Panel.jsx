import React, { useState } from 'react';

const EDGE_FUNCTIONS = [
  { name: 'fedapay-create-checkout', ver: 'v6', jwt: 'Requis', role: 'Création checkout FedaPay (paiements & échéances)', status: 'ACTIVE' },
  { name: 'fedapay-webhook', ver: 'v3', jwt: 'Signature HMAC', role: 'Vérification & rapprochement automatique FedaPay', status: 'ACTIVE' },
  { name: 'eqm-payout-destinations', ver: 'v2', jwt: 'Requis', role: 'Destinations bénéficiaires chiffrées & vérification KYC', status: 'ACTIVE' },
  { name: 'eqm-fedapay-payout', ver: 'v3', jwt: 'Requis', role: 'Exécution & réconciliation manuelle des retraits', status: 'ACTIVE' },
];

const DESTINATIONS_INIT = [
  { id: 'dst-1', holder: 'HORIZONXPERT / EQUIPMALL Togo', country: 'Togo (TG)', method: 'TMoney / Mixx by Yas', ref: '+228 92 36 67 89', status: 'verified' },
  { id: 'dst-2', holder: 'EQUIPEMENTAFRIQUE Mali', country: 'Mali (ML)', method: 'Orange Money Mali', ref: '+223 70 07 75 81', status: 'verified' },
  { id: 'dst-3', holder: 'Fournisseur Pilote Bénin', country: 'Bénin (BJ)', method: 'MTN Mobile Money Bénin', ref: '+229 97 XX XX XX', status: 'pending' },
];

const INSTALLMENTS_INIT = [
  { id: 'ech-101', buyer: 'Hôtel Pilote Lomé', item: 'Lot 4 Congélateurs Vitrés Roch', total: '1 100 000 FCFA', paid: '550 000 FCFA (2/4)', nextDue: '25/12/2026', status: 'En cours' },
  { id: 'ech-102', buyer: 'Boulangerie Kloto', item: 'Pétrin & Four Pro', total: '2 400 000 FCFA', paid: '2 400 000 FCFA (3/3)', nextDue: 'Soldé', status: 'Payé' },
];

export default function AdminFinanceV6Panel({ sec, addLog }) {
  const [destinations, setDestinations] = useState(DESTINATIONS_INIT);
  const [installments, setInstallments] = useState(INSTALLMENTS_INIT);

  if (sec !== 'finance_v6') return null;

  const setDestStatus = (id, status) => {
    setDestinations(destinations.map((d) => (d.id === id ? { ...d, status } : d)));
    addLog?.(`Destination payout ${id} → ${status}`);
  };

  return (
    <div>
      <div className="eqm-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>💳 Finance V6 — Wallet, Payouts FedaPay & Échéanciers</h3>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              Aligné sur `finance-v6.js` et les 4 Edge Functions actives sur `EQUIPMALL-CORE`.
            </div>
          </div>
          <span className="eqm-badge eqm-badge-indigo">4 Edge Functions ACTIVE</span>
        </div>

        <div className="eqm-kpi-grid">
          {[
            ['Solde disponible', '0 FCFA', '#047857'],
            ['En séquestre (Escrow)', '550 000 FCFA', '#b45309'],
            ['Destinations vérifiées', `${destinations.filter((d) => d.status === 'verified').length}/${destinations.length}`, '#4f46e5'],
            ['Échéanciers actifs', installments.filter((x) => x.status !== 'Payé').length, '#0f172a'],
          ].map(([k, v, c]) => (
            <div key={k} className="eqm-kpi">
              <div style={{ fontSize: 11, color: '#64748b' }}>{k}</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: c, marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>

        <h4 style={{ margin: '12px 0 8px', fontSize: 13 }}>⚡ Edge Functions Supabase déployées</h4>
        {EDGE_FUNCTIONS.map((fn) => (
          <div key={fn.name} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div>
              <code><b>{fn.name}</b></code> ({fn.ver}) · {fn.role}
            </div>
            <span className="eqm-badge eqm-badge-emerald">● {fn.status}</span>
          </div>
        ))}
      </div>

      <div className="eqm-card">
        <h3 style={{ margin: '0 0 8px' }}>🏦 Destinations Bénéficiaires vérifiées (UEMOA)</h3>
        {destinations.map((d) => (
          <div key={d.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>{d.holder}</div>
              <div style={{ color: '#64748b' }}>{d.country} · {d.method} · {d.ref}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className={`eqm-badge ${d.status === 'verified' ? 'eqm-badge-emerald' : d.status === 'pending' ? 'eqm-badge-amber' : 'eqm-badge-rose'}`}>
                {d.status === 'verified' ? 'Vérifiée' : d.status === 'pending' ? 'En attente' : 'Suspendue'}
              </span>
              <button type="button" className="eqm-btn" onClick={() => setDestStatus(d.id, 'verified')}>✓ Vérifier</button>
              <button type="button" className="eqm-btn eqm-btn-danger" onClick={() => setDestStatus(d.id, 'suspended')}>Suspendre</button>
            </div>
          </div>
        ))}
      </div>

      <div className="eqm-card">
        <h3 style={{ margin: '0 0 8px' }}>📅 Livre des Échéanciers & Remboursements partiels</h3>
        {installments.map((it) => (
          <div key={it.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div>
              <b>{it.buyer}</b> — {it.item}
              <div style={{ color: '#64748b', marginTop: 2 }}>Total : {it.total} · Payé : <b>{it.paid}</b> · Échéance : {it.nextDue}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className={`eqm-badge ${it.status === 'Payé' ? 'eqm-badge-emerald' : 'eqm-badge-amber'}`}>{it.status}</span>
              {it.status !== 'Payé' && (
                <button
                  type="button"
                  className="eqm-btn eqm-btn-primary"
                  onClick={() => {
                    setInstallments(installments.map((x) => (x.id === it.id ? { ...x, status: 'Payé', nextDue: 'Soldé' } : x)));
                    addLog?.(`Échéancier ${it.id} marqué soldé`);
                  }}
                >
                  Marquer soldé
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
