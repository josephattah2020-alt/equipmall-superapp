import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchPlatformControlState,
  savePlatformIntegration,
  togglePlatformFeature,
  testEdgeFunctionEndpoint,
} from '../../services/apiIntegrationsHub.ts';
import {
  buildGoogleShoppingXml,
  buildMetaCatalogCsv,
  buildSitemapXml,
  triggerFileDownload,
  testWordPressPublicRest,
} from '../../services/externalCatalogFeeds.ts';

const CAT_LABELS = {
  all: '🌐 Tous (32)',
  google_suite: '🔍 Suite Google (4)',
  commerce_bridges: '🛒 WordPress, WooCommerce & ERP (6)',
  payments: '💳 Paiements & Mobile Money (6)',
  messaging: '💬 WhatsApp, Email & SMS (5)',
  ai_media: '🤖 IA, Traduction & Médias (4)',
  logistics: '🚚 Logistique, Fret & Devises (3)',
  growth: '📣 Analytics & Pixels (2)',
  backend: '☁️ Backend & Sécurité (2)',
};

const HEALTH_BADGE = {
  connected: { label: 'Connecté Live', bg: '#dcfce7', color: '#166534' },
  ready_for_key: { label: 'Prêt API — En attente clé', bg: '#fff4ec', color: '#c2410c' },
  not_configured: { label: 'Non configuré', bg: '#f4f3f8', color: '#5422a5' },
  error: { label: 'Erreur', bg: '#fee2e2', color: '#991b1b' },
};

const STAGE_BADGE = {
  live: { label: 'OPÉRATIONNEL LIVE', bg: '#dcfce7', color: '#166534' },
  beta: { label: 'BÊTA', bg: '#f0ecfa', color: '#30106b' },
  api_ready: { label: 'PRÊT API (CLÉ REQUISE)', bg: '#fff4ec', color: '#c2410c' },
  simulation: { label: 'SANDBOX', bg: '#f4f3f8', color: '#475569' },
};

export default function AdminApiIntegrationsHub({ addLog, products = [] }) {
  const [integrations, setIntegrations] = useState([]);
  const [features, setFeatures] = useState([]);
  const [source, setSource] = useState('merged_defaults');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [editingKey, setEditingKey] = useState(null);
  const [draft, setDraft] = useState(null);
  const [testingKey, setTestingKey] = useState('');
  const [testResults, setTestResults] = useState({});

  // Testeur WordPress / WooCommerce
  const [wpUrl, setWpUrl] = useState('');
  const [wpTesting, setWpTesting] = useState(false);
  const [wpResult, setWpResult] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchPlatformControlState();
    setIntegrations(res.integrations || []);
    setFeatures(res.features || []);
    setSource(res.source || 'merged_defaults');
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  const handleSave = async () => {
    if (!draft) return;
    const res = await savePlatformIntegration(draft);
    setIntegrations((prev) =>
      prev.map((it) => (it.provider_key === draft.provider_key ? { ...it, ...draft } : it))
    );
    setEditingKey(null);
    setDraft(null);
    if (res.ok) {
      showToast(`Configuration "${draft.provider_key}" enregistrée dans Supabase.`);
      addLog?.('API_CONFIG_SAVED', `Intégration ${draft.provider_key} (${draft.mode})`);
    } else {
      showToast(`Configuration mise à jour en session (RPC Supabase : ${res.error || 'table à initialiser'}).`);
    }
  };

  const handleTestEdge = async (item) => {
    if (!item.edge_function) {
      showToast(`Connecteur prêt. Posez la clé via : supabase secrets set ${item.secret_env_name}="VOTRE_CLE"`);
      return;
    }
    setTestingKey(item.provider_key);
    const res = await testEdgeFunctionEndpoint(item.edge_function);
    setTestResults((prev) => ({ ...prev, [item.provider_key]: res }));
    setTestingKey('');
  };

  const copySecretCmd = (envName) => {
    const cmd = `supabase secrets set ${envName}="VOTRE_CLE_ICI"`;
    try {
      navigator.clipboard?.writeText(cmd);
      showToast(`Commande copiée : ${cmd}`);
    } catch {
      showToast(cmd);
    }
  };

  const handleToggleFeature = async (feat) => {
    const next = !feat.is_enabled;
    setFeatures((prev) => prev.map((f) => (f.feature_key === feat.feature_key ? { ...f, is_enabled: next } : f)));
    const res = await togglePlatformFeature(feat.feature_key, next);
    if (res.ok) {
      showToast(`Module "${feat.label}" ${next ? 'activé' : 'désactivé'} dans Supabase.`);
      addLog?.('FEATURE_FLAG_TOGGLE', `${feat.feature_key}=${next}`);
    } else {
      showToast(`Statut "${feat.label}" modifié en session (${res.error || 'RPC non initialisé'}).`);
    }
  };

  const handleDownloadGoogleFeed = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://equipmall-superapp.phattah6.workers.dev';
    const xml = buildGoogleShoppingXml(products, origin);
    triggerFileDownload('equipmall-google-shopping-feed.xml', xml, 'application/xml;charset=utf-8');
    addLog?.('FEED_EXPORT', `Google Shopping XML (${products.length} offres source)`);
    showToast('✅ Flux Google Merchant Center XML téléchargé.');
  };

  const handleDownloadMetaFeed = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://equipmall-superapp.phattah6.workers.dev';
    const csv = buildMetaCatalogCsv(products, origin);
    triggerFileDownload('equipmall-meta-whatsapp-catalog.csv', csv, 'text/csv;charset=utf-8');
    addLog?.('FEED_EXPORT', `Meta / WhatsApp Catalog CSV (${products.length} offres source)`);
    showToast('✅ Flux Meta / WhatsApp Business Catalog CSV téléchargé.');
  };

  const handleDownloadSitemap = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://equipmall-superapp.phattah6.workers.dev';
    const xml = buildSitemapXml(products, origin);
    triggerFileDownload('equipmall-sitemap.xml', xml, 'application/xml;charset=utf-8');
    addLog?.('FEED_EXPORT', 'Sitemap XML Google Search Console');
    showToast('✅ Sitemap XML pour Google Search Console téléchargé.');
  };

  const handleTestWp = async () => {
    setWpTesting(true);
    const res = await testWordPressPublicRest(wpUrl);
    setWpResult(res);
    setWpTesting(false);
  };

  const visible = activeCat === 'all' ? integrations : integrations.filter((i) => i.category === activeCat);
  const connectedCount = integrations.filter((i) => i.health_status === 'connected').length;
  const readyCount = integrations.filter((i) => i.health_status === 'ready_for_key').length;

  return (
    <div>
      <div
        className="eqm-card-hero"
        style={{
          background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)',
          borderBottom: '3px solid #F36B16',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, opacity: 0.9 }}>
          HUB API, SUITE GOOGLE, WORDPRESS / WOOCOMMERCE & SERVICES EXTÉRIEURS
        </div>
        <h2 style={{ margin: '6px 0 8px', fontSize: 22, fontWeight: 900 }}>
          🔌 32 Intégrations API & Flux Prêts-à-Brancher
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, opacity: 0.92, lineHeight: 1.45 }}>
          Suite Google complète (Merchant Center, Search Console, OAuth, Business Profile, GA4, Maps, Gemini), ponts e-commerce (WooCommerce, WordPress, Shopify, PrestaShop/Odoo, Meta Catalog, Zapier/Make/n8n) et Mobile Money. Zéro secret exposé côté navigateur.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
          <span style={{ background: 'rgba(255,255,255,0.16)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
            🟢 {connectedCount} connectés live
          </span>
          <span style={{ background: '#F36B16', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
            🔑 {readyCount} prêts en attente de clé
          </span>
          <span style={{ background: 'rgba(255,255,255,0.14)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
            Source : {source === 'supabase' ? 'Supabase Live' : 'Catalogue 32 Connecteurs V15.7'}
          </span>
          <button
            type="button"
            onClick={load}
            style={{
              marginLeft: 'auto',
              background: '#FFFFFF',
              color: '#30106B',
              border: 'none',
              borderRadius: 10,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🔄 Actualiser
          </button>
        </div>
      </div>

      {toast && (
        <div
          style={{
            background: '#30106B',
            color: '#FFFFFF',
            padding: '10px 14px',
            borderRadius: 12,
            marginBottom: 14,
            fontSize: 13,
            fontWeight: 700,
            borderLeft: '4px solid #F36B16',
          }}
        >
          {toast}
        </div>
      )}

      {/* BLOC IMMEDIAT : FLUX GOOGLE SHOPPING / META CATALOG / SITEMAP + TESTEUR WP/WC */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14, marginBottom: 16 }}>
        <div className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #F36B16' }}>
          <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900, color: '#30106B' }}>
            📦 Flux Catalogue Immédiats (Sans Clé Requise)
          </h3>
          <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#777383' }}>
            Générez vos fichiers officiels depuis les <strong>{products.length}</strong> offres actives (uniquement offres chiffrées et disponibles).
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              onClick={handleDownloadGoogleFeed}
              style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              ⬇️ Google Shopping XML
            </button>
            <button
              type="button"
              onClick={handleDownloadMetaFeed}
              style={{ background: '#5422A5', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              ⬇️ Meta / WhatsApp CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadSitemap}
              style={{ background: '#F36B16', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              ⬇️ Sitemap XML (Google)
            </button>
          </div>
        </div>

        <div className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #5422A5' }}>
          <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900, color: '#30106B' }}>
            🔄 Testeur Pont WordPress / WooCommerce REST
          </h3>
          <p style={{ margin: '0 0 8px', fontSize: 12.5, color: '#777383' }}>
            Testez la connectivité REST d'un site WordPress/WooCommerce avant de poser vos clés <code>ck_/cs_</code> sur la Edge Function <code>woocommerce-sync</code>.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="url"
              placeholder="https://votre-boutique.com"
              value={wpUrl}
              onChange={(e) => setWpUrl(e.target.value)}
              style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #d9d4eb', fontSize: 12.5 }}
            />
            <button
              type="button"
              disabled={wpTesting}
              onClick={handleTestWp}
              style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {wpTesting ? 'Test...' : 'Tester REST'}
            </button>
          </div>
          {wpResult && (
            <div
              style={{
                marginTop: 8,
                padding: '7px 10px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                background: wpResult.ok ? '#dcfce7' : '#fff4ec',
                color: wpResult.ok ? '#166534' : '#c2410c',
              }}
            >
              {wpResult.message}
            </div>
          )}
        </div>
      </div>

      {/* Filtres par famille */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {Object.entries(CAT_LABELS).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setActiveCat(k)}
            style={{
              padding: '7px 12px',
              borderRadius: 999,
              border: activeCat === k ? '1px solid #30106B' : '1px solid #e3e0ee',
              background: activeCat === k ? 'linear-gradient(135deg, #30106B, #5422A5)' : '#FFFFFF',
              color: activeCat === k ? '#FFFFFF' : '#191625',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="eqm-card">Chargement des 32 intégrations...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14, marginBottom: 20 }}>
          {visible.map((item) => {
            const hb = HEALTH_BADGE[item.health_status] || HEALTH_BADGE.ready_for_key;
            const isEdit = editingKey === item.provider_key;
            const testRes = testResults[item.provider_key];
            return (
              <div
                key={item.provider_key}
                className="eqm-card"
                style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 8, borderTop: '3px solid #5422A5' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ fontWeight: 900, fontSize: 14.5, color: '#191625' }}>{item.display_name}</div>
                  <span
                    style={{
                      background: hb.bg,
                      color: hb.color,
                      padding: '3px 9px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {hb.label}
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: 12.5, color: '#777383', lineHeight: 1.4 }}>{item.description}</p>

                <div style={{ fontSize: 11.5, background: '#f4f3f8', padding: '7px 9px', borderRadius: 10, color: '#191625' }}>
                  <div>
                    <strong>Mode :</strong> {item.mode.toUpperCase()} · <strong>Secret serveur :</strong>{' '}
                    <code>{item.secret_env_name}</code>
                  </div>
                  {item.edge_function && (
                    <div style={{ marginTop: 3 }}>
                      <strong>Edge Function :</strong> <code>/functions/v1/{item.edge_function}</code>
                    </div>
                  )}
                </div>

                {testRes && (
                  <div
                    style={{
                      fontSize: 11.5,
                      padding: '6px 9px',
                      borderRadius: 8,
                      background: testRes.ok ? '#dcfce7' : '#fee2e2',
                      color: testRes.ok ? '#166534' : '#991b1b',
                      fontWeight: 700,
                    }}
                  >
                    {testRes.message}
                  </div>
                )}

                {isEdit && draft ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: '#f4f3f8', padding: 10, borderRadius: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>
                      Mode
                      <select
                        value={draft.mode}
                        onChange={(e) => setDraft({ ...draft, mode: e.target.value })}
                        style={{ width: '100%', padding: 7, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 3 }}
                      >
                        <option value="disabled">Désactivé</option>
                        <option value="sandbox">Sandbox / Prêt API</option>
                        <option value="live">Production Live</option>
                      </select>
                    </label>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>
                      Endpoint API / URL Boutique
                      <input
                        value={draft.endpoint_url || ''}
                        onChange={(e) => setDraft({ ...draft, endpoint_url: e.target.value })}
                        style={{ width: '100%', padding: 7, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 3 }}
                      />
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={handleSave}
                        style={{
                          flex: 1,
                          background: '#F36B16',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: 8,
                          padding: '8px 10px',
                          fontWeight: 800,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingKey(null);
                          setDraft(null);
                        }}
                        style={{
                          background: '#FFFFFF',
                          color: '#191625',
                          border: '1px solid #d9d4eb',
                          borderRadius: 8,
                          padding: '8px 10px',
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingKey(item.provider_key);
                        setDraft({ ...item });
                      }}
                      style={{
                        background: '#30106B',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: 8,
                        padding: '6px 10px',
                        fontSize: 11.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      ⚙️ Configurer
                    </button>
                    <button
                      type="button"
                      onClick={() => copySecretCmd(item.secret_env_name)}
                      style={{
                        background: '#f0ecfa',
                        color: '#30106B',
                        border: '1px solid #dcd6f2',
                        borderRadius: 8,
                        padding: '6px 10px',
                        fontSize: 11.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      🔑 Clé CLI
                    </button>
                    {item.edge_function && (
                      <button
                        type="button"
                        disabled={testingKey === item.provider_key}
                        onClick={() => handleTestEdge(item)}
                        style={{
                          background: '#fff4ec',
                          color: '#c2410c',
                          border: '1px solid #ffd5b8',
                          borderRadius: 8,
                          padding: '6px 10px',
                          fontSize: 11.5,
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {testingKey === item.provider_key ? 'Test...' : '🧪 Tester API'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Feature Flags globaux */}
      <div className="eqm-card">
        <h3 style={{ marginTop: 0, fontSize: 16, fontWeight: 900, color: '#191625' }}>
          🎛️ Interrupteurs Globaux Plateforme (Feature Flags)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 10 }}>
          {features.map((f) => {
            const st = STAGE_BADGE[f.operational_stage] || STAGE_BADGE.live;
            return (
              <div
                key={f.feature_key}
                style={{
                  border: '1px solid #e3e0ee',
                  borderRadius: 12,
                  padding: 12,
                  background: '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#191625' }}>{f.label}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, background: st.bg, color: st.color, padding: '2px 7px', borderRadius: 999 }}>
                      {st.label}
                    </span>
                    <span style={{ fontSize: 11, color: '#777383' }}>{f.domain}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleFeature(f)}
                  style={{
                    background: f.is_enabled ? '#30106B' : '#e3e0ee',
                    color: f.is_enabled ? '#FFFFFF' : '#191625',
                    border: 'none',
                    borderRadius: 999,
                    padding: '6px 12px',
                    fontSize: 11.5,
                    fontWeight: 900,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.is_enabled ? 'ON' : 'OFF'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
