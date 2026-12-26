import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  getSupabaseClient,
  sendConnectReply,
  subscribeConnectMessages,
} from '../../services/supabaseRealtime.ts';
import { formatProductPrice } from '../../utils/pricingEngine.ts';
import { translateEuleText } from '../../eule/euleEngine.js';

function fmtPrice(amountXof, name, lang, currency) {
  const n = Number(amountXof || 0);
  if (n <= 0) return 'Sur devis';
  try {
    const info = formatProductPrice({ price: n, priceOnQuote: false, name: name || '' }, { lang, currency });
    if (typeof info === 'string') return info;
    return info?.formatted || `${n.toLocaleString('fr-FR')} FCFA`;
  } catch {
    return `${n.toLocaleString('fr-FR')} FCFA`;
  }
}

const LOCAL_CACHE_KEY = 'eqm_v99_multi_supplier_inbox';

function maskAntiBypass(text) {
  return String(text || '')
    .replace(/(\+?\d[\d\s\-().]{7,}\d)/g, '[numéro masqué — utilisez le chat séquestre EQUIPMALL]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email masqué — utilisez le chat séquestre EQUIPMALL]');
}

const QUICK_B2B_PROMPTS = [
  '💰 Quel est votre meilleur prix pour commande en gros (MOQ) ?',
  '🎬 Pouvez-vous m’envoyer une vidéo ou des photos supplémentaires ?',
  '🚚 Quel est le délai et coût de livraison vers mon pays ?',
  '📄 Pouvez-vous m’envoyer une facture proforma / LOI ?',
];

const CORE_DESKS = [
  { name: 'EQUIPMALL Service Clients', role: 'Support & Médiation Séquestre MTCN', country: 'TG', isSupport: true },
  { name: 'Desk Sourcing Import (Usines)', role: 'Groupage Chine / Turquie / Europe', country: 'INTL', isSupport: true },
  { name: 'Logistique & Douane CIF', role: 'Fret Maritime, Aérien & Transit', country: 'INTL', isSupport: true },
];

export default function AlibabaTradeMessenger({
  open = true,
  inline = false,
  product = null,
  initialPeer = null,
  catalogProducts = [],
  localCountry = 'TG',
  currency = 'XOF',
  activeLang = 'fr',
  onClose,
  onOpenRfq,
  onToast,
}) {
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      {
        id: 'welcome-desk',
        peer: 'EQUIPMALL Service Clients',
        sender: 'EQUIPMALL Service Clients',
        recipient: 'Acheteur',
        body: 'Bienvenue dans votre Messagerie Multi-Fournisseurs EQUIPMALL. Choisissez n’importe quel fournisseur ou prestataire des 10 marketplaces pour discuter en direct, partager des photos/vidéos et négocier sous protection Séquestre MTCN.',
        read: false,
        created_at: new Date().toISOString(),
      },
    ];
  });

  const targetInitialPeer = initialPeer || product?.offers?.[0]?.sellerName || null;
  const [viewMode, setViewMode] = useState(targetInitialPeer ? 'chat' : 'inbox'); // 'inbox' | 'chat'
  const [activePeer, setActivePeer] = useState(targetInitialPeer || 'EQUIPMALL Service Clients');
  const [inboxFilter, setInboxFilter] = useState('all'); // 'all' | 'unread' | 'suppliers' | 'support'
  const [searchPeer, setSearchPeer] = useState('');
  const [autoTranslateChat, setAutoTranslateChat] = useState(activeLang !== 'fr');
  const [draft, setDraft] = useState('');
  const [videoLinkInput, setVideoLinkInput] = useState('');
  const [showVideoBox, setShowVideoBox] = useState(false);
  const [sending, setSending] = useState(false);
  const [rtStatus, setRtStatus] = useState('LOCAL');
  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  const buyerLabel = useMemo(() => {
    try {
      return localStorage.getItem('eqm_v91_chat_buyer_name') || `Acheteur (${localCountry})`;
    } catch {
      return `Acheteur (${localCountry})`;
    }
  }, [localCountry]);

  useEffect(() => {
    const p = initialPeer || product?.offers?.[0]?.sellerName;
    if (p) {
      setActivePeer(p);
      setViewMode('chat');
    }
  }, [initialPeer, product]);

  // Connexion Supabase Realtime eqm_connect_messages
  useEffect(() => {
    const sb = getSupabaseClient();
    if (sb) {
      sb.from('eqm_connect_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(80)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setMessages((prev) => {
              const map = new Map();
              for (const m of prev) map.set(m.id, m);
              for (const m of data) {
                map.set(m.id, { ...m, peer: m.peer || m.recipient || m.sender || 'EQUIPMALL Service Clients', read: true });
              }
              return Array.from(map.values()).sort(
                (a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
              );
            });
          }
        })
        .catch(() => {});
    }
    const unsub = subscribeConnectMessages(
      (incoming) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          const next = [...prev, { ...incoming, peer: incoming.peer || incoming.sender || 'EQUIPMALL Service Clients', read: false }];
          try {
            localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next.slice(-150)));
          } catch {}
          return next;
        });
      },
      (status) => setRtStatus(status || 'LOCAL')
    );
    return () => unsub?.();
  }, []);

  useEffect(() => {
    if (viewMode === 'chat') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, activePeer, viewMode]);

  // Liste dynamique de TOUS les fournisseurs & prestataires des 10 marketplaces
  const suppliersDirectory = useMemo(() => {
    const map = new Map();
    for (const d of CORE_DESKS) {
      map.set(d.name, { ...d, count: 0 });
    }
    if (product?.offers?.[0]?.sellerName) {
      const o = product.offers[0];
      map.set(o.sellerName, {
        name: o.sellerName,
        role: `${product.division || 'Marketplace'} · ${o.sellerCity || 'Vérifié'}`,
        country: o.sellerCountry || 'TG',
        isSupport: false,
        count: 1,
      });
    }
    for (const p of catalogProducts || []) {
      const seller = p?.offers?.[0]?.sellerName || p?.seller;
      if (!seller) continue;
      if (!map.has(seller)) {
        map.set(seller, {
          name: seller,
          role: `${p.division || p.marketplace || 'Marketplace'} · Fournisseur vérifié`,
          country: p?.offers?.[0]?.sellerCountry || p?.originCountry || 'TG',
          isSupport: false,
          count: 1,
        });
      } else {
        map.get(seller).count += 1;
      }
    }
    for (const m of messages) {
      const peer = m.peer || (m.sender !== buyerLabel ? m.sender : m.recipient);
      if (peer && !map.has(peer)) {
        map.set(peer, { name: peer, role: 'Fournisseur Marketplace', country: 'INTL', isSupport: false, count: 0 });
      }
    }

    return Array.from(map.values()).map((entry) => {
      const threadMsgs = messages.filter(
        (m) => m.peer === entry.name || m.sender === entry.name || m.recipient === entry.name
      );
      const last = threadMsgs[threadMsgs.length - 1] || null;
      const unread = threadMsgs.filter((m) => m.sender !== buyerLabel && !m.read).length;
      return { ...entry, lastMsg: last, unread, msgCount: threadMsgs.length };
    }).sort((a, b) => {
      if (b.unread !== a.unread) return b.unread - a.unread;
      const ta = a.lastMsg ? new Date(a.lastMsg.created_at || 0).getTime() : 0;
      const tb = b.lastMsg ? new Date(b.lastMsg.created_at || 0).getTime() : 0;
      if (tb !== ta) return tb - ta;
      return b.count - a.count;
    });
  }, [catalogProducts, messages, product, buyerLabel]);

  const totalUnread = useMemo(
    () => suppliersDirectory.reduce((acc, s) => acc + s.unread, 0),
    [suppliersDirectory]
  );

  const filteredDirectory = useMemo(() => {
    const q = searchPeer.trim().toLowerCase();
    return suppliersDirectory.filter((s) => {
      if (inboxFilter === 'unread' && s.unread === 0) return false;
      if (inboxFilter === 'suppliers' && s.isSupport) return false;
      if (inboxFilter === 'support' && !s.isSupport) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.role || '').toLowerCase().includes(q) ||
        (s.lastMsg?.body || '').toLowerCase().includes(q)
      );
    });
  }, [suppliersDirectory, inboxFilter, searchPeer]);

  const activeThreadMessages = useMemo(
    () =>
      messages.filter(
        (m) => m.peer === activePeer || m.sender === activePeer || m.recipient === activePeer
      ),
    [messages, activePeer]
  );

  const openThread = (peerName) => {
    setActivePeer(peerName);
    setViewMode('chat');
    setMessages((prev) => {
      const next = prev.map((m) =>
        m.peer === peerName || m.sender === peerName ? { ...m, read: true } : m
      );
      try {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next.slice(-150)));
      } catch {}
      return next;
    });
  };

  const pushMessage = async ({ text = '', mediaType = null, mediaUrl = '' }) => {
    const clean = maskAntiBypass(text.trim());
    if (!clean && !mediaUrl) return;
    setSending(true);
    const newMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      peer: activePeer,
      sender: buyerLabel,
      recipient: activePeer,
      subject: product ? `Produit : ${product.name}` : `Discussion ${activePeer}`,
      body: clean || (mediaType === 'image' ? '[Photo envoyée]' : '[Vidéo envoyée]'),
      mediaType,
      mediaUrl,
      read: true,
      created_at: new Date().toISOString(),
    };

    const autoAck = {
      id: `ack-${Date.now() + 1}`,
      peer: activePeer,
      sender: activePeer,
      recipient: buyerLabel,
      body: `Merci pour votre message ! Le conseiller ${activePeer} a bien reçu votre demande${product ? ` concernant « ${product.name} »` : ''} et vous prépare une réponse chiffrée (prix, délai, disponibilité) sous quelques minutes.`,
      read: true,
      created_at: new Date(Date.now() + 800).toISOString(),
    };

    setMessages((prev) => {
      const next = [...prev, newMsg, autoAck];
      try {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next.slice(-150)));
      } catch {}
      return next;
    });

    try {
      await sendConnectReply({
        sender: buyerLabel,
        recipient: activePeer,
        subject: newMsg.subject,
        body: newMsg.body,
      });
    } catch {}

    setDraft('');
    setVideoLinkInput('');
    setShowVideoBox(false);
    setSending(false);
    onToast?.(`Message envoyé à ${activePeer}`);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        pushMessage({ text: draft || `Photo jointe (${file.name})`, mediaType: 'image', mediaUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!open) return null;

  const containerStyle = inline
    ? { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 560, color: '#0f172a' }
    : { position: 'fixed', inset: 0, zIndex: 760, background: '#f8fafc', display: 'flex', flexDirection: 'column', color: '#0f172a' };

  return (
    <div style={containerStyle}>
      {/* EN-TÊTE MESSAGERIE ALIBABA */}
      <div style={{ background: '#130d2e', color: '#fff', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          {viewMode === 'chat' && (
            <button
              type="button"
              onClick={() => setViewMode('inbox')}
              style={{ border: '1px solid rgba(255,255,255,.25)', background: 'rgba(255,255,255,.1)', color: '#fff', borderRadius: 8, padding: '5px 9px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              ← Boîte
            </button>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {viewMode === 'inbox' ? `Messagerie (${suppliersDirectory.length} fournisseurs)` : activePeer}
            </div>
            <div style={{ fontSize: 11, color: '#c4b5fd' }}>
              {viewMode === 'inbox'
                ? 'Chat multi-fournisseurs & prestataires · Séquestre MTCN'
                : `En ligne · ${rtStatus === 'SUBSCRIBED' ? 'Temps réel Supabase' : 'Synchronisé'}`}
            </div>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{ border: '1px solid rgba(255,255,255,.25)', background: 'rgba(255,255,255,.12)', color: '#fff', borderRadius: 9, padding: '6px 11px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
          >
            Fermer ✕
          </button>
        )}
      </div>

      {/* VUE 1 : BOÎTE DE RÉCEPTION MULTI-FOURNISSEURS (STYLE ALIBABA) */}
      {viewMode === 'inbox' ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'grid', gap: 10, alignContent: 'start' }}>
          {/* Barre de recherche */}
          <input
            value={searchPeer}
            onChange={(e) => setSearchPeer(e.target.value)}
            placeholder="Rechercher des messages ou des fournisseurs"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontSize: 13, boxSizing: 'border-box' }}
          />

          {/* Onglets filtres */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              ['all', `Tous (${suppliersDirectory.length})`],
              ['unread', `Non lus (${totalUnread})`],
              ['suppliers', 'Fournisseurs'],
              ['support', 'Service clients'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setInboxFilter(k)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: inboxFilter === k ? '1.5px solid #5b21b6' : '1px solid #cbd5e1',
                  background: inboxFilter === k ? '#f5f3ff' : '#fff',
                  color: inboxFilter === k ? '#5b21b6' : '#334155',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Liste des fournisseurs / conversations */}
          <div style={{ display: 'grid', gap: 8 }}>
            {filteredDirectory.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => openThread(s.name)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  padding: '11px 12px',
                  borderRadius: 14,
                  border: '1px solid #e2e8f0',
                  background: '#fff',
                  textAlign: 'left',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: s.isSupport ? 'linear-gradient(135deg,#5b21b6,#ea580c)' : '#ede9fe',
                    color: s.isSupport ? '#fff' : '#5b21b6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 16,
                    flexShrink: 0,
                  }}
                >
                  {s.name.slice(0, 2).toUpperCase()}
                  {s.unread > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -3,
                        right: -3,
                        minWidth: 18,
                        height: 18,
                        borderRadius: 999,
                        background: '#dc2626',
                        color: '#fff',
                        fontSize: 10,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 4px',
                      }}
                    >
                      {s.unread}
                    </span>
                  )}
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 900, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.name}
                    </span>
                    <span style={{ fontSize: 10.5, color: '#64748b', flexShrink: 0 }}>
                      {s.lastMsg ? new Date(s.lastMsg.created_at).toLocaleDateString('fr-FR') : s.country}
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: '#5b21b6', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.role}{s.count > 0 ? ` · ${s.count} offre(s)` : ''}
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.lastMsg ? s.lastMsg.body : 'Touchez pour démarrer une discussion directe'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* VUE 2 : CONVERSATION EN DIRECT AVEC CE FOURNISSEUR */
        <>
          {/* Carte produit en contexte + bouton traduction chat */}
          <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {product ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
                {product.image && <img loading="lazy" decoding="async" src={product.image} alt="" style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc' }} />}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {product.name}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#ea580c' }}>
                    {product.offers?.[0]?.priceXof > 0
                      ? fmtPrice(product.offers[0].priceXof, product.name, activeLang, currency)
                      : 'Sur devis / LOI'}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Discussion sécurisée · Séquestre MTCN</div>
            )}

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => setAutoTranslateChat((v) => !v)}
                style={{
                  padding: '5px 9px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  background: autoTranslateChat ? '#ede9fe' : '#fff',
                  color: autoTranslateChat ? '#5b21b6' : '#334155',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                🌐 {autoTranslateChat ? 'Traduction ON' : 'Traduire le chat'}
              </button>
              {product && onOpenRfq && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenRfq(product);
                  }}
                  style={{ padding: '5px 9px', borderRadius: 8, border: 'none', background: '#ea580c', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                >
                  📄 Devis / LOI
                </button>
              )}
            </div>
          </div>

          {/* Fil de messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'grid', gap: 10, alignContent: 'start' }}>
            {activeThreadMessages.length === 0 && (
              <div style={{ textAlign: 'center', padding: 18, background: '#fff', borderRadius: 14, border: '1px dashed #cbd5e1', fontSize: 12.5, color: '#475569' }}>
                Démarrez la discussion avec <strong>{activePeer}</strong>. Vous pouvez envoyer un texte, une photo produit ou un lien vidéo.
              </div>
            )}

            {activeThreadMessages.map((m) => {
              const mine = m.sender === buyerLabel;
              const displayedBody =
                autoTranslateChat && activeLang !== 'fr' ? translateEuleText(m.body, activeLang) : m.body;
              return (
                <div
                  key={m.id}
                  style={{
                    justifySelf: mine ? 'end' : 'start',
                    maxWidth: '84%',
                    background: mine ? '#5b21b6' : '#fff',
                    color: mine ? '#fff' : '#0f172a',
                    border: mine ? 'none' : '1px solid #e2e8f0',
                    borderRadius: 14,
                    padding: '9px 12px',
                    fontSize: 13,
                    lineHeight: 1.45,
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 800, opacity: 0.78, marginBottom: 3 }}>
                    {m.sender} · {new Date(m.created_at || Date.now()).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  {m.mediaType === 'image' && m.mediaUrl && (
                    <img loading="lazy" decoding="async" src={m.mediaUrl} alt="Pièce jointe" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 10, marginBottom: 6, display: 'block' }} />
                  )}
                  {m.mediaType === 'video' && m.mediaUrl && (
                    <a href={m.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginBottom: 6, color: mine ? '#fde68a' : '#5b21b6', fontWeight: 800, textDecoration: 'underline' }}>
                      🎬 Voir la vidéo jointe
                    </a>
                  )}
                  <div>{displayedBody}</div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {/* Prompts rapides B2B */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 12px', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
            {QUICK_B2B_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => pushMessage({ text: q })}
                style={{ whiteSpace: 'nowrap', padding: '5px 10px', borderRadius: 999, border: '1px solid #ddd6fe', background: '#f5f3ff', color: '#5b21b6', fontSize: 11, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Boîte lien vidéo optionnelle */}
          {showVideoBox && (
            <div style={{ display: 'flex', gap: 6, padding: '6px 12px', background: '#fff7ed', borderTop: '1px solid #fed7aa' }}>
              <input
                value={videoLinkInput}
                onChange={(e) => setVideoLinkInput(e.target.value)}
                placeholder="Coller un lien vidéo MP4 / YouTube..."
                style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid #fdba74', fontSize: 12, color: '#0f172a', background: '#fff' }}
              />
              <button
                type="button"
                onClick={() => videoLinkInput.trim() && pushMessage({ text: draft || 'Lien vidéo produit', mediaType: 'video', mediaUrl: videoLinkInput.trim() })}
                style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#ea580c', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
              >
                Joindre
              </button>
            </div>
          )}

          {/* Zone de saisie + boutons Photo / Vidéo / Envoyer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushMessage({ text: draft });
            }}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: '#fff', borderTop: '1px solid #e2e8f0' }}
          >
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            <button
              type="button"
              title="Envoyer une photo"
              onClick={() => fileInputRef.current?.click()}
              style={{ width: 36, height: 36, borderRadius: 10, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 16, cursor: 'pointer', flexShrink: 0 }}
            >
              📷
            </button>
            <button
              type="button"
              title="Envoyer un lien vidéo"
              onClick={() => setShowVideoBox((v) => !v)}
              style={{ width: 36, height: 36, borderRadius: 10, border: '1px solid #cbd5e1', background: showVideoBox ? '#fff7ed' : '#f8fafc', fontSize: 16, cursor: 'pointer', flexShrink: 0 }}
            >
              🎬
            </button>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Écrire un message au fournisseur..."
              style={{ flex: 1, padding: '9px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontSize: 13 }}
            />
            <button
              type="submit"
              disabled={sending}
              style={{ padding: '9px 14px', borderRadius: 999, border: 'none', background: '#5b21b6', color: '#fff', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}
            >
              Envoyer
            </button>
          </form>
        </>
      )}
    </div>
  );
}
