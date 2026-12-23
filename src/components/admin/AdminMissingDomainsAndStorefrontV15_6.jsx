import React, { useEffect, useState } from 'react';
import { getSupabaseConfig } from '../../services/apiIntegrationsHub.ts';

const STOREFRONT_KEY = 'eqm_v15_6_storefront_config';

const DEFAULT_STOREFRONT = {
  defaultCountry: 'TG',
  activeCountries: ['TG', 'BJ', 'ML', 'CI', 'SN', 'BF', 'NE', 'GH', 'CM', 'GN'],
  defaultCurrency: 'XOF',
  heroHeadline: "Que recherchez-vous aujourd'hui ?",
  officialWhatsappPrimary: '+228 92 36 67 89',
  officialWhatsappSecondary: '+228 98 67 59 20',
  officialEmail: 'horizonxpert1@gmail.com',
  showCountryHubBanner: true,
  showTenMarketplacesHome: true,
  showVideoSpots: true,
  paletteLocked: 'EQUIPMALL Official 8-Token (#30106B / #5422A5 / #F36B16)',
};

function readStorefrontCfg() {
  try {
    const raw = localStorage.getItem(STOREFRONT_KEY);
    return raw ? { ...DEFAULT_STOREFRONT, ...JSON.parse(raw) } : DEFAULT_STOREFRONT;
  } catch {
    return DEFAULT_STOREFRONT;
  }
}

export default function AdminMissingDomainsAndStorefrontV15_6({
  sec,
  products = [],
  orders = [],
  logs = [],
  addLog,
  onNavigate,
}) {
  const [sf, setSf] = useState(readStorefrontCfg);
  const [toast, setToast] = useState('');
  const [syncingIndex, setSyncingIndex] = useState(false);
  const [auditRows, setAuditRows] = useState([]);
  const [modTarget, setModTarget] = useState('');
  const [modReason, setModReason] = useState('');
  const [modHistory, setModHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('eqm_v15_8_mod_actions') || '[]'); } catch { return []; }
  });
  const [loadingAudit, setLoadingAudit] = useState(false);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  useEffect(() => {
    if (sec === 'v6_audit') {
      const cfg = getSupabaseConfig();
      if (!cfg) return;
      setLoadingAudit(true);
      fetch(`${cfg.url}/rest/v1/audit_events?select=*&order=created_at.desc&limit=40`, {
        headers: { apikey: cfg.anonKey, Authorization: `Bearer ${cfg.anonKey}` },
      })
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) => {
          if (Array.isArray(rows)) setAuditRows(rows);
        })
        .catch(() => {})
        .finally(() => setLoadingAudit(false));
    }
  }, [sec]);

  const saveStorefront = async () => {
    try {
      localStorage.setItem(STOREFRONT_KEY, JSON.stringify(sf));
    } catch {}
    const cfg = getSupabaseConfig();
    if (cfg) {
      try {
        await fetch(`${cfg.url}/rest/v1/platform_settings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: cfg.anonKey,
            Authorization: `Bearer ${cfg.anonKey}`,
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify({ key: 'storefront_v15_config', value: sf, updated_at: new Date().toISOString() }),
        });
      } catch {}
    }
    addLog?.('STOREFRONT_V15_SAVED', `Pays défaut ${sf.defaultCountry} · ${sf.activeCountries.length} pays actifs`);
    notify('Configuration Vitrine V15 enregistrée et appliquée.');
  };

  const syncCatalogToPgTrgm = async () => {
    const cfg = getSupabaseConfig();
    if (!cfg) {
      notify('Variables Supabase absentes.');
      return;
    }
    if (!Array.isArray(products) || products.length === 0) {
      notify('Aucun produit chargé en mémoire à indexer.');
      return;
    }
    setSyncingIndex(true);
    try {
      const batch = products.slice(0, 500).map((p, i) => ({
        id: String(p.id || `prod_${i}`),
        title: String(p.name || p.title || 'Produit EQUIPMALL'),
        description: String(p.description || p.desc || '').slice(0, 600),
        category: String(p.category || p.cat || ''),
        sector: String(p.sector || p.division || ''),
        brand: String(p.brand || ''),
        marketplace_slug: String(p.marketplace || p.marketplace_slug || 'products'),
        country_code: String(p.country || p.country_code || 'TG').toUpperCase(),
        currency: String(p.currency || 'XOF'),
        price: Number(p.price || 0) || null,
        availability_status: String(p.availability_status || (p.stock_local ? 'stock_equipmall' : 'on_order')),
        provenance_type: String(p.provenance_type || 'direct_owned'),
        is_active: true,
      }));
      const res = await fetch(`${cfg.url}/rest/v1/catalog_search_index?on_conflict=id`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: cfg.anonKey,
          Authorization: `Bearer ${cfg.anonKey}`,
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify(batch),
      });
      if (res.ok) {
        addLog?.('PG_TRGM_SYNC', `${batch.length} offres synchronisées dans catalog_search_index`);
        notify(`✅ ${batch.length} offres synchronisées dans l'index PostgreSQL pg_trgm !`);
      } else {
        const txt = await res.text();
        notify(`Réponse Supabase HTTP ${res.status} : ${txt.slice(0, 140)}`);
      }
    } catch (e) {
      notify(`Erreur sync pg_trgm : ${e instanceof Error ? e.message : 'réseau'}`);
    } finally {
      setSyncingIndex(false);
    }
  };

  // --- 23b. STOREFRONT V15 LIVE MANAGER ---
  if (sec === 'storefront_v15_live') {
    return (
      <div>
        <div
          className="eqm-card-hero"
          style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>PILOTAGE VITRINE LIVE · EQUIPMALL V15</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>
            🖥️ Storefront V15 Live Manager (Site Public, Pays, Recherche & Contacts)
          </h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Pilotez directement les éléments du site public : pays actifs, titre de recherche, contacts officiels, affichage des 10 marketplaces et synchronisation de l'index serveur <code>pg_trgm</code>.
          </p>
        </div>

        {toast && (
          <div style={{ background: '#30106B', color: '#fff', padding: '10px 14px', borderRadius: 12, marginBottom: 14, fontWeight: 700, fontSize: 13, borderLeft: '4px solid #F36B16' }}>
            {toast}
          </div>
        )}

        <div className="eqm-card">
          <h3 style={{ marginTop: 0, fontSize: 15.5, fontWeight: 900 }}>🔎 Index Recherche Serveur Supabase (pg_trgm + Unaccent)</h3>
          <p style={{ fontSize: 13, color: '#777383', marginTop: 0 }}>
            Offres détectées dans le catalogue actif : <strong>{products.length}</strong>. Synchronisez-les vers la table <code>catalog_search_index</code> pour activer la recherche floue côté serveur.
          </p>
          <button
            type="button"
            disabled={syncingIndex}
            onClick={syncCatalogToPgTrgm}
            style={{
              background: 'linear-gradient(135deg, #F36B16, #FF9A36)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '10px 16px',
              fontWeight: 800,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {syncingIndex ? 'Synchronisation en cours...' : `⚡ Synchroniser ${Math.min(products.length, 500)} offres dans Supabase pg_trgm`}
          </button>
        </div>

        <div className="eqm-card">
          <h3 style={{ marginTop: 0, fontSize: 15.5, fontWeight: 900 }}>🌍 Country Hub, Identité & Contacts Officiels</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700 }}>
              Pays par défaut
              <input
                value={sf.defaultCountry}
                onChange={(e) => setSf({ ...sf, defaultCountry: e.target.value.toUpperCase() })}
                style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: 12.5, fontWeight: 700 }}>
              Devise par défaut
              <select
                value={sf.defaultCurrency}
                onChange={(e) => setSf({ ...sf, defaultCurrency: e.target.value })}
                style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 4 }}
              >
                <option value="XOF">XOF (FCFA UEMOA)</option>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
              </select>
            </label>
            <label style={{ fontSize: 12.5, fontWeight: 700 }}>
              WhatsApp officiel principal
              <input
                value={sf.officialWhatsappPrimary}
                onChange={(e) => setSf({ ...sf, officialWhatsappPrimary: e.target.value })}
                style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: 12.5, fontWeight: 700 }}>
              Email officiel
              <input
                value={sf.officialEmail}
                onChange={(e) => setSf({ ...sf, officialEmail: e.target.value })}
                style={{ width: '100%', padding: 9, borderRadius: 8, border: '1px solid #d9d4eb', marginTop: 4 }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={sf.showCountryHubBanner}
                onChange={(e) => setSf({ ...sf, showCountryHubBanner: e.target.checked })}
              />
              Afficher la carte Country Hub
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={sf.showTenMarketplacesHome}
                onChange={(e) => setSf({ ...sf, showTenMarketplacesHome: e.target.checked })}
              />
              Afficher les 10 Marketplaces sur l'Accueil
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={sf.showVideoSpots}
                onChange={(e) => setSf({ ...sf, showVideoSpots: e.target.checked })}
              />
              Afficher les Spots Vidéo HD
            </label>
          </div>

          <button
            type="button"
            onClick={saveStorefront}
            style={{
              marginTop: 16,
              background: '#30106B',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '10px 18px',
              fontWeight: 800,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            💾 Enregistrer la configuration Vitrine V15
          </button>
        </div>
      </div>
    );
  }

  // --- 19. FINANCIAL MANAGEMENT CENTER (v6_finance_adv) ---
  if (sec === 'v6_finance_adv') {
    const totalOrders = Array.isArray(orders) ? orders.length : 0;
    const totalVolume = (Array.isArray(orders) ? orders : []).reduce((acc, o) => acc + (Number(o.total || o.amount || 0) || 0), 0);
    return (
      <div>
        <div className="eqm-card-hero" style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>DOMAINE 19 · FINANCE, SÉQUESTRE & TRÉSORERIE</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>💼 Financial Management Center</h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Suivi consolidé des encaissements, comptes séquestres B2B, reversements vendeurs et épargne e-Livret / Tontine (zéro chiffre fictif).
          </p>
        </div>
        <div className="eqm-kpi-grid">
          <div className="eqm-kpi">
            <div style={{ fontSize: 12, color: '#777383', fontWeight: 700 }}>Commandes suivies</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#30106B', marginTop: 4 }}>{totalOrders}</div>
          </div>
          <div className="eqm-kpi">
            <div style={{ fontSize: 12, color: '#777383', fontWeight: 700 }}>Volume enregistré (XOF)</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#F36B16', marginTop: 4 }}>{totalVolume.toLocaleString('fr-FR')}</div>
          </div>
          <div className="eqm-kpi">
            <div style={{ fontSize: 12, color: '#777383', fontWeight: 700 }}>Passerelles PSP</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#5422A5', marginTop: 6 }}>6 connecteurs prêts API</div>
          </div>
          <div className="eqm-kpi">
            <div style={{ fontSize: 12, color: '#777383', fontWeight: 700 }}>Contrôle 4-Eyes</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#166534', marginTop: 6 }}>Actif sur virements</div>
          </div>
        </div>
        <div className="eqm-card">
          <h3 style={{ marginTop: 0, fontSize: 15.5, fontWeight: 900 }}>Règles financières & Actions rapides</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" onClick={() => onNavigate?.('api_hub')} style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 14px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              🔌 Configurer les passerelles Paiement (Hub API)
            </button>
            <button type="button" onClick={() => onNavigate?.('monetization_rules')} style={{ background: '#f0ecfa', color: '#30106B', border: '1px solid #dcd6f2', borderRadius: 10, padding: '9px 14px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              💰 Voir les 8 Sources de Revenus
            </button>
            <button type="button" onClick={() => onNavigate?.('enterprise_approvals_4eyes')} style={{ background: '#fff4ec', color: '#c2410c', border: '1px solid #ffd5b8', borderRadius: 10, padding: '9px 14px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
              🛡️ Centre de Double Validation (4-Eyes)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 21. PAYMENTS & SUBSCRIPTIONS (v6_subs_monet) ---
  if (sec === 'v6_subs_monet') {
    const plans = [
      { name: 'Starter Marchand', price: 'Gratuit', features: 'Jusqu’à 15 offres · Fiche Annuaire Pro standard · WhatsApp direct' },
      { name: 'Vendeur Pro Vérifié', price: '15 000 FCFA / mois', features: 'Offres illimitées · Badge Vérifié · Statistiques live · Accès RFQ' },
      { name: 'Gold Fournisseur B2B', price: '45 000 FCFA / mois', features: 'Mise en avant 10 Marketplaces · Appels d’offres confidentiels · Studio Photo HD' },
      { name: 'Entreprise / Institution', price: 'Sur devis', features: 'Multi-utilisateurs RBAC · Facturation SYSCOHADA · Sourcing dédié & Fret CIF' },
    ];
    return (
      <div>
        <div className="eqm-card-hero" style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>DOMAINE 21 · PAIEMENTS, ABONNEMENTS & PASSERELLES</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>💳 Payments & Subscriptions</h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Pilotez les grilles d'abonnement marchands/entreprises et le statut des passerelles Mobile Money & Cartes (PayGate Global différé en attente de clé).
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginBottom: 16 }}>
          {plans.map((p) => (
            <div key={p.name} className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #F36B16' }}>
              <div style={{ fontWeight: 900, fontSize: 15, color: '#30106B' }}>{p.name}</div>
              <div style={{ fontWeight: 900, fontSize: 18, color: '#F36B16', margin: '6px 0' }}>{p.price}</div>
              <div style={{ fontSize: 12.5, color: '#777383', lineHeight: 1.45 }}>{p.features}</div>
            </div>
          ))}
        </div>
        <div className="eqm-card">
          <button type="button" onClick={() => onNavigate?.('api_hub')} style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
            🔌 Ouvrir le Hub API Paiements (PayGate, Wave, Orange Money, MTN MoMo, Stripe)
          </button>
        </div>
      </div>
    );
  }

  // --- 22. MARKETING, ADS & GROWTH CENTER (growth) ---
  if (sec === 'growth') {
    return (
      <div>
        <div className="eqm-card-hero" style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>DOMAINE 22 · MARKETING, RÉGIE PUB & GROWTH</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>📣 Marketing, Ads & Growth Center</h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Pilotez les campagnes, bannières promotionnelles, spots vidéo HD, pixels publicitaires (GA4, Meta, TikTok) et le programme d'affiliation EQUIPMALL Earn.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          <div className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #F36B16' }}>
            <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900 }}>🎬 Spots Vidéo & Vitrine V15</h3>
            <p style={{ fontSize: 12.5, color: '#777383' }}>Activez ou masquez les spots vidéo HD et bannières sur l'accueil.</p>
            <button type="button" onClick={() => onNavigate?.('storefront_v15_live')} style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              Ouvrir Storefront V15 Manager
            </button>
          </div>
          <div className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #5422A5' }}>
            <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900 }}>📊 Pixels Publicitaires (GA4 / Meta / TikTok)</h3>
            <p style={{ fontSize: 12.5, color: '#777383' }}>Connectez vos identifiants GA4, Meta Pixel et TikTok Pixel dans le Hub API.</p>
            <button type="button" onClick={() => onNavigate?.('api_hub')} style={{ background: '#5422A5', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              Configurer les Pixels API
            </button>
          </div>
          <div className="eqm-card" style={{ marginBottom: 0, borderTop: '3px solid #30106B' }}>
            <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900 }}>📄 Landing Pages SEO & Open Graph</h3>
            <p style={{ fontSize: 12.5, color: '#777383' }}>Créez des pages de campagne pays (ex: promo-btp-lome) optimisées partage WhatsApp.</p>
            <button type="button" onClick={() => onNavigate?.('studio_cms')} style={{ background: '#F36B16', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              Ouvrir CMS & Landing Pages
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 25. TRUST, COMPLIANCE & MODERATION (v11_audit_security) ---
  // MODERATION_GOVERNANCE_V15_8
  if (sec === 'v11_audit_security') {
    const runSanction = async (actionCode, actionLabel) => {
      if (!modTarget.trim() || !modReason.trim()) {
        notify('Indiquez la cible (produit ou vendeur) et le motif réglementaire.');
        return;
      }
      const entry = {
        at: new Date().toISOString(),
        action: actionCode,
        label: actionLabel,
        target: modTarget.trim(),
        reason: modReason.trim(),
      };
      const next = [entry, ...modHistory].slice(0, 100);
      setModHistory(next);
      try { localStorage.setItem('eqm_v15_8_mod_actions', JSON.stringify(next)); } catch {}
      addLog?.(actionCode, `${entry.target} — ${entry.reason}`);
      const cfg = getSupabaseConfig();
      if (cfg) {
        try {
          await fetch(`${cfg.url}/rest/v1/audit_events`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: cfg.anonKey,
              Authorization: `Bearer ${cfg.anonKey}`,
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({
              action: actionCode,
              entity_type: actionCode.includes('LISTING') ? 'product' : 'seller_account',
              entity_id: entry.target,
              payload: entry,
            }),
          });
        } catch {}
      }
      setModTarget('');
      setModReason('');
      notify(`✅ Action enregistrée : ${actionLabel} (${entry.target})`);
    };

    return (
      <div>
        <div className="eqm-card-hero" style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>DOMAINE 25 · CONFIANCE, CONFORMITÉ & MODÉRATION VENDEURS</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>🛡️ Trust, Compliance & Moderation</h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Chaque vendeur (y compris EQUIPMALL Direct) publie son propre catalogue. L'administrateur vérifie la conformité et applique les décisions tracées : retrait d'offre, avertissement, restriction, blocage ou suppression de compte.
          </p>
        </div>

        {toast && (
          <div style={{ background: '#30106B', color: '#fff', padding: '10px 14px', borderRadius: 12, marginBottom: 14, fontWeight: 700, fontSize: 13, borderLeft: '4px solid #F36B16' }}>
            {toast}
          </div>
        )}

        <div className="eqm-card">
          <h3 style={{ marginTop: 0, fontSize: 15.5, fontWeight: 900 }}>⚖️ Décisions de Modération (Publications & Comptes Vendeurs)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10, marginBottom: 12 }}>
            <input
              placeholder="Cible (ID/nom produit ou vendeur / boutique)"
              value={modTarget}
              onChange={(e) => setModTarget(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #d9d4eb', fontSize: 13 }}
            />
            <input
              placeholder="Motif réglementaire obligatoire (ex: contrefaçon, prix trompeur...)"
              value={modReason}
              onChange={(e) => setModReason(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #d9d4eb', fontSize: 13 }}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={() => runSanction('MOD_REMOVE_LISTING', 'Retrait publication non conforme')} style={{ background: '#30106B', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              🚫 Retirer la publication
            </button>
            <button type="button" onClick={() => runSanction('SELLER_WARNING', 'Avertissement officiel vendeur')} style={{ background: '#F36B16', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              ⚠️ Envoyer avertissement
            </button>
            <button type="button" onClick={() => runSanction('SELLER_RESTRICT', 'Restriction compte vendeur')} style={{ background: '#5422A5', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              🔒 Restreindre le compte
            </button>
            <button type="button" onClick={() => runSanction('SELLER_BLOCK', 'Blocage / Suspension compte vendeur')} style={{ background: '#b91c1c', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              ⛔ Bloquer le compte
            </button>
            <button type="button" onClick={() => runSanction('SELLER_DELETE', 'Suppression définitive compte vendeur')} style={{ background: '#191625', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              🗑️ Supprimer le compte
            </button>
          </div>
        </div>

        <div className="eqm-card">
          <h3 style={{ marginTop: 0, fontSize: 15, fontWeight: 900 }}>📜 Historique des décisions de conformité ({modHistory.length})</h3>
          {modHistory.length === 0 ? (
            <div style={{ fontSize: 13, color: '#777383' }}>Aucune sanction ou retrait enregistré pour le moment.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {modHistory.slice(0, 20).map((h, idx) => (
                <div key={idx} style={{ padding: 10, borderRadius: 10, background: '#f4f3f8', border: '1px solid #e3e0ee', fontSize: 12.5 }}>
                  <strong>{h.label}</strong> — <span style={{ color: '#30106B', fontWeight: 800 }}>{h.target}</span>
                  <div style={{ color: '#777383', marginTop: 2 }}>Motif : {h.reason} · {String(h.at).slice(0, 19)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- 27. IMMUTABLE AUDIT TRAIL (v6_audit) ---
  if (sec === 'v6_audit') {
    const merged = [
      ...auditRows.map((r) => ({
        at: r.created_at || '',
        action: r.action || r.event_type || 'AUDIT',
        detail: typeof r.payload === 'string' ? r.payload : JSON.stringify(r.payload || r.details || {}),
        source: 'Supabase',
      })),
      ...(Array.isArray(logs) ? logs : []).map((l) => ({
        at: l.at || l.ts || '',
        action: l.action || l.type || 'SESSION',
        detail: l.detail || l.msg || '',
        source: 'Session',
      })),
    ];

    return (
      <div>
        <div className="eqm-card-hero" style={{ background: 'linear-gradient(135deg, #30106B 0%, #5422A5 100%)', borderBottom: '3px solid #F36B16' }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>DOMAINE 27 · TRAÇABILITÉ IMMUABLE (REC-020)</div>
          <h2 style={{ margin: '6px 0 6px', fontSize: 21, fontWeight: 900 }}>📜 Audit Trail Immuable</h2>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.92 }}>
            Journal en lecture seule des actions d'administration (Supabase <code>audit_events</code> + événements de session active).
          </p>
        </div>
        <div className="eqm-card">
          {loadingAudit ? (
            <div>Chargement du journal d'audit Supabase...</div>
          ) : merged.length === 0 ? (
            <div style={{ fontSize: 13, color: '#777383' }}>Aucun événement d'audit enregistré pour le moment.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: '#f4f3f8', textAlign: 'left' }}>
                    <th style={{ padding: 8 }}>Date</th>
                    <th style={{ padding: 8 }}>Source</th>
                    <th style={{ padding: 8 }}>Action</th>
                    <th style={{ padding: 8 }}>Détail</th>
                  </tr>
                </thead>
                <tbody>
                  {merged.slice(0, 50).map((row, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #e3e0ee' }}>
                      <td style={{ padding: 8, whiteSpace: 'nowrap', color: '#777383' }}>{String(row.at).slice(0, 19)}</td>
                      <td style={{ padding: 8, fontWeight: 800, color: '#5422A5' }}>{row.source}</td>
                      <td style={{ padding: 8, fontWeight: 800, color: '#30106B' }}>{row.action}</td>
                      <td style={{ padding: 8, color: '#191625' }}>{String(row.detail).slice(0, 160)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
