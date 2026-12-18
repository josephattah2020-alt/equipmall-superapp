import React, { useEffect, useMemo, useState } from 'react';
import { estimateCrossBorderOrder, TRADE_COUNTRIES } from '../../services/crossBorderEngine.ts';
import { loadLifecycleRequests, saveLifecycleRequest } from '../../services/ecosystemRegistry.ts';

const LIFECYCLE_STEPS = [
  { key: 'financing', icon: '🏦', title: 'Financement & Crédit', desc: 'Crédit équipement via banques & EMF partenaires agréés.' },
  { key: 'leasing', icon: '🔑', title: 'Leasing / Crédit-bail', desc: 'Location longue durée ou LOA pour engins & machines.' },
  { key: 'insurance', icon: '🛡️', title: 'Assurance & Garanties', desc: 'Assurance transport, bris de machine & extension via assureurs agréés.' },
  { key: 'logistics', icon: '🚚', title: 'Fret & Transit', desc: 'Transport transfrontalier, groupage Chine/Turquie, dédouanement.' },
  { key: 'installation', icon: '🛠️', title: 'Installation & Formation', desc: 'Mise en service sur site par techniciens qualifiés.' },
  { key: 'maintenance', icon: '🔧', title: 'Maintenance & SAV', desc: 'Entretien périodique, pièces d’origine et dépannage.' },
  { key: 'trade_in', icon: '♻️', title: 'Reprise & Seconde vie', desc: 'Revente, reconditionnement ou renouvellement de parc.' },
];

/**
 * EQUIPMALL V8.2 — Commerce Transfrontalier Transparent & Cycle de Vie Équipement
 */
export default function CrossBorderAndLifecyclePanel({
  initialEquipment = null,
  product = null,
  offer = null,
  defaultDestination = 'TG',
  defaultCountry = null,
  onNotify,
}) {
  const resolvedEquip = initialEquipment || (product ? {
    name: product.name,
    priceXof: offer?.priceXof || product?.offers?.[0]?.priceXof || 3000000,
    sellerCountry: offer?.sellerCountry || product?.offers?.[0]?.sellerCountry || 'CN',
  } : null);
  const resolvedDest = defaultCountry || resolvedDest;
  const [originCountry, setOriginCountry] = useState(resolvedEquip?.sellerCountry || 'CN');
  const [destinationCountry, setDestinationCountry] = useState(resolvedDest);
  const [machinePriceXof, setMachinePriceXof] = useState(resolvedEquip?.priceXof || 3000000);
  const [incoterm, setIncoterm] = useState('CIF');
  const [includeInsurance, setIncludeInsurance] = useState(true);

  const [selectedService, setSelectedService] = useState('financing');
  const [requesterName, setRequesterName] = useState('');
  const [requesterContact, setRequesterContact] = useState('');
  const [equipmentSummary, setEquipmentSummary] = useState(resolvedEquip?.name || '');
  useEffect(() => {
    if (resolvedEquip?.name) setEquipmentSummary(resolvedEquip.name);
    if (resolvedEquip?.priceXof > 0) setMachinePriceXof(resolvedEquip.priceXof);
    if (resolvedEquip?.sellerCountry) setOriginCountry(resolvedEquip.sellerCountry);
  }, [resolvedEquip?.name, resolvedEquip?.priceXof, resolvedEquip?.sellerCountry]);

  useEffect(() => {
    if (resolvedDest) setDestinationCountry(resolvedDest);
  }, [resolvedDest]);

  const [savedList, setSavedList] = useState(() => loadLifecycleRequests());
  const [notice, setNotice] = useState('');

  const estimate = useMemo(
    () =>
      estimateCrossBorderOrder({
        originCountry,
        destinationCountry,
        machinePriceXof: Number(machinePriceXof) || 0,
        incoterm,
        includeInsurance,
        isIndustrialEquipment: true,
      }),
    [originCountry, destinationCountry, machinePriceXof, incoterm, includeInsurance]
  );

  const handleLifecycleSubmit = (e) => {
    e.preventDefault();
    if (!requesterName.trim() || !requesterContact.trim() || !equipmentSummary.trim()) return;
    saveLifecycleRequest({
      serviceType: selectedService,
      requesterName: requesterName.trim(),
      requesterContact: requesterContact.trim(),
      countryCode: destinationCountry,
      equipmentSummary: equipmentSummary.trim(),
      estimatedValueXof: Number(machinePriceXof) || 0,
      partnerDisclaimerAccepted: true,
      notes: `${originCountry} → ${destinationCountry} (${incoterm})`,
    });
    setSavedList(loadLifecycleRequests());
    onNotify?.('Demande de service cycle de vie enregistrée.');
    setNotice('Demande enregistrée et orientée vers nos partenaires agréés.');
    setEquipmentSummary('');
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Bloc 1 : Calculateur Transfrontalier Transparent */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'grid', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>🌍 Calculateur Transfrontalier (Coût rendu transparent)</h3>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Calcule tous les frais avant commande : prix machine, fret, transit, douane, TVA et assurance.
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Pays vendeur
            <select value={originCountry} onChange={(e) => setOriginCountry(e.target.value)} style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1' }}>
              {TRADE_COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Pays acheteur
            <select value={destinationCountry} onChange={(e) => setDestinationCountry(e.target.value)} style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1' }}>
              {TRADE_COUNTRIES.filter((c) => c.zone !== 'INTL').map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
            </select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Prix équipement (FCFA)
            <input
              type="number"
              min={0}
              step={50000}
              value={machinePriceXof}
              onChange={(e) => setMachinePriceXof(e.target.value)}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1' }}
            />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 600 }}>
            Incoterm
            <select value={incoterm} onChange={(e) => setIncoterm(e.target.value)} style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1' }}>
              {['EXW', 'FOB', 'CIF', 'DAP', 'DDP'].map((inc) => <option key={inc} value={inc}>{inc}</option>)}
            </select>
          </label>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#334155', fontWeight: 600 }}>
          <input type="checkbox" checked={includeInsurance} onChange={(e) => setIncludeInsurance(e.target.checked)} />
          Inclure l’assurance transport (recommandé pour le fret transfrontalier)
        </label>

        {/* Décomposition transparente */}
        <div style={{ background: '#f8fafc', borderRadius: 12, padding: 12, display: 'grid', gap: 6, fontSize: 13 }}>
          <div style={{ fontWeight: 800, color: '#3730a3', marginBottom: 4 }}>
            {estimate.corridorLabel} · Délai estimé : {estimate.estimatedDaysMin} à {estimate.estimatedDaysMax} jours
          </div>
          {[
            ['Prix de l’équipement (vendeur)', estimate.machinePriceXof],
            ['Transport / Fret estimé', estimate.freightXof],
            ['Transit & formalités', estimate.transitXof],
            [`Droits de douane indicatifs (${estimate.dutyRatePct}%)`, estimate.customsDutyXof],
            [`TVA locale estimée (${estimate.vatRatePct}%)`, estimate.vatXof],
            ['Assurance transport', estimate.insuranceXof],
          ].map(([lbl, val]) => (
            <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
              <span>{lbl}</span>
              <strong>{Number(val).toLocaleString('fr-FR')} FCFA</strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: 8, marginTop: 4, fontSize: 15, color: '#0f172a' }}>
            <strong>Total estimé rendu ({incoterm})</strong>
            <strong style={{ color: '#4f46e5' }}>{estimate.totalLandedXof.toLocaleString('fr-FR')} FCFA</strong>
          </div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{estimate.regulatoryNote}</div>
        </div>
      </div>

      {/* Bloc 2 : Cycle de vie complet d'un équipement */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'grid', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>🔄 Cycle de vie complet de votre équipement</h3>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Pour le financement et l’assurance, EQUIPMALL agit en mise en relation avec des partenaires bancaires et assureurs agréés.
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
          {LIFECYCLE_STEPS.map((st) => {
            const active = selectedService === st.key;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setSelectedService(st.key)}
                style={{
                  textAlign: 'left',
                  padding: 10,
                  borderRadius: 12,
                  border: '1px solid ' + (active ? '#4f46e5' : '#e2e8f0'),
                  background: active ? '#eef2ff' : '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{st.icon} {st.title}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>{st.desc}</div>
              </button>
            );
          })}
        </div>

        {notice && (
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 600 }}>
            ✓ {notice}
          </div>
        )}

        <form onSubmit={handleLifecycleSubmit} style={{ display: 'grid', gap: 8 }}>
          <input
            type="text"
            placeholder="Équipement concerné (ex: Groupe électrogène 25 kVA ou Bétonnière 510L)"
            value={equipmentSummary}
            onChange={(e) => setEquipmentSummary(e.target.value)}
            style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            required
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
            <input
              type="text"
              placeholder="Votre nom / entreprise"
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              required
            />
            <input
              type="text"
              placeholder="Téléphone WhatsApp ou Email"
              value={requesterContact}
              onChange={(e) => setRequesterContact(e.target.value)}
              style={{ padding: 9, borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
              required
            />
          </div>
          <button
            type="submit"
            style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#4f46e5', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            Demander un accompagnement ({LIFECYCLE_STEPS.find((s) => s.key === selectedService)?.title})
          </button>
        </form>

        {savedList.length > 0 && (
          <div style={{ fontSize: 12, color: '#475569' }}>
            <strong>Mes demandes récentes ({savedList.length}) :</strong>{' '}
            {savedList.slice(0, 3).map((x) => `${x.equipmentSummary} (${x.serviceType})`).join(' · ')}
          </div>
        )}
      </div>
    </div>
  );
}
