import React, { useMemo, useState } from 'react';

const GRIDS = [
  { id: 'TG', label: '🇹🇬 Togo — CEET', kwhFcfa: 125, voltage: '220V / 380V (50Hz)', risk: 'Variations fréquentes — stabilisateur recommandé' },
  { id: 'ML', label: '🇲🇱 Mali — EDM-SA', kwhFcfa: 115, voltage: '220V / 380V (50Hz)', risk: 'Coupures saisonnières — onduleur/solaire utile' },
  { id: 'BJ', label: '🇧🇯 Bénin — SBEE', kwhFcfa: 125, voltage: '220V / 380V (50Hz)', risk: 'Stabilisateur automatique recommandé' },
  { id: 'CI', label: '🇨🇮 Côte d’Ivoire — CIE', kwhFcfa: 95, voltage: '220V / 380V (50Hz)', risk: 'Protection surtension recommandée' },
  { id: 'GH', label: '🇬🇭 Ghana — ECG', kwhFcfa: 110, voltage: '230V / 400V (50Hz)', risk: 'Stabilisateur recommandé pour moteurs' },
  { id: 'SN', label: '🇸🇳 Sénégal — SENELEC', kwhFcfa: 118, voltage: '230V / 400V (50Hz)', risk: 'Protection surtension recommandée' },
];

function inferMachineProfile(product) {
  const txt = `${product?.name || ''} ${product?.title || ''} ${product?.category || ''} ${product?.brand || ''}`.toLowerCase();
  if (/pétrin|petrin|four|boulanger|altuntop|bsh|moulin|broyeur|presse/.test(txt)) {
    return { watts: 3200, hours: 6, motorFactor: 2.2, phase: 'Triphasé 380V ou Mono renforcé', dailyRev: 45000, profileName: 'Machine de production / Agro-boulangerie' };
  }
  if (/congél|congel|frigo|réfrig|refrig|chambre froide|vitrine|scf|rfr/.test(txt)) {
    return { watts: 260, hours: 18, motorFactor: 2.0, phase: 'Monophasé 220V', dailyRev: 12000, profileName: 'Froid commercial / Conservation' };
  }
  if (/climat|split|ac |air cond/.test(txt)) {
    return { watts: 1450, hours: 8, motorFactor: 1.8, phase: 'Monophasé 220V', dailyRev: 15000, profileName: 'Climatisation professionnelle' };
  }
  if (/tv|télé|tele|smart|android|écran|ecran/.test(txt)) {
    return { watts: 120, hours: 8, motorFactor: 1.3, phase: 'Monophasé 220V', dailyRev: 6000, profileName: 'Affichage / Hôtellerie / Divertissement' };
  }
  if (/chauffe|geyser|micro|fer à|repasser|cuisin|blender|mixeur/.test(txt)) {
    return { watts: 1500, hours: 3, motorFactor: 1.4, phase: 'Monophasé 220V', dailyRev: 8500, profileName: 'Équipement thermique / Petit pro' };
  }
  return { watts: 900, hours: 6, motorFactor: 1.6, phase: 'Monophasé 220V', dailyRev: 18000, profileName: 'Équipement polyvalent' };
}

function resolveBasePriceFcfa(product) {
  const candidates = [
    product?.priceFcfa,
    product?.price_fcfa,
    product?.price,
    product?.minPrice,
    product?.offers?.[0]?.priceFcfa,
    product?.offers?.[0]?.price,
  ];
  for (const v of candidates) {
    const n = Number(String(v ?? '').replace(/[^\d.]/g, ''));
    if (Number.isFinite(n) && n >= 1000) return Math.round(n);
  }
  return 0;
}

function fmt(n) {
  return Math.round(Number(n) || 0).toLocaleString('fr-FR');
}

export default function EquipmentTwinAndBankablePanel({ product, buyerCountry = 'TG', onToast }) {
  const profile = useMemo(() => inferMachineProfile(product), [product]);
  const detectedPrice = useMemo(() => resolveBasePriceFcfa(product), [product]);

  const [mode, setMode] = useState('twin'); // 'twin' | 'bankable'
  const [gridId, setGridId] = useState(() => (GRIDS.some((g) => g.id === buyerCountry) ? buyerCountry : 'TG'));
  const [watts, setWatts] = useState(profile.watts);
  const [hoursDay, setHoursDay] = useState(profile.hours);
  const [daysMonth, setDaysMonth] = useState(26);
  const [dailyRevenue, setDailyRevenue] = useState(profile.dailyRev);
  const [customUnitPrice, setCustomUnitPrice] = useState(detectedPrice || 450000);

  // Bankable dossier state
  const [companyName, setCompanyName] = useState('');
  const [cityName, setCityName] = useState('Lomé, Togo');
  const [qty, setQty] = useState(1);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [months, setMonths] = useState(12);
  const [annualRate, setAnnualRate] = useState(12);
  const [institution, setInstitution] = useState('IMF / Banque partenaire (FUCEC, Orabank, Coris, Cofina)');

  const grid = GRIDS.find((g) => g.id === gridId) || GRIDS[0];
  const unitPrice = detectedPrice > 0 ? detectedPrice : Math.max(10000, Number(customUnitPrice) || 450000);

  const calc = useMemo(() => {
    const kwhMonth = (watts / 1000) * hoursDay * daysMonth;
    const elecCostMonth = kwhMonth * grid.kwhFcfa;
    const grossRevMonth = dailyRevenue * daysMonth;
    const maintenanceReserve = Math.round(unitPrice * 0.012); // 1.2%/mois préventif
    const netMarginMonth = grossRevMonth - elecCostMonth - maintenanceReserve;
    const totalEquipCost = unitPrice * Math.max(1, qty);
    const roiMonths = netMarginMonth > 0 ? totalEquipCost / netMarginMonth : null;

    // Stabilisateur & Solaire
    const stabiliserKva = Math.max(1, Math.ceil(((watts * profile.motorFactor) / 1000) * 2) / 2);
    const solarPanelsW = Math.ceil(((watts * hoursDay * 1.35) / 4.8) / 100) * 100;

    // Financement indicatif
    const downPayment = Math.round(totalEquipCost * (downPaymentPct / 100));
    const principal = Math.max(0, totalEquipCost - downPayment);
    const r = (annualRate / 100) / 12;
    const monthlyInstallment =
      principal === 0
        ? 0
        : r === 0
        ? principal / months
        : (principal * r) / (1 - Math.pow(1 + r, -months));
    const coverageRatio = monthlyInstallment > 0 && netMarginMonth > 0 ? netMarginMonth / monthlyInstallment : null;

    return {
      kwhMonth,
      elecCostMonth,
      grossRevMonth,
      maintenanceReserve,
      netMarginMonth,
      totalEquipCost,
      roiMonths,
      stabiliserKva,
      solarPanelsW,
      downPayment,
      principal,
      monthlyInstallment,
      coverageRatio,
    };
  }, [watts, hoursDay, daysMonth, grid.kwhFcfa, dailyRevenue, unitPrice, qty, profile.motorFactor, downPaymentPct, annualRate, months]);

  const productTitle = product?.name || product?.title || 'Équipement professionnel EQUIPMALL';
  const productBrand = product?.brand || 'EQUIPMALL Vérifié';

  const handleGenerateBankablePdf = () => {
    const refCode = `EQM-FIN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const verifyUrl = `${window.location.origin}/#verify/${refCode}`;
    const applicant = companyName.trim() || 'Entreprise / Porteur de projet (à compléter)';
    const priceNote = detectedPrice > 0 ? 'Prix catalogue EQUIPMALL' : 'Estimation indicative (produit sur devis)';

    const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Dossier Bancable EQUIPMALL - ${refCode}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 24px; line-height: 1.45; }
    .hdr { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #1e3a8a; padding-bottom:12px; margin-bottom:18px; }
    .brand { font-size:22px; font-weight:900; color:#1e3a8a; letter-spacing:0.5px; }
    .sub { font-size:11px; color:#475569; margin-top:4px; }
    .badge { background:#ffedd5; color:#9a3412; border:1px solid #fdba74; padding:4px 10px; border-radius:6px; font-size:11px; font-weight:700; display:inline-block; }
    h2 { font-size:14px; color:#1e3a8a; text-transform:uppercase; border-left:4px solid #f97316; padding-left:8px; margin:18px 0 8px; }
    table { width:100%; border-collapse:collapse; margin-top:6px; font-size:12px; }
    th, td { border:1px solid #cbd5e1; padding:8px; text-align:left; }
    th { background:#f1f5f9; font-weight:700; }
    .num { text-align:right; font-variant-numeric:tabular-nums; }
    .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
    .box { border:1px solid #cbd5e1; border-radius:8px; padding:12px; background:#f8fafc; font-size:12px; }
    .foot { margin-top:22px; font-size:10px; color:#64748b; border-top:1px solid #e2e8f0; padding-top:10px; }
    .qr { border:1px dashed #1e3a8a; padding:8px 12px; border-radius:8px; font-size:11px; background:#eff6ff; }
    @media print { .no-print { display:none; } body { margin:12px; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom:14px;text-align:right;">
    <button onclick="window.print()" style="background:#1e3a8a;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Imprimer / Enregistrer en PDF</button>
  </div>
  <div class="hdr">
    <div>
      <div class="brand">EQUIPMALL <span style="color:#f97316;">PRO</span></div>
      <div class="sub">HORIZONXPERT (Entreprise Individuelle) · RCCM TG-LFW-01-2025-A10-00914 · NIF 1002020014 · CNSS 198922</div>
      <div class="sub">Adidogomé Wessomé, Carrefour 4e Zone, Lomé, Togo · WhatsApp : +228 92 36 67 89 · horizonxpert1@gmail.com</div>
    </div>
    <div style="text-align:right;">
      <div class="badge">DOSSIER PRÉPARATOIRE BANCABLE</div>
      <div class="sub"><strong>Réf. Trust &amp; Trace :</strong> ${refCode}</div>
      <div class="sub"><strong>Date :</strong> ${new Date().toLocaleDateString('fr-FR')}</div>
    </div>
  </div>

  <div class="grid2">
    <div class="box">
      <strong>Demandeur / Porteur de projet :</strong><br/>
      ${applicant}<br/>
      Localisation : ${cityName}<br/>
      Établissement ciblé : ${institution}
    </div>
    <div class="qr">
      <strong>Empreinte Trust &amp; Trace EQUIPMALL</strong><br/>
      Identifiant vérifiable : <code>${refCode}</code><br/>
      URL de contrôle : ${verifyUrl}<br/>
      Statut : Proforma générée depuis le catalogue EQUIPMALL
    </div>
  </div>

  <h2>1. Facture Proforma d'Acquisition d'Équipement</h2>
  <table>
    <thead>
      <tr><th>Désignation</th><th>Marque</th><th class="num">Qté</th><th class="num">Prix unitaire (FCFA)</th><th class="num">Total (FCFA)</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>${productTitle}</strong><br/><span style="font-size:11px;color:#475569;">${priceNote}</span></td>
        <td>${productBrand}</td>
        <td class="num">${qty}</td>
        <td class="num">${fmt(unitPrice)}</td>
        <td class="num"><strong>${fmt(calc.totalEquipCost)}</strong></td>
      </tr>
    </tbody>
  </table>

  <h2>2. Dimensionnement Énergétique &amp; Rentabilité Prévisionnelle (${grid.label})</h2>
  <table>
    <tbody>
      <tr><th>Profil électrique estimé</th><td>${watts} W · ${profile.phase} · ${hoursDay} h/jour (${daysMonth} j/mois)</td></tr>
      <tr><th>Consommation &amp; coût électricité estimés</th><td>${Math.round(calc.kwhMonth)} kWh/mois · <strong>${fmt(calc.elecCostMonth)} FCFA/mois</strong> (base ${grid.kwhFcfa} FCFA/kWh)</td></tr>
      <tr><th>Protection recommandée</th><td>Stabilisateur automatique <strong>${calc.stabiliserKva} kVA</strong> (ou kit solaire hybride ~${calc.solarPanelsW} Wc)</td></tr>
      <tr><th>Recette mensuelle estimée (hypothèse porteur)</th><td>${fmt(calc.grossRevMonth)} FCFA/mois</td></tr>
      <tr><th>Marge nette mensuelle estimée (après énergie &amp; entretien)</th><td><strong>${fmt(calc.netMarginMonth)} FCFA/mois</strong></td></tr>
      <tr><th>Retour sur investissement (ROI) estimé</th><td><strong>${calc.roiMonths ? `${calc.roiMonths.toFixed(1)} mois` : 'À calibrer selon exploitation'}</strong></td></tr>
    </tbody>
  </table>

  <h2>3. Plan de Financement Indicatif</h2>
  <table>
    <tbody>
      <tr><th>Coût total de l'équipement</th><td class="num"><strong>${fmt(calc.totalEquipCost)} FCFA</strong></td></tr>
      <tr><th>Apport personnel (${downPaymentPct} %)</th><td class="num">${fmt(calc.downPayment)} FCFA</td></tr>
      <tr><th>Montant sollicité en financement</th><td class="num"><strong>${fmt(calc.principal)} FCFA</strong></td></tr>
      <tr><th>Mensualité estimative (${months} mois à ${annualRate} %/an indicatif)</th><td class="num"><strong>${fmt(calc.monthlyInstallment)} FCFA / mois</strong></td></tr>
      <tr><th>Taux de couverture par la marge estimée</th><td class="num">${calc.coverageRatio ? `${calc.coverageRatio.toFixed(2)}× la mensualité` : '—'}</td></tr>
    </tbody>
  </table>

  <div class="foot">
    <strong>Note de conformité :</strong> Ce dossier préparatoire est généré automatiquement par l'infrastructure EQUIPMALL pour faciliter l'instruction de votre demande auprès d'une banque ou d'une institution de microfinance agréée. EQUIPMALL n'est pas un établissement de crédit ; l'octroi, le taux définitif et les conditions relèvent exclusivement de l'établissement financier partenaire.
  </div>
</body>
</html>`;

    const w = window.open('', '_blank', 'width=900,height=780');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      if (typeof onToast === 'function') onToast(`Dossier Bancable ${refCode} généré !`);
    } else if (typeof onToast === 'function') {
      onToast('Autorisez les fenêtres pop-up pour afficher et imprimer le PDF.');
    }
  };

  const waText = encodeURIComponent(
    `Bonjour EQUIPMALL, je souhaite valider un Dossier Bancable & Proforma pour : ${productTitle} (Qté: ${qty}, Budget estimé: ${fmt(calc.totalEquipCost)} FCFA, Apport: ${downPaymentPct}%, Réseau: ${grid.label}).`
  );

  return (
    <div style={{ marginTop: 16, borderRadius: 16, border: '1px solid #cbd5e1', background: 'linear-gradient(180deg,#ffffff 0%,#f8fafc 100%)', overflow: 'hidden', boxShadow: '0 4px 18px rgba(15,23,42,0.06)' }}>
      <div style={{ background: 'linear-gradient(90deg,#0f172a 0%,#1e3a8a 100%)', color: '#fff', padding: '12px 14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#fdba74', letterSpacing: 0.6 }}>INNOVATION EQUIPMALL V16</div>
          <div style={{ fontSize: 14, fontWeight: 900 }}>⚡ Jumeau Énergétique &amp; 🏦 Dossier Bancable 1-Clic</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={() => setMode('twin')}
            style={{
              padding: '6px 11px',
              borderRadius: 99,
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 800,
              background: mode === 'twin' ? '#f97316' : 'rgba(255,255,255,0.14)',
              color: '#fff',
            }}
          >
            ⚡ Énergie &amp; ROI
          </button>
          <button
            type="button"
            onClick={() => setMode('bankable')}
            style={{
              padding: '6px 11px',
              borderRadius: 99,
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 800,
              background: mode === 'bankable' ? '#f97316' : 'rgba(255,255,255,0.14)',
              color: '#fff',
            }}
          >
            🏦 Dossier Bancable PDF
          </button>
        </div>
      </div>

      {mode === 'twin' ? (
        <div style={{ padding: 14 }}>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>
            Profil détecté : <strong>{profile.profileName}</strong> ({profile.phase})
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
              Réseau électrique local
              <select
                value={gridId}
                onChange={(e) => setGridId(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              >
                {GRIDS.map((g) => (
                  <option key={g.id} value={g.id}>{g.label} ({g.kwhFcfa} FCFA/kWh)</option>
                ))}
              </select>
            </label>

            {detectedPrice === 0 && (
              <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
                Budget estimé machine (FCFA)
                <input
                  type="number"
                  min={10000}
                  step={25000}
                  value={customUnitPrice}
                  onChange={(e) => setCustomUnitPrice(Number(e.target.value) || 0)}
                  style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
                />
              </label>
            )}

            <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
              Puissance : <span style={{ color: '#1e3a8a' }}>{watts} W</span>
              <input type="range" min={50} max={8000} step={50} value={watts} onChange={(e) => setWatts(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
              Usage : <span style={{ color: '#1e3a8a' }}>{hoursDay} h/j · {daysMonth} j/mois</span>
              <input type="range" min={1} max={24} step={1} value={hoursDay} onChange={(e) => setHoursDay(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
            </label>

            <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
              Recette estimée / jour (FCFA)
              <input
                type="number"
                min={0}
                step={1000}
                value={dailyRevenue}
                onChange={(e) => setDailyRevenue(Number(e.target.value) || 0)}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 }}>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 11, color: '#1e40af', fontWeight: 700 }}>⚡ Électricité / mois</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', marginTop: 2 }}>{fmt(calc.elecCostMonth)} FCFA</div>
              <div style={{ fontSize: 11, color: '#475569' }}>{Math.round(calc.kwhMonth)} kWh · {grid.kwhFcfa} F/kWh</div>
            </div>

            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 11, color: '#9a3412', fontWeight: 700 }}>🛡️ Protection conseillée</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', marginTop: 2 }}>Stabilisateur {calc.stabiliserKva} kVA</div>
              <div style={{ fontSize: 11, color: '#475569' }}>Ou kit solaire ~{calc.solarPanelsW} Wc</div>
            </div>

            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 11, color: '#065f46', fontWeight: 700 }}>📈 Marge nette / mois</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: calc.netMarginMonth >= 0 ? '#065f46' : '#b91c1c', marginTop: 2 }}>
                {fmt(calc.netMarginMonth)} FCFA
              </div>
              <div style={{ fontSize: 11, color: '#475569' }}>Après énergie &amp; entretien</div>
            </div>

            <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 10, padding: 10 }}>
              <div style={{ fontSize: 11, color: '#5b21b6', fontWeight: 700 }}>⏱️ Amortissement (ROI)</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', marginTop: 2 }}>
                {calc.roiMonths ? `${calc.roiMonths.toFixed(1)} mois` : 'À ajuster'}
              </div>
              <div style={{ fontSize: 11, color: '#475569' }}>Base : {fmt(unitPrice)} FCFA</div>
            </div>
          </div>

          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>
              ℹ️ {grid.risk}. Simulation indicative ajustable selon votre activité réelle.
            </span>
            <button
              type="button"
              onClick={() => setMode('bankable')}
              style={{ padding: '8px 12px', borderRadius: 9, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              Transformer en Dossier Bancable PDF →
            </button>
          </div>
        </div>
      ) : (
        <div style={{ padding: 14 }}>
          <div style={{ fontSize: 12, color: '#334155', marginBottom: 10 }}>
            Générez instantanément une <strong>Proforma officielle + Plan d’amortissement + Synthèse énergétique</strong> prête à présenter à votre banque ou IMF.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 12 }}>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Nom de l’entreprise / Porteur
              <input
                type="text"
                placeholder="Ex. Boulangerie Espoir SARL"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Ville / Pays
              <input
                type="text"
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Quantité
              <input
                type="number"
                min={1}
                max={100}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Apport personnel : {downPaymentPct} %
              <input type="range" min={0} max={50} step={5} value={downPaymentPct} onChange={(e) => setDownPaymentPct(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Durée souhaitée
              <select value={months} onChange={(e) => setMonths(Number(e.target.value))} style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}>
                <option value={6}>6 mois</option>
                <option value={12}>12 mois</option>
                <option value={18}>18 mois</option>
                <option value={24}>24 mois</option>
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Institution ciblée
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                style={{ width: '100%', marginTop: 4, padding: '7px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
              />
            </label>
          </div>

          <div style={{ background: '#f1f5f9', borderRadius: 10, padding: 10, display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12, marginBottom: 12 }}>
            <span><strong>Total :</strong> {fmt(calc.totalEquipCost)} FCFA</span>
            <span><strong>Apport :</strong> {fmt(calc.downPayment)} FCFA</span>
            <span><strong>À financer :</strong> {fmt(calc.principal)} FCFA</span>
            <span><strong>Mensualité est. :</strong> <span style={{ color: '#1e3a8a', fontWeight: 900 }}>{fmt(calc.monthlyInstallment)} FCFA/mois</span></span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              onClick={handleGenerateBankablePdf}
              style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 12, fontWeight: 900, cursor: 'pointer' }}
            >
              📄 Générer &amp; Imprimer le Dossier Bancable PDF
            </button>
            <a
              href={`https://wa.me/22892366789?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ padding: '10px 14px', borderRadius: 10, background: '#16a34a', color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}
            >
              💬 Valider avec un conseiller EQUIPMALL (WhatsApp)
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
