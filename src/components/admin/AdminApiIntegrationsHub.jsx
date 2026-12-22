import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchPlatformControlState,
  savePlatformIntegration,
  togglePlatformFeature,
} from '../../services/apiIntegrationsHub.ts';

const CAT_LABELS = {
  backend: '☁️ Backend & Cloud',
  payments: '💳 Paiements & PSP',
  messaging: '💬 Messagerie, WhatsApp, Email & SMS',
  ai_media: '🤖 IA, Studio Photo & Médias',
  growth: '📣 Growth, Google Shopping & Pixels',
  logistics: '🚚 Cartographie, Fret & Logistique',
};

const STAGE_BADGE = {
  live: { label: 'OPÉRATIONNEL LIVE', bg: '#dcfce7', color: '#166534' },
  beta: { label: 'BÊTA', bg: '#e0e7ff', color: '#3730a3' },
  api_ready: { label: 'PRÊT API (CLÉ REQUISE)', bg: '#fef3c7', color: '#92400e' },
  simulation: { label: 'SIMULATION TRANSPARENTE', bg: '#f1f5f9', color: '#334155' },
};

const HEALTH_BADGE = {
  connected: { label: 'Connecté Live', bg: '#dcfce7', color: '#166534' },
  ready_for_key: { label: 'Prêt API — Clé à poser', bg: '#fef3c7', color: '#92400e' },
  not_configured: { label: 'Non configuré', bg: '#f1f5f9', color: '#475569' },
  error: { label: 'Erreur test', bg: '#fee2e2', color: '#991b1b' },
};

export default function AdminApiIntegrationsHub({ addLog }) {
  const [integrations, setIntegrations] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [editingKey, setEditingKey] = useState(null);
  const [draft, setDraft] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await fetchPlatformControlState();
    if (!res.ok) {
      setError(res.error || 'Impossible de charger le Hub API.');
      setLoading(false);
      return;
    }
    setIntegrations(res.integrations);
    setFeatures(res.features);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (item) => {
    setEditingKey(item.provider_key);
    setDraft({
      provider_key: item.provider_key,
      mode: item.mode || 'disabled',
      endpoint_url: item.endpoint_url || '',
      public_config: { ...(item.public_config || {}) },
      health_status: item.health_status || 'ready_for_key',
    });
  };

  const handleSave = async () => {
    if (!draft) return;
    const hasPublicValues = Object.values(draft.public_config || {}).some((v) => String(v || '').trim().length > 0);
    const computedHealth =
      draft.mode === 'disabled'
        ? 'ready_for_key'
        : hasPublicValues || draft.endpoint_url
        ? 'connected'
        : 'ready_for_key';

    const res = await savePlatformIntegration({
      provider_key: draft.provider_key,
      mode: draft.mode,
      endpoint_url: draft.endpoint_url,
      public_config: draft.public_config,
      health_status: computedHealth,
      last_test_note: `Configuration enregistrée (${draft.mode.toUpperCase()})`,
    });
    if (!res.ok) {
      setToast(`Erreur : ${res.error}`);
      return;
    }
    addLog?.(`Hub API mis à jour : ${draft.provider_key} (${draft.mode})`);
    setToast(`Intégration ${draft.provider_key} sauvegardée dans Supabase.`);
    setEditingKey(null);
    setDraft(null);
    load();
  };

  const handleToggleFeature = async (feat) => {
    const next = !feat.is_enabled;
    const res = await togglePlatformFeature(feat.feature_key, next);
    if (!res.ok) {
      setToast(`Erreur : ${res.error}`);
      return;
    }
    addLog?.(`Module ${feat.feature_key} ${next ? 'activé' : 'désactivé'} (Supabase)`);
    setToast(`${feat.label} : ${next ? 'ACTIVÉ' : 'DÉSACTIVÉ'} sur Supabase.`);
    load();
  };

  const filtered = activeCat === 'all' ? integrations : integrations.filter((i) => i.category === activeCat);
  const connectedCount = integrations.filter((i) => i.health_status === 'connected').length;
  const liveFeaturesCount = features.filter((f) => f.operational_stage === 'live' && f.is_enabled).length;

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ background: 'linear-gradient(135deg,#0f172a,#312e81)', color: '#fff', borderRadius: 16, padding: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: '#a5b4fc', textTransform: 'uppercase' }}>
          Architecture API-Ready · Synchronisée Supabase EQUIPMALL-CORE
        </div>
        <h2 style={{ margin: '4px 0', fontSize: 19 }}>🔌 Hub Central des 18 Moteurs API & Contrôle Écosystème</h2>
        <div style={{ fontSize: 12, color: '#cbd5e1' }}>
          {connectedCount}/{integrations.length || 18} intégrations connectées Live · {liveFeaturesCount}/{features.length || 12} modules en production réelle · Les clés secrètes restent côté serveur (Supabase Secrets / Cloudflare).
        </div>
      </div>

      {toast && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '9px 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}>
          ✓ {toast}
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: 12, borderRadius: 12, fontSize: 13, fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      {loading && !integrations.length && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, textAlign: 'center', color: '#475569' }}>
          Chargement du registre API Supabase…
        </div>
      )}

      {/* Interrupteurs globaux de l'écosystème */}
      {features.length > 0 && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>🎛️ État Réel & Interrupteurs de l'Écosystème (Global Supabase)</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {features.map((f) => {
              const st = STAGE_BADGE[f.operational_stage] || STAGE_BADGE.api_ready;
              return (
                <div key={f.feature_key} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '9px 11px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 13, color: '#0f172a' }}>{f.label}</strong>
                      <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                    </div>
                    {f.notes && <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>{f.notes}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleFeature(f)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: 'none',
                      background: f.is_enabled ? '#16a34a' : '#64748b',
                      color: '#fff',
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {f.is_enabled ? 'ON · Actif' : 'OFF · Désactivé'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filtres catégories API */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button
          type="button"
          onClick={() => setActiveCat('all')}
          style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid #cbd5e1', background: activeCat === 'all' ? '#0f172a' : '#fff', color: activeCat === 'all' ? '#fff' : '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
        >
          Toutes ({integrations.length})
        </button>
        {Object.entries(CAT_LABELS).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setActiveCat(k)}
            style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid #cbd5e1', background: activeCat === k ? '#0f172a' : '#fff', color: activeCat === k ? '#fff' : '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Cartes des 18 intégrations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
        {filtered.map((item) => {
          const hb = HEALTH_BADGE[item.health_status] || HEALTH_BADGE.ready_for_key;
          const isEditing = editingKey === item.provider_key && draft;
          return (
            <div key={item.provider_key} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{item.display_name}</div>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>{item.description}</div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 800, padding: '3px 8px', borderRadius: 999, background: hb.bg, color: hb.color, whiteSpace: 'nowrap' }}>
                  {hb.label}
                </span>
              </div>

              <div style={{ fontSize: 11.5, color: '#334155', background: '#f8fafc', padding: 8, borderRadius: 8, display: 'grid', gap: 3 }}>
                <div><strong>Mode :</strong> {String(item.mode || 'disabled').toUpperCase()}</div>
                {item.secret_env_name && <div><strong>Secret serveur requis :</strong> <code>{item.secret_env_name}</code></div>}
                {item.webhook_path && <div><strong>Webhook :</strong> <code>{item.webhook_path}</code></div>}
              </div>

              {isEditing ? (
                <div style={{ display: 'grid', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 10, border: '1px solid #cbd5e1' }}>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                    Mode d'exécution
                    <select
                      value={draft.mode}
                      onChange={(e) => setDraft({ ...draft, mode: e.target.value })}
                      style={{ width: '100%', marginTop: 3, padding: 7, borderRadius: 8, border: '1px solid #cbd5e1' }}
                    >
                      <option value="disabled">Désactivé (Prêt API)</option>
                      <option value="sandbox">Sandbox / Test</option>
                      <option value="live">Live Production</option>
                    </select>
                  </label>
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                    Endpoint API
                    <input
                      value={draft.endpoint_url}
                      onChange={(e) => setDraft({ ...draft, endpoint_url: e.target.value })}
                      style={{ width: '100%', marginTop: 3, padding: 7, borderRadius: 8, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    />
                  </label>
                  {Object.keys(draft.public_config || {}).map((ck) => (
                    <label key={ck} style={{ fontSize: 11.5, fontWeight: 700 }}>
                      Paramètre public : <code>{ck}</code>
                      <input
                        value={draft.public_config[ck] || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            public_config: { ...draft.public_config, [ck]: e.target.value },
                          })
                        }
                        placeholder={`Renseigner ${ck}`}
                        style={{ width: '100%', marginTop: 3, padding: 7, borderRadius: 8, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                      />
                    </label>
                  ))}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={handleSave} style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#059669', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                      Enregistrer Supabase
                    </button>
                    <button type="button" onClick={() => { setEditingKey(null); setDraft(null); }} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12, cursor: 'pointer' }}>
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #4f46e5', background: '#eef2ff', color: '#3730a3', fontSize: 12, fontWeight: 800, cursor: 'pointer', justifySelf: 'start' }}
                >
                  ⚙️ Configurer l'API
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
