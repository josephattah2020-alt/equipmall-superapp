import React, { useState } from 'react';
import {
  clearV6ImportedProducts,
  importCsvTextToLiveCatalog,
  loadCmsBanners,
  loadFraudBlocklist,
  loadUemoaPayouts,
  loadV6PublishedRawCatalog,
  saveCmsBanners,
  saveFraudBlocklist,
  saveUemoaPayouts,
} from '../../services/v6ToV11LiveBridge';
import { OFFICIAL_DIVISIONS_15, OFFICIAL_MARKETPLACES_10 } from '../../services/sellerMarketplaceEngine';

export default function AdminV6BridgePanel({ addLog }) {
  const [subTab, setSubTab] = useState('csv'); // csv | cms | payouts | fraud
  const [bannerMsg, setBannerMsg] = useState('');

  // 1. Import CSV en masse
  const [csvMarket, setCsvMarket] = useState('products');
  const [csvDivision, setCsvDivision] = useState(OFFICIAL_DIVISIONS_15[0]);
  const [csvCountry, setCsvCountry] = useState('TG');
  const [csvText, setCsvText] = useState(
    'Titre;Prix;Ville;Pays;Image;Description\nGroupe Électrogène 15 kVA;1850000;Lomé;TG;/assets/marketplaces/items/preset-ind-01.jpg;Groupe diesel insonorisé garanti 12 mois'
  );
  const [v6Count, setV6Count] = useState(() => loadV6PublishedRawCatalog().length);

  // 2. CMS Bandeaux d'accueil live
  const [cmsList, setCmsList] = useState(loadCmsBanners);
  const [cmsTitle, setCmsTitle] = useState('');
  const [cmsBody, setCmsBody] = useState('');
  const [cmsTone, setCmsTone] = useState('violet');

  // 3. Payouts UEMOA & Remboursements partiels
  const [payouts, setPayouts] = useState(loadUemoaPayouts);
  const [payForm, setPayForm] = useState({
    beneficiaryName: '',
    country: 'Togo',
    channel: 'TMoney / PayGate Global',
    accountRef: '',
    amountXof: '',
    type: 'PAYOUT_VENDEUR',
    mtcnRef: '',
  });

  // 4. Anti-Fraude Vendeurs (bloquant en temps réel)
  const [fraudList, setFraudList] = useState(loadFraudBlocklist);
  const [fraudId, setFraudId] = useState('');
  const [fraudReason, setFraudReason] = useState('');

  const notify = (msg) => {
    setBannerMsg(msg);
    if (addLog) addLog(msg);
    setTimeout(() => setBannerMsg(''), 3500);
  };

  const handleCsvFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const runCsvImport = () => {
    const res = importCsvTextToLiveCatalog({
      csvText,
      marketplace: csvMarket,
      division: csvDivision,
      defaultCountry: csvCountry,
    });
    setV6Count(res.total);
    notify(`${res.imported} articles importés et synchronisés en direct dans la marketplace "${csvMarket}" (Total CSV/V6 : ${res.total}).`);
  };

  const addCmsBanner = (e) => {
    e.preventDefault();
    if (!cmsTitle.trim()) return;
    const item = {
      id: `CMS-${Date.now().toString(36).toUpperCase()}`,
      title: cmsTitle.trim(),
      body: cmsBody.trim(),
      tone: cmsTone,
      active: true,
      updatedAt: new Date().toISOString(),
    };
    const next = [item, ...cmsList];
    setCmsList(next);
    saveCmsBanners(next);
    setCmsTitle('');
    setCmsBody('');
    notify(`Bandeau CMS "${item.title}" publié en direct sur l’accueil EQUIPMALL.`);
  };

  const addPayout = (e) => {
    e.preventDefault();
    if (!payForm.beneficiaryName.trim() || !Number(payForm.amountXof)) return;
    const item = {
      id: `PAY-${Date.now().toString(36).toUpperCase()}`,
      beneficiaryName: payForm.beneficiaryName.trim(),
      country: payForm.country,
      channel: payForm.channel,
      accountRef: payForm.accountRef.trim() || 'Compte vérifié',
      amountXof: Number(payForm.amountXof),
      type: payForm.type,
      mtcnRef: payForm.mtcnRef.trim(),
      status: 'EN_ATTENTE',
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...payouts];
    setPayouts(next);
    saveUemoaPayouts(next);
    setPayForm({ ...payForm, beneficiaryName: '', accountRef: '', amountXof: '', mtcnRef: '' });
    notify(`Ordre ${item.type} (${item.amountXof.toLocaleString('fr-FR')} FCFA) créé.`);
  };

  const addFraudBlock = (e) => {
    e.preventDefault();
    if (!fraudId.trim()) return;
    const entry = {
      id: `FRD-${Date.now().toString(36).toUpperCase()}`,
      identifier: fraudId.trim(),
      reason: fraudReason.trim() || 'Suspension anti-fraude Super Admin',
      active: true,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...fraudList];
    setFraudList(next);
    saveFraudBlocklist(next);
    setFraudId('');
    setFraudReason('');
    notify(`Blocage anti-fraude actif sur "${entry.identifier}" (bloqué en temps réel dans l’Espace Vendeur).`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 42, paddingBottom: 24 }}>
      {bannerMsg && (
        <div style={{ background: '#ecfdf5', border: '1px solid #86efac', color: '#065f46', borderRadius: 12, padding: '10px 14px', fontSize: 13, fontWeight: 800 }}>
          ✅ {bannerMsg}
        </div>
      )}

      <div style={cardBox}>
        <h2 style={h2Style}>⚡ Pont Live V6 → V11 (Import CSV · CMS Accueil · Payouts UEMOA · Anti-Fraude)</h2>
        <div style={subStyle}>
          Tous les outils essentiels de la V6 raccordés en temps réel au moteur V11, sans rien supprimer de l’existant.
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
          {[
            ['csv', `📥 Import CSV Live (${v6Count})`],
            ['cms', `📰 Bandeaux CMS Accueil (${cmsList.filter((x) => x.active).length})`],
            ['payouts', `🏦 Payouts UEMOA & Remboursements (${payouts.length})`],
            ['fraud', `🛡️ Anti-Fraude Vendeurs (${fraudList.filter((x) => x.active).length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              style={btn(subTab === id ? '#5b21b6' : '#f1f5f9', subTab === id ? '#fff' : '#334155')}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 1. IMPORT CSV LIVE */}
        {subTab === 'csv' && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: 8 }}>
              <label style={lbl}>
                Marketplace cible
                <select value={csvMarket} onChange={(e) => setCsvMarket(e.target.value)} style={inp}>
                  {OFFICIAL_MARKETPLACES_10.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </label>
              <label style={lbl}>
                Division Nomenclature Officielle
                <select value={csvDivision} onChange={(e) => setCsvDivision(e.target.value)} style={inp}>
                  {OFFICIAL_DIVISIONS_15.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label style={lbl}>
                Pays par défaut
                <select value={csvCountry} onChange={(e) => setCsvCountry(e.target.value)} style={inp}>
                  <option value="TG">🇹🇬 Togo</option>
                  <option value="ML">🇲🇱 Mali</option>
                  <option value="BJ">🇧🇯 Bénin</option>
                  <option value="CI">🇨🇮 Côte d’Ivoire</option>
                  <option value="SN">🇸🇳 Sénégal</option>
                </select>
              </label>
              <label style={lbl}>
                Charger un fichier .csv / .tsv
                <input type="file" accept=".csv,.tsv,.txt" onChange={handleCsvFile} style={inp} />
              </label>
            </div>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Titre;Prix;Ville;Pays;Image;Description"
              style={{ ...inp, fontFamily: 'monospace' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={runCsvImport} style={btn('#16a34a', '#fff')}>
                🚀 Importer & Synchroniser dans les 10 Marketplaces
              </button>
              {v6Count > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearV6ImportedProducts();
                    setV6Count(0);
                    notify('Articles importés CSV nettoyés.');
                  }}
                  style={btn('#fee2e2', '#b91c1c')}
                >
                  🗑️ Vider imports CSV ({v6Count})
                </button>
              )}
            </div>
          </div>
        )}

        {/* 2. CMS BANDEAUX LIVE */}
        {subTab === 'cms' && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <form onSubmit={addCmsBanner} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
              <input value={cmsTitle} onChange={(e) => setCmsTitle(e.target.value)} placeholder="Titre bandeau / annonce officielle *" style={inp} />
              <input value={cmsBody} onChange={(e) => setCmsBody(e.target.value)} placeholder="Message court affiché sur l’accueil" style={inp} />
              <select value={cmsTone} onChange={(e) => setCmsTone(e.target.value)} style={inp}>
                <option value="violet">Violet Officiel EQUIPMALL</option>
                <option value="orange">Orange Promo / Alerte</option>
                <option value="emerald">Vert Livraison / Succès</option>
                <option value="navy">Bleu Nuit Institutionnel</option>
              </select>
              <button type="submit" style={btn('#5b21b6', '#fff')}>+ Publier Bandeau Live</button>
            </form>
            {cmsList.map((b) => (
              <div key={b.id} style={rowBox}>
                <div>
                  <strong>{b.title}</strong> — {b.body}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const next = cmsList.map((x) => (x.id === b.id ? { ...x, active: !x.active } : x));
                      setCmsList(next);
                      saveCmsBanners(next);
                    }}
                    style={btn(b.active ? '#dcfce7' : '#e2e8f0', b.active ? '#166534' : '#475569')}
                  >
                    {b.active ? '✓ Affiché' : 'Masqué'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = cmsList.filter((x) => x.id !== b.id);
                      setCmsList(next);
                      saveCmsBanners(next);
                    }}
                    style={btn('#fee2e2', '#b91c1c')}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. PAYOUTS UEMOA & REMBOURSEMENTS PARTIELS */}
        {subTab === 'payouts' && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <form onSubmit={addPayout} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
              <input value={payForm.beneficiaryName} onChange={(e) => setPayForm({ ...payForm, beneficiaryName: e.target.value })} placeholder="Bénéficiaire UEMOA *" style={inp} />
              <input value={payForm.accountRef} onChange={(e) => setPayForm({ ...payForm, accountRef: e.target.value })} placeholder="N° Mobile Money / IBAN" style={inp} />
              <input type="number" value={payForm.amountXof} onChange={(e) => setPayForm({ ...payForm, amountXof: e.target.value })} placeholder="Montant FCFA *" style={inp} />
              <select value={payForm.type} onChange={(e) => setPayForm({ ...payForm, type: e.target.value })} style={inp}>
                <option value="PAYOUT_VENDEUR">Payout Vendeur (après MTCN)</option>
                <option value="REMBOURSEMENT_PARTIEL">Remboursement Partiel Client</option>
              </select>
              <input value={payForm.mtcnRef} onChange={(e) => setPayForm({ ...payForm, mtcnRef: e.target.value })} placeholder="Réf. MTCN / e-Livret" style={inp} />
              <button type="submit" style={btn('#16a34a', '#fff')}>+ Créer Ordre</button>
            </form>
            {payouts.map((p) => (
              <div key={p.id} style={rowBox}>
                <div>
                  <strong>{p.beneficiaryName}</strong> · {p.amountXof.toLocaleString('fr-FR')} FCFA · {p.type} ({p.accountRef})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = payouts.map((x) =>
                      x.id === p.id ? { ...x, status: x.status === 'VALIDÉ_PAYÉ' ? 'EN_ATTENTE' : 'VALIDÉ_PAYÉ' } : x
                    );
                    setPayouts(next);
                    saveUemoaPayouts(next);
                  }}
                  style={btn(p.status === 'VALIDÉ_PAYÉ' ? '#dcfce7' : '#fef3c7', p.status === 'VALIDÉ_PAYÉ' ? '#166534' : '#92400e')}
                >
                  {p.status}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 4. ANTI-FRAUDE VENDEURS */}
        {subTab === 'fraud' && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <form onSubmit={addFraudBlock} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
              <input value={fraudId} onChange={(e) => setFraudId(e.target.value)} placeholder="Email, Téléphone ou Entreprise à bloquer *" style={inp} />
              <input value={fraudReason} onChange={(e) => setFraudReason(e.target.value)} placeholder="Motif de suspension anti-fraude" style={inp} />
              <button type="submit" style={btn('#dc2626', '#fff')}>🛡️ Bloquer en temps réel</button>
            </form>
            {fraudList.map((f) => (
              <div key={f.id} style={rowBox}>
                <div>
                  <strong>{f.identifier}</strong> — {f.reason}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const next = fraudList.map((x) => (x.id === f.id ? { ...x, active: !x.active } : x));
                      setFraudList(next);
                      saveFraudBlocklist(next);
                    }}
                    style={btn(f.active ? '#fee2e2' : '#dcfce7', f.active ? '#b91c1c' : '#166534')}
                  >
                    {f.active ? '🚫 Bloqué' : '✓ Réactivé'}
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

const cardBox = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16 };
const h2Style = { margin: 0, fontSize: 17, fontWeight: 900, color: '#130d2e' };
const subStyle = { fontSize: 12, color: '#475569', marginTop: 2 };
const rowBox = {
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: 10,
  padding: '9px 12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  fontSize: 12,
};
const lbl = { display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11, fontWeight: 800, color: '#334155' };
const inp = {
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  padding: '7px 9px',
  fontSize: 12,
  background: '#fff',
  color: '#0f172a',
  width: '100%',
  boxSizing: 'border-box',
};
const btn = (bg, color) => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: 12,
  fontWeight: 800,
  cursor: 'pointer',
});
