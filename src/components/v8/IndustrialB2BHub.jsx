import React, { useEffect, useMemo, useState } from 'react';
import {
  INDUSTRIAL_EVENT,
  SHIPMENT_STAGES,
  addIndustrialShipment,
  calculateIndustrialLandedCost,
  createIndustrialRfq,
  createOhadaDocument,
  createSavTicket,
  loadIndustrialRfqs,
  loadIndustrialShipments,
  loadOhadaDocuments,
  loadSavTickets,
  openPrintableOhadaDocument,
} from '../../services/industrialCloudEngine';

const fmt = (n) => `${Math.round(Number(n || 0)).toLocaleString('fr-FR')} FCFA`;

const cardStyle = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 16,
  boxShadow: '0 2px 10px rgba(19,13,46,0.04)',
};

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  fontSize: 13,
  background: '#fff',
  color: '#0f172a',
};

const labelStyle = {
  display: 'block',
  fontSize: 11.5,
  fontWeight: 800,
  color: '#334155',
  marginBottom: 4,
};

export default function IndustrialB2BHub({ onBack }) {
  const [subTab, setSubTab] = useState('transit');
  const [docs, setDocs] = useState(() => loadOhadaDocuments());
  const [shipments, setShipments] = useState(() => loadIndustrialShipments());
  const [tickets, setTickets] = useState(() => loadSavTickets());
  const [rfqs, setRfqs] = useState(() => loadIndustrialRfqs());
  const [toast, setToast] = useState('');

  // 1. Calculateur CIF / DDP
  const [fobXof, setFobXof] = useState(18500000);
  const [origin, setOrigin] = useState('china');
  const [corridor, setCorridor] = useState('lome_tg');
  const [container, setContainer] = useState('20ft');
  const [tariffClass, setTariffClass] = useState('equipment_5');

  const landed = useMemo(
    () => calculateIndustrialLandedCost({ fobXof, origin, corridor, container, tariffClass }),
    [fobXof, origin, corridor, container, tariffClass]
  );

  // Nouveau BL
  const [newBl, setNewBl] = useState({ blNumber: '', equipment: '', clientName: '', corridor: 'Port Autonome de Lomé — Togo', etaDate: '' });

  // 2. Documents OHADA
  const [docForm, setDocForm] = useState({
    docType: 'PROFORMA',
    clientName: '',
    clientCompany: '',
    clientPhone: '',
    clientCountry: 'Togo',
    itemTitle: '',
    quantity: 1,
    unitPriceXof: 4500000,
    applyVat: true,
    incoterm: 'DDP Lomé / Sur site',
    mtcnRef: '',
  });

  // 3. SAV
  const [savForm, setSavForm] = useState({
    machineTitle: '',
    serialNumber: '',
    clientName: '',
    phone: '',
    city: 'Lomé',
    issue: '',
    urgency: 'URGENTE',
  });

  // 4. RFQ Industriel
  const [rfqForm, setRfqForm] = useState({
    title: '',
    category: 'Machinerie & BTP',
    quantity: 1,
    targetBudgetXof: 15000000,
    incoterm: 'CIF Port de Lomé',
    country: 'Togo',
  });

  useEffect(() => {
    const refresh = () => {
      setDocs(loadOhadaDocuments());
      setShipments(loadIndustrialShipments());
      setTickets(loadSavTickets());
      setRfqs(loadIndustrialRfqs());
    };
    window.addEventListener(INDUSTRIAL_EVENT, refresh);
    return () => window.removeEventListener(INDUSTRIAL_EVENT, refresh);
  }, []);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleGenerateDoc = (e) => {
    e.preventDefault();
    if (!docForm.itemTitle.trim() || !docForm.clientName.trim()) {
      flash('Renseignez le nom du client et la désignation de l’équipement.');
      return;
    }
    const created = createOhadaDocument({
      ...docForm,
      quantity: Math.max(1, Number(docForm.quantity || 1)),
      unitPriceXof: Math.max(0, Number(docForm.unitPriceXof || 0)),
    });
    openPrintableOhadaDocument(created);
    flash(`Document ${created.docNumber} généré et ouvert pour impression PDF.`);
  };

  const handleAddShipment = (e) => {
    e.preventDefault();
    if (!newBl.blNumber.trim() || !newBl.equipment.trim()) {
      flash('Renseignez le numéro BL/Conteneur et l’équipement.');
      return;
    }
    addIndustrialShipment({
      blNumber: newBl.blNumber.trim().toUpperCase(),
      equipment: newBl.equipment.trim(),
      clientName: newBl.clientName.trim() || 'Client Industriel',
      corridor: newBl.corridor,
      stageIndex: 0,
      etaDate: newBl.etaDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    });
    setNewBl({ blNumber: '', equipment: '', clientName: '', corridor: 'Port Autonome de Lomé — Togo', etaDate: '' });
    flash('Expédition conteneur / BL ajoutée au suivi temps réel.');
  };

  const handleCreateSav = (e) => {
    e.preventDefault();
    if (!savForm.machineTitle.trim() || !savForm.issue.trim()) {
      flash('Décrivez la machine et la panne constatée.');
      return;
    }
    const t = createSavTicket(savForm);
    setSavForm({ machineTitle: '', serialNumber: '', clientName: '', phone: '', city: 'Lomé', issue: '', urgency: 'URGENTE' });
    flash(`Ticket SAV ${t.ticketRef} ouvert — Pôle SAV EQUIPMALL notifié.`);
  };

  const handleCreateRfq = (e) => {
    e.preventDefault();
    if (!rfqForm.title.trim()) {
      flash('Précisez l’équipement recherché pour l’appel d’offres.');
      return;
    }
    const r = createIndustrialRfq({
      ...rfqForm,
      quantity: Math.max(1, Number(rfqForm.quantity || 1)),
      targetBudgetXof: Math.max(500000, Number(rfqForm.targetBudgetXof || 5000000)),
    });
    setRfqForm({ title: '', category: 'Machinerie & BTP', quantity: 1, targetBudgetXof: 15000000, incoterm: 'CIF Port de Lomé', country: 'Togo' });
    flash(`Appel d’offres ${r.rfqRef} créé avec comparateur multi-fournisseurs.`);
  };

  return (
    <div style={{ display: 'grid', gap: 14, paddingBottom: 28 }}>
      {/* En-tête officiel Suite Industrielle */}
      <div
        style={{
          background: 'linear-gradient(135deg, #130D2E 0%, #3B0764 55%, #5B21B6 100%)',
          color: '#fff',
          borderRadius: 18,
          padding: 18,
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fdba74', letterSpacing: 0.7, textTransform: 'uppercase' }}>
              EQUIPMALL V12.0 · ÉCOSYSTÈME INDUSTRIEL B2B
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 900 }}>
              🏭 Suite Industrielle : Transit CIF, OHADA, SAV & Leasing
            </h2>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.28)',
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              ← Accueil
            </button>
          )}
        </div>

        {/* Navigation interne 4 piliers */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            ['transit', '🚢 Transit & CIF/DDP'],
            ['ohada', `📄 Documents OHADA (${docs.length})`],
            ['sav', `🔧 SAV & Maintenance (${tickets.length})`],
            ['rfq', `📊 Appels d’Offres & Leasing (${rfqs.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              style={{
                padding: '9px 13px',
                borderRadius: 10,
                border: 'none',
                background: subTab === id ? '#EA580C' : 'rgba(255,255,255,0.14)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 12.5,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', color: '#065f46', padding: '10px 14px', borderRadius: 12, fontSize: 13, fontWeight: 800 }}>
          ✅ {toast}
        </div>
      )}

      {/* 1. TRANSIT, COÛT RENDU CIF/DDP & SUIVI BL */}
      {subTab === 'transit' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
              🧮 Estimateur Coût Rendu Industriel (FOB → CIF / DDP Port de Lomé & UEMOA)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10 }}>
              <div>
                <label style={labelStyle}>Valeur FOB Équipement (FCFA)</label>
                <input type="number" style={inputStyle} value={fobXof} onChange={(e) => setFobXof(Number(e.target.value))} />
              </div>
              <div>
                <label style={labelStyle}>Origine Usine / Port</label>
                <select style={inputStyle} value={origin} onChange={(e) => setOrigin(e.target.value)}>
                  <option value="china">Chine (Shanghai / Ningbo)</option>
                  <option value="europe">Europe (Anvers / Marseille)</option>
                  <option value="turkey">Turquie (Istanbul / Mersin)</option>
                  <option value="dubai">Dubaï (Jebel Ali)</option>
                  <option value="india">Inde (Nhava Sheva)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Corridor / Port de Destination</label>
                <select style={inputStyle} value={corridor} onChange={(e) => setCorridor(e.target.value)}>
                  <option value="lome_tg">Port Autonome de Lomé (Togo)</option>
                  <option value="ouaga_bf">Corridor Lomé → Ouagadougou (BF)</option>
                  <option value="bamako_ml">Corridor Lomé → Bamako (Mali)</option>
                  <option value="niamey_ne">Corridor Lomé → Niamey (Niger)</option>
                  <option value="cotonou_bj">Port de Cotonou (Bénin)</option>
                  <option value="abidjan_ci">Port d’Abidjan (Côte d’Ivoire)</option>
                  <option value="dakar_sn">Port de Dakar (Sénégal)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Mode / Conteneur</label>
                <select style={inputStyle} value={container} onChange={(e) => setContainer(e.target.value)}>
                  <option value="lcl">LCL Groupage Maritime</option>
                  <option value="20ft">Conteneur 20’ Dry</option>
                  <option value="40hc">Conteneur 40’ High Cube</option>
                  <option value="roro">Ro-Ro Engin Lourd / Camion</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Régime TEC CEDEAO</label>
                <select style={inputStyle} value={tariffClass} onChange={(e) => setTariffClass(e.target.value)}>
                  <option value="equipment_5">5 % — Biens d’équipement / Machines</option>
                  <option value="parts_10">10 % — Pièces détachées / Intrants</option>
                  <option value="finished_20">20 % — Produits finis / Véhicules</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: 14, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, display: 'grid', gap: 6, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Valeur FOB</span><strong>{fmt(landed.fobXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Fret Maritime + Assurance (0,8 %)</span><strong>{fmt(landed.seaFreightXof + landed.insuranceXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#5B21B6' }}><span><strong>Valeur CIF Port d’Arrivée</strong></span><strong>{fmt(landed.cifXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Droits TEC CEDEAO + RS/PCS UEMOA</span><strong>{fmt(landed.customsDutyXof + landed.rsPcsXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>TVA Douane (18 %)</span><strong>{fmt(landed.vatXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Manutention Portuaire + Transport Corridor</span><strong>{fmt(landed.portHandlingXof + landed.inlandCorridorXof)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #130D2E', paddingTop: 8, marginTop: 4, fontSize: 15, fontWeight: 900, color: '#EA580C' }}>
                <span>COÛT TOTAL RENDU ESTIMÉ (DDP)</span>
                <span>{fmt(landed.totalDdpXof)}</span>
              </div>
              <div style={{ fontSize: 11.5, color: '#475569' }}>
                ⏱️ Délai estimé porte-à-porte : <strong>{landed.estimatedDays}</strong> · {landed.corridorLabel}
              </div>
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
              📦 Suivi Expéditions Conteneur / Bill of Lading ({shipments.length})
            </h3>
            <form onSubmit={handleAddShipment} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 8, marginBottom: 14 }}>
              <input style={inputStyle} placeholder="N° BL / Conteneur (ex: MSCU-2026...)" value={newBl.blNumber} onChange={(e) => setNewBl({ ...newBl, blNumber: e.target.value })} />
              <input style={inputStyle} placeholder="Équipement transporté" value={newBl.equipment} onChange={(e) => setNewBl({ ...newBl, equipment: e.target.value })} />
              <input style={inputStyle} placeholder="Client / Entreprise" value={newBl.clientName} onChange={(e) => setNewBl({ ...newBl, clientName: e.target.value })} />
              <button type="submit" style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
                + Suivre ce BL
              </button>
            </form>
            <div style={{ display: 'grid', gap: 10 }}>
              {shipments.map((s) => {
                const pct = Math.round(((s.stageIndex + 1) / SHIPMENT_STAGES.length) * 100);
                return (
                  <div key={s.id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <strong style={{ color: '#130D2E', fontSize: 13.5 }}>{s.blNumber} — {s.equipment}</strong>
                      <span style={{ fontSize: 11.5, fontWeight: 800, color: '#EA580C' }}>ETA : {s.etaDate}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', margin: '4px 0 8px' }}>
                      {s.clientName} · {s.corridor}
                    </div>
                    <div style={{ height: 8, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#5B21B6,#EA580C)' }} />
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#5B21B6', marginTop: 6 }}>
                      Étape active ({pct} %) : {SHIPMENT_STAGES[s.stageIndex] || SHIPMENT_STAGES[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. DOCUMENTS OHADA PDF + QR */}
      {subTab === 'ohada' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={handleGenerateDoc} style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
              📄 Générateur Documents Commerciaux OHADA (PDF + QR Authentification)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
              <div>
                <label style={labelStyle}>Type de document</label>
                <select style={inputStyle} value={docForm.docType} onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })}>
                  <option value="PROFORMA">Facture Proforma OHADA</option>
                  <option value="PO">Bon de Commande Officiel (PO)</option>
                  <option value="ESCROW_RECEIPT">Attestation Séquestre MTCN</option>
                  <option value="DELIVERY_NOTE">Bon de Livraison Industriel (BL)</option>
                  <option value="LEASING_DOSSIER">Dossier Financement / Crédit-Bail PME</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Nom du contact client *</label>
                <input style={inputStyle} placeholder="Ex: M. Koffi Mensah" value={docForm.clientName} onChange={(e) => setDocForm({ ...docForm, clientName: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Entreprise / Organisation</label>
                <input style={inputStyle} placeholder="Ex: BTP Togo SARL" value={docForm.clientCompany} onChange={(e) => setDocForm({ ...docForm, clientCompany: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Téléphone / WhatsApp</label>
                <input style={inputStyle} placeholder="+228 ..." value={docForm.clientPhone} onChange={(e) => setDocForm({ ...docForm, clientPhone: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Désignation Équipement *</label>
                <input style={inputStyle} placeholder="Ex: Mini-pelle 3.5T + godets" value={docForm.itemTitle} onChange={(e) => setDocForm({ ...docForm, itemTitle: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Quantité</label>
                <input type="number" min="1" style={inputStyle} value={docForm.quantity} onChange={(e) => setDocForm({ ...docForm, quantity: Number(e.target.value) })} />
              </div>
              <div>
                <label style={labelStyle}>Prix unitaire HT (FCFA)</label>
                <input type="number" style={inputStyle} value={docForm.unitPriceXof} onChange={(e) => setDocForm({ ...docForm, unitPriceXof: Number(e.target.value) })} />
              </div>
              <div>
                <label style={labelStyle}>Incoterm / Livraison</label>
                <input style={inputStyle} value={docForm.incoterm} onChange={(e) => setDocForm({ ...docForm, incoterm: e.target.value })} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, fontWeight: 700 }}>
              <input type="checkbox" checked={docForm.applyVat} onChange={(e) => setDocForm({ ...docForm, applyVat: e.target.checked })} />
              Appliquer TVA OHADA 18 % (décocher si export exonéré)
            </label>
            <button type="submit" style={{ marginTop: 12, padding: '11px 18px', borderRadius: 10, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 900, fontSize: 13.5, cursor: 'pointer' }}>
              🖨️ Générer & Ouvrir le Document PDF Officiel
            </button>
          </form>

          {docs.length > 0 && (
            <div style={cardStyle}>
              <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 900, color: '#130D2E' }}>
                Historique des documents émis ({docs.length})
              </h4>
              <div style={{ display: 'grid', gap: 8 }}>
                {docs.slice(0, 10).map((d) => (
                  <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 12.5 }}>
                      <strong>{d.docNumber}</strong> · {d.itemTitle} ({d.clientCompany || d.clientName}) — <strong>{fmt(d.totalXof)}</strong>
                    </div>
                    <button type="button" onClick={() => openPrintableOhadaDocument(d)} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                      PDF / Imprimer
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SAV & MAINTENANCE INDUSTRIELLE */}
      {subTab === 'sav' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={handleCreateSav} style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
              🔧 Ouvrir un Ticket SAV / Maintenance Techniciens Certifiés
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
              <div>
                <label style={labelStyle}>Machine / Équipement *</label>
                <input style={inputStyle} placeholder="Ex: Groupe 100 kVA Perkins" value={savForm.machineTitle} onChange={(e) => setSavForm({ ...savForm, machineTitle: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>N° de Série / Châssis</label>
                <input style={inputStyle} placeholder="Optionnel" value={savForm.serialNumber} onChange={(e) => setSavForm({ ...savForm, serialNumber: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Client / Site</label>
                <input style={inputStyle} placeholder="Nom & Société" value={savForm.clientName} onChange={(e) => setSavForm({ ...savForm, clientName: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Téléphone / WhatsApp</label>
                <input style={inputStyle} placeholder="+228 / +223 ..." value={savForm.phone} onChange={(e) => setSavForm({ ...savForm, phone: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Ville d’intervention</label>
                <input style={inputStyle} value={savForm.city} onChange={(e) => setSavForm({ ...savForm, city: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Urgence</label>
                <select style={inputStyle} value={savForm.urgency} onChange={(e) => setSavForm({ ...savForm, urgency: e.target.value })}>
                  <option value="NORMALE">Normale (Maintenance préventive)</option>
                  <option value="URGENTE">Urgente (Intervention 24-48h)</option>
                  <option value="ARRÊT_USINE">Critique — Arrêt de production</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <label style={labelStyle}>Description de la panne / pièces nécessaires *</label>
              <textarea rows={2} style={inputStyle} placeholder="Décrivez les symptômes ou la référence pièce..." value={savForm.issue} onChange={(e) => setSavForm({ ...savForm, issue: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="submit" style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
                + Enregistrer Ticket SAV
              </button>
              <a
                href="https://wa.me/22898675920?text=Bonjour%20P%C3%B4le%20SAV%20EQUIPMALL%2C%20j%27ai%20besoin%20d%27une%20intervention%20technique."
                target="_blank"
                rel="noreferrer"
                style={{ padding: '10px 14px', borderRadius: 10, background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 12.5, textDecoration: 'none' }}
              >
                💬 WhatsApp SAV Togo (+228 98 67 59 20)
              </a>
              <a
                href="https://wa.me/22370077581?text=Bonjour%20Relais%20Mali%20EQUIPMALL%2C%20besoin%20SAV%20technique."
                target="_blank"
                rel="noreferrer"
                style={{ padding: '10px 14px', borderRadius: 10, background: '#0f766e', color: '#fff', fontWeight: 800, fontSize: 12.5, textDecoration: 'none' }}
              >
                💬 Relais Mali (+223 70 07 75 81)
              </a>
            </div>
          </form>

          {tickets.length > 0 && (
            <div style={cardStyle}>
              <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 900 }}>Tickets SAV actifs ({tickets.length})</h4>
              <div style={{ display: 'grid', gap: 8 }}>
                {tickets.map((t) => (
                  <div key={t.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <strong>{t.ticketRef} · {t.machineTitle}</strong>
                      <span style={{ fontWeight: 800, color: t.status === 'RÉSOLU' ? '#16a34a' : '#EA580C' }}>{t.status} ({t.urgency})</span>
                    </div>
                    <div style={{ color: '#475569', marginTop: 4 }}>{t.issue} — {t.city} · Technicien : {t.technician}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. APPELS D'OFFRES MULTI-FOURNISSEURS & LEASING PME */}
      {subTab === 'rfq' && (
        <div style={{ display: 'grid', gap: 14 }}>
          <form onSubmit={handleCreateRfq} style={cardStyle}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
              📊 Lancer un Appel d’Offres Multi-Fournisseurs (RFQ Industriel)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
              <div>
                <label style={labelStyle}>Équipement / Lot recherché *</label>
                <input style={inputStyle} placeholder="Ex: Centrale à béton 60m3/h" value={rfqForm.title} onChange={(e) => setRfqForm({ ...rfqForm, title: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Budget cible (FCFA)</label>
                <input type="number" style={inputStyle} value={rfqForm.targetBudgetXof} onChange={(e) => setRfqForm({ ...rfqForm, targetBudgetXof: Number(e.target.value) })} />
              </div>
              <div>
                <label style={labelStyle}>Quantité</label>
                <input type="number" min="1" style={inputStyle} value={rfqForm.quantity} onChange={(e) => setRfqForm({ ...rfqForm, quantity: Number(e.target.value) })} />
              </div>
              <div>
                <label style={labelStyle}>Incoterm souhaité</label>
                <select style={inputStyle} value={rfqForm.incoterm} onChange={(e) => setRfqForm({ ...rfqForm, incoterm: e.target.value })}>
                  <option value="DDP Sur Site">DDP — Livré dédouané sur site</option>
                  <option value="CIF Port de Lomé">CIF — Port Autonome de Lomé</option>
                  <option value="FOB Port d’embarquement">FOB — Port d’origine</option>
                </select>
              </div>
            </div>
            <button type="submit" style={{ marginTop: 12, padding: '10px 16px', borderRadius: 10, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
              🚀 Diffuser l’Appel d’Offres & Comparer
            </button>
          </form>

          {rfqs.map((r) => (
            <div key={r.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: 14.5, color: '#130D2E' }}>{r.rfqRef} — {r.title}</strong>
                  <div style={{ fontSize: 12, color: '#475569' }}>Qté : {r.quantity} · Budget : {fmt(r.targetBudgetXof)} · {r.incoterm}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const doc = createOhadaDocument({
                      docType: 'LEASING_DOSSIER',
                      clientName: 'Demandeur PME EQUIPMALL',
                      clientCompany: 'Entreprise B2B UEMOA',
                      clientPhone: '+228 92 36 67 89',
                      clientCountry: r.country,
                      itemTitle: `${r.title} (Réf ${r.rfqRef})`,
                      quantity: r.quantity,
                      unitPriceXof: Math.round((r.bids[0]?.priceXof || r.targetBudgetXof) / Math.max(1, r.quantity)),
                      applyVat: true,
                      incoterm: r.incoterm,
                    });
                    openPrintableOhadaDocument(doc);
                  }}
                  style={{ padding: '8px 12px', borderRadius: 9, border: 'none', background: '#130D2E', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
                >
                  🏦 Dossier Crédit-Bail PME (PDF)
                </button>
              </div>
              <div style={{ overflowX: 'auto', marginTop: 10 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                      <th style={{ padding: 8 }}>Fournisseur</th>
                      <th style={{ padding: 8 }}>Origine</th>
                      <th style={{ padding: 8 }}>Offre</th>
                      <th style={{ padding: 8 }}>Délai</th>
                      <th style={{ padding: 8 }}>Garantie</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.bids.map((b, idx) => (
                      <tr key={idx} style={{ borderTop: '1px solid #e2e8f0' }}>
                        <td style={{ padding: 8, fontWeight: 800 }}>{b.vendorName}</td>
                        <td style={{ padding: 8 }}>{b.origin}</td>
                        <td style={{ padding: 8, fontWeight: 900, color: '#5B21B6' }}>{fmt(b.priceXof)}</td>
                        <td style={{ padding: 8 }}>{b.leadTimeDays} j</td>
                        <td style={{ padding: 8 }}>{b.warrantyMonths} mois</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
