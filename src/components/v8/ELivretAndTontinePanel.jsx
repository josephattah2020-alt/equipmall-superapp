import React, { useMemo, useState } from 'react';

const WALLET_KEY = 'eqm_v10_client_escrow_wallet';
const GOALS_KEY = 'eqm_v10_elivret_tontine_goals';
const SITE_ORIGIN = 'https://equipmall-horizonxpert.netlify.app';

const COUNTRIES = [
  { code: 'TG', label: '🇹🇬 Togo' },
  { code: 'BJ', label: '🇧🇯 Bénin' },
  { code: 'ML', label: '🇲🇱 Mali' },
  { code: 'CI', label: '🇨🇮 Côte d’Ivoire' },
  { code: 'SN', label: '🇸🇳 Sénégal' },
  { code: 'BF', label: '🇧🇫 Burkina Faso' },
  { code: 'GH', label: '🇬🇭 Ghana' },
  { code: 'ALL', label: '🌍 Tous les pays' },
];

const PAYMENT_CHANNELS = [
  'TMoney / Mixx by Yas (Mobile Money)',
  'Moov Money / Flooz (Mobile Money)',
  'MTN MoMo / Orange Money / Wave',
  'Carte Bancaire Visa / Mastercard',
  'Virement Bancaire / Transfert Séquestre',
];

function loadWallet() {
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { availableXof: 0, escrowedXof: 0, transactions: [] };
}

function loadGoals() {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function makeShareUrl(productId) {
  return `${SITE_ORIGIN}/?item=${encodeURIComponent(productId)}#item-${encodeURIComponent(productId)}`;
}

function printElivretPassbook(goal) {
  const w = window.open('', '_blank', 'width=780,height=920');
  if (!w) return;
  const pct = Math.min(100, Math.round((goal.paidXof / Math.max(1, goal.targetXof)) * 100));
  const remain = Math.max(0, goal.targetXof - goal.paidXof);
  const rows = (goal.deposits || [])
    .map(
      (d, idx) =>
        `<tr><td>#${idx + 1}</td><td>${new Date(d.date).toLocaleString('fr-FR')}</td><td>${d.ref}</td><td>${d.channel}</td><td><strong>${Number(d.amount).toLocaleString('fr-FR')} FCFA</strong></td><td><span style="color:#0f766e;font-weight:800;">SÉQUESTRÉ</span></td></tr>`
    )
    .join('');

  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>e-Livret Officiel — ${goal.productName}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;padding:28px;max-width:740px;margin:0 auto;}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #5b21b6;padding-bottom:14px;margin-bottom:18px;}
    .title{font-size:20px;font-weight:900;color:#130d2e;} .meta{font-size:11.5px;color:#475569;margin-top:3px;}
    .box{display:flex;gap:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:16px;align-items:center;}
    .box img{width:88px;height:88px;object-fit:cover;border-radius:10px;border:1px solid #cbd5e1;}
    .kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;}
    .kpi div{border:1px solid #e2e8f0;border-radius:10px;padding:10px;background:#fff;}
    table{width:100%;border-collapse:collapse;font-size:12px;} th,td{border:1px solid #e2e8f0;padding:8px;text-align:left;} th{background:#f1f5f9;}
    .escrow{margin-top:16px;padding:12px;border-radius:10px;background:#f0fdfa;border:1px solid #5eead4;font-size:12px;color:#134e4a;}
  </style></head><body>
  <div class="head">
    <div>
      <div class="title">CARNET e-LIVRET & SÉQUESTRE MTCN — EQUIPMALL</div>
      <div class="meta">HorizonXpert Ecosystem · RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014</div>
      <div class="meta">Lomé, Togo · +228 92 36 67 89 / +223 70 07 75 81 · horizonxpert1@gmail.com</div>
    </div>
    <div style="text-align:right;font-size:12px;">
      <strong>Réf. Livret :</strong> ${goal.id}<br/>
      <strong>Code MTCN :</strong> ${goal.mtcnCode}<br/>
      <strong>Statut :</strong> ${goal.status}
    </div>
  </div>
  <div class="box">
    ${goal.productImage ? `<img loading="lazy" decoding="async" src="${goal.productImage}" alt="${goal.productName}" />` : ''}
    <div>
      <div style="font-size:15px;font-weight:900;">${goal.productName}</div>
      <div style="font-size:12px;color:#475569;margin-top:3px;">Vendeur : ${goal.sellerName} · Pays : ${goal.countryCode}</div>
      <div style="font-size:11.5px;color:#4f46e5;margin-top:4px;word-break:break-all;">Lien produit : ${goal.productUrl || SITE_ORIGIN}</div>
    </div>
  </div>
  <div class="kpi">
    <div><span style="font-size:11px;color:#64748b;">Prix Total Bloqué</span><br/><strong style="font-size:16px;">${goal.targetXof.toLocaleString('fr-FR')} FCFA</strong></div>
    <div><span style="font-size:11px;color:#64748b;">Total Cotisé Séquestré (${pct}%)</span><br/><strong style="font-size:16px;color:#059669;">${goal.paidXof.toLocaleString('fr-FR')} FCFA</strong></div>
    <div><span style="font-size:11px;color:#64748b;">Reste à Solder</span><br/><strong style="font-size:16px;color:#ea580c;">${remain.toLocaleString('fr-FR')} FCFA</strong></div>
  </div>
  <table>
    <thead><tr><th>#</th><th>Date & Heure</th><th>Référence</th><th>Canal</th><th>Montant</th><th>Séquestre</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="6">Aucun versement enregistré pour le moment.</td></tr>'}</tbody>
  </table>
  <div class="escrow">
    <strong>🔒 GARANTIE SÉQUESTRE CLIENT :</strong> Les fonds cotisés sur ce carnet e-Livret restent bloqués sur le compte séquestre rattaché au Wallet du client. Ni EQUIPMALL ni aucun vendeur tiers n’a accès à ces fonds avant le règlement intégral (100 %) et la validation de la livraison physique par le Code Secret MTCN du client.
  </div>
  <script>window.onload=function(){window.print();}</script></body></html>`);
  w.document.close();
}

export default function ELivretAndTontinePanel({
  catalogProducts = [],
  initialLocalProduct = null,
  defaultCountry = 'TG',
  onOpenProduct,
  onNotify,
}) {
  const [mode, setMode] = useState('elivret'); // 'elivret' | 'tontine'
  const [countryFilter, setCountryFilter] = useState(defaultCountry || 'TG');
  const [prodSearch, setProdSearch] = useState('');
  const [pasteLink, setPasteLink] = useState('');
  const [selectedProd, setSelectedProd] = useState(() => initialLocalProduct?.product || null);

  const [wallet, setWallet] = useState(() => loadWallet());
  const [goals, setGoals] = useState(() => loadGoals());

  // Recharge Wallet state
  const [topupAmount, setTopupAmount] = useState(25000);
  const [topupChannel, setTopupChannel] = useState(PAYMENT_CHANNELS[0]);

  // New goal config
  const [months, setMonths] = useState(6);
  const [members, setMembers] = useState(5);

  // Per-goal deposit input
  const [depositInputs, setDepositInputs] = useState({});
  const [depositChannels, setDepositChannels] = useState({});

  const localEligibleProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return (catalogProducts || [])
      .filter((p) => {
        const price = Number(p.offers?.[0]?.priceXof || p.price || 0);
        if (price <= 0) return false;
        const cCode = String(p.offers?.[0]?.originCountryCode || p.countryCode || 'TG').toUpperCase();
        if (countryFilter !== 'ALL' && cCode !== countryFilter) return false;
        if (q && !`${p.name} ${p.division || ''} ${p.category || ''}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 36);
  }, [catalogProducts, countryFilter, prodSearch]);

  // EQUIPMALL Alternative Credit Score (0–1000)
  const equipmallScore = useMemo(() => {
    const totalDeposits = goals.reduce((acc, g) => acc + (g.deposits?.length || 0), 0);
    const completed = goals.filter((g) => g.status === 'LIVRÉ & DÉBLOQUÉ' || g.paidXof >= g.targetXof).length;
    const raw = 320 + Math.min(350, totalDeposits * 45) + Math.min(200, completed * 120) + (wallet.escrowedXof > 0 ? 80 : 0);
    return Math.min(1000, raw);
  }, [goals, wallet]);

  const saveWallet = (next) => {
    setWallet(next);
    try { localStorage.setItem(WALLET_KEY, JSON.stringify(next)); } catch {}
  };

  const saveGoals = (next) => {
    setGoals(next);
    try { localStorage.setItem(GOALS_KEY, JSON.stringify(next)); } catch {}
  };

  const handleLoadFromLink = () => {
    const raw = pasteLink.trim();
    if (!raw) return;
    const m = raw.match(/(?:item=|#item-)([^&#\s]+)/i);
    const id = m ? decodeURIComponent(m[1]) : raw;
    const found = (catalogProducts || []).find((p) => p.id === id);
    if (found) {
      setSelectedProd(found);
      if (onNotify) onNotify(`Produit chargé depuis le lien : ${found.name}`);
    } else if (onNotify) {
      onNotify('Lien produit introuvable dans le catalogue local. Sélectionnez un produit dans la liste ci-dessous.');
    }
  };

  const handleWalletTopup = (e) => {
    e.preventDefault();
    const amt = Number(topupAmount) || 0;
    if (amt < 1000) return;
    const tx = {
      id: `WLT-${Date.now().toString().slice(-6)}`,
      type: 'RECHARGE',
      amount: amt,
      channel: topupChannel,
      date: new Date().toISOString(),
    };
    const next = {
      ...wallet,
      availableXof: wallet.availableXof + amt,
      transactions: [tx, ...(wallet.transactions || [])].slice(0, 30),
    };
    saveWallet(next);
    if (onNotify) onNotify(`+${amt.toLocaleString('fr-FR')} FCFA crédités sur votre Wallet Client via ${topupChannel}.`);
  };

  const handleStartGoal = () => {
    if (!selectedProd) {
      if (onNotify) onNotify('Veuillez d’abord sélectionner un produit local dans le catalogue ci-dessus.');
      return;
    }
    const price = Number(selectedProd.offers?.[0]?.priceXof || selectedProd.price || 0);
    if (price <= 0) return;
    const sellerName = selectedProd.offers?.[0]?.sellerName || 'EQUIPMALL Direct';
    const mtcn = `MTCN-${Math.floor(100000 + Math.random() * 900000)}`;
    const newGoal = {
      id: `ELV-${Date.now().toString().slice(-6)}`,
      mode,
      productId: selectedProd.id,
      productName: selectedProd.name,
      productImage: selectedProd.image,
      productUrl: makeShareUrl(selectedProd.id),
      sellerName,
      countryCode: countryFilter === 'ALL' ? defaultCountry : countryFilter,
      targetXof: price,
      paidXof: 0,
      months,
      members: mode === 'tontine' ? members : 1,
      mtcnCode: mtcn,
      status: 'EN COURS · SÉQUESTRE ACTIF',
      deposits: [],
      createdAt: new Date().toISOString(),
    };
    saveGoals([newGoal, ...goals]);
    if (onNotify) onNotify(`Carnet e-Livret ouvert pour "${selectedProd.name}" ! Chaque cotisation est séquestrée jusqu’à livraison.`);
  };

  const handleContribute = (goalId, useWallet = false) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal || goal.paidXof >= goal.targetXof) return;
    const remain = goal.targetXof - goal.paidXof;
    const desired = Math.min(remain, Number(depositInputs[goalId]) || Math.ceil(goal.targetXof / Math.max(2, goal.months)));
    if (desired <= 0) return;

    if (useWallet && wallet.availableXof < desired) {
      if (onNotify) onNotify(`Solde Wallet insuffisant (${wallet.availableXof.toLocaleString('fr-FR')} FCFA). Rechargez votre Wallet ou payez directement par Mobile Money.`);
      return;
    }

    const channel = useWallet ? 'Wallet Client EQUIPMALL' : (depositChannels[goalId] || PAYMENT_CHANNELS[0]);
    const deposit = {
      ref: `COT-${Date.now().toString().slice(-6)}`,
      amount: desired,
      channel,
      date: new Date().toISOString(),
    };

    const nextWallet = {
      ...wallet,
      availableXof: useWallet ? wallet.availableXof - desired : wallet.availableXof,
      escrowedXof: wallet.escrowedXof + desired,
      transactions: [
        { id: deposit.ref, type: 'SÉQUESTRE e-LIVRET', amount: desired, channel, date: deposit.date },
        ...(wallet.transactions || []),
      ].slice(0, 30),
    };
    saveWallet(nextWallet);

    const nextGoals = goals.map((g) => {
      if (g.id !== goalId) return g;
      const newPaid = g.paidXof + desired;
      const completed = newPaid >= g.targetXof;
      return {
        ...g,
        paidXof: newPaid,
        status: completed ? 'SOLDÉ 100 % · PRÊT À LIVRER (EN ATTENTE CODE MTCN)' : 'EN COURS · SÉQUESTRE ACTIF',
        deposits: [deposit, ...(g.deposits || [])],
      };
    });
    saveGoals(nextGoals);
    setDepositInputs((prev) => ({ ...prev, [goalId]: '' }));
    if (onNotify) onNotify(`Cotisation de ${desired.toLocaleString('fr-FR')} FCFA enregistrée et séquestrée dans votre e-Livret !`);
  };

  const handleConfirmDeliveryAndRelease = (goalId) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal || goal.paidXof < goal.targetXof) return;
    const nextGoals = goals.map((g) =>
      g.id === goalId ? { ...g, status: 'LIVRÉ & DÉBLOQUÉ', deliveredAt: new Date().toISOString() } : g
    );
    saveGoals(nextGoals);
    const nextWallet = {
      ...wallet,
      escrowedXof: Math.max(0, wallet.escrowedXof - goal.paidXof),
      transactions: [
        { id: `REL-${Date.now().toString().slice(-6)}`, type: 'DÉBLOCAGE VENDEUR MTCN', amount: goal.paidXof, channel: goal.mtcnCode, date: new Date().toISOString() },
        ...(wallet.transactions || []),
      ].slice(0, 30),
    };
    saveWallet(nextWallet);
    if (onNotify) onNotify(`Livraison confirmée (${goal.mtcnCode}) ! Les fonds séquestrés sont officiellement débloqués au vendeur.`);
  };

  const copyLink = (url) => {
    try {
      navigator.clipboard.writeText(url);
      if (onNotify) onNotify('Lien partageable du produit copié !');
    } catch {
      if (onNotify) onNotify(url);
    }
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '12px 14px 120px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        role="note"
        style={{
          background: '#FFFBEB',
          border: '1px solid #F59E0B',
          borderRadius: 12,
          padding: '10px 14px',
          fontSize: 12.5,
          lineHeight: 1.45,
          color: '#78350F',
        }}
      >
        <strong>Mode aperçu / simulation (non bancaire) :</strong> EQUIPMALL n’est ni une banque ni un dépositaire de fonds. Les soldes et objectifs affichés dans ce navigateur sont indicatifs tant que le circuit serveur et le partenaire de paiement habilité ne sont pas confirmés.
      </div>
      {/* En-tête Wallet Client Séquestré + EQUIPMALL Credit Score */}
      <div style={{ background: 'linear-gradient(135deg, #130D2E 0%, #3B0764 55%, #0F766E 100%)', color: '#fff', borderRadius: 18, padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 900, color: '#99f6e4', textTransform: 'uppercase' }}>
            WALLET CLIENT & SÉQUESTRE MTCN
          </div>
          <h2 style={{ margin: '4px 0', fontSize: 19, fontWeight: 900 }}>e-Livret & Tontine Produits Locaux</h2>
          <div style={{ fontSize: 12, opacity: 0.9, lineHeight: 1.45 }}>
            Choisissez un vrai produit local, cotisez petit à petit sur votre compte séquestré. Le vendeur n’a accès aux fonds qu’après solde 100 % et livraison confirmée.
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
          <div style={{ fontSize: 11, opacity: 0.85 }}>Wallet Disponible : <strong>{wallet.availableXof.toLocaleString('fr-FR')} FCFA</strong></div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>Fonds Séquestrés (Bloqués) :</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: '#5eead4' }}>{wallet.escrowedXof.toLocaleString('fr-FR')} FCFA</div>
          <div style={{ fontSize: 10.5, color: '#fde68a', fontWeight: 700 }}>🔒 100 % protégé — Inaccessible au vendeur avant livraison</div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>
          <div style={{ fontSize: 11, opacity: 0.85 }}>EQUIPMALL Score Crédit PME</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#fdba74' }}>{equipmallScore} / 1000</div>
          <div style={{ fontSize: 10.5, opacity: 0.9 }}>
            {equipmallScore >= 650 ? '📊 Score indicatif (soumis à étude partenaire habilité)' : '📈 Cotisez régulièrement pour débloquer le Crédit-Bail PME'}
          </div>
        </div>
      </div>

      {/* Recharge Rapide Wallet Client */}
      <form onSubmit={handleWalletTopup} style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <strong style={{ fontSize: 13, color: '#0f172a' }}>💳 Alimenter mon Wallet Client :</strong>
        <input
          type="number"
          min={1000}
          step={1000}
          value={topupAmount}
          onChange={(e) => setTopupAmount(Number(e.target.value))}
          style={{ width: 130, padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
        />
        <select value={topupChannel} onChange={(e) => setTopupChannel(e.target.value)} style={{ flex: '1 1 200px', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }}>
          {PAYMENT_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0f766e', color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>
          + Créditer Wallet
        </button>
      </form>

      {/* Sélecteur de Produit Local par Pays + Lien Produit Partageable */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 900, color: '#0f172a' }}>
            1. Sélectionner un produit local à acquérir (ou coller son lien EQUIPMALL)
          </h3>
          <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: 3, borderRadius: 999, gap: 4 }}>
            <button type="button" onClick={() => setMode('elivret')} style={{ padding: '6px 12px', borderRadius: 999, border: 'none', background: mode === 'elivret' ? '#5b21b6' : 'transparent', color: mode === 'elivret' ? '#fff' : '#334155', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              💳 e-Livret Personnel
            </button>
            <button type="button" onClick={() => setMode('tontine')} style={{ padding: '6px 12px', borderRadius: 999, border: 'none', background: mode === 'tontine' ? '#ea580c' : 'transparent', color: mode === 'tontine' ? '#fff' : '#334155', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              🤝 Tontine Groupe
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} style={{ padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5, fontWeight: 700 }}>
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
          <input
            value={prodSearch}
            onChange={(e) => setProdSearch(e.target.value)}
            placeholder="Filtrer un produit local (congélateur, climatiseur, solaire...)"
            style={{ flex: '1 1 200px', padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5 }}
          />
          <div style={{ display: 'flex', gap: 6, flex: '1 1 240px' }}>
            <input
              value={pasteLink}
              onChange={(e) => setPasteLink(e.target.value)}
              placeholder="Ou coller un lien produit EQUIPMALL (?item=...)"
              style={{ flex: 1, padding: '9px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
            <button type="button" onClick={handleLoadFromLink} style={{ padding: '9px 12px', borderRadius: 10, border: 'none', background: '#1e293b', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              Charger
            </button>
          </div>
        </div>

        {/* Grille horizontale de sélection rapide des vrais produits locaux */}
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
          {localEligibleProducts.map((p) => {
            const price = Number(p.offers?.[0]?.priceXof || p.price || 0);
            const isSel = selectedProd?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedProd(p)}
                style={{
                  minWidth: 185,
                  maxWidth: 185,
                  borderRadius: 12,
                  border: isSel ? '2px solid #5b21b6' : '1px solid #e2e8f0',
                  background: isSel ? '#f5f3ff' : '#fff',
                  padding: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <img loading="lazy" decoding="async" src={p.image} alt={p.name} style={{ width: '100%', height: 92, objectFit: 'contain', borderRadius: 8, background: '#f8fafc' }} />
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0f172a', lineHeight: 1.25, height: 30, overflow: 'hidden' }}>{p.name}</div>
                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#5b21b6' }}>{price.toLocaleString('fr-FR')} FCFA</div>
                <div style={{ fontSize: 10, color: '#059669', fontWeight: 800 }}>
                  {isSel ? '✓ Produit sélectionné' : 'Cliquer pour choisir'}
                </div>
              </div>
            );
          })}
        </div>

        {selectedProd && (() => {
          const price = Number(selectedProd.offers?.[0]?.priceXof || selectedProd.price || 0);
          const perStep = Math.ceil(price / Math.max(1, mode === 'tontine' ? members : months));
          const shareUrl = makeShareUrl(selectedProd.id);
          return (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 14, padding: 12, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flex: '1 1 260px' }}>
                <img loading="lazy" decoding="async" src={selectedProd.image} alt={selectedProd.name} style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 10, background: '#fff', border: '1px solid #e2e8f0' }} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 900, color: '#0f172a' }}>{selectedProd.name}</div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#5b21b6' }}>Prix bloqué : {price.toLocaleString('fr-FR')} FCFA</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => copyLink(shareUrl)} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                      🔗 Copier le lien produit
                    </button>
                    {onOpenProduct && (
                      <button type="button" onClick={() => onOpenProduct(selectedProd)} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #c7d2fe', background: '#eef2ff', color: '#3730a3', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                        👁️ Voir la fiche
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                {mode === 'elivret' ? (
                  <label style={{ fontSize: 12, fontWeight: 800 }}>
                    Durée ({months} mois · ~{perStep.toLocaleString('fr-FR')} F/m)
                    <input type="range" min={2} max={18} value={months} onChange={(e) => setMonths(Number(e.target.value))} style={{ display: 'block', width: 150 }} />
                  </label>
                ) : (
                  <label style={{ fontSize: 12, fontWeight: 800 }}>
                    Membres ({members} · ~{perStep.toLocaleString('fr-FR')} F/tour)
                    <input type="range" min={3} max={15} value={members} onChange={(e) => setMembers(Number(e.target.value))} style={{ display: 'block', width: 150 }} />
                  </label>
                )}
                <button
                  type="button"
                  onClick={handleStartGoal}
                  style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#5b21b6', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}
                >
                  ✓ Ouvrir ce Carnet e-Livret
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Carnets e-Livret & Tontines Actifs (Chaque sous cotisé visible + imprimable + déblocage MTCN) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0f172a' }}>
          📒 Mes Carnets e-Livret & Cotisations Séquestrées ({goals.length})
        </h3>
        {goals.length === 0 ? (
          <div style={{ background: '#fff', border: '1px dashed #cbd5e1', borderRadius: 14, padding: 18, textAlign: 'center', fontSize: 13, color: '#64748b' }}>
            Sélectionnez un produit local ci-dessus puis cliquez sur <strong>« Ouvrir ce Carnet e-Livret »</strong> pour commencer à cotiser petit à petit sur votre compte séquestré.
          </div>
        ) : (
          goals.map((g) => {
            const pct = Math.min(100, Math.round((g.paidXof / Math.max(1, g.targetXof)) * 100));
            const remain = Math.max(0, g.targetXof - g.paidXof);
            const isComplete = g.paidXof >= g.targetXof;
            const isDelivered = g.status === 'LIVRÉ & DÉBLOQUÉ';

            return (
              <div key={g.id} style={{ background: '#fff', borderRadius: 16, border: '1px solid #cbd5e1', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    {g.productImage && (
                      <img loading="lazy" decoding="async" src={g.productImage} alt={g.productName} style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }} />
                    )}
                    <div>
                      <div style={{ fontSize: 14.5, fontWeight: 900, color: '#0f172a' }}>{g.productName}</div>
                      <div style={{ fontSize: 11.5, color: '#475569' }}>
                        {g.mode === 'tontine' ? `Tontine ${g.members} membres` : `e-Livret ${g.months} mois`} · Vendeur : {g.sellerName} · Code : <strong>{g.mtcnCode}</strong>
                      </div>
                      <span style={{ display: 'inline-block', marginTop: 4, fontSize: 10.5, fontWeight: 900, padding: '2px 8px', borderRadius: 999, background: isDelivered ? '#dcfce7' : isComplete ? '#fef3c7' : '#f0fdfa', color: isDelivered ? '#166534' : isComplete ? '#92400e' : '#0f766e' }}>
                        {g.status}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => copyLink(g.productUrl)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                      🔗 Lien Produit
                    </button>
                    <button type="button" onClick={() => printElivretPassbook(g)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #5b21b6', background: '#f5f3ff', color: '#5b21b6', fontWeight: 900, fontSize: 11.5, cursor: 'pointer' }}>
                      🖨️ Imprimer e-Livret
                    </button>
                  </div>
                </div>

                {/* Progression */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, marginBottom: 4 }}>
                    <span style={{ color: '#059669' }}>Séquestré : {g.paidXof.toLocaleString('fr-FR')} FCFA ({pct} %)</span>
                    <span style={{ color: '#ea580c' }}>Reste : {remain.toLocaleString('fr-FR')} FCFA / {g.targetXof.toLocaleString('fr-FR')} FCFA</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #5b21b6, #10b981)', transition: 'width 0.3s' }} />
                  </div>
                </div>

                {/* Action cotisation ou déblocage MTCN */}
                {!isComplete ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', background: '#f8fafc', padding: 10, borderRadius: 10 }}>
                    <input
                      type="number"
                      min={500}
                      max={remain}
                      placeholder={`Montant (ex: ${Math.min(remain, Math.ceil(g.targetXof / Math.max(2, g.months))).toLocaleString('fr-FR')})`}
                      value={depositInputs[g.id] || ''}
                      onChange={(e) => setDepositInputs((prev) => ({ ...prev, [g.id]: e.target.value }))}
                      style={{ width: 170, padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }}
                    />
                    <select
                      value={depositChannels[g.id] || PAYMENT_CHANNELS[0]}
                      onChange={(e) => setDepositChannels((prev) => ({ ...prev, [g.id]: e.target.value }))}
                      style={{ flex: '1 1 190px', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12 }}
                    >
                      {PAYMENT_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button type="button" onClick={() => handleContribute(g.id, false)} style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: '#059669', color: '#fff', fontWeight: 900, fontSize: 12, cursor: 'pointer' }}>
                      + Cotiser (Mobile Money / Carte)
                    </button>
                    <button type="button" onClick={() => handleContribute(g.id, true)} style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: '#5b21b6', color: '#fff', fontWeight: 900, fontSize: 12, cursor: 'pointer' }}>
                      Depuis mon Wallet
                    </button>
                  </div>
                ) : !isDelivered ? (
                  <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: 10, padding: 12, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontSize: 12.5, color: '#065f46', fontWeight: 800 }}>
                      🎉 Objectif 100 % soldé ! Vérifiez votre produit à la livraison puis validez le code <strong>{g.mtcnCode}</strong> pour libérer les fonds au vendeur.
                    </div>
                    <button type="button" onClick={() => handleConfirmDeliveryAndRelease(g.id)} style={{ padding: '9px 14px', borderRadius: 8, border: 'none', background: '#059669', color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>
                      📦 Confirmer Livraison & Débloquer Séquestre
                    </button>
                  </div>
                ) : null}

                {/* Journal détaillé de chaque sous cotisé */}
                {g.deposits && g.deposits.length > 0 && (
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
                      Historique des cotisations ({g.deposits.length}) :
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 130, overflowY: 'auto' }}>
                      {g.deposits.map((d) => (
                        <div key={d.ref} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 11.5, padding: '4px 8px', background: '#f8fafc', borderRadius: 6 }}>
                          <span><strong>{d.ref}</strong> · {new Date(d.date).toLocaleDateString('fr-FR')} · {d.channel}</span>
                          <strong style={{ color: '#0f766e' }}>+{Number(d.amount).toLocaleString('fr-FR')} FCFA (Séquestré)</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
