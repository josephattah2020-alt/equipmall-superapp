import React, { useState, useEffect, useMemo, useRef } from 'react';
import '../styles/adminEnterprise.css';
import { ADS_INIT, ADMINS_INIT, MKTS_INIT } from '../data/adminSeed.js';
import { SERVICES_PRO, JOBS_LIST, DIGITAL_SAAS, COMPANIES_DIR } from '../data/ecosystemData.js';
import { MODULE_CATALOG, loadModuleFlags } from '../utils/moduleFlags.js';
import AdminEditModal from './AdminEditModal.jsx';
import ImageLightbox from './admin/ImageLightbox.jsx';
import AdminCatalogPanel from './admin/AdminCatalogPanel.jsx';
import AdminGovernancePanel from './admin/AdminGovernancePanel.jsx';
import AdminSiteBrandPanel from './admin/AdminSiteBrandPanel.jsx';
import AdminGrowthStudioPanel from './admin/AdminGrowthStudioPanel.jsx';
import AdminCommerceOpsPanel from './admin/AdminCommerceOpsPanel.jsx';
import AdminFinanceV6Panel from './admin/AdminFinanceV6Panel.jsx';
import AdminConnectPanel from './admin/AdminConnectPanel.jsx';
import AdminEulePanel from './admin/AdminEulePanel.jsx';
import AdminV6LegacySuitePanel from './admin/AdminV6LegacySuitePanel.jsx';
import AdminEnterpriseControlTower, { ENTERPRISE_ROLES_V9 } from './admin/AdminEnterpriseControlTower.jsx';
import AdminEcosystem50Modules, { NATIVE_MODULES_50, loadNative50State } from './admin/AdminEcosystem50Modules.jsx';
import { loadSecurityPolicy } from '../services/transversalEngine.ts';
import AdminV11TotalControlTower from './admin/AdminV11TotalControlTower.jsx';
import AdminV6BridgePanel from './admin/AdminV6BridgePanel.jsx';
import AdminV12IndustrialPanel from './admin/AdminV12IndustrialPanel.jsx';
import AdminMarketplacePresetsPanel from './admin/AdminMarketplacePresetsPanel.jsx';

const GROUPS = [
  [
    '🚀 Tour de Contrôle Totale V11',
    [
      ['v11_subs_gating', '💳 Abonnements, Tarifs & Feature Gating'],
      ['v11_escrow_elivret', '🔐 Wallet Séquestré, e-Livret & MTCN'],
      ['v11_directory_pj', '📒 Annuaire Pro Pages Jaunes (GPS & KYB)'],
      ['v11_sellers_sync', '🏪 Espace Vendeurs & Sync Nomenclature'],
      ['v11_presets_10mkts', '📦 Publications 10 Marketplaces (EQUIPMALL)'],
      ['v11_seo_social_partners', '🌐 SEO, Réseaux Sociaux & Logos Partenaires'],
      ['v11_delivery_pod', '🚚 Logistique Terrain & Preuves POD'],
      ['v11_cloud_psp_ai', '☁️ Cloud Supabase, PSP, WhatsApp, IA & PWA'],
      ['v11_v6_bridge', '⚡ Pont Live · CSV · CMS · Payouts · Anti-Fraude'],
      ['v12_industrial_cloud', '🏭 Suite Industrielle & Sync Cloud V12'],
    ],
  ],
  [
    'Operations & Sécurité Enterprise',
    [
      ['v9_core_ops', '⚡ CORE Live & Marketplaces ON/OFF'],
      ['modules50', '🧩 50 Modules Natifs EQUIPMALL'],
      ['v9_devops', '👨‍💻 DevOps · API · Webhooks · Flags'],
      ['v9_cybersec', '🛡️ Cybersécurité (CISO / SOC · SHA-256)'],
      ['v9_disputes_escrow', '🔐 Escrow MTCN & Médiation Litiges'],
      ['v9_ai_media', '🤖 Copilote IA & Bibliothèque Média'],
      ['v9_publications_ads', '📰 Publications & Régie Pub Vidéo'],
      ['v9_theme_live', '🎨 Studio Thème Live (1 clic)'],
      ['v9_integrations_pro', '🔌 Hub 16+ Intégrations Mondiales'],
    ],
  ],
  [
    'Pilotage',
    [
      ['overview', '🏠 Vue générale'],
      ['admins', '👥 Multi-Admins & Rôles'],
      ['audit', '📜 Journal d’audit'],
    ],
  ],
  [
    'Studio Catalogue, CSV, CMS & Délégation',
    [
      ['v6_integrations', '🔌 Intégrations & API'],
      ['v6_publish', '📦 Formulaire Publication Rapide'],
      ['v6_csv_import', '📥 Import CSV en masse'],
      ['v6_partners_subs', '🤝 Partenaires & Forfaits'],
      ['v6_cms_theme', '🎨 CMS & Couleurs Thème'],
      ['v6_crm_fraud', '🛡️ CRM, Sous-Rôles & Anti-Fraude'],
      ['v6_delegation_pin', '⚙️ Délégation, Politique & PIN'],
    ],
  ],
  [
    'Site public',
    [
      ['site', '🏛 Identité & Brand Studio'],
      ['ecosystem', '🌐 Écosystème'],
    ],
  ],
  [
    'Commerce & Finance',
    [
      ['products', '📦 Catalogue & Offres'],
      ['taxonomy', '🗂 Référentiel (15 Div · 90 Sec)'],
      ['pricing', '🧮 Coût rendu Import'],
      ['finance_v6', '💳 Finance & Payouts UEMOA'],
      ['orders', '🚚 Escrow & MTCN'],
      ['kyc', '✅ Validations KYC / LOI'],
    ],
  ],
  [
    'International',
    [
      ['markets', '🌍 Marchés & Commissions'],
      ['eule', '🗣️ EULE · Langues & Traductions'],
    ],
  ],
  [
    'Croissance & Réseau',
    [
      ['bi', '📊 BI & Leads B2B'],
      ['ads', '📣 Publicités IAB'],
      ['seo', '🔎 Social & SEO Studio'],
      ['connect', '💬 Messagerie CONNECT'],
      ['connectors', '🔌 Connecteurs Cloud & PSP'],
    ],
  ],
];

export default function AdminSuite({ products = [], setProducts, onExit, onClose }) {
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
          <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 0.6, color: '#fff' }}>EQUIPMALL CORE</div>
          <div style={{ fontSize: 10, color: '#fde68a', fontWeight: 800 }}>CONTROL TOWER V9.0 · ENTERPRISE</div>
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
        <details key={grp} open style={{ marginBottom: 12 }}>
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
                  padding: '9px 11px',
                  marginTop: 4,
                  borderRadius: 10,
                  border: 'none',
                  background: sec === k ? '#4f46e5' : 'transparent',
                  color: sec === k ? '#fff' : '#cbd5e1',
                  fontWeight: sec === k ? 800 : 600,
                  fontSize: 13,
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
    const handleUnlock = (e) => {
      e.preventDefault();
      if (pinInput.trim() === String(policy.adminPin || '2025')) {
        try { sessionStorage.setItem('eqm_v9_admin_unlocked', '1'); } catch {}
        setUnlocked(true);
        setPinError('');
        setPinInput('');
        addLog(`Console déverrouillée par PIN (${activeRole})`);
      } else {
        setPinError('Code PIN incorrect (PIN par défaut : 2025).');
      }
    };
    return (
      <div style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', background: '#0b1120', color: '#fff', padding: 20 }}>
        <form onSubmit={handleUnlock} style={{ width: '100%', maxWidth: 380, background: '#111827', border: '1px solid #334155', borderRadius: 18, padding: 24, display: 'grid', gap: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#fde68a', letterSpacing: 0.6 }}>EQUIPMALL V9.0 · ACCÈS SÉCURISÉ</div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>🔒 Tour de Contrôle Admin</h2>
          <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Sélectionnez votre profil et entrez le code PIN administrateur (défaut : <strong>2025</strong>).</div>
          <select value={activeRole} onChange={(e) => setActiveRole(e.target.value)} style={{ padding: 10, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #334155', fontWeight: 700 }}>
            {ENTERPRISE_ROLES_V9.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Code PIN (ex: 2025)"
            style={{ padding: 11, borderRadius: 10, background: '#1e293b', color: '#fff', border: '1px solid #475569', fontSize: 15, letterSpacing: 4, textAlign: 'center', fontWeight: 800 }}
          />
          {pinError && <div style={{ color: '#f87171', fontSize: 12, fontWeight: 700 }}>{pinError}</div>}
          <button type="submit" style={{ padding: 11, borderRadius: 10, border: 'none', background: '#6d28d9', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>
            Déverrouiller la Console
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
            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 0.4 }}>EQUIPMALL ADMIN</div>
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

        <main className="eqm-adm-main">
          {sec === 'overview' && (
            <div>
              <div className="eqm-card-hero">
                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, opacity: 0.85 }}>
                  CONSOLE EXECUTIVE UNIFIÉE · V7.6 EULE
                </div>
                <h2 style={{ margin: '6px 0 4px', fontSize: 22 }}>Pilotage global de l’écosystème EQUIPMALL</h2>
                <div style={{ fontSize: 13, opacity: 0.9 }}>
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
          <AdminEnterpriseControlTower
            sec={sec}
            products={products}
            setProducts={setProducts}
            activeRole={activeRole}
            addLog={addLog}
          />
        </main>
      </div>

      <AdminEditModal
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
      />

      <ImageLightbox
        src={lightbox?.src}
        title={lightbox?.title}
        subtitle={lightbox?.subtitle}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
