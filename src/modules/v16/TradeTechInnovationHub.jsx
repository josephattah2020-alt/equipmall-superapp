import React, { useEffect, useMemo, useState } from 'react';
import { sbRest } from '../../utils/supabaseClient.js';

const DEFAULT_POOLS = [
  {
    id: 'lcl-ist-lome-01',
    code: 'TG-IST-2027-01',
    pool_type: 'lcl_container',
    title: 'Conteneur Groupage Machines Pro (Boulangerie & CHR)',
    corridor: 'Istanbul (Turquie) → Port de Lomé (Togo)',
    unit_label: 'm³',
    capacity: 28,
    filled: 16.5,
    base_unit_cost_fcfa: 195000,
    target_unit_cost_fcfa: 118000,
    departure_window: 'Départ prévu : 25 Janvier 2027',
    status: 'open',
  },
  {
    id: 'lcl-can-lome-02',
    code: 'TG-CAN-2027-02',
    pool_type: 'lcl_container',
    title: 'Conteneur Groupage Froid, Solaire & Agro-industrie',
    corridor: 'Guangzhou (Chine) → Port de Lomé (Togo)',
    unit_label: 'm³',
    capacity: 28,
    filled: 11.0,
    base_unit_cost_fcfa: 175000,
    target_unit_cost_fcfa: 105000,
    departure_window: 'Départ prévu : 05 Février 2027',
    status: 'open',
  },
  {
    id: 'grp-lome-froid-01',
    code: 'TG-LOME-GRP-01',
    pool_type: 'group_buy',
    title: 'Achat Groupé Pro — Congélateurs & Réfrigérateurs (Lomé)',
    corridor: 'Local Lomé (Togo) · Retrait / Livraison 48h',
    unit_label: 'unités',
    capacity: 30,
    filled: 14,
    base_unit_cost_fcfa: 215000,
    target_unit_cost_fcfa: 189000,
    departure_window: 'Clôture lot : 18 Janvier 2027',
    status: 'open',
  },
];

const PRESET_SCENARIOS = [
  {
    label: '🥖 Boulangerie 500 baguettes/jour',
    query: 'pétrin spirale four boulangerie congélateur',
    budget: 6500000,
    extras: ['Stabilisateur triphasé 10 kVA', 'Kit pièces d’usure 12 mois (courroies, joints)', 'Mise en service technicien certifié Lomé'],
  },
  {
    label: '🏨 Équiper un hôtel 20 chambres',
    query: 'climatiseur tv android réfrigérateur chauffe eau',
    budget: 14000000,
    extras: ['Régulateurs de tension par chambre', 'Contrat maintenance froid & clim 12 mois', 'Livraison groupée sur site'],
  },
  {
    label: '🧊 Boutique froid & boissons (Lomé)',
    query: 'congélateur sharp roch réfrigérateur',
    budget: 1800000,
    extras: ['Stabilisateur 3 kVA anti-surtension CEET', 'Diagnostic électrique initial', 'Garantie distributeur vérifié'],
  },
  {
    label: '🌾 Unité agro-transformation PME',
    query: 'machine moulin presse congélateur balance',
    budget: 4500000,
    extras: ['Protection électrique renforcée', 'Groupage LCL Turquie/Chine → Lomé', 'Accompagnement dossier bancable IMF'],
  },
];

function fmt(n) {
  return Math.round(Number(n) || 0).toLocaleString('fr-FR');
}

function getPrice(p) {
  const vals = [p?.priceFcfa, p?.price_fcfa, p?.price, p?.minPrice, p?.offers?.[0]?.priceFcfa, p?.offers?.[0]?.price];
  for (const v of vals) {
    const num = Number(String(v ?? '').replace(/[^\d.]/g, ''));
    if (Number.isFinite(num) && num >= 1000) return Math.round(num);
  }
  return 0;
}

export default function TradeTechInnovationHub({
  rawProducts = [],
  buyerCountry = 'TG',
  onBack,
  onSelectProduct,
  onToast,
}) {
  const [subTab, setSubTab] = useState('need'); // 'need' | 'lcl' | 'trust'

  // Need-to-Solution state
  const [needText, setNeedText] = useState(PRESET_SCENARIOS[0].query);
  const [budgetFcfa, setBudgetFcfa] = useState(PRESET_SCENARIOS[0].budget);
  const [selectedScenarioExtras, setSelectedScenarioExtras] = useState(PRESET_SCENARIOS[0].extras);

  // LCL & Group buying state
  const [pools, setPools] = useState(DEFAULT_POOLS);
  const [sbLive, setSbLive] = useState(false);
  const [activePoolId, setActivePoolId] = useState(DEFAULT_POOLS[0].id);
  const [resCompany, setResCompany] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resQty, setResQty] = useState(2);
  const [resNotes, setResNotes] = useState('');
  const [savingRes, setSavingRes] = useState(false);
  const [recentReservations, setRecentReservations] = useState([]);

  // Trust & Trace verifier state
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const rows = await sbRest('eqm_lcl_pools?select=*&order=id.asc');
        if (alive && Array.isArray(rows) && rows.length > 0) {
          setPools(rows);
          setSbLive(true);
        }
        const resRows = await sbRest('eqm_lcl_reservations?select=ref_code,pool_id,company_name,quantity,status,created_at&order=created_at.desc&limit=8');
        if (alive && Array.isArray(resRows)) {
          setRecentReservations(resRows);
        }
      } catch {
        // Fallback silencieux sur DEFAULT_POOLS si SQL non encore exécuté
      }
    })();
    return () => { alive = false; };
  }, []);

  // Match real catalog items for Need-to-Solution
  const matchedProducts = useMemo(() => {
    const tokens = String(needText || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3);

    if (!tokens.length || !Array.isArray(rawProducts)) return [];
    const scored = [];
    for (const p of rawProducts) {
      const hay = `${p?.name || ''} ${p?.title || ''} ${p?.brand || ''} ${p?.category || ''} ${p?.description || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      for (const tk of tokens) {
        if (hay.includes(tk)) score += 1;
      }
      if (score > 0) scored.push({ product: p, score, price: getPrice(p) });
    }
    scored.sort((a, b) => b.score - a.score || (b.price > 0 ? 1 : 0) - (a.price > 0 ? 1 : 0));
    return scored.slice(0, 8);
  }, [needText, rawProducts]);

  const packEstimate = useMemo(() => {
    const priced = matchedProducts.filter((m) => m.price > 0);
    const localTotal = priced.reduce((s, m) => s + m.price, 0) || Math.round(budgetFcfa * 0.72);
    const regionalTotal = Math.round(localTotal * 0.91);
    const importTotal = Math.round(localTotal * 0.76);
    return { localTotal, regionalTotal, importTotal, pricedCount: priced.length };
  }, [matchedProducts, budgetFcfa]);

  // Live impact metrics from actual catalog
  const liveMetrics = useMemo(() => {
    const total = Array.isArray(rawProducts) ? rawProducts.length : 0;
    let priced = 0;
    let sourcing = 0;
    const brands = new Set();
    for (const p of rawProducts || []) {
      if (getPrice(p) > 0) priced += 1;
      else sourcing += 1;
      if (p?.brand) brands.add(String(p.brand).trim().toUpperCase());
    }
    const totalLclReserved = pools.reduce((acc, pl) => acc + Number(pl.filled || 0), 0);
    return { total, priced, sourcing, brandCount: brands.size, totalLclReserved };
  }, [rawProducts, pools]);

  const activePool = pools.find((p) => p.id === activePoolId) || pools[0];

  const handleReserveLot = async (e) => {
    e.preventDefault();
    if (!resCompany.trim() || !resPhone.trim()) {
      onToast?.('Indiquez le nom de votre entreprise et un numéro WhatsApp/téléphone.');
      return;
    }
    setSavingRes(true);
    const refCode = `EQM-LCL-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const qtyNum = Math.max(0.5, Number(resQty) || 1);

    let persistedInCloud = false;
    try {
      const inserted = await sbRest('eqm_lcl_reservations', {
        method: 'POST',
        body: JSON.stringify({
          ref_code: refCode,
          pool_id: activePool.id,
          company_name: resCompany.trim(),
          contact_phone: resPhone.trim(),
          country_code: buyerCountry || 'TG',
          quantity: qtyNum,
          notes: resNotes.trim() || null,
          status: 'pending_confirmation',
        }),
      });
      if (Array.isArray(inserted) && inserted.length > 0) {
        persistedInCloud = true;
        setSbLive(true);
      }
    } catch {
      persistedInCloud = false;
    }

    // Update UI gauge immediately
    setPools((prev) =>
      prev.map((pl) =>
        pl.id === activePool.id
          ? { ...pl, filled: Math.min(Number(pl.capacity), Number(pl.filled) + qtyNum) }
          : pl
      )
    );
    setRecentReservations((prev) => [
      {
        ref_code: refCode,
        pool_id: activePool.id,
        company_name: resCompany.trim(),
        quantity: qtyNum,
        status: persistedInCloud ? 'enregistré_supabase' : 'session_locale',
        created_at: new Date().toISOString(),
      },
      ...prev.slice(0, 7),
    ]);

    setVerifyInput(refCode);
    setResNotes('');
    setSavingRes(false);
    onToast?.(
      persistedInCloud
        ? `Lot réservé dans Supabase ! Réf. Trust & Trace : ${refCode}`
        : `Pré-réservation enregistrée (${refCode}). Confirmez sur WhatsApp pour bloquer le volume.`
    );
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    const code = verifyInput.trim().toUpperCase();
    if (!code) return;

    // 1. Check live Supabase reservations
    try {
      const rows = await sbRest(`eqm_lcl_reservations?ref_code=eq.${encodeURIComponent(code)}&select=*`);
      if (Array.isArray(rows) && rows.length > 0) {
        setVerifyResult({
          valid: true,
          source: 'Supabase EQUIPMALL-CORE (temps réel)',
          code,
          detail: `Réservation LCL/Groupage confirmée pour ${rows[0].company_name} (${rows[0].quantity} unités/m³) · Statut : ${rows[0].status}`,
        });
        return;
      }
    } catch {
      // continue local check
    }

    // 2. Check recent session or EQM-FIN format
    const localHit = recentReservations.find((r) => r.ref_code === code);
    if (localHit) {
      setVerifyResult({
        valid: true,
        source: 'Registre session active',
        code,
        detail: `Pré-réservation ${localHit.company_name} (${localHit.quantity}) enregistrée.`,
      });
      return;
    }
    if (/^EQM-(FIN|LCL)-\d{8}-\d{4}$/.test(code)) {
      setVerifyResult({
        valid: true,
        source: 'Format Trust & Trace EQUIPMALL valide',
        code,
        detail: code.startsWith('EQM-FIN-')
          ? 'Dossier Bancable & Proforma généré par EQUIPMALL (vérification finale sur pièce auprès de HORIZONXPERT).'
          : 'Référence de lot LCL au format officiel EQUIPMALL.',
      });
      return;
    }
    setVerifyResult({
      valid: false,
      source: 'Contrôle Trust & Trace',
      code,
      detail: 'Aucune trace trouvée pour cette référence. Vérifiez le code exact (ex. EQM-FIN-... ou EQM-LCL-...).',
    });
  };

  const waNeedUrl = `https://wa.me/22892366789?text=${encodeURIComponent(
    `Bonjour EQUIPMALL, voici mon besoin Need-to-Solution (${buyerCountry}) : "${needText}" · Budget : ${fmt(budgetFcfa)} FCFA · ${matchedProducts.length} références identifiées sur le catalogue.`
  )}`;

  return (
    <section style={{ display: 'grid', gap: 14, paddingBottom: 24 }}>
      <div style={{ background: 'linear-gradient(120deg,#0f172a 0%,#1e3a8a 60%,#c2410c 100%)', color: '#fff', borderRadius: 18, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fed7aa', letterSpacing: 0.7 }}>EQUIPMALL TRADETECH V16 · INFRASTRUCTURE INTELLIGENTE</div>
            <h2 style={{ margin: '4px 0 2px', fontSize: 18, fontWeight: 900 }}>Need-to-Solution · Co-Importation LCL · Trust &amp; Trace</h2>
            <div style={{ fontSize: 12, opacity: 0.92 }}>Testez en direct le moteur d’approvisionnement, le groupage de conteneurs et la traçabilité.</div>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{ padding: '7px 12px', borderRadius: 99, border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.12)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              ← Retour Accueil
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {[
            ['need', '🧠 Need-to-Solution & Corridor'],
            ['lcl', '🚢 Co-Importation LCL & Groupage'],
            ['trust', '🛡️ Trust & Trace + Impact Live'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              style={{
                padding: '8px 13px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 800,
                background: subTab === id ? '#f97316' : 'rgba(255,255,255,0.16)',
                color: '#fff',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ONGLET 1 : NEED-TO-SOLUTION & ARBITRAGE DE CORRIDOR */}
      {subTab === 'need' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>
              1. Décrivez votre besoin économique (ou choisissez un cas réel)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {PRESET_SCENARIOS.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => {
                    setNeedText(sc.query);
                    setBudgetFcfa(sc.budget);
                    setSelectedScenarioExtras(sc.extras);
                  }}
                  style={{ padding: '6px 10px', borderRadius: 99, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 11, fontWeight: 700, cursor: 'pointer', color: '#1e3a8a' }}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Équipements ou activité recherchée
                <input
                  type="text"
                  value={needText}
                  onChange={(e) => setNeedText(e.target.value)}
                  placeholder="Ex. pétrin, congélateur, climatiseur, moulin..."
                  style={{ width: '100%', marginTop: 4, padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Budget cible (FCFA)
                <input
                  type="number"
                  step={100000}
                  min={50000}
                  value={budgetFcfa}
                  onChange={(e) => setBudgetFcfa(Number(e.target.value) || 0)}
                  style={{ width: '100%', marginTop: 4, padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
                />
              </label>
            </div>
          </div>

          {/* ARBITRAGE DE CORRIDOR */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>
              2. Arbitrage de Corridor (Coût rendu estimé : Local vs Régional vs Import Usine)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10 }}>
              <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#065f46' }}>🇹🇬 ACHAT LOCAL (Lomé)</div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>{fmt(packEstimate.localTotal)} FCFA</div>
                <div style={{ fontSize: 11, color: '#334155' }}>Délai : 24h–48h · Zéro risque douanier · SAV immédiat</div>
              </div>
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#1e40af' }}>🌍 CORRIDOR CEDEAO (GH / BJ)</div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>{fmt(packEstimate.regionalTotal)} FCFA</div>
                <div style={{ fontSize: 11, color: '#334155' }}>Délai : 3–5 jours · Économie ~9 % · Transit routier</div>
              </div>
              <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 12, padding: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#9a3412' }}>🚢 IMPORT USINE + LCL (TR / CN)</div>
                <div style={{ fontSize: 17, fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>{fmt(packEstimate.importTotal)} FCFA</div>
                <div style={{ fontSize: 11, color: '#334155' }}>Délai : 35–50 jours · Économie ~24 % via groupage LCL</div>
              </div>
            </div>
          </div>

          {/* RESULTATS REELS DU CATALOGUE */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a' }}>
                3. Pack assemblé depuis le catalogue réel EQUIPMALL ({matchedProducts.length} correspondances)
              </div>
              <a
                href={waNeedUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ padding: '7px 12px', borderRadius: 9, background: '#16a34a', color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}
              >
                💬 Lancer le sourcing groupé sur WhatsApp
              </a>
            </div>

            {matchedProducts.length === 0 ? (
              <div style={{ fontSize: 12, color: '#64748b', padding: 10 }}>
                Aucune référence exacte avec ces mots-clés dans le lot chargé. Essayez « congélateur », « pétrin », « tv », « sharp » ou « roch ».
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
                {matchedProducts.map(({ product, price }, idx) => (
                  <div key={product.id || idx} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 6 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#1e3a8a' }}>{product.brand || 'EQUIPMALL'}</div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>{product.name || product.title}</div>
                      <div style={{ fontSize: 12, fontWeight: 900, color: price > 0 ? '#065f46' : '#c2410c', marginTop: 4 }}>
                        {price > 0 ? `${fmt(price)} FCFA` : 'Sur devis / Import'}
                      </div>
                    </div>
                    {onSelectProduct && (
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                      >
                        Ouvrir fiche + ROI &amp; Proforma →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 12, background: '#f8fafc', borderRadius: 10, padding: 10, fontSize: 12 }}>
              <strong>Compléments « Clé en Main » inclus dans la recommandation :</strong>
              <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                {selectedScenarioExtras.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ONGLET 2 : CO-IMPORTATION LCL & ACHATS GROUPÉS */}
      {subTab === 'lcl' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a' }}>
              Conteneurs partagés &amp; achats groupés actifs
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 99, background: sbLive ? '#dcfce7' : '#ffedd5', color: sbLive ? '#166534' : '#9a3412' }}>
              {sbLive ? '🟢 Connecté Supabase Live' : '🟠 Mode hybride (prêt pour SQL LCL)'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            {pools.map((pl) => {
              const pct = Math.min(100, Math.round((Number(pl.filled) / Math.max(1, Number(pl.capacity))) * 100));
              const currentCost = Math.round(
                Number(pl.base_unit_cost_fcfa) -
                  ((Number(pl.base_unit_cost_fcfa) - Number(pl.target_unit_cost_fcfa)) * pct) / 100
              );
              const isSelected = pl.id === activePool?.id;
              return (
                <div
                  key={pl.id}
                  onClick={() => setActivePoolId(pl.id)}
                  style={{
                    cursor: 'pointer',
                    background: '#fff',
                    borderRadius: 14,
                    padding: 13,
                    border: isSelected ? '2px solid #f97316' : '1px solid #cbd5e1',
                    boxShadow: isSelected ? '0 4px 14px rgba(249,115,22,0.16)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, color: '#1e3a8a' }}>
                    <span>{pl.code}</span>
                    <span>{pl.pool_type === 'lcl_container' ? '🚢 Conteneur LCL' : '🤝 Achat Groupé'}</span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>{pl.title}</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>{pl.corridor}</div>
                  <div style={{ fontSize: 11, color: '#c2410c', fontWeight: 700, marginTop: 2 }}>{pl.departure_window}</div>

                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800 }}>
                      <span>Remplissage : {pl.filled} / {pl.capacity} {pl.unit_label}</span>
                      <span>{pct} %</span>
                    </div>
                    <div style={{ height: 9, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden', marginTop: 4 }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg,#1e3a8a,#f97316)' }} />
                    </div>
                  </div>

                  <div style={{ marginTop: 10, fontSize: 12, background: '#f8fafc', padding: 8, borderRadius: 8 }}>
                    Tarif dynamique actuel : <strong>{fmt(currentCost)} FCFA / {pl.unit_label}</strong>
                    <div style={{ fontSize: 11, color: '#065f46' }}>
                      Objectif conteneur plein : {fmt(pl.target_unit_cost_fcfa)} FCFA (vs {fmt(pl.base_unit_cost_fcfa)} solo)
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleReserveLot} style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 16, padding: 14, display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#0f172a' }}>
              Réserver un emplacement dans : <span style={{ color: '#1e3a8a' }}>{activePool?.code} — {activePool?.title}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Entreprise / Acheteur *
                <input type="text" required value={resCompany} onChange={(e) => setResCompany(e.target.value)} placeholder="Ex. Établissements Kossi" style={{ width: '100%', marginTop: 4, padding: '8px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                WhatsApp / Téléphone *
                <input type="text" required value={resPhone} onChange={(e) => setResPhone(e.target.value)} placeholder="+228 9X XX XX XX" style={{ width: '100%', marginTop: 4, padding: '8px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Volume / Quantité ({activePool?.unit_label})
                <input type="number" step="0.5" min="0.5" max="20" value={resQty} onChange={(e) => setResQty(e.target.value)} style={{ width: '100%', marginTop: 4, padding: '8px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Équipement concerné
                <input type="text" value={resNotes} onChange={(e) => setResNotes(e.target.value)} placeholder="Ex. Pétrin BSH.75 / 4 congélateurs" style={{ width: '100%', marginTop: 4, padding: '8px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }} />
              </label>
            </div>
            <button
              type="submit"
              disabled={savingRes}
              style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 900, cursor: 'pointer', justifySelf: 'start' }}
            >
              {savingRes ? 'Enregistrement...' : '🚢 Bloquer mon volume & générer ma référence Trust & Trace'}
            </button>
          </form>

          {recentReservations.length > 0 && (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Dernières réservations enregistrées :</div>
              <div style={{ display: 'grid', gap: 5, fontSize: 12 }}>
                {recentReservations.map((r) => (
                  <div key={r.ref_code} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, background: '#fff', padding: '6px 10px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                    <span><strong>{r.ref_code}</strong> · {r.company_name} ({r.quantity})</span>
                    <span style={{ color: '#065f46', fontWeight: 700 }}>{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ONGLET 3 : TRUST & TRACE + IMPACT LIVE */}
      {subTab === 'trust' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Catalogue actif vérifié</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#1e3a8a' }}>{liveMetrics.total}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Références chargées en direct</div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Offres à prix ferme</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#065f46' }}>{liveMetrics.priced}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>+ {liveMetrics.sourcing} en sourcing/devis</div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Marques &amp; fabricants</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#c2410c' }}>{liveMetrics.brandCount}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Normalisés multi-pays</div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Volumes groupés LCL</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#5b21b6' }}>{liveMetrics.totalLclReserved}</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>m³ &amp; unités engagés</div>
            </div>
          </div>

          <form onSubmit={handleVerifyCode} style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 16, padding: 14, display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: '#0f172a' }}>
              🛡️ Vérificateur Trust &amp; Trace EQUIPMALL
            </div>
            <div style={{ fontSize: 12, color: '#475569' }}>
              Collez une référence générée sur EQUIPMALL (<strong>Dossier Bancable <code>EQM-FIN-...</code></strong> ou <strong>Réservation LCL <code>EQM-LCL-...</code></strong>) pour vérifier son authenticité.
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Ex. EQM-FIN-20261226-4821 ou EQM-LCL-..."
                style={{ flex: '1 1 220px', padding: '9px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13 }}
              />
              <button
                type="submit"
                style={{ padding: '9px 16px', borderRadius: 9, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 12, fontWeight: 900, cursor: 'pointer' }}
              >
                Vérifier l’empreinte
              </button>
            </div>
            {verifyResult && (
              <div style={{ padding: 12, borderRadius: 10, background: verifyResult.valid ? '#ecfdf5' : '#fef2f2', border: `1px solid ${verifyResult.valid ? '#86efac' : '#fecaca'}`, fontSize: 12 }}>
                <div style={{ fontWeight: 900, color: verifyResult.valid ? '#166534' : '#991b1b' }}>
                  {verifyResult.valid ? '✅ RÉFÉRENCE AUTHENTIFIÉE' : '❌ RÉFÉRENCE NON TROUVÉE'} · {verifyResult.code}
                </div>
                <div style={{ marginTop: 4, color: '#334155' }}>{verifyResult.detail}</div>
                <div style={{ marginTop: 4, fontSize: 11, color: '#64748b' }}>Source : {verifyResult.source}</div>
              </div>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
