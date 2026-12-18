import AlibabaTradeMessenger from './AlibabaTradeMessenger.jsx';
import React, { useEffect, useMemo, useState } from 'react';
import {
  EQM_SYNC_EVENT,
  loadAffiliateProfile,
  loadDisputes,
  loadEscrowOrders,
  loadPublications,
  loadUserRoles,
  printProformaInvoice,
  saveAffiliateProfile,
  saveDisputes,
  saveUserRoles,
} from '../../services/transversalEngine.ts';

const HUB_TABS = [
  { id: 'connect', label: '💬 CONNECT' },
  { id: 'publications', label: '📰 Actualités' },
  { id: 'copilot', label: '🤖 Copilote IA' },
  { id: 'orders', label: '🔐 Escrow & Reçus' },
  { id: 'disputes', label: '🛡️ SAV & Litiges' },
  { id: 'affiliate', label: '🤝 Affiliation' },
  { id: 'roles', label: '👤 Multi-Rôles' },
  { id: 'about', label: '🏛 Contact & Aide' },
];

const USER_ROLES_CATALOG = [
  { id: 'buyer', title: 'Acheteur (Particulier / Pro)', desc: 'Achats locaux, import, RFQ/LOI, e-Livret et protection séquestre.' },
  { id: 'seller', title: 'Vendeur / Distributeur Vérifié', desc: 'Publication d’offres locales ou internationales, suivi commandes et payouts.' },
  { id: 'provider', title: 'Prestataire / Technicien SAV', desc: 'Installation, maintenance, dépannage industriel et missions certifiées.' },
  { id: 'logistics', title: 'Transporteur / Transitaire / Douane', desc: 'Groupage, fret maritime/aérien, dédouanement et livraison inter-pays.' },
  { id: 'affiliate', title: 'Partenaire Affilié / Apporteur B2B', desc: 'Commissions récurrentes sur chaque vente ou devis industriel apporté.' },
];

const CONNECT_KEY = 'eqm_v9_connect_threads';

function maskAntiBypass(text) {
  return String(text || '')
    .replace(/(\+?\d[\d\s\-().]{7,}\d)/g, '[numéro masqué — protection séquestre CONNECT]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email masqué — protection séquestre CONNECT]');
}

export default function TransversalHubPanel({
  initialTab = 'connect',
  catalogV8 = [],
  localCountry = 'TG',
  currency = 'XOF',
  onOpenProduct,
  onOpenRfq,
  onToast,
}) {
  const [subTab, setSubTab] = useState(initialTab);
  const [tick, setTick] = useState(0);

  // Sync live with Admin changes
  useEffect(() => {
    const onSync = () => setTick((t) => t + 1);
    window.addEventListener(EQM_SYNC_EVENT, onSync);
    return () => window.removeEventListener(EQM_SYNC_EVENT, onSync);
  }, []);

  // CONNECT state
  const [threads, setThreads] = useState(() => {
    try {
      const raw = localStorage.getItem(CONNECT_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      {
        id: 'TH-1',
        peer: 'Desk Sourcing & Import EQUIPMALL',
        role: 'Conseiller Vérifié',
        messages: [
          { id: 'm1', from: 'peer', text: 'Bienvenue sur CONNECT R162. Toutes vos négociations sont horodatées et protégées contre la fraude.', time: '09:00' },
        ],
      },
      {
        id: 'TH-2',
        peer: 'Support Logistique & Douane UEMOA',
        role: 'Transitaire Partenaire',
        messages: [
          { id: 'm2', from: 'peer', text: 'Besoin d’une estimation de groupage Chine/Turquie/Europe vers votre pays ? Indiquez le produit et la destination.', time: '09:15' },
        ],
      },
    ];
  });
  const [activeThreadId, setActiveThreadId] = useState('TH-1');
  const [connectMsg, setConnectMsg] = useState('');

  // Copilot IA state
  const [aiQuery, setAiQuery] = useState('');
  const [aiHistory, setAiHistory] = useState([
    {
      role: 'assistant',
      text: 'Bonjour ! Je suis le Copilote IA EQUIPMALL. Décrivez un équipement, un budget ou un projet (ex: « congélateur solaire », « groupe électrogène 50 kVA », « import vers le Mali ») et je vous trouve les meilleures offres du catalogue.',
      matches: [],
    },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Disputes state
  const [disputeForm, setDisputeForm] = useState({ orderRef: '', mtcn: '', subject: '', description: '' });

  // Affiliate simulator
  const [affSimVolume, setAffSimVolume] = useState(1500000);

  const publications = useMemo(() => loadPublications().filter((p) => p.published), [tick]);
  const orders = useMemo(() => loadEscrowOrders(), [tick]);
  const disputes = useMemo(() => loadDisputes(), [tick]);
  const affiliate = useMemo(() => loadAffiliateProfile(), [tick]);
  const userRoles = useMemo(() => loadUserRoles(), [tick]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const sendConnectMessage = () => {
    const clean = maskAntiBypass(connectMsg).trim();
    if (!clean || !activeThread) return;
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const next = threads.map((t) =>
      t.id === activeThread.id
        ? {
            ...t,
            messages: [
              ...t.messages,
              { id: `u-${Date.now()}`, from: 'me', text: clean, time },
              {
                id: `r-${Date.now() + 1}`,
                from: 'peer',
                text: `Message bien reçu par ${t.peer} (destination ${localCountry}). Votre demande est enregistrée dans votre espace CONNECT sécurisé.`,
                time,
              },
            ],
          }
        : t
    );
    setThreads(next);
    try {
      localStorage.setItem(CONNECT_KEY, JSON.stringify(next));
    } catch {}
    setConnectMsg('');
  };

  const askAiCopilot = async () => {
    const q = aiQuery.trim();
    if (!q) return;
    setAiQuery('');
    setAiLoading(true);

    // Search real catalog locally
    const tokens = q.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    const matches = catalogV8
      .filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.division} ${p.sector} ${p.category} ${p.subcategory}`.toLowerCase();
        return tokens.some((tk) => hay.includes(tk));
      })
      .slice(0, 4);

    let replyText = '';
    try {
      const res = await fetch('/.netlify/functions/ai-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, country: localCountry, currency }),
      });
      if (res.ok) {
        const data = await res.json();
        replyText = data.reply || data.answer || '';
      }
    } catch {}

    if (!replyText) {
      if (matches.length > 0) {
        replyText = `J’ai identifié ${matches.length} offre(s) pertinente(s) dans le catalogue EQUIPMALL pour « ${q} » (destination ${localCountry} · ${currency}). Cliquez sur une offre ci-dessous pour comparer les vendeurs, calculer le coût rendu ou demander un devis LOI.`;
      } else {
        replyText = `Aucune fiche exacte trouvée en stock local pour « ${q} », mais EQUIPMALL peut sourcer cet équipement directement en usine (Chine, Turquie, Europe, Amériques) ou en import inter-pays vers ${localCountry}. Cliquez sur « Créer un Devis / RFQ » pour recevoir 3 offres sous 24h.`;
      }
    }

    setAiHistory((prev) => [
      ...prev,
      { role: 'user', text: q, matches: [] },
      { role: 'assistant', text: replyText, matches },
    ]);
    setAiLoading(false);
  };

  const submitDispute = (e) => {
    e.preventDefault();
    if (!disputeForm.subject.trim()) return;
    const item = {
      id: `SAV-${Date.now().toString(36).toUpperCase()}`,
      orderRef: disputeForm.orderRef.trim() || 'N/A',
      mtcn: disputeForm.mtcn.trim(),
      subject: disputeForm.subject.trim(),
      description: disputeForm.description.trim(),
      reporter: `Client (${localCountry})`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    saveDisputes([item, ...disputes]);
    setDisputeForm({ orderRef: '', mtcn: '', subject: '', description: '' });
    onToast?.(`Ticket SAV/Litige ${item.id} transmis immédiatement au pôle Médiation Admin.`);
  };

  const toggleRole = (roleId) => {
    const next = userRoles.includes(roleId)
      ? userRoles.filter((r) => r !== roleId)
      : [...userRoles, roleId];
    if (!next.length) return;
    saveUserRoles(next);
    onToast?.('Rôles de votre compte mis à jour.');
  };

  const shareText = (title) => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://equipmall-horizonxpert.netlify.app';
    const msg = `${title} — sur EQUIPMALL : ${url}`;
    if (navigator.share) {
      navigator.share({ title, text: msg, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
      onToast?.('Lien de partage copié dans le presse-papiers !');
    }
  };

  const cardStyle = {
    background: '#fff',
    borderRadius: 16,
    border: '1px solid #e2e8f0',
    padding: 16,
    boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
  };

  return (
    <section style={{ display: 'grid', gap: 14 }}>
      <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 60%, #6d28d9 100%)', color: '#fff', border: 'none' }}>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.6, color: '#fde68a', textTransform: 'uppercase' }}>
          Écosystème Transversal EQUIPMALL V9.0
        </div>
        <h2 style={{ margin: '4px 0 6px', fontSize: 19, fontWeight: 900 }}>
          Hub Services, CONNECT, IA, Escrow, SAV & Publications
        </h2>
        <div style={{ fontSize: 12.5, color: '#e2e8f0' }}>
          Tous les outils opérationnels reliés en temps réel à la Tour de Contrôle Admin (pays actif : {localCountry} · {currency}).
        </div>
      </div>

      {/* Navigation pills */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
        {HUB_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            style={{
              padding: '8px 13px',
              borderRadius: 999,
              border: subTab === t.id ? '1px solid #4c1d95' : '1px solid #cbd5e1',
              background: subTab === t.id ? '#4c1d95' : '#fff',
              color: subTab === t.id ? '#fff' : '#334155',
              fontSize: 12,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. CONNECT R162 — ALIBABA TRADE MESSENGER REALTIME (Supabase eqm_connect_messages) */}
      {subTab === 'connect' && (
        <AlibabaTradeMessenger
          open={true}
          inline={true}
          localCountry={localCountry}
          currency={currency}
          onOpenRfq={onOpenRfq}
          onToast={onToast}
        />
      )}

      {/* 2. PUBLICATIONS & ACTUALITÉS */}
      {subTab === 'publications' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {publications.length === 0 ? (
            <div style={cardStyle}>Aucune publication active pour le moment.</div>
          ) : (
            publications.map((pub) => (
              <article key={pub.id} style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ background: '#ede9fe', color: '#4c1d95', padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
                    {pub.category}
                  </span>
                  <span style={{ fontSize: 11, color: '#64748b' }}>
                    {new Date(pub.publishedAt).toLocaleDateString('fr-FR')} · {pub.author}
                  </span>
                </div>
                <h3 style={{ margin: '8px 0 6px', fontSize: 16, fontWeight: 900, color: '#0f172a' }}>{pub.title}</h3>
                <p style={{ margin: '0 0 8px', fontSize: 13, color: '#334155', fontWeight: 600 }}>{pub.summary}</p>
                <p style={{ margin: 0, fontSize: 12.5, color: '#475569', lineHeight: 1.55 }}>{pub.body}</p>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => shareText(pub.title)}
                    style={{ padding: '6px 11px', borderRadius: 9, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                  >
                    📤 Partager l’article
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* 3. COPILOTE IA */}
      {subTab === 'copilot' && (
        <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 15 }}>🤖 Copilote IA Sourcing & Catalogue</div>
          <div style={{ background: '#f8fafc', borderRadius: 12, padding: 12, maxHeight: 340, overflowY: 'auto', display: 'grid', gap: 10 }}>
            {aiHistory.map((m, i) => (
              <div
                key={i}
                style={{
                  background: m.role === 'user' ? '#4c1d95' : '#fff',
                  color: m.role === 'user' ? '#fff' : '#0f172a',
                  border: m.role === 'user' ? 'none' : '1px solid #e2e8f0',
                  padding: 10,
                  borderRadius: 12,
                  fontSize: 12.5,
                }}
              >
                <div>{m.text}</div>
                {m.matches?.length > 0 && (
                  <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
                    {m.matches.map((p) => (
                      <div
                        key={p.id}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: '#f5f3ff', padding: '7px 10px', borderRadius: 9 }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 12, color: '#1e1b4b' }}>{p.name}</div>
                        <button
                          type="button"
                          onClick={() => onOpenProduct?.(p)}
                          style={{ padding: '5px 10px', borderRadius: 8, border: 'none', background: '#4c1d95', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                        >
                          Voir
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askAiCopilot()}
              placeholder="Ex: congélateur solaire, groupe électrogène, presse à huile..."
              style={{ flex: 1, padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            <button
              type="button"
              disabled={aiLoading}
              onClick={askAiCopilot}
              style={{ padding: '10px 16px', borderRadius: 10, border: 'none', background: '#4c1d95', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
            >
              {aiLoading ? '...' : 'Demander'}
            </button>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onOpenRfq?.()}
              style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #4c1d95', background: '#fff', color: '#4c1d95', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              + Créer un Devis / RFQ sur mesure
            </button>
          </div>
        </div>
      )}

      {/* 4. MES COMMANDES ESCROW & PROFORMAS PDF */}
      {subTab === 'orders' && (
        <div style={{ display: 'grid', gap: 10 }}>
          {orders.length === 0 ? (
            <div style={cardStyle}>
              Aucune commande Séquestre enregistrée pour l’instant. Ajoutez un article au panier et cliquez sur « Payer sous Séquestre / Proforma PDF ».
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 14 }}>{ord.id} · MTCN : <span style={{ color: '#047857' }}>{ord.mtcn}</span></div>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>
                      {new Date(ord.createdAt).toLocaleString('fr-FR')} · {ord.paymentMethod} · {ord.buyerCountry}
                    </div>
                  </div>
                  <span style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800, height: 'fit-content' }}>
                    {ord.status}
                  </span>
                </div>
                <div style={{ marginTop: 8, fontWeight: 800, fontSize: 14, color: '#4c1d95' }}>
                  Total : {ord.totalXof.toLocaleString('fr-FR')} FCFA ({ord.items.length} ligne(s))
                </div>
                <div style={{ marginTop: 6, fontSize: 10, fontFamily: 'monospace', color: '#64748b', wordBreak: 'break-all' }}>
                  SHA-256 : {ord.sha256}
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    onClick={() => printProformaInvoice(ord)}
                    style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: '#4c1d95', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                  >
                    🖨️ Télécharger / Imprimer Facture Proforma PDF
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. SAV & LITIGES */}
      {subTab === 'disputes' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <form onSubmit={submitDispute} style={{ ...cardStyle, display: 'grid', gap: 9 }}>
            <div style={{ fontWeight: 900, fontSize: 14 }}>🛡️ Ouvrir un Ticket SAV / Médiation Séquestre</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
              <input
                value={disputeForm.orderRef}
                onChange={(e) => setDisputeForm({ ...disputeForm, orderRef: e.target.value })}
                placeholder="N° Commande (ex: ORD-...)"
                style={{ padding: 9, borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12.5 }}
              />
              <input
                value={disputeForm.mtcn}
                onChange={(e) => setDisputeForm({ ...disputeForm, mtcn: e.target.value })}
                placeholder="Code MTCN (optionnel)"
                style={{ padding: 9, borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12.5 }}
              />
            </div>
            <input
              required
              value={disputeForm.subject}
              onChange={(e) => setDisputeForm({ ...disputeForm, subject: e.target.value })}
              placeholder="Objet (ex: Retard livraison, pièce manquante, demande garantie...)"
              style={{ padding: 9, borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12.5 }}
            />
            <textarea
              rows={3}
              value={disputeForm.description}
              onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
              placeholder="Décrivez précisément le problème pour notre médiateur..."
              style={{ padding: 9, borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12.5 }}
            />
            <button
              type="submit"
              style={{ justifySelf: 'start', padding: '9px 15px', borderRadius: 10, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
            >
              Transmettre au pôle Médiation
            </button>
          </form>

          {disputes.length > 0 && (
            <div style={cardStyle}>
              <div style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 8 }}>Vos tickets ({disputes.length})</div>
              <div style={{ display: 'grid', gap: 8 }}>
                {disputes.map((d) => (
                  <div key={d.id} style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800 }}>
                      <span>{d.id} — {d.subject}</span>
                      <span style={{ color: d.status === 'resolved' ? '#047857' : '#b45309' }}>{d.status}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{d.description}</div>
                    {d.resolutionNote && (
                      <div style={{ marginTop: 6, fontSize: 11.5, color: '#047857', fontWeight: 700 }}>
                        Décision Médiation : {d.resolutionNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. AFFILIATION & PARRAINAGE */}
      {subTab === 'affiliate' && (
        <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
          <div style={{ fontWeight: 900, fontSize: 15 }}>🤝 Programme d’Affiliation & Apporteur d’Affaires EQUIPMALL</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
            <div style={{ background: '#f5f3ff', padding: 10, borderRadius: 11 }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>Votre Code</div>
              <div style={{ fontWeight: 900, color: '#4c1d95', fontSize: 14 }}>{affiliate.code}</div>
            </div>
            <div style={{ background: '#ecfdf5', padding: 10, borderRadius: 11 }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>Gains cumulés</div>
              <div style={{ fontWeight: 900, color: '#047857', fontSize: 14 }}>{affiliate.earnedXof.toLocaleString('fr-FR')} FCFA</div>
            </div>
            <div style={{ background: '#fff7ed', padding: 10, borderRadius: 11 }}>
              <div style={{ fontSize: 11, color: '#64748b' }}>Commission</div>
              <div style={{ fontWeight: 900, color: '#c2410c', fontSize: 14 }}>{affiliate.commissionRate} %</div>
            </div>
          </div>
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 800, fontSize: 12.5, marginBottom: 6 }}>Simulateur de revenus mensuels</div>
            <input
              type="range"
              min={200000}
              max={25000000}
              step={100000}
              value={affSimVolume}
              onChange={(e) => setAffSimVolume(Number(e.target.value))}
              style={{ width: '100%' }}
            />
            <div style={{ fontSize: 12.5, marginTop: 4 }}>
              Volume apporté : <strong>{affSimVolume.toLocaleString('fr-FR')} FCFA</strong> → Votre commission ({affiliate.commissionRate}%) :{' '}
              <strong style={{ color: '#047857' }}>{Math.round((affSimVolume * affiliate.commissionRate) / 100).toLocaleString('fr-FR')} FCFA</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const link = `https://equipmall-horizonxpert.netlify.app/?ref=${affiliate.code}`;
              navigator.clipboard?.writeText(link).catch(() => {});
              saveAffiliateProfile({ ...affiliate, clicks: affiliate.clicks + 1 });
              onToast?.(`Lien d'affiliation copié : ${link}`);
            }}
            style={{ justifySelf: 'start', padding: '9px 14px', borderRadius: 10, border: 'none', background: '#4c1d95', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
          >
            📋 Copier mon lien de parrainage
          </button>
        </div>
      )}

      {/* 7. MULTI-RÔLES */}
      {subTab === 'roles' && (
        <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 15 }}>👤 Un compte, plusieurs rôles</div>
          <div style={{ fontSize: 12.5, color: '#475569' }}>
            Activez simultanément les rôles adaptés à votre activité sur EQUIPMALL :
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {USER_ROLES_CATALOG.map((r) => {
              const active = userRoles.includes(r.id);
              return (
                <div
                  key={r.id}
                  onClick={() => toggleRole(r.id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    borderRadius: 12,
                    border: active ? '2px solid #4c1d95' : '1px solid #e2e8f0',
                    background: active ? '#f5f3ff' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>{r.title}</div>
                    <div style={{ fontSize: 11.5, color: '#475569' }}>{r.desc}</div>
                  </div>
                  <span style={{ fontWeight: 900, fontSize: 12, color: active ? '#4c1d95' : '#94a3b8' }}>
                    {active ? '✓ Actif' : '+ Activer'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. À PROPOS, AIDE & CONTACT OFFICIEL */}
      {subTab === 'about' && (
        <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 16, color: '#4c1d95' }}>🏛 EQUIPMALL — HorizonXpert Ecosystem</div>
          <p style={{ margin: 0, fontSize: 13, color: '#334155', lineHeight: 1.55 }}>
            Infrastructure numérique multi-pays combinant offres locales vérifiées (10 Pays Pilotes), import industriel et commercial ouvert au monde entier (249 pays), séquestre MTCN, e-Livret progressif, annuaire pro KYC et centre RFQ/LOI.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, background: '#f8fafc', padding: 12, borderRadius: 12, fontSize: 12.5 }}>
            <div>
              <strong>Identité Légale</strong><br />
              RCCM : TG-LFW-01-2025-A10-00914<br />
              NIF : 1002020014<br />
              Conformité : RGPD & Cadre UEMOA
            </div>
            <div>
              <strong>Contacts Officiels</strong><br />
              Email : horizonxpert1@gmail.com<br />
              Togo / Direct : +228 92 36 67 89 / +228 98 67 59 20<br />
              Mali : +223 70 07 75 81
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
