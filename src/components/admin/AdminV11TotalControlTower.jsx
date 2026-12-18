import React, { useEffect, useState } from 'react';
import {
  applySeoConfigToDocumentHead,
  DEFAULT_PARTNERS_V11,
  loadPlatformConfig,
  resetPlatformConfig,
  savePlatformConfig,
} from '../../services/platformConfigEngine';
import {
  activateSubscriptionPlan,
  FEATURE_LABELS,
  getEffectiveSubscriptionPlans,
  loadActiveSubscription,
  loadSubscriptionInvoices,
  printSubscriptionInvoice,
} from '../../services/subscriptionBillingEngine';
import {
  loadDirectoryOrgs,
  saveDirectoryOrgs,
} from '../v8/DirectoryProPanel';
import {
  deleteSellerListing,
  loadSellerListings,
  OFFICIAL_DIVISIONS_15,
  OFFICIAL_MARKETPLACES_10,
  updateSellerListing,
} from '../../services/sellerMarketplaceEngine';
import {
  clearNotificationsLog,
  dispatchNotification,
  loadNotificationsLog,
} from '../../services/notificationEngine';
import { loadDeliveryPods } from '../v8/DeliveryPodPanel';
import { getSupabaseEnv } from '../../services/equipmallCloudSync';

const WALLET_KEY = 'eqm_v10_client_escrow_wallet';
const GOALS_KEY = 'eqm_v10_elivret_tontine_goals';
const SOCIAL_QUEUE_KEY = 'eqm_v9_17_social_syndication_queue';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallback;
}

export default function AdminV11TotalControlTower({ sec, addLog }) {
  const [cfg, setCfg] = useState(loadPlatformConfig);
  const [activeSub, setActiveSub] = useState(loadActiveSubscription);
  const [invoices, setInvoices] = useState(loadSubscriptionInvoices);
  const [wallet, setWallet] = useState(() => readJson(WALLET_KEY, { availableXof: 0, escrowedXof: 0, transactions: [] }));
  const [goals, setGoals] = useState(() => readJson(GOALS_KEY, []));
  const [orgs, setOrgs] = useState(loadDirectoryOrgs);
  const [sellerListings, setSellerListings] = useState(loadSellerListings);
  const [pods, setPods] = useState(loadDeliveryPods);
  const [notifs, setNotifs] = useState(loadNotificationsLog);
  const [socialQueue, setSocialQueue] = useState(() => readJson(SOCIAL_QUEUE_KEY, []));
  const [banner, setBanner] = useState('');

  // Formulaire ajout partenaire
  const [newPartner, setNewPartner] = useState({ name: '', sector: '', domain: '', group: 'industrial', accent: '#5b21b6' });
  // Formulaire ajout / édition fiche Annuaire (avec Photo + GPS + Infos complètes)
  const [editingOrgId, setEditingOrgId] = useState(null);
  const [orgForm, setOrgForm] = useState({
    name: '',
    role: '',
    country: 'Togo',
    city: 'Lomé',
    address: '',
    hours: 'Lun–Sam : 08h00 – 18h00',
    phone: '',
    website: '',
    rccm: '',
    nif: '',
    tier: 'business_gold',
    gpsLat: '6.1725',
    gpsLng: '1.2314',
    photo: '/assets/marketplaces/items/preset-srv-01.jpg',
    specialties: 'Distribution, Équipements Pro',
    desc: '',
  });
  const [creditXof, setCreditXof] = useState('50000');

  useEffect(() => {
    setCfg(loadPlatformConfig());
    setActiveSub(loadActiveSubscription());
    setInvoices(loadSubscriptionInvoices());
    setWallet(readJson(WALLET_KEY, { availableXof: 0, escrowedXof: 0, transactions: [] }));
    setGoals(readJson(GOALS_KEY, []));
    setOrgs(loadDirectoryOrgs());
    setSellerListings(loadSellerListings());
    setPods(loadDeliveryPods());
    setNotifs(loadNotificationsLog());
    setSocialQueue(readJson(SOCIAL_QUEUE_KEY, []));
  }, [sec]);

  const notify = (msg) => {
    setBanner(msg);
    if (addLog) addLog(msg);
    setTimeout(() => setBanner(''), 3500);
  };

  const commitConfig = (nextCfg, logMsg) => {
    const saved = savePlatformConfig(nextCfg);
    setCfg(saved);
    notify(logMsg || 'Configuration plateforme V11.2 enregistrée et appliquée en temps réel.');
  };

  const V11_SECS = [
    'v11_subs_gating',
    'v11_escrow_elivret',
    'v11_directory_pj',
    'v11_sellers_sync',
    'v11_seo_social_partners',
    'v11_delivery_pod',
    'v11_cloud_psp_ai',
  ];
  if (!V11_SECS.includes(sec)) return null;

  const effectivePlans = getEffectiveSubscriptionPlans();
  const featureKeys = Object.keys(FEATURE_LABELS);
  const sbEnv = getSupabaseEnv();

  /* 1. ABONNEMENTS, TARIFS & FEATURE GATING */
  const updatePlanField = (planId, field, value) => {
    const nextOverrides = {
      ...(cfg.planOverrides || {}),
      [planId]: {
        ...(cfg.planOverrides?.[planId] || {}),
        [field]: value,
      },
    };
    commitConfig({ ...cfg, planOverrides: nextOverrides }, `Plan ${planId} mis à jour (${field} = ${value}).`);
  };

  const togglePlanFeature = (planId, featKey, currentVal) => {
    const curPlanOv = cfg.planOverrides?.[planId] || {};
    const nextOverrides = {
      ...(cfg.planOverrides || {}),
      [planId]: {
        ...curPlanOv,
        features: {
          ...(curPlanOv.features || {}),
          [featKey]: !currentVal,
        },
      },
    };
    commitConfig({ ...cfg, planOverrides: nextOverrides }, `Feature ${featKey} ${!currentVal ? 'activée' : 'verrouillée'} sur ${planId}.`);
  };

  const forceActivePlan = (planId) => {
    const res = activateSubscriptionPlan({
      planId,
      billingCycle: 'monthly',
      paymentMethod: 'Activation Admin EQUIPMALL',
      companyName: 'Compte Super Admin / Test',
      nif: '1002020014',
    });
    setActiveSub(res.subscription);
    setInvoices(loadSubscriptionInvoices());
    notify(`Abonnement actif basculé sur ${planId}.`);
  };

  /* 2. WALLET & E-LIVRET / MTCN */
  const adminCreditWallet = () => {
    const amt = Math.max(0, Number(creditXof) || 0);
    if (!amt) return;
    const nextW = {
      ...wallet,
      availableXof: (wallet.availableXof || 0) + amt,
      transactions: [
        {
          id: `ADM-${Date.now().toString(36).toUpperCase()}`,
          type: 'ADMIN_CREDIT',
          amountXof: amt,
          label: 'Crédit Wallet manuel par Super Admin',
          at: new Date().toISOString(),
        },
        ...(wallet.transactions || []),
      ],
    };
    localStorage.setItem(WALLET_KEY, JSON.stringify(nextW));
    setWallet(nextW);
    notify(`Wallet client crédité de ${amt.toLocaleString('fr-FR')} FCFA.`);
  };

  const adminReleaseGoalMtcn = (goalId) => {
    const nextGoals = goals.map((g) =>
      g.id === goalId ? { ...g, status: 'DELIVERED_RELEASED', deliveredAt: new Date().toISOString() } : g
    );
    localStorage.setItem(GOALS_KEY, JSON.stringify(nextGoals));
    setGoals(nextGoals);
    notify(`Séquestre e-Livret ${goalId} débloqué par arbitrage Admin.`);
  };

  /* 3. ANNUAIRE PAGES JAUNES (AVEC PHOTO + UPLOAD + ÉDITION COMPLÈTE) */
  const handleOrgPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOrgForm((prev) => ({ ...prev, photo: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const detectAdminOrgGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrgForm((prev) => ({
          ...prev,
          gpsLat: pos.coords.latitude.toFixed(5),
          gpsLng: pos.coords.longitude.toFixed(5),
        }));
        notify('Coordonnées GPS capturées.');
      },
      () => notify('Activez la géolocalisation sur votre appareil.')
    );
  };

  const startEditOrg = (o) => {
    setEditingOrgId(o.id);
    setOrgForm({
      name: o.name || '',
      role: o.role || '',
      country: o.country || 'Togo',
      city: o.city || '',
      address: o.address || '',
      hours: o.hours || 'Lun–Sam : 08h00 – 18h00',
      phone: o.phone || '',
      website: o.website || '',
      rccm: o.rccm || '',
      nif: o.nif || '',
      tier: o.tier || 'starter_pro',
      gpsLat: String(o.gpsLat ?? '6.1725'),
      gpsLng: String(o.gpsLng ?? '1.2314'),
      photo: o.photo || '/assets/marketplaces/items/preset-srv-01.jpg',
      specialties: Array.isArray(o.specialties) ? o.specialties.join(', ') : '',
      desc: o.desc || '',
    });
  };

  const resetOrgForm = () => {
    setEditingOrgId(null);
    setOrgForm({
      name: '',
      role: '',
      country: 'Togo',
      city: 'Lomé',
      address: '',
      hours: 'Lun–Sam : 08h00 – 18h00',
      phone: '',
      website: '',
      rccm: '',
      nif: '',
      tier: 'business_gold',
      gpsLat: '6.1725',
      gpsLng: '1.2314',
      photo: '/assets/marketplaces/items/preset-srv-01.jpg',
      specialties: 'Distribution, Équipements Pro',
      desc: '',
    });
  };

  const saveAdminOrg = (e) => {
    e.preventDefault();
    if (!orgForm.name.trim()) return;
    const built = {
      id: editingOrgId || `pj-adm-${Date.now().toString(36)}`,
      name: orgForm.name.trim(),
      role: orgForm.role.trim() || 'Entreprise Référencée EQUIPMALL',
      country: orgForm.country,
      city: orgForm.city.trim() || 'Lomé',
      address: orgForm.address.trim() || `${orgForm.city.trim() || 'Lomé'}, ${orgForm.country}`,
      gpsLat: Number(orgForm.gpsLat) || 6.1725,
      gpsLng: Number(orgForm.gpsLng) || 1.2314,
      hours: orgForm.hours.trim() || 'Lun–Sam : 08h00 – 18h00',
      phone: orgForm.phone.trim() || '+228 92 36 67 89',
      whatsapp: (orgForm.phone || '22892366789').replace(/\D/g, ''),
      website: orgForm.website.trim() || 'https://equipmall-horizonxpert.netlify.app',
      rccm: orgForm.rccm.trim(),
      nif: orgForm.nif.trim(),
      photo: orgForm.photo.trim() || '/assets/marketplaces/items/preset-srv-01.jpg',
      tier: orgForm.tier,
      verified: orgForm.tier !== 'free',
      specialties: orgForm.specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      desc: orgForm.desc.trim() || 'Fiche entreprise vérifiée dans l’Annuaire Pro EQUIPMALL.',
    };
    const next = editingOrgId
      ? orgs.map((o) => (o.id === editingOrgId ? built : o))
      : [built, ...orgs];
    setOrgs(next);
    saveDirectoryOrgs(next);
    notify(editingOrgId ? `Fiche "${built.name}" mise à jour (photo, GPS & infos).` : `Fiche "${built.name}" ajoutée avec photo.`);
    resetOrgForm();
  };

  const updateOrgField = (id, patch) => {
    const next = orgs.map((o) => (o.id === id ? { ...o, ...patch } : o));
    setOrgs(next);
    saveDirectoryOrgs(next);
    notify(`Fiche Annuaire ${id} mise à jour.`);
  };

  const removeOrg = (id) => {
    const next = orgs.filter((o) => o.id !== id);
    setOrgs(next);
    saveDirectoryOrgs(next);
    notify(`Fiche Annuaire ${id} supprimée.`);
  };

  /* 5. SEO + SITEMAP + LOGOS PARTENAIRES */
  const handleOgImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        commitConfig(
          { ...cfg, seoSocial: { ...cfg.seoSocial, ogImage: reader.result } },
          'Image Open Graph (og:image) mise à jour.'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const downloadDynamicSitemap = () => {
    const base = (cfg.seoSocial.canonicalUrl || 'https://equipmall-horizonxpert.netlify.app').replace(/\/$/, '');
    const urls = [
      `${base}/`,
      ...OFFICIAL_MARKETPLACES_10.map((m) => `${base}/?market=${m.id}`),
      ...orgs.map((o) => `${base}/?org=${encodeURIComponent(o.id)}`),
      ...sellerListings.filter((x) => x.status === 'published').map((s) => `${base}/?item=${encodeURIComponent(s.id)}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`)
      .join('\n')}\n</urlset>`;
    const blob = new Blob([xml], { type: 'application/xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sitemap.xml';
    a.click();
    notify(`Sitemap XML généré avec ${urls.length} URLs indexables.`);
  };

  const addPartnerLogo = (e) => {
    e.preventDefault();
    if (!newPartner.name.trim() || !newPartner.domain.trim()) return;
    const p = {
      id: `ptn-${Date.now().toString(36)}`,
      name: newPartner.name.trim(),
      sector: newPartner.sector.trim() || 'Partenaire',
      domain: newPartner.domain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
      accent: newPartner.accent || '#5b21b6',
      abbr: newPartner.name.trim().slice(0, 4).toUpperCase(),
      group: newPartner.group,
      active: true,
    };
    commitConfig({ ...cfg, partners: [p, ...(cfg.partners || [])] }, `Logo partenaire "${p.name}" ajouté en live.`);
    setNewPartner({ name: '', sector: '', domain: '', group: 'industrial', accent: '#5b21b6' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 42, paddingBottom: 24 }}>
      {banner && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #86efac',
            color: '#065f46',
            borderRadius: 12,
            padding: '10px 14px',
            fontSize: 13,
            fontWeight: 800,
          }}
        >
          ✅ {banner}
        </div>
      )}

      {/* ==================== 1. ABONNEMENTS & FEATURE GATING ==================== */}
      {sec === 'v11_subs_gating' && (
        <div style={cardBox}>
          <div style={headerRow}>
            <div>
              <h2 style={h2Style}>💳 Abonnements SaaS, Tarifs, Boosts & Matrice Feature Gating</h2>
              <div style={subStyle}>
                Toute modification ici change immédiatement les prix, quotas, boosts SEO/Recherche et verrous d’accès sur tout EQUIPMALL.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const r = resetPlatformConfig();
                setCfg(r);
                notify('Paramètres par défaut restaurés.');
              }}
              style={btn('#f1f5f9', '#334155')}
            >
              ↺ Réinitialiser défaut
            </button>
          </div>

          <div style={{ background: '#f5f3ff', borderRadius: 12, padding: 12, marginTop: 10, marginBottom: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: '#3b0764' }}>
              Forfait actif de cette session ({activeSub.planId}) :
            </span>
            {effectivePlans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => forceActivePlan(p.id)}
                style={btn(activeSub.planId === p.id ? '#5b21b6' : '#fff', activeSub.planId === p.id ? '#fff' : '#130d2e')}
              >
                {p.badge} {p.name}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 12 }}>
            {effectivePlans.map((p) => (
              <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 12, background: '#fafafa' }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: p.accentColor }}>
                  {p.badge} {p.name}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                  <label style={lbl}>
                    Prix/mois (FCFA)
                    <input
                      type="number"
                      defaultValue={p.monthlyXof}
                      onBlur={(e) => updatePlanField(p.id, 'monthlyXof', Number(e.target.value) || 0)}
                      style={inp}
                    />
                  </label>
                  <label style={lbl}>
                    Prix/an (FCFA)
                    <input
                      type="number"
                      defaultValue={p.annualXof}
                      onBlur={(e) => updatePlanField(p.id, 'annualXof', Number(e.target.value) || 0)}
                      style={inp}
                    />
                  </label>
                  <label style={lbl}>
                    Max annonces (-1 = ∞)
                    <input
                      type="number"
                      defaultValue={p.maxListings}
                      onBlur={(e) => updatePlanField(p.id, 'maxListings', Number(e.target.value))}
                      style={inp}
                    />
                  </label>
                  <label style={lbl}>
                    Boost Recherche (×)
                    <input
                      type="number"
                      defaultValue={p.searchBoostMultiplier}
                      onBlur={(e) => updatePlanField(p.id, 'searchBoostMultiplier', Math.max(1, Number(e.target.value) || 1))}
                      style={inp}
                    />
                  </label>
                </div>

                <div style={{ marginTop: 10, borderTop: '1px solid #e2e8f0', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: '#334155' }}>Droits & Feature Gating :</div>
                  {featureKeys.map((fk) => {
                    const enabled = Boolean(p.features?.[fk]);
                    return (
                      <label key={fk} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={() => togglePlanFeature(p.id, fk, enabled)}
                        />
                        <span style={{ color: enabled ? '#0f172a' : '#94a3b8' }}>{fk}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <h3 style={h3Style}>🧾 Factures d’abonnements OHADA ({invoices.length})</h3>
            {invoices.length === 0 ? (
              <div style={subStyle}>Aucune facture générée pour le moment.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {invoices.map((inv) => (
                  <div key={inv.invoiceNumber} style={rowBox}>
                    <div>
                      <strong>{inv.invoiceNumber}</strong> · {inv.planName} · {inv.amountXof.toLocaleString('fr-FR')} FCFA · {inv.companyName}
                    </div>
                    <button type="button" onClick={() => printSubscriptionInvoice(inv)} style={btn('#eef2ff', '#4338ca')}>
                      🖨️ Imprimer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 2. WALLET SÉQUESTRÉ, E-LIVRET & TONTINE ==================== */}
      {sec === 'v11_escrow_elivret' && (
        <div style={cardBox}>
          <h2 style={h2Style}>🔐 Supervision Wallet Client Séquestré, e-Livret, Tontine & MTCN</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 10, marginTop: 10 }}>
            <div style={kpiCard}>
              <div style={subStyle}>Solde Wallet Disponible</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#0f172a' }}>
                {(wallet.availableXof || 0).toLocaleString('fr-FR')} FCFA
              </div>
            </div>
            <div style={kpiCard}>
              <div style={subStyle}>Fonds Verrouillés en Séquestre</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#5b21b6' }}>
                {(wallet.escrowedXof || 0).toLocaleString('fr-FR')} FCFA
              </div>
            </div>
            <div style={kpiCard}>
              <div style={subStyle}>Objectifs e-Livret / Tontine</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#ea580c' }}>{goals.length}</div>
            </div>
          </div>

          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 8 }}>
            <label style={lbl}>
              Frais livraison défaut (FCFA)
              <input
                type="number"
                value={cfg.escrow.defaultDeliveryFeeXof}
                onChange={(e) => commitConfig({ ...cfg, escrow: { ...cfg.escrow, defaultDeliveryFeeXof: Number(e.target.value) || 0 } })}
                style={inp}
              />
            </label>
            <label style={lbl}>
              Commission Séquestre (%)
              <input
                type="number"
                step="0.1"
                value={cfg.escrow.escrowCommissionPct}
                onChange={(e) => commitConfig({ ...cfg, escrow: { ...cfg.escrow, escrowCommissionPct: Number(e.target.value) || 0 } })}
                style={inp}
              />
            </label>
            <label style={lbl}>
              Cotisation minimale (FCFA)
              <input
                type="number"
                value={cfg.escrow.minContributionXof}
                onChange={(e) => commitConfig({ ...cfg, escrow: { ...cfg.escrow, minContributionXof: Number(e.target.value) || 0 } })}
                style={inp}
              />
            </label>
            <label style={lbl}>
              Agrégateur PSP actif
              <select
                value={cfg.escrow.activePsp}
                onChange={(e) => commitConfig({ ...cfg, escrow: { ...cfg.escrow, activePsp: e.target.value } })}
                style={inp}
              >
                <option value="paygate_global">PayGate Global (TMoney / Flooz TG)</option>
                <option value="fedapay">FedaPay (UEMOA / Mobile Money)</option>
                <option value="cinetpay">CinetPay (Afrique Francophone)</option>
                <option value="flutterwave">Flutterwave (Afrique & Cartes)</option>
                <option value="sandbox">Mode Simulation Sandbox</option>
              </select>
            </label>
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input value={creditXof} onChange={(e) => setCreditXof(e.target.value)} type="number" style={{ ...inp, maxWidth: 180 }} />
            <button type="button" onClick={adminCreditWallet} style={btn('#16a34a', '#fff')}>
              + Créditer Wallet Client (Admin)
            </button>
          </div>

          <h3 style={{ ...h3Style, marginTop: 16 }}>📘 Objectifs e-Livret & Tontine actifs</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {goals.length === 0 ? (
              <div style={subStyle}>Aucun objectif e-Livret enregistré sur cette session.</div>
            ) : (
              goals.map((g) => (
                <div key={g.id} style={rowBox}>
                  <div>
                    <strong>{g.productTitle}</strong> ({g.id}) · {Number(g.paidXof || 0).toLocaleString('fr-FR')} /{' '}
                    {Number(g.totalTargetXof || 0).toLocaleString('fr-FR')} FCFA · MTCN : <code>{g.mtcnCode}</code> · Statut :{' '}
                    <strong>{g.status}</strong>
                  </div>
                  {g.status !== 'DELIVERED_RELEASED' && (
                    <button type="button" onClick={() => adminReleaseGoalMtcn(g.id)} style={btn('#ea580c', '#fff')}>
                      🔓 Débloquer Séquestre (Arbitrage Admin)
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. ANNUAIRE PAGES JAUNES (PHOTO + GPS + ÉDITION COMPLÈTE) ==================== */}
      {sec === 'v11_directory_pj' && (
        <div style={cardBox}>
          <h2 style={h2Style}>📒 Modération & Édition Annuaire Pro Pages Jaunes ({orgs.length})</h2>
          <div style={subStyle}>
            Ajoutez ou modifiez chaque fiche entreprise (Photo vitrine, GPS, Horaires, RCCM/NIF, Téléphone/WhatsApp et niveau d’abonnement).
          </div>

          <form
            onSubmit={saveAdminOrg}
            style={{
              marginTop: 12,
              background: '#f8fafc',
              border: editingOrgId ? '2px solid #5b21b6' : '1px solid #e2e8f0',
              padding: 12,
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 13, color: '#130d2e' }}>
                {editingOrgId ? '✏️ Modifier la fiche entreprise' : '➕ Nouvelle Fiche Entreprise (avec Photo & GPS)'}
              </strong>
              {editingOrgId && (
                <button type="button" onClick={resetOrgForm} style={btn('#e2e8f0', '#334155')}>
                  Annuler édition
                </button>
              )}
            </div>

            {/* Bloc Photo avec aperçu + upload fichier + URL */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: '#fff', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <img
                src={orgForm.photo || '/assets/marketplaces/items/preset-srv-01.jpg'}
                alt="Aperçu vitrine"
                style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 10, border: '1px solid #cbd5e1' }}
              />
              <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={lbl}>
                  📷 Charger une photo vitrine (depuis téléphone / PC)
                  <input type="file" accept="image/*" onChange={handleOrgPhotoFile} style={inp} />
                </label>
                <input
                  value={orgForm.photo}
                  onChange={(e) => setOrgForm({ ...orgForm, photo: e.target.value })}
                  placeholder="Ou URL directe de la photo"
                  style={inp}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8 }}>
              <input value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} placeholder="Nom entreprise *" style={inp} />
              <input value={orgForm.role} onChange={(e) => setOrgForm({ ...orgForm, role: e.target.value })} placeholder="Métier / Activité" style={inp} />
              <select value={orgForm.country} onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })} style={inp}>
                <option>Togo</option>
                <option>Mali</option>
                <option>Bénin</option>
                <option>Côte d’Ivoire</option>
                <option>Sénégal</option>
                <option>Burkina Faso</option>
                <option>Ghana</option>
              </select>
              <input value={orgForm.city} onChange={(e) => setOrgForm({ ...orgForm, city: e.target.value })} placeholder="Ville / Quartier" style={inp} />
              <input value={orgForm.phone} onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })} placeholder="Téléphone / WhatsApp" style={inp} />
              <input value={orgForm.hours} onChange={(e) => setOrgForm({ ...orgForm, hours: e.target.value })} placeholder="Horaires d’ouverture" style={inp} />
              <input value={orgForm.rccm} onChange={(e) => setOrgForm({ ...orgForm, rccm: e.target.value })} placeholder="RCCM" style={inp} />
              <input value={orgForm.nif} onChange={(e) => setOrgForm({ ...orgForm, nif: e.target.value })} placeholder="NIF" style={inp} />
              <select value={orgForm.tier} onChange={(e) => setOrgForm({ ...orgForm, tier: e.target.value })} style={inp}>
                <option value="enterprise">Enterprise (Vedette ×10)</option>
                <option value="business_gold">Business Gold (GPS + SEO)</option>
                <option value="starter_pro">Starter Pro (Photo + WhatsApp)</option>
                <option value="free">Gratuit (Aperçu limité)</option>
              </select>
            </div>

            <input value={orgForm.address} onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })} placeholder="Adresse complète" style={inp} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input value={orgForm.gpsLat} onChange={(e) => setOrgForm({ ...orgForm, gpsLat: e.target.value })} placeholder="Latitude GPS" style={{ ...inp, flex: 1 }} />
              <input value={orgForm.gpsLng} onChange={(e) => setOrgForm({ ...orgForm, gpsLng: e.target.value })} placeholder="Longitude GPS" style={{ ...inp, flex: 1 }} />
              <button type="button" onClick={detectAdminOrgGps} style={btn('#eef2ff', '#4338ca')}>
                📍 Capturer GPS
              </button>
            </div>
            <input value={orgForm.website} onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })} placeholder="Site Web officiel" style={inp} />
            <input value={orgForm.specialties} onChange={(e) => setOrgForm({ ...orgForm, specialties: e.target.value })} placeholder="Spécialités (séparées par virgule)" style={inp} />
            <textarea value={orgForm.desc} onChange={(e) => setOrgForm({ ...orgForm, desc: e.target.value })} rows={2} placeholder="Description commerciale" style={inp} />

            <button type="submit" style={btn('#5b21b6', '#fff')}>
              {editingOrgId ? '💾 Enregistrer les modifications' : '+ Ajouter Fiche avec Photo & GPS'}
            </button>
          </form>

          {/* Liste des fiches avec miniature PHOTO + bouton Éditer */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {orgs.map((o) => (
              <div key={o.id} style={rowBox}>
                <img
                  src={o.photo || '/assets/marketplaces/items/preset-srv-01.jpg'}
                  alt={o.name}
                  style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10, border: '1px solid #cbd5e1' }}
                />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 900, color: '#130d2e' }}>
                    {o.name} <span style={{ fontSize: 11, color: '#5b21b6' }}>({o.city}, {o.country})</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#475569' }}>
                    📞 {o.phone} · GPS : {o.gpsLat}, {o.gpsLng} · KYB : {o.verified ? '✓ Vérifié' : 'Non vérifié'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" onClick={() => startEditOrg(o)} style={btn('#eef2ff', '#4338ca')}>
                    ✏️ Photo & Infos
                  </button>
                  <select
                    value={o.tier || 'free'}
                    onChange={(e) => updateOrgField(o.id, { tier: e.target.value, verified: e.target.value !== 'free' })}
                    style={{ ...inp, width: 'auto' }}
                  >
                    <option value="free">Gratuit</option>
                    <option value="starter_pro">Starter Pro</option>
                    <option value="business_gold">Business Gold</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => updateOrgField(o.id, { verified: !o.verified })}
                    style={btn(o.verified ? '#dcfce7' : '#f1f5f9', o.verified ? '#166534' : '#475569')}
                  >
                    {o.verified ? '✓ KYB ON' : 'KYB OFF'}
                  </button>
                  <button type="button" onClick={() => removeOrg(o.id)} style={btn('#fee2e2', '#b91c1c')}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== 4. PUBLICATIONS VENDEURS & SYNC NOMENCLATURE ==================== */}
      {sec === 'v11_sellers_sync' && (
        <div style={cardBox}>
          <h2 style={h2Style}>🏪 Espace Vendeurs — Modération & Sync Nomenclature ({sellerListings.length})</h2>
          <div style={subStyle}>
            Toutes les publications créées par les utilisateurs abonnés apparaissent ici. Modifiez leur statut, leur marketplace ou leur division nomenclature en temps réel.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {sellerListings.length === 0 ? (
              <div style={subStyle}>Aucune annonce vendeur publiée pour le moment.</div>
            ) : (
              sellerListings.map((item) => (
                <div key={item.id} style={rowBox}>
                  <img
                    src={item.image || '/assets/marketplaces/items/preset-ind-01.jpg'}
                    alt={item.title}
                    style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900 }}>{item.title}</div>
                    <div style={{ fontSize: 11, color: '#475569' }}>
                      Vendeur : <strong>{item.sellerCompany}</strong> ({item.sellerPlanId}) · {item.priceXof.toLocaleString('fr-FR')} FCFA · Boost ×{item.visibilityBoost}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      value={item.marketplace}
                      onChange={(e) => {
                        setSellerListings(updateSellerListing(item.id, { marketplace: e.target.value }));
                        notify(`Annonce ${item.id} reclassée dans ${e.target.value}.`);
                      }}
                      style={{ ...inp, width: 'auto' }}
                    >
                      {OFFICIAL_MARKETPLACES_10.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </select>
                    <select
                      value={item.division}
                      onChange={(e) => {
                        setSellerListings(updateSellerListing(item.id, { division: e.target.value }));
                        notify(`Division nomenclature mise à jour pour ${item.id}.`);
                      }}
                      style={{ ...inp, width: 'auto', maxWidth: 180 }}
                    >
                      {OFFICIAL_DIVISIONS_15.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = item.status === 'published' ? 'paused' : 'published';
                        setSellerListings(updateSellerListing(item.id, { status: nextStatus }));
                        notify(`Annonce ${item.id} → ${nextStatus}.`);
                      }}
                      style={btn(item.status === 'published' ? '#dcfce7' : '#fef3c7', item.status === 'published' ? '#166534' : '#92400e')}
                    >
                      {item.status === 'published' ? '✓ LIVE' : '⏸️ PAUSE'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSellerListings(deleteSellerListing(item.id));
                        notify(`Annonce ${item.id} supprimée.`);
                      }}
                      style={btn('#fee2e2', '#b91c1c')}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== 5. SUITE SEO COMPLÈTE, INDEXATION, OPEN GRAPH, KEYWORDS, RÉSEAUX & PARTENAIRES ==================== */}
      {sec === 'v11_seo_social_partners' && (
        <div style={cardBox}>
          <div style={headerRow}>
            <div>
              <h2 style={h2Style}>🌐 Suite SEO Complète, Indexation, Open Graph, Keywords & Réseaux Sociaux</h2>
              <div style={subStyle}>
                Tous les paramètres SEO sont injectés en direct dans le <code>&lt;head&gt;</code> de la plateforme (Google, Bing, Facebook, WhatsApp, X, TikTok, LinkedIn).
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  applySeoConfigToDocumentHead(cfg.seoSocial);
                  notify('Balises SEO, Keywords, Open Graph & Twitter Card injectées dans <head>.');
                }}
                style={btn('#16a34a', '#fff')}
              >
                🚀 Appliquer au &lt;head&gt;
              </button>
              <button type="button" onClick={downloadDynamicSitemap} style={btn('#5b21b6', '#fff')}>
                📥 Générer sitemap.xml
              </button>
            </div>
          </div>

          {/* 5A. Balises Méta SEO, Keywords & Indexation */}
          <div style={{ marginTop: 14, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#130d2e' }}>🔎 1. Balises Méta, Keywords & Indexation Moteurs de Recherche</div>
            <label style={lbl}>
              Titre SEO Principal (&lt;title&gt;)
              <input
                value={cfg.seoSocial.siteTitle}
                onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, siteTitle: e.target.value } })}
                style={inp}
              />
            </label>
            <label style={lbl}>
              Meta Description (150–160 caractères recommandés)
              <textarea
                rows={2}
                value={cfg.seoSocial.metaDescription}
                onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, metaDescription: e.target.value } })}
                style={inp}
              />
            </label>
            <label style={lbl}>
              Mots-clés SEO (Keywords séparés par virgule)
              <textarea
                rows={2}
                value={cfg.seoSocial.keywords}
                onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, keywords: e.target.value } })}
                style={inp}
              />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 8 }}>
              <label style={lbl}>
                Directive Robots / Indexation
                <select
                  value={cfg.seoSocial.robotsDirective}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, robotsDirective: e.target.value } })}
                  style={inp}
                >
                  <option value="index, follow, max-image-preview:large">index, follow (Indexation Totale Recommandée)</option>
                  <option value="index, follow">index, follow (Standard)</option>
                  <option value="noindex, nofollow">noindex, nofollow (Maintenance)</option>
                </select>
              </label>
              <label style={lbl}>
                URL Canonique Officielle
                <input
                  value={cfg.seoSocial.canonicalUrl}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, canonicalUrl: e.target.value } })}
                  style={inp}
                />
              </label>
              <label style={lbl}>
                Google Search Console (meta verification)
                <input
                  value={cfg.seoSocial.googleSiteVerification}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, googleSiteVerification: e.target.value } })}
                  placeholder="Code de vérification Google"
                  style={inp}
                />
              </label>
              <label style={lbl}>
                Bing Webmaster Tools (msvalidate.01)
                <input
                  value={cfg.seoSocial.bingSiteVerification}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, bingSiteVerification: e.target.value } })}
                  placeholder="Code de vérification Bing"
                  style={inp}
                />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={cfg.seoSocial.autoIndexSellers}
                  onChange={() => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, autoIndexSellers: !cfg.seoSocial.autoIndexSellers } })}
                />
                Auto-indexer annonces Vendeurs (JSON-LD Product)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
                <input
                  type="checkbox"
                  checked={cfg.seoSocial.autoIndexDirectory}
                  onChange={() => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, autoIndexDirectory: !cfg.seoSocial.autoIndexDirectory } })}
                />
                Auto-indexer Annuaire Pro (JSON-LD LocalBusiness)
              </label>
            </div>
          </div>

          {/* 5B. Open Graph & Twitter/X Cards + Aperçu Live Google & Facebook */}
          <div style={{ marginTop: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#130d2e' }}>📣 2. Open Graph (Facebook / WhatsApp / LinkedIn) & Twitter/X Card</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 8 }}>
              <label style={lbl}>
                og:title (Titre carte partage)
                <input
                  value={cfg.seoSocial.ogTitle}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, ogTitle: e.target.value } })}
                  style={inp}
                />
              </label>
              <label style={lbl}>
                Twitter / X Handle (@)
                <input
                  value={cfg.seoSocial.twitterHandle}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, twitterHandle: e.target.value } })}
                  style={inp}
                />
              </label>
            </div>
            <label style={lbl}>
              og:description (Description carte partage)
              <textarea
                rows={2}
                value={cfg.seoSocial.ogDescription}
                onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, ogDescription: e.target.value } })}
                style={inp}
              />
            </label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <img
                src={cfg.seoSocial.ogImage}
                alt="Aperçu OG"
                style={{ width: 96, height: 56, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
              <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <input
                  value={cfg.seoSocial.ogImage}
                  onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, ogImage: e.target.value } })}
                  placeholder="URL og:image (1200×630 recommandé)"
                  style={inp}
                />
                <input type="file" accept="image/*" onChange={handleOgImageUpload} style={inp} />
              </div>
            </div>

            {/* Aperçu SERP Google en direct */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, marginTop: 4 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#64748b', marginBottom: 4 }}>APERÇU RÉSULTAT GOOGLE (LIVE)</div>
              <div style={{ fontSize: 11, color: '#166534' }}>{cfg.seoSocial.canonicalUrl}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1d4ed8', marginTop: 2 }}>{cfg.seoSocial.siteTitle}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{cfg.seoSocial.metaDescription}</div>
            </div>
          </div>

          {/* 5C. Tous les Réseaux Sociaux Officiels */}
          <div style={{ marginTop: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#130d2e', marginBottom: 8 }}>📱 3. Comptes & Liens Réseaux Sociaux Officiels</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 8 }}>
              <label style={lbl}>
                WhatsApp Officiel (sans +)
                <input value={cfg.seoSocial.whatsappOfficial} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, whatsappOfficial: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                Facebook
                <input value={cfg.seoSocial.facebookUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, facebookUrl: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                X (Twitter)
                <input value={cfg.seoSocial.xUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, xUrl: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                TikTok
                <input value={cfg.seoSocial.tiktokUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, tiktokUrl: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                LinkedIn
                <input value={cfg.seoSocial.linkedinUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, linkedinUrl: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                Instagram
                <input value={cfg.seoSocial.instagramUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, instagramUrl: e.target.value } })} style={inp} />
              </label>
              <label style={lbl}>
                YouTube
                <input value={cfg.seoSocial.youtubeUrl} onChange={(e) => commitConfig({ ...cfg, seoSocial: { ...cfg.seoSocial, youtubeUrl: e.target.value } })} style={inp} />
              </label>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#475569' }}>
              File de syndication sociale enregistrée : <strong>{socialQueue.length}</strong> publications planifiées.
            </div>
          </div>

          {/* 5D. Logos Partenaires */}
          <h3 style={{ ...h3Style, marginTop: 16 }}>🤝 4. Gestion des Logos Partenaires ({cfg.partners.length})</h3>
          <form onSubmit={addPartnerLogo} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 8, background: '#f8fafc', padding: 10, borderRadius: 12 }}>
            <input value={newPartner.name} onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })} placeholder="Nom marque / institution *" style={inp} />
            <input value={newPartner.sector} onChange={(e) => setNewPartner({ ...newPartner, sector: e.target.value })} placeholder="Secteur" style={inp} />
            <input value={newPartner.domain} onChange={(e) => setNewPartner({ ...newPartner, domain: e.target.value })} placeholder="Domaine officiel (ex: volvo.com) *" style={inp} />
            <select value={newPartner.group} onChange={(e) => setNewPartner({ ...newPartner, group: e.target.value })} style={inp}>
              <option value="industrial">Constructeur Industriel</option>
              <option value="institutional">Institution / Bailleur</option>
            </select>
            <button type="submit" style={btn('#5b21b6', '#fff')}>+ Ajouter Logo</button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {cfg.partners.map((p) => (
              <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8, background: p.active ? '#fff' : '#f1f5f9' }}>
                <strong>{p.name}</strong> <span style={{ color: '#64748b' }}>({p.domain})</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = cfg.partners.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x));
                    commitConfig({ ...cfg, partners: next }, `Logo ${p.name} ${!p.active ? 'activé' : 'masqué'}.`);
                  }}
                  style={btn('#eef2ff', '#4338ca')}
                >
                  {p.active ? '👁️' : '🙈'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = cfg.partners.filter((x) => x.id !== p.id);
                    commitConfig({ ...cfg, partners: next }, `Logo ${p.name} supprimé.`);
                  }}
                  style={btn('#fee2e2', '#b91c1c')}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              onClick={() => commitConfig({ ...cfg, partners: DEFAULT_PARTNERS_V11 }, 'Logos officiels par défaut restaurés.')}
              style={btn('#f1f5f9', '#334155')}
            >
              ↺ Restaurer les 18 logos officiels
            </button>
          </div>
        </div>
      )}

      {/* ==================== 6. LOGISTIQUE & PREUVES DE LIVRAISON POD ==================== */}
      {sec === 'v11_delivery_pod' && (
        <div style={cardBox}>
          <h2 style={h2Style}>🚚 Supervision Logistique Terrain & Preuves de Livraison POD ({pods.length})</h2>
          <div style={subStyle}>
            Toutes les remises physiques validées par les livreurs/transitaires (Photo + Signature + GPS + Code MTCN) sont archivées ici.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {pods.length === 0 ? (
              <div style={subStyle}>Aucune preuve de livraison POD enregistrée pour l’instant. Utilisez le Portail Livreur POD dans l’onglet Compte.</div>
            ) : (
              pods.map((p) => (
                <div key={p.id} style={rowBox}>
                  <div>
                    <strong>{p.id}</strong> · Commande <strong>{p.orderRef}</strong> · MTCN : <code>{p.mtcnCode}</code>
                    <div style={{ fontSize: 11, color: '#475569' }}>
                      Client : {p.customerName} ({p.customerPhone}) · Livreur : {p.driverName} · GPS : {p.gps}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 900, color: '#16a34a' }}>
                    {p.escrowReleased ? '✓ Séquestre Débloqué' : '✓ POD Archivé'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== 7. CLOUD SUPABASE, PSP RÉELS, WHATSAPP, IA & PWA ==================== */}
      {sec === 'v11_cloud_psp_ai' && (
        <div style={cardBox}>
          <h2 style={h2Style}>☁️ Cloud Supabase, PSP Réels, WhatsApp API, IA Photo/Voix & PWA</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10, marginTop: 10 }}>
            <div style={kpiCard}>
              <div style={subStyle}>Statut Supabase Cloud (EQUIPMALL-CORE)</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: sbEnv.configured ? '#16a34a' : '#d97706' }}>
                {sbEnv.configured ? '🟢 Connecté (Variables .env actives)' : '🟡 Prêt (Ajoutez VITE_SUPABASE_URL/ANON_KEY)'}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                Schéma SQL inclus : <code>supabase/equipmall_v11_schema.sql</code>
              </div>
            </div>
            <div style={kpiCard}>
              <div style={subStyle}>Edge Functions Production</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#130d2e', marginTop: 4 }}>
                • <code>psp-webhook</code> (PayGate/FedaPay/CinetPay/Flutterwave)<br />
                • <code>escrow-release-mtcn</code> (Déblocage séquestre)<br />
                • <code>whatsapp-notify</code> (WhatsApp Business / SMS)
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 10, marginTop: 14 }}>
            <label style={{ ...rowBox, cursor: 'pointer' }}>
              <span>📷 Module IA Photo-to-Part & Voix-to-RFQ</span>
              <input
                type="checkbox"
                checked={cfg.aiSourcing.enabled}
                onChange={() => commitConfig({ ...cfg, aiSourcing: { ...cfg.aiSourcing, enabled: !cfg.aiSourcing.enabled } })}
              />
            </label>
            <label style={{ ...rowBox, cursor: 'pointer' }}>
              <span>💬 Notifications WhatsApp Business auto</span>
              <input
                type="checkbox"
                checked={cfg.cloud.whatsappApiEnabled}
                onChange={() => commitConfig({ ...cfg, cloud: { ...cfg.cloud, whatsappApiEnabled: !cfg.cloud.whatsappApiEnabled } })}
              />
            </label>
            <label style={{ ...rowBox, cursor: 'pointer' }}>
              <span>📱 Mode PWA Hors-ligne (Service Worker)</span>
              <input
                type="checkbox"
                checked={cfg.cloud.pwaOfflineEnabled}
                onChange={() => commitConfig({ ...cfg, cloud: { ...cfg.cloud, pwaOfflineEnabled: !cfg.cloud.pwaOfflineEnabled } })}
              />
            </label>
          </div>

          <div style={{ marginTop: 16 }}>
            <div style={headerRow}>
              <h3 style={h3Style}>💬 Journal des Notifications WhatsApp / SMS ({notifs.length})</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={async () => {
                    await dispatchNotification({
                      category: 'mtcn_code',
                      recipientPhone: cfg.seoSocial.whatsappOfficial,
                      recipientName: 'Test Admin EQUIPMALL',
                      message: 'EQUIPMALL V11.2 : Test de notification WhatsApp Business / MTCN réussi.',
                    });
                    setNotifs(loadNotificationsLog());
                    notify('Notification test ajoutée au journal.');
                  }}
                  style={btn('#16a34a', '#fff')}
                >
                  ▶ Tester Notification
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearNotificationsLog();
                    setNotifs([]);
                  }}
                  style={btn('#f1f5f9', '#334155')}
                >
                  Vider
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
              {notifs.slice(0, 12).map((n) => (
                <div key={n.id} style={rowBox}>
                  <div style={{ fontSize: 12 }}>
                    <strong>[{n.category}]</strong> {n.recipientName} ({n.recipientPhone}) — {n.message}
                  </div>
                  <a href={n.whatsappLink} target="_blank" rel="noopener noreferrer" style={{ ...btn('#16a34a', '#fff'), textDecoration: 'none' }}>
                    Ouvrir WhatsApp
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const cardBox = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 16,
};
const headerRow = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 10,
  flexWrap: 'wrap',
};
const h2Style = { margin: 0, fontSize: 17, fontWeight: 900, color: '#130d2e' };
const h3Style = { margin: '0 0 8px 0', fontSize: 14, fontWeight: 900, color: '#130d2e' };
const subStyle = { fontSize: 12, color: '#475569', marginTop: 2 };
const kpiCard = { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 };
const rowBox = {
  background: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: 10,
  padding: '9px 12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  fontSize: 12,
};
const lbl = { display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11, fontWeight: 800, color: '#334155' };
const inp = {
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  padding: '7px 9px',
  fontSize: 12,
  background: '#fff',
  color: '#0f172a',
  width: '100%',
  boxSizing: 'border-box',
};
const btn = (bg, color) => ({
  background: bg,
  color,
  border: 'none',
  borderRadius: 8,
  padding: '7px 11px',
  fontSize: 11,
  fontWeight: 800,
  cursor: 'pointer',
});
