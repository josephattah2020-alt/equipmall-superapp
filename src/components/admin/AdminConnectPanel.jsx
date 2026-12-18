import React, { useState, useEffect } from 'react';
import {
  getSupabaseClient,
  subscribeConnectMessages,
  sendConnectReply,
} from '../../services/supabaseRealtime.ts';

export default function AdminConnectPanel({ sec, addLog }) {
  const [messages, setMessages] = useState([
    {
      id: 'msg-1',
      sender: 'Acheteur B2B Lomé',
      recipient: 'EQUIPMALL Commercial',
      subject: 'Demande de proforma — Congélateurs vitrés Roch (x10)',
      body: 'Bonjour, nous souhaitons un devis proforma avec livraison à Lomé et délai de garantie 12 mois pour 10 unités.',
      created_at: 'Aujourd’hui',
      status: 'Ouvert',
    },
  ]);
  const [profiles, setProfiles] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [rtStatus, setRtStatus] = useState('OFFLINE');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const sb = getSupabaseClient();
    if (sb) {
      sb.from('eqm_connect_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30)
        .then(({ data }) => {
          if (data?.length) setMessages(data);
        })
        .catch(() => {});

      sb.from('eqm_connect_profiles')
        .select('*')
        .limit(30)
        .then(({ data }) => {
          if (data?.length) setProfiles(data);
        })
        .catch(() => {});

      sb.from('eqm_connect_reports')
        .select('*')
        .limit(20)
        .then(({ data }) => {
          if (data?.length) setReports(data);
        })
        .catch(() => {});
    }

    // Abonnement Supabase Realtime WebSocket en direct
    const unsubscribe = subscribeConnectMessages(
      (incoming) => {
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [incoming, ...prev]
        );
        addLog?.(`CONNECT Realtime : nouveau message reçu (${incoming.subject || incoming.id})`);
      },
      (status) => setRtStatus(status)
    );

    return () => unsubscribe();
  }, []);

  if (sec !== 'connect') return null;

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedMsg || !replyText.trim()) return;
    setSending(true);
    const res = await sendConnectReply({
      sender: 'EQUIPMALL Admin',
      recipient: selectedMsg.sender || selectedMsg.sender_id || 'Client',
      subject: `Re: ${selectedMsg.subject || 'Message CONNECT'}`,
      body: replyText.trim(),
    });
    setMessages((prev) =>
      prev.some((m) => m.id === res.record.id) ? prev : [res.record, ...prev]
    );
    addLog?.(
      `Réponse CONNECT envoyée (${res.persisted ? 'Supabase Realtime' : 'Local'}) à ${res.record.recipient}`
    );
    setReplyText('');
    setSending(false);
    setSelectedMsg(null);
  };

  return (
    <div>
      <div className="eqm-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>💬 Réseau & Messagerie CONNECT · Supabase Realtime</h3>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              Réception en temps réel (`postgres_changes`), lecture intégrale, réponse directe et modération.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`eqm-badge ${rtStatus === 'SUBSCRIBED' ? 'eqm-badge-emerald' : 'eqm-badge-slate'}`}>
              {rtStatus === 'SUBSCRIBED' ? '🟢 Realtime actif' : rtStatus === 'CONNECTING' ? '🟡 Connexion...' : '⚪ Mode local'}
            </span>
            <span className="eqm-badge eqm-badge-indigo">
              {messages.length} messages · {profiles.length} profils · {reports.length} signalements
            </span>
          </div>
        </div>

        {messages.map((m, idx) => (
          <div key={m.id || idx} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                  {m.subject || `Message #${m.id || idx + 1}`}
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  👤 {m.sender || m.sender_id || 'Expéditeur'} → {m.recipient || m.recipient_id || 'Destinataire'} · 🕒 {m.created_at || '—'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="eqm-btn" onClick={() => setSelectedMsg(m)}>
                  👁 Lire / Répondre
                </button>
                <button
                  type="button"
                  className="eqm-btn eqm-btn-danger"
                  onClick={() => {
                    setMessages(messages.filter((x) => x.id !== m.id));
                    addLog?.(`Message CONNECT modéré/archivé : ${m.id}`);
                  }}
                >
                  Archiver
                </button>
              </div>
            </div>
            <div style={{ fontSize: 12, color: '#334155', marginTop: 6 }}>
              {String(m.body || m.content || '').slice(0, 140)}
            </div>
          </div>
        ))}
      </div>

      {selectedMsg && (
        <div
          onClick={() => setSelectedMsg(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(11,17,32,.7)', zIndex: 10500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}
        >
          <div onClick={(e) => e.stopPropagation()} className="eqm-card" style={{ maxWidth: 640, width: '100%', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>{selectedMsg.subject || 'Lecture complète du message'}</h3>
              <button type="button" className="eqm-btn eqm-btn-danger" onClick={() => setSelectedMsg(null)}>✕</button>
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
              De : <b>{selectedMsg.sender || selectedMsg.sender_id}</b> · À : <b>{selectedMsg.recipient || selectedMsg.recipient_id}</b>
            </div>
            <div style={{ padding: 14, background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: 14 }}>
              {selectedMsg.body || selectedMsg.content || '(Contenu vide)'}
            </div>
            <form onSubmit={handleSendReply}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                Répondre en direct (sync Supabase Realtime)
              </label>
              <textarea
                rows={3}
                className="eqm-inp"
                placeholder="Saisissez votre réponse..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
                <button type="button" className="eqm-btn" onClick={() => setSelectedMsg(null)}>Fermer</button>
                <button type="submit" disabled={sending} className="eqm-btn eqm-btn-primary">
                  {sending ? 'Envoi...' : '➤ Envoyer la réponse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
