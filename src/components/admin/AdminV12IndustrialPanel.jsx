import AdminEarnAffiliatePanel from './AdminEarnAffiliatePanel.jsx';
import AdminGrowthMarketingPanel from './AdminGrowthMarketingPanel.jsx';
import React, { useEffect, useState } from 'react';
import {
  INDUSTRIAL_EVENT,
  SHIPMENT_STAGES,
  advanceShipmentStage,
  loadIndustrialRfqs,
  loadIndustrialShipments,
  loadLastCloudSyncStatus,
  loadOhadaDocuments,
  loadSavTickets,
  openPrintableOhadaDocument,
  syncAllFromSupabaseCloud,
  updateSavTicketStatus,
} from '../../services/industrialCloudEngine';
import { getSupabaseEnv } from '../../services/equipmallCloudSync';
import {
  V12_2_EVENT,
  exportSocialCatalogCsv,
  fetchCloudLois,
  loadLocalCloudLois,
  loadOgMultiFormats,
  saveOgMultiFormats,
} from '../../services/socialCatalogFeedEngine';
import {
  SUPERAPP_EVENT,
  fetchCloudOrders,
  fetchTradeMessagesCloud,
  loadLocalCloudMessages,
  loadLocalCloudOrders,
  sendTradeMessageCloud,
  updateCloudOrderStatus,
} from '../../services/superAppRealtimeEngine';
import { loadSyncedSellerListingsAsRawCatalog } from '../../services/sellerMarketplaceEngine';

const card = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 16,
  marginBottom: 14,
};

export default function AdminV12IndustrialPanel({ addLog }) {
  const sbEnv = getSupabaseEnv();
  const [syncStatus, setSyncStatus] = useState(() => loadLastCloudSyncStatus());
  const [syncing, setSyncing] = useState(false);
  const [shipments, setShipments] = useState(() => loadIndustrialShipments());
  const [tickets, setTickets] = useState(() => loadSavTickets());
  const [docs, setDocs] = useState(() => loadOhadaDocuments());
  const [rfqs, setRfqs] = useState(() => loadIndustrialRfqs());
  const [ogMulti, setOgMulti] = useState(() => loadOgMultiFormats());
  const [cloudLois, setCloudLois] = useState(() => loadLocalCloudLois());
  const [cloudOrders, setCloudOrders] = useState(() => loadLocalCloudOrders());
  const [cloudMsgs, setCloudMsgs] = useState(() => loadLocalCloudMessages());
  const [replyText, setReplyText] = useState('');
  const [feedNote, setFeedNote] = useState('');

  const refresh = () => {
    setSyncStatus(loadLastCloudSyncStatus());
    setShipments(loadIndustrialShipments());
    setTickets(loadSavTickets());
    setDocs(loadOhadaDocuments());
    setRfqs(loadIndustrialRfqs());
    setOgMulti(loadOgMultiFormats());
    setCloudLois(loadLocalCloudLois());
    setCloudOrders(loadLocalCloudOrders());
    setCloudMsgs(loadLocalCloudMessages());
  };

  useEffect(() => {
    window.addEventListener(INDUSTRIAL_EVENT, refresh);
    window.addEventListener(V12_2_EVENT, refresh);
    window.addEventListener(SUPERAPP_EVENT, refresh);
    Promise.all([fetchCloudLois(), fetchCloudOrders(), fetchTradeMessagesCloud()]).then(([l, o, m]) => {
      setCloudLois(l.items);
      setCloudOrders(o);
      setCloudMsgs(m);
    });
    return () => {
      window.removeEventListener(INDUSTRIAL_EVENT, refresh);
      window.removeEventListener(V12_2_EVENT, refresh);
      window.removeEventListener(SUPERAPP_EVENT, refresh);
    };
  }, []);

  const handleSyncNow = async () => {
    setSyncing(true);
    const [res, loisRes, ordersRes, msgsRes] = await Promise.all([
      syncAllFromSupabaseCloud(),
      fetchCloudLois(),
      fetchCloudOrders(),
      fetchTradeMessagesCloud(),
    ]);
    setSyncStatus(res);
    setCloudLois(loisRes.items);
    setCloudOrders(ordersRes);
    setCloudMsgs(msgsRes);
    setSyncing(false);
    if (addLog) addLog(`Sync SuperApp Cloud : ${res.note} · Commandes: ${ordersRes.length} · LOI: ${loisRes.items.length}`);
  };

  const handleOgFile = (field) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const next = saveOgMultiFormats({ ...ogMulti, [field]: String(reader.result || '') });
      setOgMulti(next);
      if (addLog) addLog(`Image Open Graph (${field}) mise à jour.`);
    };
    reader.readAsDataURL(file);
  };

  const handleExportFeed = () => {
    const sellerItems = loadSyncedSellerListingsAsRawCatalog();
    const count = exportSocialCatalogCsv(sellerItems);
    setFeedNote(`✅ Flux CSV exporté (${count} produits) — prêt pour Meta / TikTok / Google / WhatsApp.`);
    if (addLog) addLog(`Flux catalogue social CSV exporté (${count} produits).`);
  };

  const handleAdminBroadcastReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    await sendTradeMessageCloud({
      senderName: 'Support Officiel EQUIPMALL',
      senderPhone: '+228 92 36 67 89',
      senderRole: 'admin',
      productTitle: 'Réponse Conseiller EQUIPMALL',
      messageBody: replyText,
    });
    setReplyText('');
    setCloudMsgs(await fetchTradeMessagesCloud());
  };

  return (
    <div style={{ paddingTop: 42 }}>
      {/* 1. Sync Cloud SuperApp */}
      <div style={card}>
        <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 900, color: '#130D2E' }}>
          🚀 Tour SuperApp V12.3 — Sync Cloud EQUIPMALL-CORE
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10, marginTop: 10 }}>
          <div style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 700 }}>Supabase Cloud</div>
            <div style={{ fontSize: 14, fontWeight: 900, color: sbEnv.configured ? '#16a34a' : '#d97706', marginTop: 4 }}>
              {sbEnv.configured ? '🟢 Connecté (EQUIPMALL-CORE)' : '🟡 Non configuré'}
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 700 }}>Commandes / LOI / Messages</div>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: '#130D2E', marginTop: 4 }}>
              {cloudOrders.length} Cmd · {cloudLois.length} LOI · {cloudMsgs.length} Msg
            </div>
          </div>
        </div>
        <button type="button" disabled={syncing} onClick={handleSyncNow} style={{ marginTop: 12, padding: '10px 16px', borderRadius: 10, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 900, fontSize: 13, cursor: syncing ? 'wait' : 'pointer' }}>
          {syncing ? '⏳ Synchronisation Cloud...' : '🔄 Tout Synchroniser depuis Supabase Cloud'}
        </button>
      </div>

      {/* 2. Commandes & Encaissements Mobile Money Directs Cloud */}
      <div style={card}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
          💰 Commandes & Paiements Mobile Money Directs ({cloudOrders.length})
        </h3>
        {cloudOrders.length === 0 ? (
          <div style={{ fontSize: 12.5, color: '#64748b' }}>
            Aucune commande Mobile Money directe reçue. Les paiements soumis avec référence SMS apparaissent ici en temps réel.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {cloudOrders.map((o) => (
              <div key={o.id} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12.5 }}>
                {o.proof_image_url && <img src={o.proof_image_url} alt="Reçu" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1' }} />}
                <div style={{ flex: '1 1 220px' }}>
                  <strong>{o.order_ref}</strong> · {o.product_title} (×{o.quantity}) — <strong style={{ color: '#5B21B6' }}>{Math.round(o.amount_xof || 0).toLocaleString('fr-FR')} FCFA</strong><br />
                  <span style={{ color: '#475569' }}>{o.buyer_name} ({o.buyer_phone}) · Canal : <strong>{o.payment_channel}</strong> · Réf : <strong>{o.tx_reference}</strong></span><br />
                  <span style={{ color: '#EA580C', fontWeight: 800 }}>MTCN : {o.mtcn_code} · Statut : {o.status}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {o.status === 'EN_VERIFICATION' && (
                    <button type="button" onClick={() => updateCloudOrderStatus(o.id, 'PAYEE_SEQUESTRE_ACTIF')} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                      ✅ Valider & Activer MTCN
                    </button>
                  )}
                  {o.status === 'PAYEE_SEQUESTRE_ACTIF' && (
                    <button type="button" onClick={() => updateCloudOrderStatus(o.id, 'LIVREE_LIBEREE')} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#130D2E', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                      📦 Marquer Livrée
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Messagerie Cloud Temps Réel */}
      <div style={card}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
          💬 Messages Clients Cloud Multi-Appareils ({cloudMsgs.length})
        </h3>
        <form onSubmit={handleAdminBroadcastReply} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Répondre en tant que Conseiller EQUIPMALL..." style={{ flex: 1, padding: 9, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12.5 }} />
          <button type="submit" style={{ padding: '9px 14px', borderRadius: 8, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>Envoyer</button>
        </form>
        <div style={{ display: 'grid', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
          {cloudMsgs.slice(0, 15).map((m) => (
            <div key={m.id} style={{ padding: 8, borderRadius: 8, background: m.sender_role === 'admin' ? '#f5f3ff' : '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12 }}>
              <strong>{m.sender_name}</strong> ({m.sender_phone || m.sender_role}) · <em>{m.product_title}</em><br />
              {m.message_body}
            </div>
          ))}
          {cloudMsgs.length === 0 && <div style={{ fontSize: 12, color: '#64748b' }}>Aucun message Cloud enregistré.</div>}
        </div>
      </div>

      {/* 4. LOI Cloud avec photos */}
      <div style={card}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
          📩 LOI Reçues (Multi-Appareils & Photos) — Total : {cloudLois.length}
        </h3>
        {cloudLois.length === 0 ? (
          <div style={{ fontSize: 12.5, color: '#64748b' }}>Aucune LOI Cloud enregistrée.</div>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {cloudLois.map((l) => (
              <div key={l.id} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12.5 }}>
                {l.photo_data_url && <img src={l.photo_data_url} alt="Photo LOI" style={{ width: 54, height: 54, objectFit: 'cover', borderRadius: 8 }} />}
                <div style={{ flex: '1 1 220px' }}>
                  <strong>{l.loi_ref}</strong> · {l.product_title} (Qté : {l.quantity}) — <strong>{Math.round(l.estimated_total_xof || 0).toLocaleString('fr-FR')} FCFA</strong><br />
                  <span style={{ color: '#475569' }}>{l.buyer_name} · {l.buyer_email} · {l.buyer_phone || '—'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Open Graph 3 formats & Flux Catalogue Social */}
      <div style={card}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
          🖼️ Open Graph Multi-Images (3 Formats) & Flux Catalogue Réseaux
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10 }}>
          {[
            ['landscape1200x630', 'Facebook / LinkedIn / X (1200×630)'],
            ['square1080x1080', 'WhatsApp / Instagram (1080×1080)'],
            ['vertical1080x1920', 'TikTok / Stories (1080×1920)'],
          ].map(([field, label]) => (
            <div key={field} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 10, background: '#f8fafc', display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800 }}>{label}</div>
              <img src={ogMulti[field]} alt={label} style={{ width: '100%', height: 86, objectFit: 'cover', borderRadius: 8, background: '#130D2E' }} />
              <input type="file" accept="image/*" onChange={handleOgFile(field)} style={{ fontSize: 11 }} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" onClick={handleExportFeed} style={{ padding: '10px 14px', borderRadius: 10, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 900, fontSize: 12.5, cursor: 'pointer' }}>
            📢 Exporter Flux Catalogue CSV (Meta / TikTok / Google / WhatsApp)
          </button>
          {feedNote && <span style={{ fontSize: 12, fontWeight: 700, color: '#166534' }}>{feedNote}</span>}
        </div>
      </div>

      {/* 6. Expéditions, SAV & Documents OHADA */}
      <div style={card}>
        <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
          🚢 Expéditions ({shipments.length}) · 🔧 SAV ({tickets.length}) · 📄 OHADA ({docs.length}) · AO ({rfqs.length})
        </h3>
        {shipments.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 8, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 6, fontSize: 12 }}>
            <span><strong>{s.blNumber}</strong> — {s.equipment} · <strong style={{ color: '#5B21B6' }}>{SHIPMENT_STAGES[s.stageIndex]}</strong></span>
            {s.stageIndex < SHIPMENT_STAGES.length - 1 && (
              <button type="button" onClick={() => advanceShipmentStage(s.id)} style={{ padding: '5px 10px', borderRadius: 7, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>▶ Jalon</button>
            )}
          </div>
        ))}
        {tickets.map((t) => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 8, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 6, fontSize: 12 }}>
            <span><strong>{t.ticketRef}</strong> · {t.machineTitle} ({t.city}) — <strong>{t.status}</strong></span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={() => updateSavTicketStatus(t.id, 'EN_INTERVENTION', 'Technicien EQUIPMALL')} style={{ padding: '4px 8px', borderRadius: 6, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>Intervention</button>
              <button type="button" onClick={() => updateSavTicketStatus(t.id, 'RÉSOLU', 'SAV Validé')} style={{ padding: '4px 8px', borderRadius: 6, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>Résolu</button>
            </div>
          </div>
        ))}
        {docs.slice(0, 5).map((d) => (
          <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 8, borderRadius: 10, border: '1px solid #e2e8f0', marginTop: 6, fontSize: 12 }}>
            <span><strong>{d.docNumber}</strong> · {d.itemTitle} — {Math.round(d.totalXof).toLocaleString('fr-FR')} FCFA</span>
            <button type="button" onClick={() => openPrintableOhadaDocument(d)} style={{ padding: '4px 9px', borderRadius: 7, border: 'none', background: '#130D2E', color: '#fff', fontWeight: 800, fontSize: 11, cursor: 'pointer' }}>PDF</button>
          </div>
        ))}
      </div>
      <AdminGrowthMarketingPanel addLog={addLog} />
      <AdminEarnAffiliatePanel addLog={addLog} />
    </div>
  );
}
