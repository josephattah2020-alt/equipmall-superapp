import React, { useEffect, useState } from 'react';
import {
  GROWTH_EVENT,
  buildMailtoFollowUpUrl,
  buildWhatsAppFollowUpUrl,
  fetchCloudLeads,
  loadGrowthConfig,
  loadLocalLeads,
  loadVisitorProfile,
  requestMobilePushPermission,
  saveGrowthConfig,
  sendLocalPushNotification,
} from '../../services/growthAutomationEngine';

const card = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 16,
  padding: 16,
  marginBottom: 14,
};

export default function AdminGrowthMarketingPanel({ addLog }) {
  const [cfg, setCfg] = useState(() => loadGrowthConfig());
  const [leads, setLeads] = useState(() => loadLocalLeads());
  const [profile, setProfile] = useState(() => loadVisitorProfile());
  const [statusMsg, setStatusMsg] = useState('');
  const [loadingLeads, setLoadingLeads] = useState(false);

  const refreshAll = async () => {
    setLoadingLeads(true);
    setCfg(loadGrowthConfig());
    setProfile(loadVisitorProfile());
    const merged = await fetchCloudLeads();
    setLeads(merged);
    setLoadingLeads(false);
  };

  useEffect(() => {
    refreshAll();
    const onUpd = () => {
      setCfg(loadGrowthConfig());
      setLeads(loadLocalLeads());
      setProfile(loadVisitorProfile());
    };
    window.addEventListener(GROWTH_EVENT, onUpd);
    return () => window.removeEventListener(GROWTH_EVENT, onUpd);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    saveGrowthConfig(cfg);
    setStatusMsg('✅ Configuration Pixels, Popups & Automatisation enregistrée.');
    if (typeof addLog === 'function') addLog('Growth V12.5 : Pixels & Popups mis à jour');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleTestPush = async () => {
    const perm = await requestMobilePushPermission();
    if (perm !== 'granted') {
      setStatusMsg('⚠️ Autorisez les notifications dans les paramètres de votre navigateur.');
      return;
    }
    const sent = await sendLocalPushNotification(
      'EQUIPMALL — Test Notification Mobile 🚀',
      'Vos alertes Push mobile fonctionnent parfaitement !'
    );
    setStatusMsg(sent ? '✅ Notification Push envoyée sur cet appareil.' : '⚠️ Impossible d’afficher la notification.');
  };

  const topInterests = Object.entries(profile.interests || {})
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
    .slice(0, 6);

  return (
    <div>
      {/* 1. Pixels Réseaux Sociaux & Reciblage */}
      <form onSubmit={handleSave} style={card}>
        <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
          🎯 Suivi Visiteurs, Pixels Réseaux Sociaux & Reciblage
        </h3>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: '#475569' }}>
          Collez vos identifiants gratuits pour recibler automatiquement vos visiteurs sur Facebook, Instagram, TikTok et Google avec les produits qu&apos;ils ont consultés sur EQUIPMALL.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700 }}>
            Meta Pixel ID (Facebook / Instagram)
            <input
              type="text"
              placeholder="ex: 123456789012345"
              value={cfg.metaPixelId}
              onChange={(e) => setCfg({ ...cfg, metaPixelId: e.target.value })}
              style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700 }}>
            TikTok Pixel ID
            <input
              type="text"
              placeholder="ex: CXXXXXXXXXXXXXXX"
              value={cfg.tiktokPixelId}
              onChange={(e) => setCfg({ ...cfg, tiktokPixelId: e.target.value })}
              style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700 }}>
            Google Analytics 4 (GA4 / Google Ads)
            <input
              type="text"
              placeholder="ex: G-XXXXXXXXXX"
              value={cfg.ga4MeasurementId}
              onChange={(e) => setCfg({ ...cfg, ga4MeasurementId: e.target.value })}
              style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
            />
          </label>
        </div>

        {/* 2. Popups & Notifications Automatiques */}
        <h4 style={{ margin: '16px 0 8px', fontSize: 14, fontWeight: 900, color: '#130D2E' }}>
          🔔 Popups Intelligents & Automatisation Email / WhatsApp / Mobile
        </h4>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 12, fontSize: 12, fontWeight: 700 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={cfg.enableWelcomePopup}
              onChange={(e) => setCfg({ ...cfg, enableWelcomePopup: e.target.checked })}
            />
            Popup Centres d&apos;intérêt & Alertes
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={cfg.enableCartRecoveryPopup}
              onChange={(e) => setCfg({ ...cfg, enableCartRecoveryPopup: e.target.checked })}
            />
            Popup Relance Panier Abandonné
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={cfg.enablePushPrompt}
              onChange={(e) => setCfg({ ...cfg, enablePushPrompt: e.target.checked })}
            />
            Bouton Notifications Push Mobile
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700 }}>
            Délai d&apos;affichage Popup (secondes)
            <input
              type="number"
              min={6}
              max={120}
              value={cfg.welcomeDelaySeconds}
              onChange={(e) => setCfg({ ...cfg, welcomeDelaySeconds: Number(e.target.value) || 16 })}
              style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 700 }}>
            Webhook Automatisation Email & WhatsApp (Make / n8n / Brevo / Resend)
            <input
              type="url"
              placeholder="https://hook.eu2.make.com/... (optionnel)"
              value={cfg.automationWebhookUrl}
              onChange={(e) => setCfg({ ...cfg, automationWebhookUrl: e.target.value })}
              style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
            />
          </label>
        </div>

        {statusMsg && (
          <div style={{ marginTop: 10, fontSize: 12, fontWeight: 800, color: '#047857' }}>{statusMsg}</div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          <button
            type="submit"
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #EA580C, #F97316)',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            💾 Enregistrer la configuration
          </button>
          <button
            type="button"
            onClick={handleTestPush}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid #7C3AED',
              background: '#F5F3FF',
              color: '#5B21B6',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🔔 Tester Notification Mobile Push
          </button>
        </div>
      </form>

      {/* 3. Centres d'intérêt détectés + Leads capturés */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: '#130D2E' }}>
            📊 Leads Capturés & Relances 1-Clic ({leads.length})
          </h3>
          <button
            type="button"
            onClick={refreshAll}
            disabled={loadingLeads}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              background: '#F8FAFC',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {loadingLeads ? 'Sync...' : '🔄 Synchroniser Cloud'}
          </button>
        </div>

        {topInterests.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {topInterests.map(([cat, score]) => (
              <span
                key={cat}
                style={{
                  padding: '4px 9px',
                  borderRadius: 99,
                  background: '#EDE9FE',
                  color: '#4C1D95',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {cat} · score {score}
              </span>
            ))}
          </div>
        )}

        {leads.length === 0 ? (
          <div style={{ fontSize: 12, color: '#64748B' }}>
            Aucun lead capturé pour le moment. Dès qu&apos;un visiteur remplit le popup d&apos;alertes ou panier, il apparaît ici avec ses centres d&apos;intérêt.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {leads.slice(0, 20).map((lead) => (
              <div
                key={lead.id}
                style={{
                  padding: 10,
                  borderRadius: 12,
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#0F172A' }}>
                    {lead.name}{' '}
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>({lead.source})</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#334155', marginTop: 2 }}>
                    {lead.whatsapp ? `📱 ${lead.whatsapp}` : ''}{' '}
                    {lead.email ? `✉️ ${lead.email}` : ''}{' '}
                    {lead.pushEnabled ? '· 🔔 Push actif' : ''}
                  </div>
                  <div style={{ fontSize: 11, color: '#5B21B6', fontWeight: 700, marginTop: 2 }}>
                    Intérêts : {(lead.interests || []).join(', ') || 'Général'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {lead.whatsapp && (
                    <a
                      href={buildWhatsAppFollowUpUrl(lead)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: '#16A34A',
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 800,
                        textDecoration: 'none',
                      }}
                    >
                      💬 Relancer WhatsApp
                    </a>
                  )}
                  {lead.email && (
                    <a
                      href={buildMailtoFollowUpUrl(lead)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: '#2563EB',
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 800,
                        textDecoration: 'none',
                      }}
                    >
                      ✉️ Relancer Email
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
