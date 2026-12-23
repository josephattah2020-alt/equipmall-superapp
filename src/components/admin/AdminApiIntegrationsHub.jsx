import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchPlatformControlState,
  savePlatformIntegration,
  togglePlatformFeature,
  testEdgeFunctionEndpoint,
} from '../../services/apiIntegrationsHub.ts';

const CAT_LABELS = {
  all: '🌐 Tous (22)',
  payments: '💳 Paiements & Mobile Money',
  messaging: '💬 WhatsApp, Email & SMS',
  ai_media: '🤖 IA, Traduction & Médias',
  logistics: '🚚 Logistique, Fret & Devises',
  growth: '📣 Analytics & Pixels',
  backend: '☁️ Backend, Recherche & Sécurité',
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

export default function AdminApiIntegrationsHub({ addLog }) {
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
      showToast(`Mise à jour appliquée en session (RPC Supabase : ${res.error || 'table à initialiser'}).`);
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
          HUB API & SERVICES EXTÉRIEURS · ARCHITECTURE ZÉRO SECRET NAVIGATEUR
        </div>
        <h2 style={{ margin: '6px 0 8px', fontSize: 22, fontWeight: 900 }}>
          🔌 22 Intégrations API & Services Prêts-à-Brancher
        </h2>
        <p style={{ margin: 0, fontSize: 13.5, opacity: 0.92, lineHeight: 1.45 }}>
          Tous les connecteurs (Mobile Money, WhatsApp, Email, SMS, IA, Traduction, Fret, Pixels, Sécurité) sont câblés et prêts.
          Les clés secrètes ne sont jamais exposées dans le navigateur : elles se posent côté serveur Supabase via <code>supabase secrets set</code>.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
          <span style={{ background: 'rgba(255,255,255,0.16)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
            🟢 {connectedCount} connectés live
          </span>
          <span style={{ background: '#F36B16', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
            🔑 {readyCount} prêts en attente de clé
          </span>
          <span style={{ background: 'rgba(255,255,255,0.14)', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
            Source : {source === 'supabase' ? 'Supabase Live' : 'Catalogue 22 Connecteurs V15.6'}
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
        <div className="eqm-card">Chargement des 22 intégrations...</div>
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
                      Endpoint API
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
