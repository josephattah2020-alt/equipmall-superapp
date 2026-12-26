import AdminEnterpriseToolsV13_1 from './admin/AdminEnterpriseToolsV13_1.jsx';
import { signInWithEmailPassword, startOAuthLogin, getSupabaseEnv } from '../services/equipmallCloudSync';
import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import '../styles/adminEnterprise.css';
import { ADS_INIT, ADMINS_INIT, MKTS_INIT } from '../data/adminSeed.js';
import { SERVICES_PRO, JOBS_LIST, DIGITAL_SAAS, COMPANIES_DIR } from '../data/ecosystemData.js';
import { MODULE_CATALOG, loadModuleFlags } from '../utils/moduleFlags.js';
const AdminEditModal = lazy(() => import('./AdminEditModal.jsx'));
const ImageLightbox = lazy(() => import('./admin/ImageLightbox.jsx'));
const AdminCatalogPanel = lazy(() => import('./admin/AdminCatalogPanel.jsx'));
const AdminGovernancePanel = lazy(() => import('./admin/AdminGovernancePanel.jsx'));
const AdminSiteBrandPanel = lazy(() => import('./admin/AdminSiteBrandPanel.jsx'));
const AdminGrowthStudioPanel = lazy(() => import('./admin/AdminGrowthStudioPanel.jsx'));
const AdminCommerceOpsPanel = lazy(() => import('./admin/AdminCommerceOpsPanel.jsx'));
const AdminFinanceV6Panel = lazy(() => import('./admin/AdminFinanceV6Panel.jsx'));
const AdminConnectPanel = lazy(() => import('./admin/AdminConnectPanel.jsx'));
const AdminEulePanel = lazy(() => import('./admin/AdminEulePanel.jsx'));
const AdminV6LegacySuitePanel = lazy(() => import('./admin/AdminV6LegacySuitePanel.jsx'));
import AdminEnterpriseControlTower, { ENTERPRISE_ROLES_V9 } from './admin/AdminEnterpriseControlTower.jsx';
import AdminEcosystem50Modules, { NATIVE_MODULES_50, loadNative50State } from './admin/AdminEcosystem50Modules.jsx';
import { loadSecurityPolicy, saveSecurityPolicy } from '../services/transversalEngine.ts';
const AdminV11TotalControlTower = lazy(() => import('./admin/AdminV11TotalControlTower.jsx'));
const AdminV6BridgePanel = lazy(() => import('./admin/AdminV6BridgePanel.jsx'));
const AdminV12IndustrialPanel = lazy(() => import('./admin/AdminV12IndustrialPanel.jsx'));
const AdminMarketplacePresetsPanel = lazy(() => import('./admin/AdminMarketplacePresetsPanel.jsx'));
import AdminControlCenterV13Modules from './admin/AdminControlCenterV13Modules.jsx';
import AdminPremiumStudiosV14 from './admin/AdminPremiumStudiosV14.jsx';
import { AdminGlobalTopbarV14, AdminContextPanelV14 } from './admin/AdminTopbarAndContextV14.jsx';
import AdminServerOperationsCenter from './admin/AdminServerOperationsCenter.jsx';
import AdminImageAiStudio from './admin/AdminImageAiStudio.jsx';
import AdminGrowthMarketingPanel from './admin/AdminGrowthMarketingPanel.jsx';
import AdminEarnAffiliatePanel from './admin/AdminEarnAffiliatePanel.jsx';
import AdminApiIntegrationsHub from './admin/AdminApiIntegrationsHub.jsx';
import AdminMissingDomainsAndStorefrontV15_6 from './admin/AdminMissingDomainsAndStorefrontV15_6.jsx';
import AdminLiveAnalyticsPanel from './admin/AdminLiveAnalyticsPanel.jsx';

const GROUPS = [
  [
    'A. Pilotage & Intelligence (01–03)',
    [
      ['overview', '01. Executive Dashboard'],
      ['live_analytics', '02. BI & Visiteurs Live (Supabase)'],
      ['alerts_center', '03. Control Tower & Alertes'],
      ['bi', '02b. BI & Leads B2B'],
    ],
  ],
  [
    'B. Offre & 10 Marketplaces (04–08)',
    [
      ['products', '04. EQUIPMALL Direct & Catalogue'],
      ['v11_presets_10mkts', '05. 10 Marketplaces & Presets (admin_seed)'],
      ['v9_core_ops', '05b. Marketplaces ON/OFF'],
      ['v6_publish', '06. PIM · Publication Rapide'],
      ['v6_csv_import', '06b. PIM · Import CSV Masse'],
      ['taxonomy', '07. Taxonomy & Nomenclature (15 Div · 90 Sec)'],
      ['search_admin', '08. Global Search Administration'],
    ],
  ],
  [
    'C. Utilisateurs, Orgs & RBAC (09–12)',
    [
      ['v11_sellers_sync', '09. Users & Sellers Management'],
      ['server_ops_10', '10. Opérations Serveur & KYB (10 Domaines)'],
      ['v11_directory_pj', '11. Organizations & Business Directory'],
      ['rbac_center', '12. Roles & Permissions (19 Rôles RBAC)'],
      ['admins', '12b. Multi-Admins & Délégations'],
    ],
  ],
  [
    'D. Opérations Commerciales & SAV (13–18)',
    [
      ['v6_crm_fraud', '13. CRM & Anti-Fraude'],
      ['v12_industrial_cloud', '14. RFQ, Sourcing & Procurement'],
      ['orders', '15. Quotations, Orders & Escrow'],
      ['inventory_7_status', '16. Inventory (7 Statuts & 3 Registres)'],
      ['v11_delivery_pod', '17. Logistics, Fulfillment & POD'],
      ['pricing', '17b. Calculateur Coût Rendu Import CIF'],
      ['ecosystem', '18. Services, Rental & After-Sales'],
      ['connect', '18b. Messagerie B2B CONNECT'],
    ],
  ],
  [
    'E. Finance & Monétisation (19–21)',
    [
      ['v6_finance_adv', '19. Financial Management Center'],
      ['monetization_rules', '20. Revenue & Monetization (8 Sources)'],
      ['v6_subs_monet', '21. Payments & Subscriptions'],
    ],
  ],
  [
    'F. Croissance, Contenu & IA (22–24)',
    [
      ['growth', '22. Marketing, Ads & Growth Center'],
      ['studio_cms', '23. CMS, SEO & Landing Page Builder'],
      ['storefront_v15_live', '23b. Storefront V15 Live Manager (Vitrine & pg_trgm)'],
      ['studio_ai_gov', '24. AI Governance & Automation Center'],
      ['eule', '24b. Traduction EULE & Multilingue'],
    ],
  ],
  [
    'G. Confiance, Tech & Audit (25–27)',
    [
      ['v11_audit_security', '25. Trust, Compliance & Moderation'],
      ['api_hub', '26. Technical Ops · 32 API, Google, WP/WC & Flux'],
      ['studio_global_cfg', '26b. Global Configuration & MFA'],
      ['v6_audit', '27. Audit Trail Immuable (REC-020)'],
    ],
  ],
  [
    'T. Outils Transversaux & Studios V14.0',
    [
      ['enterprise_approvals_4eyes', 'T1. Approval Center (Double Validation 4-Eyes)'],
      ['studio_forms', 'T2. Form Builder (CRUD No-Code)'],
      ['studio_rules', 'T3. Rules Engine (SI / ALORS)'],
      ['studio_workflows', 'T4. Workflow Builder (Versionné)'],
      ['studio_documents', 'T5. Business Document Studio (PDF)'],
      ['enterprise_data_quality', 'T6. Data Quality Center (Audit Live)'],
      ['enterprise_simulations', 'T7. Scenario & Simulation Center'],
      ['studio_tasks_notifs', 'T8. Centre d\x27Activité (Tâches & Notifs)'],
      ['studio_recette_20', 'T9. Recette Complète (REC-001→020)'],
    ],
  ],
];

export default function AdminSuite({ products = [], setProducts, onExit, onClose }) {
  const [darkModeV14, setDarkModeV14] = useState(false);
  const [showContextV14, setShowContextV14] = useState(false);
  const handleExit = onExit || onClose;
  const [sec, setSecState] = useState('v11_subs_gating');
  const secHistoryRef = useRef([]);
  const adminNavRef = useRef({ sec: 'v11_subs_gating', drawerOpen: false, editor: null, lightbox: null });

  const setSec = (nextSec) => {
    setSecState((prev) => {
      if (nextSec && nextSec !== prev) {
        secHistoryRef.current = [...secHistoryRef.current.slice(-24), prev];
        try {
          window.history.pushState({ eqmAdminNav: true, sec: nextSec }, '', `#admin-${nextSec}`);
        } catch {}
      }
      return nextSec;
    });
  };
  const [activeRole, setActiveRole] = useState('super_admin');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admPassword, setAdmPassword] = useState('');
  const [admCaptcha, setAdmCaptcha] = useState(() => {
    const a = 3 + Math.floor(Math.random() * 8);
    const b = 2 + Math.floor(Math.random() * 9);
    return { a, b, sum: a + b };
  });
  const [admCaptchaAns, setAdmCaptchaAns] = useState('');
  const [admFailCount, setAdmFailCount] = useState(0);
  const [admLockUntil, setAdmLockUntil] = useState(0);
  const [admBusy, setAdmBusy] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [curPinInput, setCurPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState('');
  const [unlocked, setUnlocked] = useState(() => {
    try {
      const pol = loadSecurityPolicy();
      if (!pol.requirePinOnOpen) return true;
      return sessionStorage.getItem('eqm_v9_admin_unlocked') === '1';
    } catch {
      return true;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [editor, setEditor] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    adminNavRef.current = { sec, drawerOpen, editor, lightbox };
  }, [sec, drawerOpen, editor, lightbox]);

  useEffect(() => {
    if (drawerOpen || editor || lightbox) {
      try {
        window.history.pushState({ eqmAdminOverlay: true }, '', `#admin-${sec}-modal`);
      } catch {}
    }
  }, [drawerOpen, editor, lightbox, sec]);

  useEffect(() => {
    window.__EQM_ADMIN_BACK__ = () => {
      const st = adminNavRef.current;
      if (st.lightbox) {
        setLightbox(null);
        return true;
      }
      if (st.editor) {
        setEditor(null);
        return true;
      }
      if (st.drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (secHistoryRef.current.length > 0) {
        const prevSec = secHistoryRef.current.pop();
        if (prevSec) {
          setSecState(prevSec);
          return true;
        }
      }
      return false;
    };
    return () => {
      delete window.__EQM_ADMIN_BACK__;
    };
  }, []);
  const [taxonomy, setTaxonomy] = useState(null);
  const [flags, setFlags] = useState(() => loadModuleFlags());
  const [native50State, setNative50State] = useState(() => loadNative50State());
  const [uiZoom, setUiZoom] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('eqm_v9_ui_zoom') || '100');
      return [85, 92, 100, 110].includes(saved) ? saved : 100;
    } catch {
      return 100;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('eqm_v9_ui_zoom', String(uiZoom));
      document.documentElement.style.zoom = uiZoom === 100 ? '' : `${uiZoom}%`;
    } catch {}
  }, [uiZoom]);

  const [ads, setAds] = useState(ADS_INIT || []);
  const [posts, setPosts] = useState([]);
  const [admins, setAdmins] = useState(
    (ADMINS_INIT || []).map((a) => ({
      scope_level: a.role === 'Super Admin' ? 'global' : 'country',
      scope_code: a.role === 'Super Admin' ? '*' : 'TG',
      capabilities: a.role === 'Super Admin' ? 'read,write,approve,platform.manage' : 'read,write',
      ...a,
    }))
  );
  const [mkts, setMkts] = useState(MKTS_INIT || []);
  const [eco, setEco] = useState(() =>
    [...(SERVICES_PRO || []), ...(JOBS_LIST || []), ...(DIGITAL_SAAS || []), ...(COMPANIES_DIR || [])].map(
      (x, i) => ({ ...x, _k: 'eco-' + i, ok: true })
    )
  );
  const [auditLogs, setAuditLogs] = useState(['Session Super Admin EQUIPMALL V11 ouverte']);

  const addLog = (text) =>
    setAuditLogs((prev) => [`${new Date().toLocaleTimeString('fr-FR')} · ${text}`, ...prev]);

  useEffect(() => {
    fetch('/data/taxonomy_15_divisions.json')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setTaxonomy)
      .catch(() => {
        fetch('/data/taxonomy_v5_5.json')
          .then((r) => r.json())
          .then(setTaxonomy)
          .catch(() => {});
      });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const breadcrumb = useMemo(() => {
    for (const [grp, items] of GROUPS) {
      const found = items.find(([k]) => k === sec);
      if (found) return `${grp} › ${found[1]}`;
    }
    return 'Pilotage › Vue générale';
  }, [sec]);

  const filteredGroups = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return GROUPS;
    return GROUPS.map(([g, items]) => [
      g,
      items.filter(([, label]) => label.toLowerCase().includes(q) || g.toLowerCase().includes(q)),
    ]).filter(([, items]) => items.length > 0);
  }, [menuSearch]);

  const openZoom = (src, title, subtitle = '') => setLightbox({ src, title, subtitle });

  const handleModalSave = (updated) => {
    if (!editor) return;
    if (editor.type === 'prod') {
      setProducts(
        products.map((x) =>
          x.id === updated.id
            ? {
                ...updated,
                price: Number(updated.price) || 0,
                price_xof: Number(updated.price) || 0,
                priceOnQuote: !Number(updated.price) || Number(updated.price) <= 0,
                priceLabel: updated.price
                  ? `${Number(updated.price).toLocaleString()} FCFA`
                  : 'Sur devis',
              }
            : x
        )
      );
      addLog(`Produit modifié : ${updated.name} [${updated.taxCode || '—'}] (${updated.division} › ${updated.sector})`);
    } else if (editor.type === 'ad') {
      setAds(ads.map((x) => (x.id === updated.id ? updated : x)));
      addLog(`Campagne IAB modifiée : ${updated.title}`);
    } else if (editor.type === 'post') {
      setPosts(posts.map((x) => (x.id === updated.id ? updated : x)));
      addLog(`Publication Social modifiée : ${updated.title}`);
    } else if (editor.type === 'adm') {
      setAdmins(admins.map((x) => (x.id === updated.id ? updated : x)));
      addLog(`Administrateur modifié : ${updated.email}`);
    } else if (editor.type === 'eco') {
      setEco(eco.map((x) => (x._k === updated._k ? { ...updated, name: updated.title || updated.name } : x)));
      addLog(`Fiche écosystème modifiée : ${updated.title || updated.name}`);
    }
  };

  const renderSidebarNav = (isMobile) => (
    <aside className={`eqm-adm-sidebar ${isMobile ? '' : 'eqm-adm-sidebar-desktop'}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: 0.6, color: '#fff' }}>EQUIPMALL CORE</div>
          <div style={{ fontSize: 10, color: '#fde68a', fontWeight: 800 }}>CONTROL CENTER V14.0 · 27 DOMAINES</div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            style={{ background: 'rgba(255,255,255,.12)', color: '#fff', border: 'none', width: 28, height: 28, borderRadius: 8, cursor: 'pointer' }}
          >
            ✕
          </button>
        )}
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 10, color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>PROFIL OPÉRATIONNEL (RBAC)</label>
        <select
          value={activeRole}
          onChange={(e) => {
            setActiveRole(e.target.value);
            addLog(`Profil actif basculé : ${e.target.value}`);
          }}
          style={{ width: '100%', padding: '7px 8px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #334155', fontSize: 11.5, fontWeight: 700 }}
        >
          {ENTERPRISE_ROLES_V9.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            try { sessionStorage.removeItem('eqm_v9_admin_unlocked'); } catch {}
            setUnlocked(false);
          }}
          style={{ marginTop: 6, width: '100%', padding: '5px 8px', borderRadius: 7, background: 'rgba(239,68,68,0.18)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.35)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
        >
          🔒 Verrouiller Console (PIN)
        </button>
        <button
          type="button"
          className="eqm-btn"
          onClick={() => { setShowPinModal(true); setPinChangeMsg(''); setCurPinInput(''); setNewPinInput(''); setConfirmPinInput(''); }}
          style={{ width: '100%', marginTop: 6, background: '#1e293b', color: '#fde68a', border: '1px solid #475569' }}
        >
          🔑 Changer le PIN Admin
        </button>
      </div>
      <input
        value={menuSearch}
        onChange={(e) => setMenuSearch(e.target.value)}
        placeholder="Filtrer les rubriques..."
        style={{
          width: '100%',
          padding: '8px 10px',
          borderRadius: 9,
          border: '1px solid rgba(148,163,184,.22)',
          background: 'rgba(255,255,255,.06)',
          color: '#f8fafc',
          fontSize: 12,
          marginBottom: 14,
          boxSizing: 'border-box',
        }}
      />

      {filteredGroups.map(([grp, items]) => (
        <details key={grp} open={Boolean(menuSearch.trim()) || items.some(([k]) => k === sec) || grp.startsWith("A.") || grp.startsWith("T.")} style={{ marginBottom: 8 }}>
          <summary style={{ cursor: 'pointer', fontSize: 10, fontWeight: 800, color: '#94a3b8', letterSpacing: 0.8, textTransform: 'uppercase' }}>
            {grp}
          </summary>
          <div style={{ marginTop: 4 }}>
            {items.map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setSec(k);
                  setDrawerOpen(false);
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '6px 10px',
                  marginTop: 2,
                  borderRadius: 10,
                  border: 'none',
                  background: sec === k ? '#4f46e5' : 'transparent',
                  color: sec === k ? '#fff' : '#cbd5e1',
                  fontWeight: sec === k ? 800 : 600,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </details>
      ))}
    </aside>
  );

  const activeModCount = MODULE_CATALOG.filter((m) => flags[m.key]).length;
  const activeNative50Count = NATIVE_MODULES_50.filter((m) => native50State[m.code] !== false).length;
  const unclassifiedCount = products.filter(
    (p) => !p.sector || p.sector === 'À classifier' || !p.cat || p.cat === 'À classifier'
  ).length;

  if (!unlocked) {
    const policy = loadSecurityPolicy();
    const expectedPin = String(policy.adminPin || '2025');
    const sbEnv = getSupabaseEnv();

    const refreshAdmCaptcha = () => {
      const a = 3 + Math.floor(Math.random() * 8);
      const b = 2 + Math.floor(Math.random() * 9);
      setAdmCaptcha({ a, b, sum: a + b });
      setAdmCaptchaAns('');
    };

    const handleUnlock = async (e) => {
      e.preventDefault();
      setPinError('');
      if (Date.now() < admLockUntil) {
        const secs = Math.ceil((admLockUntil - Date.now()) / 1000);
        setPinError(`Trop de tentatives. Réessayez dans ${secs} s.`);
        return;
      }
      if (Number(admCaptchaAns.trim()) !== admCaptcha.sum) {
        setPinError('Vérification CAPTCHA incorrecte.');
        refreshAdmCaptcha();
        return;
      }
      if (!admEmail.trim().includes('@') || admPassword.length < 6) {
        setPinError('Adresse email administrateur et mot de passe (6+ caractères) requis.');
        refreshAdmCaptcha();
        return;
      }
      if (pinInput.trim() !== expectedPin) {
        const nextFails = admFailCount + 1;
        setAdmFailCount(nextFails);
        if (nextFails >= 5) {
          setAdmLockUntil(Date.now() + 30000);
          setAdmFailCount(0);
          setPinError('5 échecs consécutifs — accès temporairement verrouillé (30 s).');
        } else {
          setPinError('Identifiants ou code PIN administrateur incorrects.');
        }
        setPinInput('');
        refreshAdmCaptcha();
        return;
      }

      if (sbEnv.configured) {
        setAdmBusy(true);
        const sbRes = await signInWithEmailPassword(admEmail, admPassword);
        setAdmBusy(false);
        if (!sbRes.ok) {
          setPinError(sbRes.error || 'Authentification email/mot de passe refusée par EQUIPMALL-CORE.');
          refreshAdmCaptcha();
          return;
        }
      }

      try { sessionStorage.setItem('eqm_v9_admin_unlocked', '1'); } catch {}
      setUnlocked(true);
      setPinError('');
      setPinInput('');
      setAdmPassword('');
      setAdmFailCount(0);
      addLog(`Console déverrouillée par authentification forte (${activeRole} · ${admEmail.trim()})`);
    };

    return (
      <div style={{ minHeight: '82vh', display: 'grid', placeItems: 'center', background: '#0b1120', color: '#fff', padding: 18 }}>
        <form onSubmit={handleUnlock} style={{ width: '100%', maxWidth: 400, background: '#111827', border: '1px solid #334155', borderRadius: 18, padding: 24, display: 'grid', gap: 11 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#fde68a', letterSpacing: 0.6 }}>EQUIPMALL V12.10 · ACCÈS ADMINISTRATEUR RENFORCÉ</div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>🔒 Tour de Contrôle Admin</h2>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Authentification requise : Email, Mot de passe, Code PIN personnel & CAPTCHA.</div>

          <select value={activeRole} onChange={(e) => setActiveRole(e.target.value)} style={{ padding: 10, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #334155', fontWeight: 700 }}>
            {ENTERPRISE_ROLES_V9.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>

          <input
            type="email"
            autoComplete="username"
            value={admEmail}
            onChange={(e) => setAdmEmail(e.target.value)}
            placeholder="Adresse email administrateur *"
            required
            style={{ padding: 10, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #475569', fontSize: 13 }}
          />
          <input
            type="password"
            autoComplete="current-password"
            value={admPassword}
            onChange={(e) => setAdmPassword(e.target.value)}
            placeholder="Mot de passe *"
            required
            style={{ padding: 10, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #475569', fontSize: 13 }}
          />
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Code PIN administrateur *"
            required
            style={{ padding: 10, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #475569', fontSize: 14, letterSpacing: 4, textAlign: 'center', fontWeight: 800 }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#1e293b', padding: '8px 10px', borderRadius: 10, border: '1px solid #334155' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#fde68a' }}>🛡️ {admCaptcha.a} + {admCaptcha.b} =</span>
            <input
              type="number"
              inputMode="numeric"
              value={admCaptchaAns}
              onChange={(e) => setAdmCaptchaAns(e.target.value)}
              placeholder="?"
              required
              style={{ flex: 1, padding: '6px 8px', borderRadius: 8, background: '#0f172a', color: '#fff', border: '1px solid #475569', fontWeight: 800, textAlign: 'center' }}
            />
            <button type="button" onClick={refreshAdmCaptcha} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#cbd5e1', cursor: 'pointer' }}>↻</button>
          </div>

          {pinError && <div style={{ color: '#f87171', fontSize: 12, fontWeight: 700 }}>{pinError}</div>}

          <button type="submit" disabled={admBusy} style={{ padding: 11, borderRadius: 10, border: 'none', background: '#6d28d9', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
            {admBusy ? 'Vérification...' : 'Déverrouiller la Console'}
          </button>

          <button
            type="button"
            onClick={() => {
              const r = startOAuthLogin('google', 'admin');
              if (!r.started) setPinError(r.message);
            }}
            style={{ padding: 10, borderRadius: 10, border: '1px solid #475569', background: '#fff', color: '#0f172a', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.29A7.18 7.18 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z" />
              <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z" />
            </svg>
            Continuer avec Google
          </button>

          {typeof handleExit === 'function' && (
            <button type="button" onClick={handleExit} style={{ padding: 9, borderRadius: 10, border: '1px solid #334155', background: 'transparent', color: '#cbd5e1', fontWeight: 700, cursor: 'pointer' }}>
              ← Retour au site
            </button>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="eqm-adm-shell">
      <header className="eqm-adm-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <button
            type="button"
            className="eqm-btn eqm-btn-primary eqm-menu-btn"
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
            ☰ Menu
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: 0.4 }}>EQUIPMALL ADMIN</div>
            <div style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {breadcrumb}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setSec('modules50')}
            title="Voir et piloter les 50 modules natifs V5/V6/V8"
            className="eqm-badge eqm-badge-emerald"
            style={{ display: 'inline-flex', border: 'none', cursor: 'pointer', fontWeight: 800 }}
          >
            ● {activeNative50Count}/50 modules
          </button>
          <select
            aria-label="Zoom affichage"
            value={uiZoom}
            onChange={(e) => setUiZoom(Number(e.target.value))}
            title="Échelle d'affichage / Zoom écran"
            style={{
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              borderRadius: 8,
              padding: '5px 6px',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <option value={85}>85%</option>
            <option value={92}>92%</option>
            <option value={100}>100%</option>
            <option value={110}>110%</option>
          </select>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem('eqm_adm_ok');
              handleExit?.();
            }}
            style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '7px 11px', borderRadius: 9, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            Quitter
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div className="eqm-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>{renderSidebarNav(true)}</div>
        </div>
      )}

      <div className="eqm-adm-body">
        {renderSidebarNav(false)}

        <main className="eqm-adm-main" style={darkModeV14 ? { background: "#0b1120", color: "#f1f5f9" } : undefined}><Suspense fallback={<div style={{padding:20}}>Chargement du panneau admin...</div>}>
          <AdminGlobalTopbarV14 activeSec={sec} onNavigate={setSec} darkMode={darkModeV14} onToggleDark={() => setDarkModeV14((v) => !v)} showContext={showContextV14} onToggleContext={() => setShowContextV14((v) => !v)} />
          {sec === 'overview' && (
            <div>
              <div className="eqm-card-hero">
                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, opacity: 0.85 }}>
                  CONSOLE EXECUTIVE UNIFIÉE · V7.6 EULE
                </div>
                <h2 style={{ margin: '6px 0 4px', fontSize: 22 }}>Pilotage global de l’écosystème EQUIPMALL</h2>
                <div style={{ fontSize: 12.5, opacity: 0.9 }}>
                  15 Divisions · 90 Secteurs · EULE (BCP 47 / CLDR / 150+ langues) · Finance V6 & FedaPay · CONNECT R162
                </div>
              </div>

              <div className="eqm-kpi-grid">
                {[
                  ['Produits catalogue', products.length, 'products', '#4f46e5'],
                  ['À classifier', unclassifiedCount, 'products', unclassifiedCount ? '#b45309' : '#047857'],
                  ['Langues EULE', '12 / 150+', 'eule', '#0f766e'],
                  ['Écosystème', eco.length, 'ecosystem', '#0f172a'],
                  ['Campagnes IAB', ads.length, 'ads', '#4f46e5'],
                  ['Modules natifs EQUIPMALL', `${activeNative50Count}/50`, 'modules50', '#4f46e5'],
                ].map(([k, v, target, color]) => (
                  <div key={k} className="eqm-kpi clickable" onClick={() => setSec(target)}>
                    <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{k}</div>
                    <div style={{ fontSize: 26, fontWeight: 900, color, marginTop: 4 }}>{v}</div>
                  </div>
                ))}
              </div>

              <div className="eqm-card">
                <h3 style={{ margin: '0 0 12px' }}>⚡ Accès rapides aux pôles d’administration</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: 8 }}>
                  {GROUPS.flatMap(([, items]) => items)
                    .filter(([k]) => k !== 'overview')
                    .map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        className="eqm-btn"
                        style={{ justifyContent: 'flex-start', padding: '11px 13px' }}
                        onClick={() => setSec(k)}
                      >
                        {label}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          <AdminCatalogPanel
            sec={sec}
            products={products}
            setProducts={setProducts}
            taxonomy={taxonomy}
            onZoomImage={openZoom}
            onEditProduct={(item, fields) =>
              setEditor({
                type: 'prod',
                title: 'Inspecteur & Édition complète du produit',
                subtitle: `ID : ${item.id}${item.taxCode ? ` · Code ${item.taxCode}` : ''}`,
                item,
                fields,
                allowImage: true,
                enableTaxonomyCascade: true,
              })
            }
          />

          <AdminEulePanel sec={sec} addLog={addLog} />
          <AdminFinanceV6Panel sec={sec} addLog={addLog} />
          <AdminConnectPanel sec={sec} addLog={addLog} />

          <AdminGovernancePanel
            sec={sec}
            admins={admins}
            setAdmins={setAdmins}
            auditLogs={auditLogs}
            addLog={addLog}
            onEditAdmin={(item, fields) =>
              setEditor({
                type: 'adm',
                title: 'Inspecteur & Droits administrateur',
                subtitle: item.email,
                item,
                fields,
                allowImage: false,
              })
            }
          />

          <AdminSiteBrandPanel
            sec={sec}
            eco={eco}
            setEco={setEco}
            onZoomImage={openZoom}
            onEditEco={(item, fields) =>
              setEditor({
                type: 'eco',
                title: 'Inspecteur & Édition Écosystème',
                subtitle: item.org || 'Écosystème EQUIPMALL',
                item,
                fields,
                allowImage: true,
              })
            }
            addLog={addLog}
          />

          <AdminGrowthStudioPanel
            sec={sec}
            products={products}
            ads={ads}
            setAds={setAds}
            posts={posts}
            setPosts={setPosts}
            onZoomImage={openZoom}
            onEditAd={(item, fields) =>
              setEditor({
                type: 'ad',
                title: 'Inspecteur & Édition Campagne IAB',
                subtitle: item.fmt || 'IAB',
                item,
                fields,
                allowImage: true,
              })
            }
            onEditPost={(item, fields) =>
              setEditor({
                type: 'post',
                title: 'Inspecteur & Édition Publication Social',
                subtitle: item.channel || 'Social Studio',
                item,
                fields,
                allowImage: true,
              })
            }
            addLog={addLog}
          />

          {sec === 'modules50' && (
            <div style={{ marginBottom: 18 }}>
              <AdminEcosystem50Modules
                onNavigateSec={(target) => setSec(target)}
                addLog={addLog}
                moduleState={native50State}
                setModuleState={setNative50State}
              />
            </div>
          )}

          <AdminCommerceOpsPanel
            sec={sec}
            mkts={mkts}
            setMkts={setMkts}
            flags={flags}
            setFlags={setFlags}
            addLog={addLog}
          />
          <AdminV6LegacySuitePanel
            sec={sec}
            products={products}
            setProducts={setProducts}
            addLog={addLog}
          />
          <AdminV11TotalControlTower sec={sec} addLog={addLog} />
          {sec === 'v11_v6_bridge' && <AdminV6BridgePanel addLog={addLog} />}
          {sec === 'v12_industrial_cloud' && <AdminV12IndustrialPanel addLog={addLog} />}
          {sec === 'v11_presets_10mkts' && <AdminMarketplacePresetsPanel addLog={addLog} />}
          {sec === 'server_ops_10' && <AdminServerOperationsCenter addLog={addLog} />}
          {sec === 'api_hub_18' && <AdminApiIntegrationsHub addLog={addLog} products={typeof products !== 'undefined' ? products : []} />}
          {sec === 'earn_affiliate' && <AdminEarnAffiliatePanel addLog={addLog} />}
          {sec === 'growth_automation' && <AdminGrowthMarketingPanel addLog={addLog} />}
          {sec === 'image_ai_studio' && (
            <AdminImageAiStudio
              products={products}
              addLog={addLog}
              onApplyToProduct={(pid, dataUrl) => {
                setProducts((prev) => prev.map((x) => (x.id === pid ? { ...x, img: dataUrl, image: dataUrl } : x)));
                addLog(`Photo studio IA appliquée au produit ${pid}`);
              }}
            />
          )}
          {sec === 'live_analytics' && <AdminLiveAnalyticsPanel />}
                    {sec === 'enterprise_approvals_4eyes' && <AdminEnterpriseToolsV13_1 initialSection="approvals" />}
          {sec === 'enterprise_forms_rules' && <AdminEnterpriseToolsV13_1 initialSection="forms_rules" />}
          {sec === 'enterprise_workflows' && <AdminEnterpriseToolsV13_1 initialSection="workflows" />}
          {sec === 'enterprise_data_quality' && <AdminEnterpriseToolsV13_1 initialSection="data_quality" />}
          {sec === 'enterprise_simulations' && <AdminEnterpriseToolsV13_1 initialSection="simulations" />}
          {sec === 'enterprise_recette' && <AdminEnterpriseToolsV13_1 initialSection="recette" />}
          {sec === 'api_hub' && <AdminApiIntegrationsHub />}
          {sec === 'studio_forms' && <AdminPremiumStudiosV14 initialStudio="forms" darkMode={darkModeV14} />}
          {sec === 'studio_rules' && <AdminPremiumStudiosV14 initialStudio="rules" darkMode={darkModeV14} />}
          {sec === 'studio_workflows' && <AdminPremiumStudiosV14 initialStudio="workflows" darkMode={darkModeV14} />}
          {sec === 'studio_documents' && <AdminPremiumStudiosV14 initialStudio="documents" darkMode={darkModeV14} />}
          {sec === 'studio_cms' && <AdminPremiumStudiosV14 initialStudio="cms" darkMode={darkModeV14} />}
          {sec === 'studio_ai_gov' && <AdminPremiumStudiosV14 initialStudio="ai_gov" darkMode={darkModeV14} />}
          {sec === 'studio_global_cfg' && <AdminPremiumStudiosV14 initialStudio="global_cfg" darkMode={darkModeV14} />}
          {sec === 'studio_tasks_notifs' && <AdminPremiumStudiosV14 initialStudio="tasks_notifs" darkMode={darkModeV14} />}
          {sec === 'studio_recette_20' && <AdminPremiumStudiosV14 initialStudio="recette_20" darkMode={darkModeV14} />}
          <AdminControlCenterV13Modules sec={sec} products={products} onNavigate={setSec} addLog={addLog} />
          <AdminEnterpriseControlTower
            sec={sec}
            products={products}
            setProducts={setProducts}
            activeRole={activeRole}
            addLog={addLog}
          />
        
          {/* V15_6_MISSING_DOMAINS_AND_STOREFRONT */}
          {['v6_finance_adv', 'v6_subs_monet', 'growth', 'v11_audit_security', 'v6_audit', 'storefront_v15_live'].includes(sec) && (
            <AdminMissingDomainsAndStorefrontV15_6
              sec={sec}
              products={typeof products !== 'undefined' ? products : []}
              orders={typeof orders !== 'undefined' ? orders : []}
              logs={typeof logs !== 'undefined' ? logs : []}
              addLog={typeof addLog === 'function' ? addLog : undefined}
              onNavigate={(target) => (typeof setSec === 'function' ? setSec(target) : setSecState(target))}
            />
          )}
</Suspense></main>
        {showContextV14 && <div style={{ width: 290, flexShrink: 0, padding: '12px 12px 12px 0' }}><AdminContextPanelV14 activeSec={sec} onNavigate={setSec} darkMode={darkModeV14} /></div>}
      </div>

      {editor && <Suspense fallback={null}><AdminEditModal
        item={editor?.item}
        title={editor?.title}
        subtitle={editor?.subtitle}
        fields={editor?.fields || []}
        allowImage={editor?.allowImage ?? true}
        taxonomy={taxonomy}
        enableTaxonomyCascade={Boolean(editor?.enableTaxonomyCascade)}
        onZoomImage={openZoom}
        onClose={() => setEditor(null)}
        onSave={handleModalSave}
      /></Suspense>}

      {lightbox && <Suspense fallback={null}><ImageLightbox
        src={lightbox?.src}
        title={lightbox?.title}
        subtitle={lightbox?.subtitle}
        onClose={() => setLightbox(null)}
      /></Suspense>}
      {showPinModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.75)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: 16 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const pol = loadSecurityPolicy();
              const activePin = String(pol.adminPin || '2025');
              if (curPinInput.trim() !== activePin) {
                setPinChangeMsg('❌ Code PIN actuel incorrect.');
                return;
              }
              if (!/^\d{4,8}$/.test(newPinInput.trim())) {
                setPinChangeMsg('❌ Le nouveau PIN doit contenir 4 à 8 chiffres.');
                return;
              }
              if (newPinInput.trim() !== confirmPinInput.trim()) {
                setPinChangeMsg('❌ La confirmation ne correspond pas.');
                return;
              }
              saveSecurityPolicy({ ...pol, adminPin: newPinInput.trim(), requirePinOnOpen: true });
              addLog('Code PIN administrateur modifié avec succès');
              setPinChangeMsg('✅ Nouveau code PIN enregistré !');
              setCurPinInput('');
              setNewPinInput('');
              setConfirmPinInput('');
              setTimeout(() => setShowPinModal(false), 1200);
            }}
            style={{ width: '100%', maxWidth: 360, background: '#111827', color: '#fff', border: '1px solid #334155', borderRadius: 16, padding: 20, display: 'grid', gap: 10 }}
          >
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>🔑 Modifier le code PIN Admin</h3>
            <input type="password" inputMode="numeric" value={curPinInput} onChange={(e) => setCurPinInput(e.target.value)} placeholder="PIN actuel *" required style={{ padding: 10, borderRadius: 9, background: '#1e293b', color: '#fff', border: '1px solid #475569' }} />
            <input type="password" inputMode="numeric" value={newPinInput} onChange={(e) => setNewPinInput(e.target.value)} placeholder="Nouveau PIN (4 à 8 chiffres) *" required style={{ padding: 10, borderRadius: 9, background: '#1e293b', color: '#fff', border: '1px solid #475569' }} />
            <input type="password" inputMode="numeric" value={confirmPinInput} onChange={(e) => setConfirmPinInput(e.target.value)} placeholder="Confirmer le nouveau PIN *" required style={{ padding: 10, borderRadius: 9, background: '#1e293b', color: '#fff', border: '1px solid #475569' }} />
            {pinChangeMsg && <div style={{ fontSize: 12, fontWeight: 700, color: pinChangeMsg.startsWith('✅') ? '#4ade80' : '#f87171' }}>{pinChangeMsg}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" style={{ flex: 1, padding: 10, borderRadius: 9, border: 'none', background: '#4f46e5', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Enregistrer</button>
              <button type="button" onClick={() => setShowPinModal(false)} style={{ padding: '10px 14px', borderRadius: 9, border: '1px solid #475569', background: 'transparent', color: '#cbd5e1', fontWeight: 700, cursor: 'pointer' }}>Fermer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
