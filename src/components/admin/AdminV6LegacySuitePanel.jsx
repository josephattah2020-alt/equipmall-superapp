import React, { useState } from 'react';

const K_V6_INTEGRATIONS = 'eqm_v6_integrations_cfg';
const K_V6_PARTNERS = 'eqm_v6_partners_list';
const K_V6_SUBS = 'eqm_v6_subscriptions_list';
const K_V6_CMS = 'eqm_v6_cms_entries';
const K_V6_THEME = 'eqm_v6_theme_cfg';
const K_V6_VTEAM = 'eqm_v6_vendor_team';
const K_V6_SYS = 'eqm_v6_sys_policy';
const K_V6_PUB = 'eqm_v6_published_products';

const DEFAULT_INTEGRATIONS = {
  supabaseProject: 'EQUIPMALL-CORE (yutawfvcbolsgnhjimsr)',
  supabaseUrl: 'https://yutawfvcbolsgnhjimsr.supabase.co',
  supabaseAnonKey: '',
  fedapayMode: 'live',
  fedapayPublicKey: '',
  fedapayWebhookUrl: 'https://yutawfvcbolsgnhjimsr.supabase.co/functions/v1/fedapay-webhook',
  whatsappTogo1: '+228 92 36 67 89',
  whatsappTogo2: '+228 98 67 59 20',
  whatsappMali: '+223 70 07 75 81',
  contactEmail: 'horizonxpert1@gmail.com',
  rccm: 'TG-LFW-01-2025-A10-00914',
  nif: '1002020014',
  metaCatalogFeed: '/feeds/meta_catalog.xml',
  googleMerchantFeed: '/feeds/google_merchant.xml',
  smtpProvider: 'Brevo / Resend',
  smtpFrom: 'noreply@equipmall-horizonxpert.com',
  erpWebhookUrl: '',
};

const DEFAULT_PARTNERS = [
  { id: 'PT-1', name: 'FedaPay PSP', category: 'Paiement & Mobile Money', country: 'UEMOA', status: 'Actif', contact: 'API Live / Séquestre' },
  { id: 'PT-2', name: 'NSIA Assurances', category: 'Assurance Fret & Crédit', country: 'TG / CI / SN', status: 'Actif', contact: 'Couverture CIF & Transport' },
  { id: 'PT-3', name: 'Orabank / Ecobank', category: 'Banque & Financement B2B', country: 'UEMOA / CEDEAO', status: 'Actif', contact: 'Lettres de crédit & Leasing' },
  { id: 'PT-4', name: 'Bolloré / AGL & Transitaires', category: 'Fret Maritime & Aérien', country: 'Lomé · Cotonou · Dakar', status: 'Actif', contact: 'Dédouanement & Conteneurs' },
];

const DEFAULT_SUBS = [
  { id: 'PL-1', name: 'Starter Vendeur', price: 0, period: 'mois', active: true, perks: 'Jusqu’à 20 produits · Commission standard 8%' },
  { id: 'PL-2', name: 'Business Distributeur', price: 25000, period: 'mois', active: true, perks: 'Produits illimités · Badge Vérifié · Support prioritaire' },
  { id: 'PL-3', name: 'Enterprise Industriel', price: 75000, period: 'mois', active: true, perks: 'Multi-pays · Appels d’offres LOI · Compte dédié' },
];

const DEFAULT_THEME = {
  primary: '#5B21B6',
  dark: '#2E1065',
  accent: '#D97706',
  bg: '#F8FAFC',
};

const DEFAULT_SYS = {
  adminPin: '2026',
  defaultCommissionPct: 8,
  escrowFeePct: 2.5,
  nonCapitalAutocarPct: 10,
  antiBypassChat: true,
  autoKycThresholdXof: 500000,
  globalSourcingAllCountries: true,
};

const PILOT_COUNTRIES = [
  ['TG', 'Togo'],
  ['BJ', 'Bénin'],
  ['BF', 'Burkina Faso'],
  ['CI', "Côte d'Ivoire"],
  ['GH', 'Ghana'],
  ['GM', 'Gambie'],
  ['ML', 'Mali'],
  ['NE', 'Niger'],
  ['NG', 'Nigeria'],
  ['SN', 'Sénégal'],
  ['INTL', 'Sourcing International (Tous pays)'],
];

const DIVISIONS_15 = [
  'Équipements domestiques & électroménagers',
  'Mobilier, meubles & aménagement',
  'Informatique, électronique & télécommunications',
  'Électricité, énergie & solutions solaires',
  'Construction, bâtiment & travaux publics',
  'Machines, équipements & installations industrielles',
  'Agriculture, élevage & agro-industrie',
  'Transport, automobile & mobilité',
  "Outillage, quincaillerie & équipements d'atelier",
  'Matières premières, matériaux & fournitures industrielles',
  'Pièces de rechange, composants & accessoires',
  'Équipements médicaux, laboratoire & santé',
  'Équipements commerciaux, hôteliers & restauration',
  'Sécurité, protection & environnement',
  'Équipements éducatifs, scientifiques & institutionnels',
];

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export default function AdminV6LegacySuitePanel({ sec, products = [], setProducts, addLog }) {
  const [notice, setNotice] = useState('');

  // 1. Intégrations & API V6
  const [integ, setInteg] = useState(() => ({ ...DEFAULT_INTEGRATIONS, ...loadLS(K_V6_INTEGRATIONS, {}) }));

  // 2. Formulaire Publication Produit / Service V6
  const [pubForm, setPubForm] = useState({
    name: '',
    division: DIVISIONS_15[0],
    sector: '',
    cat: '',
    subcat: '',
    country: 'TG',
    price: '',
    priceOnQuote: false,
    brand: 'EQUIPMALL',
    supplier: 'EQUIPMALL Direct',
    channel: 'equipmall',
    saleMode: 'Vente',
    image: '',
    desc: '',
  });
  const [publishedList, setPublishedList] = useState(() => loadLS(K_V6_PUB, []));

  // 3. Import CSV / JSON en masse V6
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState([]);

  // 4. Partenaires & Abonnements V6
  const [partners, setPartners] = useState(() => loadLS(K_V6_PARTNERS, DEFAULT_PARTNERS));
  const [newPartner, setNewPartner] = useState({ name: '', category: 'Banque & Financement B2B', country: 'TG', contact: '' });
  const [subs, setSubs] = useState(() => loadLS(K_V6_SUBS, DEFAULT_SUBS));
  const [newSub, setNewSub] = useState({ name: '', price: '', period: 'mois', perks: '' });

  // 5. CMS & Couleurs Thème V6
  const [cmsEntries, setCmsEntries] = useState(() =>
    loadLS(K_V6_CMS, [
      { id: 'CMS-1', type: 'Bandeau Accueil', title: 'Sourcing Industriel & Domestique — Livraison Tous Pays', active: true },
      { id: 'CMS-2', type: 'Annonce Financement', title: 'e-Livret & Tontine : équipez-vous progressivement sans crédit bancaire', active: true },
    ])
  );
  const [cmsForm, setCmsForm] = useState({ type: 'Bandeau Accueil', title: '', body: '' });
  const [themeCfg, setThemeCfg] = useState(() => ({ ...DEFAULT_THEME, ...loadLS(K_V6_THEME, {}) }));

  // 6. CRM, Sous-Rôles Vendeurs & Anti-Fraude V6
  const [vTeam, setVTeam] = useState(() =>
    loadLS(K_V6_VTEAM, [
      { id: 'VT-1', name: 'Équipe Équipements Expert Togo', role: 'Propriétaire', country: 'TG', email: 'horizonxpert1@gmail.com', active: true },
      { id: 'VT-2', name: 'Équipe EQUIPEMENTAFRIQUE Mali', role: 'Gestionnaire Catalogue', country: 'ML', email: 'mali@equipmall.com', active: true },
    ])
  );
  const [vTeamForm, setVTeamForm] = useState({ name: '', role: 'Gestionnaire Catalogue', country: 'TG', email: '' });

  // 7. Délégation, Politique Globale & PIN V6
  const [sysPolicy, setSysPolicy] = useState(() => ({ ...DEFAULT_SYS, ...loadLS(K_V6_SYS, {}) }));

  const flash = (msg) => {
    setNotice(msg);
    if (typeof addLog === 'function') addLog(msg);
  };

  if (
    ![
      'v6_integrations',
      'v6_publish',
      'v6_csv_import',
      'v6_partners_subs',
      'v6_cms_theme',
      'v6_crm_fraud',
      'v6_delegation_pin',
    ].includes(sec)
  ) {
    return null;
  }

  const cardStyle = {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  };
  const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 9,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    boxSizing: 'border-box',
    background: '#f8fafc',
  };
  const btnPrimary = {
    padding: '9px 14px',
    borderRadius: 10,
    border: 'none',
    background: '#5B21B6',
    color: '#fff',
    fontWeight: 800,
    fontSize: 12.5,
    cursor: 'pointer',
  };

  const handleSaveIntegrations = (e) => {
    e.preventDefault();
    saveLS(K_V6_INTEGRATIONS, integ);
    flash('Intégrations V6 (Supabase, FedaPay, WhatsApp, Flux SEO/Pub) enregistrées.');
  };

  const handlePublishProduct = (e) => {
    e.preventDefault();
    if (!pubForm.name.trim()) return;
    const priceNum = pubForm.priceOnQuote ? 0 : Number(pubForm.price || 0);
    const created = {
      id: `v6-pub-${Date.now()}`,
      name: pubForm.name.trim(),
      division: pubForm.division,
      sector: pubForm.sector.trim() || 'Général',
      cat: pubForm.cat.trim() || 'Équipement',
      subcat: pubForm.subcat.trim() || 'Standard',
      country: pubForm.country,
      originCountry: pubForm.country,
      price: priceNum,
      priceOnQuote: pubForm.priceOnQuote || priceNum <= 0,
      brand: pubForm.brand.trim() || 'EQUIPMALL',
      manufacturer: pubForm.supplier.trim() || 'EQUIPMALL',
      seller: pubForm.supplier.trim() || 'EQUIPMALL',
      channel: pubForm.channel,
      isMarketplace: pubForm.channel === 'marketplace',
      saleMode: pubForm.saleMode,
      image: pubForm.image.trim(),
      desc: pubForm.desc.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextPub = [created, ...publishedList];
    setPublishedList(nextPub);
    saveLS(K_V6_PUB, nextPub);
    if (typeof setProducts === 'function') {
      setProducts((prev) => [created, ...(Array.isArray(prev) ? prev : [])]);
    }
    setPubForm((prev) => ({ ...prev, name: '', price: '', desc: '', image: '' }));
    flash(`Produit publié en direct (V6 Studio) : ${created.name}`);
  };

  const parseCsvPreview = (raw) => {
    setCsvText(raw);
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setCsvPreview([]);
      return;
    }
    const sep = lines[0].includes(';') ? ';' : ',';
    const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
    const rows = lines.slice(1, 51).map((line, i) => {
      const cols = line.split(sep).map((c) => c.trim());
      const obj = { id: `csv-${Date.now()}-${i}` };
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] || '';
      });
      return {
        id: obj.id,
        name: obj.name || obj.titre || obj.produit || `Article ${i + 1}`,
        division: obj.division || DIVISIONS_15[0],
        country: (obj.country || obj.pays || 'TG').toUpperCase(),
        price: Number(obj.price || obj.prix || 0),
        brand: obj.brand || obj.marque || 'EQUIPMALL',
      };
    });
    setCsvPreview(rows);
  };

  const commitCsvImport = () => {
    if (!csvPreview.length) return;
    const nextPub = [...csvPreview, ...publishedList];
    setPublishedList(nextPub);
    saveLS(K_V6_PUB, nextPub);
    if (typeof setProducts === 'function') {
      setProducts((prev) => [...csvPreview, ...(Array.isArray(prev) ? prev : [])]);
    }
    flash(`Import CSV en masse : ${csvPreview.length} offres ajoutées au catalogue.`);
    setCsvPreview([]);
    setCsvText('');
  };

  const applyThemeLive = (e) => {
    e.preventDefault();
    saveLS(K_V6_THEME, themeCfg);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--eqm-primary', themeCfg.primary);
      document.documentElement.style.setProperty('--eqm-dark', themeCfg.dark);
      document.documentElement.style.setProperty('--eqm-accent', themeCfg.accent);
    }
    flash(`Thème V6 appliqué (${themeCfg.primary} / ${themeCfg.accent}).`);
  };

  return (
    <section style={{ paddingBottom: 24 }}>
      {notice && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #6ee7b7',
            color: '#065f46',
            borderRadius: 12,
            padding: '10px 14px',
            marginBottom: 14,
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>✅ {notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            style={{ border: 'none', background: 'transparent', fontWeight: 800, cursor: 'pointer', color: '#065f46' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. INTÉGRATIONS & API V6 */}
      {sec === 'v6_integrations' && (
        <form onSubmit={handleSaveIntegrations} style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>🔌 Intégrations Cloud, PSP & Flux V6</h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748b' }}>
                Configuration centralisée Supabase, FedaPay, WhatsApp Business (Togo & Mali), Flux Meta/Google Merchant & SMTP.
              </p>
            </div>
            <button type="submit" style={btnPrimary}>Enregistrer les intégrations</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Projet Supabase</label>
              <input style={inputStyle} value={integ.supabaseProject} onChange={(e) => setInteg({ ...integ, supabaseProject: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>URL Supabase</label>
              <input style={inputStyle} value={integ.supabaseUrl} onChange={(e) => setInteg({ ...integ, supabaseUrl: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Clé Anon Supabase (optionnelle en local)</label>
              <input type="password" style={inputStyle} value={integ.supabaseAnonKey} onChange={(e) => setInteg({ ...integ, supabaseAnonKey: e.target.value })} placeholder="eyJ..." />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Mode FedaPay PSP</label>
              <select style={inputStyle} value={integ.fedapayMode} onChange={(e) => setInteg({ ...integ, fedapayMode: e.target.value })}>
                <option value="live">Production (Live)</option>
                <option value="sandbox">Test (Sandbox)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Clé Publique FedaPay</label>
              <input style={inputStyle} value={integ.fedapayPublicKey} onChange={(e) => setInteg({ ...integ, fedapayPublicKey: e.target.value })} placeholder="pk_live_..." />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Webhook FedaPay Edge Function</label>
              <input style={inputStyle} value={integ.fedapayWebhookUrl} onChange={(e) => setInteg({ ...integ, fedapayWebhookUrl: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>WhatsApp Principal Togo</label>
              <input style={inputStyle} value={integ.whatsappTogo1} onChange={(e) => setInteg({ ...integ, whatsappTogo1: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>WhatsApp Secondaire Togo</label>
              <input style={inputStyle} value={integ.whatsappTogo2} onChange={(e) => setInteg({ ...integ, whatsappTogo2: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>WhatsApp Mali (EQUIPEMENTAFRIQUE)</label>
              <input style={inputStyle} value={integ.whatsappMali} onChange={(e) => setInteg({ ...integ, whatsappMali: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Email Officiel</label>
              <input style={inputStyle} value={integ.contactEmail} onChange={(e) => setInteg({ ...integ, contactEmail: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>RCCM / NIF</label>
              <input style={inputStyle} value={`${integ.rccm} · NIF ${integ.nif}`} readOnly />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Flux Meta / Google Merchant</label>
              <input style={inputStyle} value={`${integ.metaCatalogFeed} | ${integ.googleMerchantFeed}`} readOnly />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Passerelle SMTP / Emailing</label>
              <input style={inputStyle} value={integ.smtpProvider} onChange={(e) => setInteg({ ...integ, smtpProvider: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Webhook ERP / CRM Externe</label>
              <input style={inputStyle} value={integ.erpWebhookUrl} onChange={(e) => setInteg({ ...integ, erpWebhookUrl: e.target.value })} placeholder="https://..." />
            </div>
          </div>
        </form>
      )}

      {/* 2. FORMULAIRE PUBLICATION PRODUIT / SERVICE V6 */}
      {sec === 'v6_publish' && (
        <>
          <form onSubmit={handlePublishProduct} style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>📦 Formulaire Publication Produit / Service V6</h2>
            <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#64748b' }}>
              Catalogue actuel : <strong>{products.length}</strong> offres · Publiés via Studio V6 : <strong>{publishedList.length}</strong>.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Titre du produit / service *</label>
                <input required style={inputStyle} value={pubForm.name} onChange={(e) => setPubForm({ ...pubForm, name: e.target.value })} placeholder="Ex: Groupe électrogène 15 kVA insonorisé" />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Division (15 Divisions)</label>
                <select style={inputStyle} value={pubForm.division} onChange={(e) => setPubForm({ ...pubForm, division: e.target.value })}>
                  {DIVISIONS_15.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Secteur (Niveau 2)</label>
                <input style={inputStyle} value={pubForm.sector} onChange={(e) => setPubForm({ ...pubForm, sector: e.target.value })} placeholder="Ex: Énergie & Groupes" />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Catégorie (Niveau 3)</label>
                <input style={inputStyle} value={pubForm.cat} onChange={(e) => setPubForm({ ...pubForm, cat: e.target.value })} placeholder="Ex: Groupes électrogènes" />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Sous-catégorie (Niveau 4)</label>
                <input style={inputStyle} value={pubForm.subcat} onChange={(e) => setPubForm({ ...pubForm, subcat: e.target.value })} placeholder="Ex: Diesel triphasé" />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Pays d’origine / Sourcing</label>
                <select style={inputStyle} value={pubForm.country} onChange={(e) => setPubForm({ ...pubForm, country: e.target.value })}>
                  {PILOT_COUNTRIES.map(([code, label]) => (
                    <option key={code} value={code}>{label} ({code})</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Prix (FCFA)</label>
                <input type="number" disabled={pubForm.priceOnQuote} style={inputStyle} value={pubForm.price} onChange={(e) => setPubForm({ ...pubForm, price: e.target.value })} placeholder="Ex: 350000" />
                <label style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                  <input type="checkbox" checked={pubForm.priceOnQuote} onChange={(e) => setPubForm({ ...pubForm, priceOnQuote: e.target.checked })} />
                  Prix sur devis (LOI / Sourcing)
                </label>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Fournisseur / Fabricant</label>
                <input style={inputStyle} value={pubForm.supplier} onChange={(e) => setPubForm({ ...pubForm, supplier: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Marque</label>
                <input style={inputStyle} value={pubForm.brand} onChange={(e) => setPubForm({ ...pubForm, brand: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Canal de vente</label>
                <select style={inputStyle} value={pubForm.channel} onChange={(e) => setPubForm({ ...pubForm, channel: e.target.value })}>
                  <option value="equipmall">Catalogue Principal EQUIPMALL (Direct)</option>
                  <option value="marketplace">Marketplace Vendeur Tiers</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Mode</label>
                <select style={inputStyle} value={pubForm.saleMode} onChange={(e) => setPubForm({ ...pubForm, saleMode: e.target.value })}>
                  <option value="Vente">Vente</option>
                  <option value="Location">Location / Leasing</option>
                  <option value="Service">Prestation / Installation</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>URL Image</label>
                <input style={inputStyle} value={pubForm.image} onChange={(e) => setPubForm({ ...pubForm, image: e.target.value })} placeholder="https://... ou /assets/..." />
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Description technique & conditions</label>
              <textarea rows={3} style={inputStyle} value={pubForm.desc} onChange={(e) => setPubForm({ ...pubForm, desc: e.target.value })} placeholder="Caractéristiques, garantie, délai de livraison..." />
            </div>
            <div style={{ marginTop: 12 }}>
              <button type="submit" style={btnPrimary}>+ Publier immédiatement sur EQUIPMALL</button>
            </div>
          </form>

          {publishedList.length > 0 && (
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>Dernières publications Studio V6 ({publishedList.length})</h3>
              <div style={{ display: 'grid', gap: 6 }}>
                {publishedList.slice(0, 8).map((p) => (
                  <div key={p.id} style={{ padding: '8px 10px', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <span><strong>{p.name}</strong> · {p.division} ({p.country})</span>
                    <strong>{p.price > 0 ? `${Number(p.price).toLocaleString('fr-FR')} FCFA` : 'Sur devis'}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* 3. IMPORT CSV / JSON EN MASSE V6 */}
      {sec === 'v6_csv_import' && (
        <div style={cardStyle}>
          <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>📥 Import CSV / TSV en masse (Studio V6)</h2>
          <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748b' }}>
            Format attendu : <code>name;division;country;price;brand</code> (séparateur virgule ou point-virgule).
          </p>
          <input
            type="file"
            accept=".csv,.tsv,.txt"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => parseCsvPreview(String(reader.result || ''));
              reader.readAsText(file);
            }}
            style={{ marginBottom: 10, fontSize: 12.5 }}
          />
          <textarea
            rows={5}
            style={inputStyle}
            value={csvText}
            onChange={(e) => parseCsvPreview(e.target.value)}
            placeholder={'name;division;country;price;brand\nPanneau Solaire 550W;Électricité, énergie & solutions solaires;TG;95000;Jinko'}
          />
          {csvPreview.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Aperçu ({csvPreview.length} lignes prêtes) :</div>
              <div style={{ maxHeight: 180, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10, padding: 8, fontSize: 12 }}>
                {csvPreview.map((r) => (
                  <div key={r.id} style={{ padding: '4px 0', borderBottom: '1px solid #f1f5f9' }}>
                    {r.name} · {r.division} · {r.country} · {r.price ? `${r.price.toLocaleString('fr-FR')} FCFA` : 'Sur devis'}
                  </div>
                ))}
              </div>
              <button type="button" onClick={commitCsvImport} style={{ ...btnPrimary, marginTop: 10 }}>
                Importer ces {csvPreview.length} offres dans le catalogue
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. PARTENAIRES & ABONNEMENTS V6 */}
      {sec === 'v6_partners_subs' && (
        <>
          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>🤝 Partenaires Assurances · Banques · Fret · Tech</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPartner.name.trim()) return;
                const next = [{ id: `PT-${Date.now()}`, ...newPartner, status: 'Actif' }, ...partners];
                setPartners(next);
                saveLS(K_V6_PARTNERS, next);
                setNewPartner({ name: '', category: 'Banque & Financement B2B', country: 'TG', contact: '' });
                flash(`Partenaire ajouté : ${newPartner.name}`);
              }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 }}
            >
              <input style={inputStyle} placeholder="Nom du partenaire *" value={newPartner.name} onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })} />
              <select style={inputStyle} value={newPartner.category} onChange={(e) => setNewPartner({ ...newPartner, category: e.target.value })}>
                <option>Banque & Financement B2B</option>
                <option>Assurance Fret & Crédit</option>
                <option>Fret Maritime & Aérien</option>
                <option>Paiement & Mobile Money</option>
                <option>Tech & Cloud</option>
              </select>
              <input style={inputStyle} placeholder="Pays / Zone" value={newPartner.country} onChange={(e) => setNewPartner({ ...newPartner, country: e.target.value })} />
              <input style={inputStyle} placeholder="Contact / Convention" value={newPartner.contact} onChange={(e) => setNewPartner({ ...newPartner, contact: e.target.value })} />
              <button type="submit" style={btnPrimary}>+ Ajouter Partenaire</button>
            </form>
            <div style={{ display: 'grid', gap: 6 }}>
              {partners.map((pt) => (
                <div key={pt.id} style={{ padding: '8px 10px', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                  <span><strong>{pt.name}</strong> · {pt.category} ({pt.country})</span>
                  <span style={{ color: '#047857', fontWeight: 700 }}>{pt.contact} · {pt.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>💳 Plans & Abonnements Vendeurs V6</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSub.name.trim()) return;
                const next = [...subs, { id: `PL-${Date.now()}`, name: newSub.name, price: Number(newSub.price || 0), period: newSub.period, active: true, perks: newSub.perks }];
                setSubs(next);
                saveLS(K_V6_SUBS, next);
                setNewSub({ name: '', price: '', period: 'mois', perks: '' });
                flash(`Plan d’abonnement ajouté : ${newSub.name}`);
              }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 }}
            >
              <input style={inputStyle} placeholder="Nom du plan *" value={newSub.name} onChange={(e) => setNewSub({ ...newSub, name: e.target.value })} />
              <input type="number" style={inputStyle} placeholder="Prix FCFA" value={newSub.price} onChange={(e) => setNewSub({ ...newSub, price: e.target.value })} />
              <input style={inputStyle} placeholder="Avantages inclus" value={newSub.perks} onChange={(e) => setNewSub({ ...newSub, perks: e.target.value })} />
              <button type="submit" style={btnPrimary}>+ Créer Plan</button>
            </form>
            <div style={{ display: 'grid', gap: 6 }}>
              {subs.map((pl) => (
                <div key={pl.id} style={{ padding: '8px 10px', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                  <span><strong>{pl.name}</strong> — {pl.perks}</span>
                  <strong>{Number(pl.price || 0).toLocaleString('fr-FR')} FCFA / {pl.period}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 5. CMS & COULEURS THÈME V6 */}
      {sec === 'v6_cms_theme' && (
        <>
          <form onSubmit={applyThemeLive} style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>🎨 Couleurs & Thème Officiel EQUIPMALL V6</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Violet Principal
                <input type="color" value={themeCfg.primary} onChange={(e) => setThemeCfg({ ...themeCfg, primary: e.target.value })} style={{ display: 'block', width: '100%', height: 36, marginTop: 4 }} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Violet Sombre Header
                <input type="color" value={themeCfg.dark} onChange={(e) => setThemeCfg({ ...themeCfg, dark: e.target.value })} style={{ display: 'block', width: '100%', height: 36, marginTop: 4 }} />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Or Accent / Boutons
                <input type="color" value={themeCfg.accent} onChange={(e) => setThemeCfg({ ...themeCfg, accent: e.target.value })} style={{ display: 'block', width: '100%', height: 36, marginTop: 4 }} />
              </label>
            </div>
            <button type="submit" style={btnPrimary}>Appliquer le thème en direct</button>
          </form>

          <div style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>📝 CMS — Bandeaux, Pages & Annonces V6</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cmsForm.title.trim()) return;
                const next = [{ id: `CMS-${Date.now()}`, ...cmsForm, active: true }, ...cmsEntries];
                setCmsEntries(next);
                saveLS(K_V6_CMS, next);
                setCmsForm({ type: 'Bandeau Accueil', title: '', body: '' });
                flash(`Publication CMS ajoutée : ${cmsForm.title}`);
              }}
              style={{ display: 'grid', gap: 8, marginBottom: 12 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 8 }}>
                <select style={inputStyle} value={cmsForm.type} onChange={(e) => setCmsForm({ ...cmsForm, type: e.target.value })}>
                  <option>Bandeau Accueil</option>
                  <option>Annonce Financement</option>
                  <option>Page Institutionnelle</option>
                  <option>Alerte Fret / Douane</option>
                </select>
                <input style={inputStyle} placeholder="Titre de l’annonce ou page CMS *" value={cmsForm.title} onChange={(e) => setCmsForm({ ...cmsForm, title: e.target.value })} />
              </div>
              <textarea rows={2} style={inputStyle} placeholder="Contenu détaillé..." value={cmsForm.body} onChange={(e) => setCmsForm({ ...cmsForm, body: e.target.value })} />
              <div>
                <button type="submit" style={btnPrimary}>+ Publier dans le CMS</button>
              </div>
            </form>
            <div style={{ display: 'grid', gap: 6 }}>
              {cmsEntries.map((c) => (
                <div key={c.id} style={{ padding: '8px 10px', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5 }}>
                  <strong>[{c.type}]</strong> {c.title}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 6. CRM, SOUS-RÔLES VENDEURS & ANTI-FRAUDE V6 */}
      {sec === 'v6_crm_fraud' && (
        <div style={cardStyle}>
          <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>🛡️ Sous-Rôles Vendeurs, CRM & Anti-Fraude V6</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!vTeamForm.name.trim()) return;
              const next = [{ id: `VT-${Date.now()}`, ...vTeamForm, active: true }, ...vTeam];
              setVTeam(next);
              saveLS(K_V6_VTEAM, next);
              setVTeamForm({ name: '', role: 'Gestionnaire Catalogue', country: 'TG', email: '' });
              flash(`Sous-rôle vendeur ajouté : ${vTeamForm.name}`);
            }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 }}
          >
            <input style={inputStyle} placeholder="Nom / Boutique *" value={vTeamForm.name} onChange={(e) => setVTeamForm({ ...vTeamForm, name: e.target.value })} />
            <select style={inputStyle} value={vTeamForm.role} onChange={(e) => setVTeamForm({ ...vTeamForm, role: e.target.value })}>
              <option>Propriétaire</option>
              <option>Gestionnaire Catalogue</option>
              <option>Opérateur Commandes</option>
              <option>Comptable / Escrow</option>
            </select>
            <input style={inputStyle} placeholder="Pays (TG, ML, SN...)" value={vTeamForm.country} onChange={(e) => setVTeamForm({ ...vTeamForm, country: e.target.value })} />
            <input style={inputStyle} placeholder="Email" value={vTeamForm.email} onChange={(e) => setVTeamForm({ ...vTeamForm, email: e.target.value })} />
            <button type="submit" style={btnPrimary}>+ Ajouter Membre</button>
          </form>
          <div style={{ display: 'grid', gap: 6 }}>
            {vTeam.map((m) => (
              <div key={m.id} style={{ padding: '8px 10px', borderRadius: 9, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <span><strong>{m.name}</strong> · {m.role} ({m.country})</span>
                <span style={{ color: '#475569' }}>{m.email}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. DÉLÉGATION, POLITIQUE GLOBALE & PIN V6 */}
      {sec === 'v6_delegation_pin' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveLS(K_V6_SYS, sysPolicy);
            flash(`Politique globale V6 & PIN mis à jour (Commission ${sysPolicy.defaultCommissionPct}%, Séquestre ${sysPolicy.escrowFeePct}%).`);
          }}
          style={cardStyle}
        >
          <h2 style={{ margin: '0 0 10px', fontSize: 18 }}>⚙️ Délégation, Politique Globale & Sécurité PIN V6</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Code PIN Super Admin</label>
              <input type="password" style={inputStyle} value={sysPolicy.adminPin} onChange={(e) => setSysPolicy({ ...sysPolicy, adminPin: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Commission Marketplace par défaut (%)</label>
              <input type="number" step="0.5" style={inputStyle} value={sysPolicy.defaultCommissionPct} onChange={(e) => setSysPolicy({ ...sysPolicy, defaultCommissionPct: Number(e.target.value) })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Frais Séquestre Escrow (%)</label>
              <input type="number" step="0.1" style={inputStyle} value={sysPolicy.escrowFeePct} onChange={(e) => setSysPolicy({ ...sysPolicy, escrowFeePct: Number(e.target.value) })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Acompte Autocar Hors-Capitale (%)</label>
              <input type="number" style={inputStyle} value={sysPolicy.nonCapitalAutocarPct} onChange={(e) => setSysPolicy({ ...sysPolicy, nonCapitalAutocarPct: Number(e.target.value) })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700 }}>Seuil KYC automatique (FCFA)</label>
              <input type="number" style={inputStyle} value={sysPolicy.autoKycThresholdXof} onChange={(e) => setSysPolicy({ ...sysPolicy, autoKycThresholdXof: Number(e.target.value) })} />
            </div>
          </div>
          <div style={{ display: 'grid', gap: 6, marginTop: 12, fontSize: 12.5 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={sysPolicy.antiBypassChat} onChange={(e) => setSysPolicy({ ...sysPolicy, antiBypassChat: e.target.checked })} />
              Activer le masquage anti-contournement dans le Chat Produit (numéros & emails)
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={sysPolicy.globalSourcingAllCountries} onChange={(e) => setSysPolicy({ ...sysPolicy, globalSourcingAllCountries: e.target.checked })} />
              Sourcing & Sur devis ouverts à tous les pays (sans restriction aux 10 pays pilotes)
            </label>
          </div>
          <div style={{ marginTop: 14 }}>
            <button type="submit" style={btnPrimary}>Enregistrer la politique V6</button>
          </div>
        </form>
      )}
    </section>
  );
}
