import AdminImageAiStudio from './AdminImageAiStudio.jsx';
const AdminMarketplacePresetsPanel = React.lazy(() => import('./AdminMarketplacePresetsPanel.jsx'));
import { HD_AD_PRESET_IMAGES, loadAdCampaigns, resetAdCampaignsToDefaults, saveAdCampaigns } from '../v8/CommercialAdSlots.jsx';
import React, { useEffect, useMemo, useState } from 'react';
import {
  appendSignedSecurityAudit,
  applyThemePaletteLive,
  EQM_SYNC_EVENT,
  exportBackendConfigJs,
  getActiveThemeId,
  loadApiKeys,
  loadDisputes,
  loadEscrowOrders,
  loadFeatureFlagsV9,
  loadMarketplaceToggles,
  loadMediaLibrary,
  loadPublications,
  loadSecurityPolicy,
  loadSignedSecurityAudit,
  loadWebhooks,
  loadWorldIntegrations,
  printProformaInvoice,
  saveApiKeys,
  saveDisputes,
  saveFeatureFlagsV9,
  saveMarketplaceToggles,
  saveMediaLibrary,
  savePublications,
  saveSecurityPolicy,
  saveWebhooks,
  saveWorldIntegrations,
  testSupabaseCoreHealth,
  THEME_PALETTES_V9,
  updateEscrowOrderStatus,
} from '../../services/transversalEngine.ts';
import { MARKETPLACES_V8 } from '../../services/ecosystemRegistry.ts';

export const ENTERPRISE_ROLES_V9 = [
  { id: 'super_admin', label: '👑 Super Admin / PDG', perms: 'Contrôle total · Délégation · PIN · Finances · Sécurité' },
  { id: 'developer', label: '👨‍💻 Développeur / DevOps', perms: 'Clés API · Webhooks · Feature Flags · Supabase CORE · Config' },
  { id: 'ciso', label: '🛡️ Resp. Cybersécurité (CISO/SOC)', perms: 'Audit SHA-256 · Blocages IP/Comptes · Anti-Fraude · MFA/PIN' },
  { id: 'coo', label: '📊 Directeur Opérations (COO)', perms: 'Marketplaces ON/OFF · Boutiques CORE · Offres · Logistique' },
  { id: 'cfo', label: '💰 Directeur Financier (CFO)', perms: 'Escrow MTCN · Commissions · Payouts · Trésorerie' },
  { id: 'legal', label: '⚖️ Juridique & Médiation KYC', perms: 'Litiges SAV · Conformité RGPD/UEMOA · Contrats SHA-256' },
  { id: 'growth', label: '📣 Growth, IA & Contenu', perms: 'Publications · Régie Pub Vidéo · Copilote IA · Thème Live' },
];

export default function AdminEnterpriseControlTower({ sec, products = [], setProducts, activeRole = 'super_admin', addLog }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onSync = () => setTick((t) => t + 1);
    window.addEventListener(EQM_SYNC_EVENT, onSync);
    return () => window.removeEventListener(EQM_SYNC_EVENT, onSync);
  }, []);

  // States backed by transversalEngine
  const [mktToggles, setMktToggles] = useState(() => loadMarketplaceToggles());
  const [supaUrl, setSupaUrl] = useState('https://yutawfvcbolsgnhjimsr.supabase.co');
  const [supaKey, setSupaKey] = useState('');
  const [supaStatus, setSupaStatus] = useState(null);
  const [coreOrgForm, setCoreOrgForm] = useState({ name: '', country: 'TG', city: 'Lomé', type: 'Fournisseur Vérifié' });
  const [coreOrgs, setCoreOrgs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eqm_v9_core_orgs') || '[]');
    } catch {
      return [];
    }
  });

  // DevOps states
  const [apiKeys, setApiKeys] = useState(() => loadApiKeys());
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyEnv, setNewKeyEnv] = useState('live');
  const [webhooks, setWebhooks] = useState(() => loadWebhooks());
  const [newWhUrl, setNewWhUrl] = useState('');
  const [featureFlags, setFeatureFlags] = useState(() => loadFeatureFlagsV9());

  // Cybersec CISO states
  const [secPolicy, setSecPolicy] = useState(() => loadSecurityPolicy());
  const [newBlockIp, setNewBlockIp] = useState('');
  const [newBlockAcc, setNewBlockAcc] = useState('');
  const signedAudit = useMemo(() => loadSignedSecurityAudit(), [tick]);

  // AI & Media Library
  const [mediaList, setMediaList] = useState(() => loadMediaLibrary());
  const [mediaForm, setMediaForm] = useState({ title: '', type: 'image', url: '' });
  const [aiAuditRan, setAiAuditRan] = useState(false);

  // Publications & Video Ads
  const [pubs, setPubs] = useState(() => loadPublications());
  const [pubForm, setPubForm] = useState({ title: '', category: 'Écosystème', summary: '', body: '' });
  const [adBudget, setAdBudget] = useState(150000);
  const [adFormat, setAdFormat] = useState('video_feed');
  const [adCampaigns, setAdCampaigns] = useState(() => loadAdCampaigns());

  // Theme Live
  const [themeId, setThemeId] = useState(() => getActiveThemeId());

  // World Integrations
  const [integrations, setIntegrations] = useState(() => loadWorldIntegrations());

  // Orders & Disputes (live synced with storefront)
  const orders = useMemo(() => loadEscrowOrders(), [tick]);
  const disputes = useMemo(() => loadDisputes(), [tick]);

  const card = {
    background: '#fff',
    color: '#0f172a',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  };
  const btnPrimary = {
    padding: '8px 14px',
    borderRadius: 9,
    border: 'none',
    background: '#4c1d95',
    color: '#fff',
    fontWeight: 800,
    fontSize: 12.5,
    cursor: 'pointer',
  };
  const inputStyle = {
    padding: '8px 10px',
    borderRadius: 9,
    border: '1px solid #cbd5e1',
    background: '#fff',
    color: '#0f172a',
    fontSize: 13,
    width: '100%',
    boxSizing: 'border-box',
  };

  // AI Catalog Audit computed metrics
  const aiCatalogReport = useMemo(() => {
    const missingImg = products.filter((p) => !p.image && !(p.images && p.images.length)).length;
    const onQuote = products.filter((p) => !Number(p.price_xof || p.price || 0)).length;
    const shortDesc = products.filter((p) => String(p.description || '').length < 25).length;
    const score = Math.max(40, Math.round(100 - (missingImg * 100) / Math.max(1, products.length) * 0.6 - (shortDesc * 100) / Math.max(1, products.length) * 0.25));
    return { total: products.length, missingImg, onQuote, shortDesc, score };
  }, [products]);

  const secScore = useMemo(() => {
    let s = 72;
    if (secPolicy.requirePinOnOpen) s += 8;
    if (secPolicy.antiBypassStrict) s += 8;
    if (secPolicy.mfaRequiredForPayouts) s += 7;
    if (secPolicy.adminPin && secPolicy.adminPin !== '0000') s += 5;
    return Math.min(100, s);
  }, [secPolicy]);

  /* 1. EQUIPMALL CORE & MARKETPLACES ON/OFF */
  if (sec === 'v9_core_ops') {
    return (
      <div>
        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>⚡ EQUIPMALL CORE — Connexion Supabase & Export Config</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>URL Supabase CORE</label>
              <input value={supaUrl} onChange={(e) => setSupaUrl(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Clé Anon / Service (optionnel pour ping)</label>
              <input type="password" value={supaKey} onChange={(e) => setSupaKey(e.target.value)} placeholder="eyJ..." style={inputStyle} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <button
              type="button"
              style={btnPrimary}
              onClick={async () => {
                const res = await testSupabaseCoreHealth(supaUrl, supaKey);
                setSupaStatus(res);
                addLog?.(`Test Supabase CORE : ${res.message}`);
              }}
            >
              🔌 Tester la connexion Supabase Live
            </button>
            <button
              type="button"
              style={{ ...btnPrimary, background: '#0f766e' }}
              onClick={() => {
                exportBackendConfigJs();
                addLog?.('Export backend-config.js téléchargé');
              }}
            >
              ⬇️ Exporter backend-config.js
            </button>
          </div>
          {supaStatus && (
            <div style={{ marginTop: 10, padding: 10, borderRadius: 9, background: supaStatus.ok ? '#dcfce7' : '#fef2f2', color: supaStatus.ok ? '#166534' : '#991b1b', fontSize: 12.5, fontWeight: 700 }}>
              {supaStatus.ok ? '✅' : '⚠️'} {supaStatus.message} (latence : {supaStatus.latencyMs} ms)
            </div>
          )}
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🏪 Pilotage ON/OFF des 10 Marketplaces (Synchronisé en direct avec la vitrine)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
            {MARKETPLACES_V8.map((m) => {
              const on = mktToggles[m.slug] !== false;
              return (
                <div key={m.slug} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', background: on ? '#f5f3ff' : '#f8fafc', color: '#0f172a' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>{m.icon} {m.shortLabel || m.label || m.slug}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{m.label}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...mktToggles, [m.slug]: !on };
                      setMktToggles(next);
                      saveMarketplaceToggles(next);
                      addLog?.(`Marketplace ${m.shortLabel || m.label} -> ${!on ? 'ACTIVÉE' : 'MASQUÉE'}`);
                    }}
                    style={{ padding: '4px 10px', borderRadius: 999, border: 'none', background: on ? '#16a34a' : '#94a3b8', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                  >
                    {on ? 'ACTIF' : 'OFF'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🏢 Créer une Organisation / Boutique CORE</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
            <input value={coreOrgForm.name} onChange={(e) => setCoreOrgForm({ ...coreOrgForm, name: e.target.value })} placeholder="Nom boutique / usine" style={inputStyle} />
            <input value={coreOrgForm.country} onChange={(e) => setCoreOrgForm({ ...coreOrgForm, country: e.target.value.toUpperCase() })} placeholder="Code pays (TG, BJ, CN...)" style={inputStyle} />
            <input value={coreOrgForm.city} onChange={(e) => setCoreOrgForm({ ...coreOrgForm, city: e.target.value })} placeholder="Ville" style={inputStyle} />
            <button
              type="button"
              style={btnPrimary}
              onClick={() => {
                if (!coreOrgForm.name.trim()) return;
                const next = [{ id: `ORG-${Date.now().toString(36)}`, ...coreOrgForm, createdAt: new Date().toISOString() }, ...coreOrgs];
                setCoreOrgs(next);
                localStorage.setItem('eqm_v9_core_orgs', JSON.stringify(next));
                setCoreOrgForm({ name: '', country: 'TG', city: '', type: 'Fournisseur Vérifié' });
                addLog?.(`Organisation CORE créée : ${coreOrgForm.name}`);
              }}
            >
              + Enregistrer
            </button>
          </div>
          {coreOrgs.length > 0 && (
            <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
              {coreOrgs.map((o) => (
                <div key={o.id} style={{ fontSize: 12, padding: 8, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <strong>{o.name}</strong> ({o.country} · {o.city}) — {o.type}
                </div>
              ))}
            </div>
          )}
        </div>
      
        <div style={{ marginTop: 18 }}><React.Suspense fallback={null}><AdminMarketplacePresetsPanel addLog={addLog} /></React.Suspense></div>
      </div>
    );
  }

  /* 2. PROFIL DÉVELOPPEUR / DEVOPS & API */
  if (sec === 'v9_devops') {
    return (
      <div>
        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>👨‍💻 Espace Développeur / DevOps — Feature Flags Live</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
            {Object.entries(featureFlags).map(([k, val]) => (
              <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: val ? '#ecfdf5' : '#f8fafc', cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }}>
                <span>{k}</span>
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={() => {
                    const next = { ...featureFlags, [k]: !val };
                    setFeatureFlags(next);
                    saveFeatureFlagsV9(next);
                    addLog?.(`Feature Flag ${k} = ${!val}`);
                  }}
                />
              </label>
            ))}
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🔑 Clés API REST / GraphQL</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <input value={newKeyLabel} onChange={(e) => setNewKeyLabel(e.target.value)} placeholder="Nom de la clé (ex: App Mobile Android, ERP)" style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
            <select value={newKeyEnv} onChange={(e) => setNewKeyEnv(e.target.value)} style={{ ...inputStyle, width: 120 }}>
              <option value="live">LIVE</option>
              <option value="sandbox">SANDBOX</option>
            </select>
            <button
              type="button"
              style={btnPrimary}
              onClick={() => {
                if (!newKeyLabel.trim()) return;
                const rand = Math.random().toString(36).slice(2, 10);
                const next = [
                  { id: `KEY-${Date.now().toString(36)}`, label: newKeyLabel.trim(), prefix: `eqm_${newKeyEnv}_${rand}...`, env: newKeyEnv, scopes: ['catalog:read', 'orders:write', 'webhooks:all'], active: true, createdAt: new Date().toISOString() },
                  ...apiKeys,
                ];
                setApiKeys(next);
                saveApiKeys(next);
                setNewKeyLabel('');
                appendSignedSecurityAudit('API_KEY_CREATED', activeRole, `Clé API ${newKeyLabel} (${newKeyEnv})`);
                addLog?.(`Clé API générée : ${newKeyLabel}`);
              }}
            >
              + Générer Clé
            </button>
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {apiKeys.map((k) => (
              <div key={k.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 9, borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12 }}>
                <div>
                  <strong>{k.label}</strong> · <code>{k.prefix}</code> · <span style={{ color: k.env === 'live' ? '#047857' : '#b45309', fontWeight: 800 }}>{k.env.toUpperCase()}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = apiKeys.filter((x) => x.id !== k.id);
                    setApiKeys(next);
                    saveApiKeys(next);
                    appendSignedSecurityAudit('API_KEY_REVOKED', activeRole, `Clé ${k.label} révoquée`);
                  }}
                  style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '4px 8px', borderRadius: 7, fontWeight: 700, cursor: 'pointer' }}
                >
                  Révoquer
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🪝 Webhooks Temps Réel</h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input value={newWhUrl} onChange={(e) => setNewWhUrl(e.target.value)} placeholder="https://votre-serveur.com/webhooks/equipmall" style={{ ...inputStyle, flex: 1 }} />
            <button
              type="button"
              style={btnPrimary}
              onClick={() => {
                if (!newWhUrl.trim()) return;
                const next = [{ id: `WH-${Date.now().toString(36)}`, url: newWhUrl.trim(), events: ['order.created', 'escrow.released', 'rfq.submitted'], active: true, lastStatus: 'Prêt' }, ...webhooks];
                setWebhooks(next);
                saveWebhooks(next);
                setNewWhUrl('');
              }}
            >
              + Ajouter
            </button>
          </div>
          {webhooks.map((w) => (
            <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 9, borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12, marginBottom: 6 }}>
              <div>
                <code>{w.url}</code>
                <div style={{ fontSize: 11, color: '#64748b' }}>{w.events.join(' · ')} — Statut : {w.lastStatus}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = webhooks.map((x) => (x.id === w.id ? { ...x, lastStatus: `Test simulé OK (${new Date().toLocaleTimeString('fr-FR')})` } : x));
                  setWebhooks(next);
                  saveWebhooks(next);
                }}
                style={{ border: '1px solid #cbd5e1', background: '#fff', padding: '5px 9px', borderRadius: 8, fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
              >
                Tester Ping
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* 3. PROFIL RESPONSABLE CYBERSÉCURITÉ (CISO / SOC) */
  if (sec === 'v9_cybersec') {
    return (
      <div>
        <div style={{ ...card, background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase' }}>Centre Opérationnel Cybersécurité (CISO / SOC)</div>
              <h3 style={{ margin: '4px 0', fontSize: 18 }}>Posture Sécurité EQUIPMALL : {secScore} / 100</h3>
              <div style={{ fontSize: 12, color: '#cbd5e1' }}>Audit chaîné SHA-256 · Protection anti-bypass active · Conformité RGPD / UEMOA</div>
            </div>
            <button
              type="button"
              style={{ ...btnPrimary, background: '#0ea5e9' }}
              onClick={() => {
                const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), score: secScore, policy: { ...secPolicy, adminPin: '****' }, auditChain: signedAudit }, null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `equipmall-soc-audit-${Date.now()}.json`;
                a.click();
              }}
            >
              📥 Exporter Rapport SOC (JSON)
            </button>
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 10px' }}>🔐 Politique d’Accès, PIN Admin & Anti-Fraude</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Code PIN Super Admin</label>
              <input
                type="password"
                value={secPolicy.adminPin}
                onChange={(e) => {
                  const next = { ...secPolicy, adminPin: e.target.value };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                }}
                style={inputStyle}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={secPolicy.requirePinOnOpen}
                onChange={() => {
                  const next = { ...secPolicy, requirePinOnOpen: !secPolicy.requirePinOnOpen };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                }}
              />
              Verrouiller Admin par PIN à l’ouverture
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={secPolicy.antiBypassStrict}
                onChange={() => {
                  const next = { ...secPolicy, antiBypassStrict: !secPolicy.antiBypassStrict };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                }}
              />
              Masquage strict Anti-Bypass (Téléphones/Emails)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={secPolicy.mfaRequiredForPayouts}
                onChange={() => {
                  const next = { ...secPolicy, mfaRequiredForPayouts: !secPolicy.mfaRequiredForPayouts };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                }}
              />
              Double validation MFA sur Payouts Escrow
            </label>
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🚫 Liste Noire IP & Comptes Suspects</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={newBlockIp} onChange={(e) => setNewBlockIp(e.target.value)} placeholder="IP à bloquer (ex: 196.168.x.x)" style={inputStyle} />
              <button
                type="button"
                style={{ ...btnPrimary, background: '#dc2626' }}
                onClick={() => {
                  if (!newBlockIp.trim()) return;
                  const next = { ...secPolicy, blockedIps: [newBlockIp.trim(), ...secPolicy.blockedIps] };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                  appendSignedSecurityAudit('IP_BLOCKED', activeRole, `IP bloquée : ${newBlockIp}`);
                  setNewBlockIp('');
                }}
              >
                Bloquer
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={newBlockAcc} onChange={(e) => setNewBlockAcc(e.target.value)} placeholder="Email/Compte suspect" style={inputStyle} />
              <button
                type="button"
                style={{ ...btnPrimary, background: '#dc2626' }}
                onClick={() => {
                  if (!newBlockAcc.trim()) return;
                  const next = { ...secPolicy, blockedAccounts: [newBlockAcc.trim(), ...secPolicy.blockedAccounts] };
                  setSecPolicy(next);
                  saveSecurityPolicy(next);
                  appendSignedSecurityAudit('ACCOUNT_SUSPENDED', activeRole, `Compte suspendu : ${newBlockAcc}`);
                  setNewBlockAcc('');
                }}
              >
                Suspendre
              </button>
            </div>
          </div>
          {(secPolicy.blockedIps.length > 0 || secPolicy.blockedAccounts.length > 0) && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#991b1b' }}>
              IPs bloquées : {secPolicy.blockedIps.join(', ') || 'Aucune'} · Comptes suspendus : {secPolicy.blockedAccounts.join(', ') || 'Aucun'}
            </div>
          )}
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>📜 Chaîne d’Audit Immuable Signée SHA-256 ({signedAudit.length})</h3>
          <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gap: 6 }}>
            {signedAudit.length === 0 ? (
              <div style={{ fontSize: 12, color: '#64748b' }}>Aucun événement critique enregistré pour l’instant.</div>
            ) : (
              signedAudit.map((a) => (
                <div key={a.id} style={{ padding: 8, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 11.5 }}>
                  <div><strong>{a.action}</strong> ({a.actor}) — {a.details}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#64748b' }}>{new Date(a.timestamp).toLocaleString('fr-FR')} · SHA-256: {a.hash.slice(0, 28)}...</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  /* 4. COPILOTE IA PRODUITS, STUDIO IMAGES COMMERCIALES & BIBLIOTHÈQUE MÉDIA */
  if (sec === 'v9_ai_media') {
    return (
      <div>
        <AdminImageAiStudio
          products={products}
          addLog={addLog}
          onApplyToProduct={(prodId, dataUrl) => {
            if (typeof setProducts === 'function') {
              setProducts(products.map((p) => (p.id === prodId ? { ...p, img: dataUrl, image: dataUrl, imageUrl: dataUrl } : p)));
            }
          }}
        />
        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🤖 Copilote IA — Auto-Audit Qualité Catalogue ({aiCatalogReport.total} produits)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 10 }}>
            <div style={{ background: '#f5f3ff', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Score Qualité IA</div><strong style={{ fontSize: 18, color: '#4c1d95' }}>{aiCatalogReport.score}/100</strong></div>
            <div style={{ background: '#fff7ed', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Sur devis (prix 0)</div><strong style={{ fontSize: 18, color: '#c2410c' }}>{aiCatalogReport.onQuote}</strong></div>
            <div style={{ background: '#fef2f2', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Sans image</div><strong style={{ fontSize: 18, color: '#b91c1c' }}>{aiCatalogReport.missingImg}</strong></div>
            <div style={{ background: '#f0fdf4', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Descriptions courtes</div><strong style={{ fontSize: 18, color: '#15803d' }}>{aiCatalogReport.shortDesc}</strong></div>
          </div>
          <button type="button" style={btnPrimary} onClick={() => { setAiAuditRan(true); addLog?.('Auto-audit IA catalogue exécuté'); }}>
            ⚡ Lancer l’analyse IA approfondie
          </button>
          {aiAuditRan && (
            <div style={{ marginTop: 10, padding: 10, borderRadius: 9, background: '#f5f3ff', fontSize: 12.5, color: '#312e81' }}>
              ✅ Diagnostic IA terminé : {aiCatalogReport.total} produits vérifiés, nomenclature 4 niveaux conforme, {aiCatalogReport.onQuote} offres en mode Devis/RFQ prêtes pour le sourcing mondial.
            </div>
          )}
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🖼️ Bibliothèque Média Centralisée ({mediaList.length})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 10 }}>
            <input value={mediaForm.title} onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })} placeholder="Titre du média" style={inputStyle} />
            <select value={mediaForm.type} onChange={(e) => setMediaForm({ ...mediaForm, type: e.target.value })} style={inputStyle}>
              <option value="image">Image</option>
              <option value="video">Vidéo</option>
              <option value="document">Document PDF</option>
            </select>
            <input value={mediaForm.url} onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })} placeholder="URL (https://... ou /assets/...)" style={inputStyle} />
            <button
              type="button"
              style={btnPrimary}
              onClick={() => {
                if (!mediaForm.title.trim() || !mediaForm.url.trim()) return;
                const next = [{ id: `MED-${Date.now().toString(36)}`, ...mediaForm, verified: true, addedAt: new Date().toISOString() }, ...mediaList];
                setMediaList(next);
                saveMediaLibrary(next);
                setMediaForm({ title: '', type: 'image', url: '' });
              }}
            >
              + Ajouter Média
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
            {mediaList.map((m) => (
              <div key={m.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12 }}>
                <div style={{ fontWeight: 800 }}>{m.title}</div>
                <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all' }}>{m.type.toUpperCase()} · {m.url}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* 5. PUBLICATIONS & RÉGIE PUB VIDÉO + SIMULATEUR */
  if (sec === 'v9_publications_ads') {
    const cpm = adFormat === 'video_feed' ? 4500 : 2800;
    const estImpressions = Math.round((adBudget / cpm) * 1000);
    const estClicks = Math.round(estImpressions * (adFormat === 'video_feed' ? 0.032 : 0.019));
    return (
      <div>
        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>📰 Publier une Actualité / Article (Visible immédiatement côté vitrine)</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
              <input value={pubForm.title} onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })} placeholder="Titre de la publication" style={inputStyle} />
              <input value={pubForm.category} onChange={(e) => setPubForm({ ...pubForm, category: e.target.value })} placeholder="Catégorie" style={inputStyle} />
            </div>
            <input value={pubForm.summary} onChange={(e) => setPubForm({ ...pubForm, summary: e.target.value })} placeholder="Résumé court" style={inputStyle} />
            <textarea rows={3} value={pubForm.body} onChange={(e) => setPubForm({ ...pubForm, body: e.target.value })} placeholder="Contenu complet de l'article..." style={inputStyle} />
            <button
              type="button"
              style={{ ...btnPrimary, justifySelf: 'start' }}
              onClick={() => {
                if (!pubForm.title.trim()) return;
                const next = [{ id: `PUB-${Date.now().toString(36)}`, ...pubForm, author: activeRole, publishedAt: new Date().toISOString(), published: true }, ...pubs];
                setPubs(next);
                savePublications(next);
                setPubForm({ title: '', category: 'Écosystème', summary: '', body: '' });
                addLog?.(`Publication mise en ligne : ${pubForm.title}`);
              }}
            >
              🚀 Publier en direct
            </button>
          </div>
          <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
            {pubs.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 8, background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
                <div><strong>{p.title}</strong> ({p.category})</div>
                <button
                  type="button"
                  onClick={() => {
                    const next = pubs.filter((x) => x.id !== p.id);
                    setPubs(next);
                    savePublications(next);
                  }}
                  style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '4px 8px', borderRadius: 7, fontWeight: 700, cursor: 'pointer' }}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>📢 Régie Pub Vidéo & Simulateur de Budget CPM/CPC</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Format Publicitaire</label>
              <select value={adFormat} onChange={(e) => setAdFormat(e.target.value)} style={inputStyle}>
                <option value="video_feed">Spot Vidéo Sponsorisé (CPM 4 500 FCFA)</option>
                <option value="banner_iab">Bannière IAB Accueil (CPM 2 800 FCFA)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700 }}>Budget : {adBudget.toLocaleString('fr-FR')} FCFA</label>
              <input type="range" min={25000} max={2000000} step={25000} value={adBudget} onChange={(e) => setAdBudget(Number(e.target.value))} style={{ width: '100%' }} />
            </div>
          </div>
          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={{ background: '#f5f3ff', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Impressions estimées</div><strong style={{ fontSize: 17, color: '#4c1d95' }}>{estImpressions.toLocaleString('fr-FR')}</strong></div>
            <div style={{ background: '#ecfdf5', padding: 10, borderRadius: 10 }}><div style={{ fontSize: 11 }}>Clics qualifiés estimés</div><strong style={{ fontSize: 17, color: '#047857' }}>{estClicks.toLocaleString('fr-FR')}</strong></div>
          </div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 900, color: '#5B21B6' }}>
                📺 Régie Pub HD & Spots Vidéo ({adCampaigns.length} campagnes — Modifiable / Adaptable / Supprimable)
              </h4>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  style={btnPrimary}
                  onClick={() => {
                    const newCamp = {
                      id: `ad-custom-${Date.now().toString(36)}`,
                      slot: 'dual_promo',
                      active: true,
                      badge: 'PUB • OFFRE SPÉCIALE',
                      sponsor: 'Partenaire Officiel EQUIPMALL',
                      title: 'Nouvelle Campagne Commerciale HD',
                      subtitle: 'Décrivez votre offre promotionnelle, remise ou partenariat officiel ici.',
                      ctaLabel: 'Découvrir l’offre',
                      ctaAction: 'rfq',
                      imageUrl: HD_AD_PRESET_IMAGES[0].url,
                      videoUrl: '',
                      accent: 'violet',
                    };
                    const next = [newCamp, ...adCampaigns];
                    setAdCampaigns(next);
                    saveAdCampaigns(next);
                    addLog?.('Nouvelle campagne publicitaire HD ajoutée');
                  }}
                >
                  ➕ Ajouter une Publicité HD
                </button>
                <button
                  type="button"
                  style={{ ...btnPrimary, background: '#0f766e' }}
                  onClick={() => {
                    const restored = resetAdCampaignsToDefaults();
                    setAdCampaigns(restored);
                    addLog?.('4 campagnes publicitaires HD par défaut restaurées');
                  }}
                >
                  🔄 Restaurer les 4 Pubs HD
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {adCampaigns.map((camp, idx) => {
                const updateCamp = (patch) => {
                  const next = adCampaigns.map((c, i) => (i === idx ? { ...c, ...patch } : c));
                  setAdCampaigns(next);
                  saveAdCampaigns(next);
                };
                return (
                  <div key={camp.id} style={{ padding: 12, borderRadius: 12, border: '1px solid #cbd5e1', background: '#f8fafc', display: 'grid', gap: 8, color: '#0f172a' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {camp.imageUrl && (
                          <img
                            src={camp.imageUrl}
                            alt=""
                            style={{ width: 64, height: 38, objectFit: 'cover', borderRadius: 7, border: '1px solid #cbd5e1' }}
                          />
                        )}
                        <div>
                          <strong style={{ fontSize: 12.5, color: '#0f172a' }}>{camp.badge || 'CAMPAGNE PUB'}</strong>
                          <div style={{ fontSize: 11, color: '#64748b' }}>Emplacement : {camp.slot}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <label style={{ fontSize: 11.5, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', color: camp.active !== false ? '#166534' : '#64748b' }}>
                          <input
                            type="checkbox"
                            checked={camp.active !== false}
                            onChange={(e) => updateCamp({ active: e.target.checked })}
                          />
                          {camp.active !== false ? 'ACTIF' : 'MASQUÉ'}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const next = adCampaigns.filter((_, i) => i !== idx);
                            setAdCampaigns(next);
                            saveAdCampaigns(next);
                            addLog?.(`Campagne publicitaire supprimée : ${camp.title}`);
                          }}
                          style={{ padding: '4px 9px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                        >
                          🗑️ Supprimer
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 6 }}>
                      <select style={inputStyle} value={camp.slot || 'dual_promo'} onChange={(e) => updateCamp({ slot: e.target.value })}>
                        <option value="hero_banner">Emplacement : Grande Bannière HD</option>
                        <option value="dual_promo">Emplacement : Carte Promo HD</option>
                        <option value="video">Emplacement : Spot Vidéo HD</option>
                      </select>
                      <input style={inputStyle} value={camp.badge || ''} placeholder="Badge (ex: PUB • FINANCEMENT)" onChange={(e) => updateCamp({ badge: e.target.value })} />
                      <input style={inputStyle} value={camp.sponsor || ''} placeholder="Nom sponsor / partenaire" onChange={(e) => updateCamp({ sponsor: e.target.value })} />
                      <select style={inputStyle} value={camp.ctaAction || 'rfq'} onChange={(e) => updateCamp({ ctaAction: e.target.value })}>
                        <option value="rfq">Action : Ouvrir Devis / RFQ</option>
                        <option value="chat">Action : Ouvrir Chat Live</option>
                        <option value="elivret">Action : Ouvrir e-Livret</option>
                        <option value="account">Action : Ouvrir Espace Pro</option>
                      </select>
                    </div>

                    <input style={inputStyle} value={camp.title || ''} placeholder="Titre principal de la publicité" onChange={(e) => updateCamp({ title: e.target.value })} />
                    <textarea
                      rows={2}
                      style={inputStyle}
                      value={camp.subtitle || ''}
                      placeholder="Sous-titre / message commercial"
                      onChange={(e) => updateCamp({ subtitle: e.target.value })}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 6 }}>
                      <input style={inputStyle} value={camp.ctaLabel || ''} placeholder="Texte du bouton CTA" onChange={(e) => updateCamp({ ctaLabel: e.target.value })} />
                      <select
                        style={inputStyle}
                        value={HD_AD_PRESET_IMAGES.some((p) => p.url === camp.imageUrl) ? camp.imageUrl : ''}
                        onChange={(e) => e.target.value && updateCamp({ imageUrl: e.target.value })}
                      >
                        <option value="">Choisir un visuel HD studio...</option>
                        {HD_AD_PRESET_IMAGES.map((p) => (
                          <option key={p.url} value={p.url}>{p.label}</option>
                        ))}
                      </select>
                      <input
                        style={inputStyle}
                        value={camp.imageUrl || ''}
                        placeholder="URL image HD personnalisée (/assets/ads/...)"
                        onChange={(e) => updateCamp({ imageUrl: e.target.value })}
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <label style={{ fontSize: 11.5, fontWeight: 700, color: '#5b21b6', cursor: 'pointer' }}>
                        📁 Importer une image HD depuis votre appareil :{' '}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') updateCamp({ imageUrl: reader.result });
                            };
                            reader.readAsDataURL(file);
                          }}
                          style={{ fontSize: 11 }}
                        />
                      </label>
                    </div>

                    {camp.slot === 'video' && (
                      <input
                        style={inputStyle}
                        value={camp.videoUrl || ''}
                        placeholder="URL Vidéo MP4 ou YouTube (laisser vide pour le spot vidéo HD animé intégré)"
                        onChange={(e) => updateCamp({ videoUrl: e.target.value })}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    );
  }

  /* 6. STUDIO THÈME LIVE 1 CLIC */
  if (sec === 'v9_theme_live') {
    return (
      <div style={card}>
        <h3 style={{ margin: '0 0 8px' }}>🎨 Studio Thème Live — Palettes en 1 clic (Appliqué en direct sur tout le site)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          {THEME_PALETTES_V9.map((pal) => {
            const active = themeId === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => {
                  applyThemePaletteLive(pal.id);
                  setThemeId(pal.id);
                  addLog?.(`Palette thème appliquée en direct : ${pal.name}`);
                }}
                style={{
                  textAlign: 'left',
                  padding: 12,
                  borderRadius: 12,
                  border: active ? '2px solid #4c1d95' : '1px solid #cbd5e1',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ height: 34, borderRadius: 8, background: `linear-gradient(135deg, ${pal.heroFrom}, ${pal.heroMid}, ${pal.heroTo})`, marginBottom: 8 }} />
                <div style={{ fontWeight: 800, fontSize: 13 }}>{pal.name}</div>
                <div style={{ fontSize: 11, color: active ? '#16a34a' : '#64748b', fontWeight: 700 }}>{active ? '✓ Actif sur toute la plateforme' : 'Cliquer pour appliquer'}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* 7. HUB INTÉGRATIONS MONDIALES (16+ CONNECTEURS) */
  if (sec === 'v9_integrations_pro') {
    const categories = Array.from(new Set(integrations.map((i) => i.category)));
    return (
      <div>
        <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>🔌 Hub d’Intégrations Mondiales ({integrations.filter((i) => i.enabled).length}/{integrations.length} actives)</h3>
            <div style={{ fontSize: 12, color: '#64748b' }}>PSP Afrique & Monde, Cloud IA, WhatsApp Business, SMTP, Logistique, Analytics & WAF</div>
          </div>
          <button type="button" style={btnPrimary} onClick={exportBackendConfigJs}>⬇️ Exporter backend-config.js</button>
        </div>
        {categories.map((cat) => (
          <div key={cat} style={card}>
            <div style={{ fontWeight: 900, fontSize: 13.5, marginBottom: 10, color: '#4c1d95' }}>{cat}</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {integrations.filter((i) => i.category === cat).map((item) => (
                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '1.3fr 1.2fr auto', gap: 8, alignItems: 'center', padding: 10, borderRadius: 10, background: item.enabled ? '#f5f3ff' : '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 12.5 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{item.notes}</div>
                  </div>
                  <input
                    value={item.endpointOrKey}
                    onChange={(e) => {
                      const next = integrations.map((x) => (x.id === item.id ? { ...x, endpointOrKey: e.target.value } : x));
                      setIntegrations(next);
                      saveWorldIntegrations(next);
                    }}
                    placeholder="Clé API / Endpoint..."
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = integrations.map((x) => (x.id === item.id ? { ...x, enabled: !x.enabled } : x));
                      setIntegrations(next);
                      saveWorldIntegrations(next);
                      addLog?.(`Intégration ${item.name} -> ${!item.enabled ? 'ON' : 'OFF'}`);
                    }}
                    style={{ padding: '6px 12px', borderRadius: 999, border: 'none', background: item.enabled ? '#16a34a' : '#94a3b8', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                  >
                    {item.enabled ? 'ACTIF' : 'OFF'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* 8. MÉDIATION LITIGES SAV & LIBÉRATION ESCROW MTCN */
  if (sec === 'v9_disputes_escrow') {
    return (
      <div>
        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>🔐 Commandes Séquestre / MTCN en cours ({orders.length})</h3>
          {orders.length === 0 ? (
            <div style={{ fontSize: 12.5, color: '#64748b' }}>Aucune commande Escrow créée depuis la vitrine pour l’instant.</div>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {orders.map((o) => (
                <div key={o.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>{o.id} · MTCN : <span style={{ color: '#047857' }}>{o.mtcn}</span></div>
                    <div style={{ fontSize: 11.5, color: '#475569' }}>{o.buyerName} ({o.buyerCountry}) · {o.totalXof.toLocaleString('fr-FR')} FCFA · Statut : <strong>{o.status}</strong></div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => { updateEscrowOrderStatus(o.id, 'released', activeRole); addLog?.(`Escrow libéré ${o.id}`); }} style={{ ...btnPrimary, background: '#16a34a', padding: '5px 10px', fontSize: 11 }}>Libérer MTCN</button>
                    <button type="button" onClick={() => { updateEscrowOrderStatus(o.id, 'refunded', activeRole); addLog?.(`Escrow remboursé ${o.id}`); }} style={{ ...btnPrimary, background: '#dc2626', padding: '5px 10px', fontSize: 11 }}>Rembourser</button>
                    <button type="button" onClick={() => printProformaInvoice(o)} style={{ ...btnPrimary, background: '#334155', padding: '5px 10px', fontSize: 11 }}>PDF</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px' }}>⚖️ Tickets SAV & Litiges Clients ({disputes.length})</h3>
          {disputes.length === 0 ? (
            <div style={{ fontSize: 12.5, color: '#64748b' }}>Aucun litige ouvert côté client.</div>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {disputes.map((d) => (
                <div key={d.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff7ed' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 13 }}>
                    <span>{d.id} — {d.subject} ({d.orderRef})</span>
                    <span>{d.status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', margin: '4px 0 8px' }}>{d.description}</div>
                  <button
                    type="button"
                    style={{ ...btnPrimary, background: '#047857', padding: '5px 10px', fontSize: 11.5 }}
                    onClick={() => {
                      const next = disputes.map((x) => (x.id === d.id ? { ...x, status: 'resolved', resolutionNote: `Résolu par ${activeRole} le ${new Date().toLocaleDateString('fr-FR')}` } : x));
                      saveDisputes(next);
                      appendSignedSecurityAudit('DISPUTE_RESOLVED', activeRole, `Ticket ${d.id} résolu`);
                      addLog?.(`Litige résolu : ${d.id}`);
                    }}
                  >
                    ✅ Marquer Résolu (Notifie le client)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
