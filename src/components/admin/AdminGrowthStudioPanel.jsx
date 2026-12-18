import React, { useState, useEffect } from 'react';
import * as sbM from '../../utils/supabaseClient.js';

const sb = Object.values(sbM).find((v) => v && v.from) || null;

const SOCIAL_ACCOUNTS = [
  { id: 'fb', name: 'Facebook Page', group: 'Meta', status: 'Prêt à connecter' },
  { id: 'ig', name: 'Instagram Business', group: 'Meta', status: 'Prêt à connecter' },
  { id: 'li', name: 'LinkedIn Company', group: 'B2B', status: 'Prêt à connecter' },
  { id: 'yt', name: 'YouTube Channel', group: 'Google', status: 'Prêt à connecter' },
  { id: 'wa', name: 'WhatsApp Business', group: 'Meta', status: 'Actif (+228 92 36 67 89)' },
];

const CONNECTORS_DEF = [
  { id: 'supabase', name: 'Supabase EQUIPMALL-CORE', env: 'Production', endpoint: 'https://yutawfvcbolsgnhjimsr.supabase.co', status: 'Connecté' },
  { id: 'fedapay', name: 'FedaPay Checkout & Payouts (UEMOA)', env: 'Edge Functions', endpoint: 'fedapay-create-checkout · fedapay-webhook · eqm-fedapay-payout', status: 'Déployé' },
  { id: 'cinetpay', name: 'CinetPay / PayDunya / Wave', env: 'Mobile Money Afrique', endpoint: 'https://api-checkout.cinetpay.com/v2/payment', status: 'À activer' },
  { id: 'google', name: 'Google Merchant Center & Analytics', env: 'Google Ecosystem', endpoint: 'eqm_google_integrations', status: 'Configurable' },
];

export default function AdminGrowthStudioPanel({
  sec,
  products = [],
  ads = [],
  setAds,
  posts = [],
  setPosts,
  onEditAd,
  onEditPost,
  onZoomImage,
  addLog,
}) {
  const [leads, setLeads] = useState([]);
  const [seoProps, setSeoProps] = useState([
    { engine: 'Google Search Console', domain: 'https://equipmall-horizonxpert.netlify.app', status: 'Vérifié / Sitemap prêt' },
    { engine: 'Bing Webmaster Tools', domain: 'https://equipmall-horizonxpert.netlify.app', status: 'À vérifier' },
  ]);
  const [postForm, setPostForm] = useState({ title: '', channel: 'LinkedIn', scheduled_at: '', body: '', img: '' });
  const [adForm, setAdForm] = useState({ title: '', fmt: 'Billboard IAB (970x250)', market: 'Tous les pays', url: '', desc: '', img: '/assets/ad-container-freight.jpg' });
  const [conns, setConns] = useState(CONNECTORS_DEF);
  const [editConn, setEditConn] = useState(null);

  useEffect(() => {
    if (!sb) return;
    sb.from('eqm_v54_leads').select('*').order('created_at', { ascending: false }).limit(50).then(({ data }) => {
      if (data?.length) setLeads(data);
    }).catch(() => {});
    sb.from('eqm_social_posts').select('*').order('created_at', { ascending: false }).limit(30).then(({ data }) => {
      if (data?.length) setPosts(data);
    }).catch(() => {});
    sb.from('eqm_search_engine_properties').select('*').limit(10).then(({ data }) => {
      if (data?.length) setSeoProps(data);
    }).catch(() => {});
  }, [setPosts]);

  if (sec === 'bi') {
    const byCountry = products.reduce((acc, p) => {
      const k = p.country || 'TG';
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
    const countryRows = Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const maxVal = countryRows[0]?.[1] || 1;

    return (
      <div>
        <div className="eqm-card">
          <h3 style={{ margin: '0 0 12px' }}>📊 Business Intelligence & Données Primaires</h3>
          <div className="eqm-kpi-grid">
            {[
              ['Offres catalogue', products.length, '#4f46e5'],
              ['Leads B2B (Supabase)', leads.length, '#047857'],
              ['Campagnes IAB', ads.length, '#b45309'],
              ['Pays couverts', Object.keys(byCountry).length, '#0f172a'],
            ].map(([k, v, c]) => (
              <div key={k} className="eqm-kpi">
                <div style={{ fontSize: 11, color: '#64748b' }}>{k}</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: c, marginTop: 4 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>Répartition des offres par pays</div>
          {countryRows.map(([c, n]) => (
            <div key={c} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                <b>{c}</b>
                <span>{n} offres</span>
              </div>
              <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${Math.round((n / maxVal) * 100)}%`, height: '100%', background: '#4f46e5' }} />
              </div>
            </div>
          ))}
        </div>

        <div className="eqm-card">
          <h3 style={{ margin: '0 0 8px' }}>📋 Registre des dossiers & Leads B2B ({leads.length})</h3>
          {!leads.length ? (
            <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Aucun dossier enregistré dans `eqm_v54_leads`.</p>
          ) : (
            leads.map((l, i) => (
              <div key={l.id || i} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
                <b>{l.company || l.full_name || l.email || 'Prospect B2B'}</b> · {l.country || 'TG'} ·{' '}
                <span className="eqm-badge eqm-badge-indigo">{l.status || 'Nouveau'}</span>
                {l.incoterm && <span> · Incoterm : {l.incoterm}</span>}
                {l.notes && <div style={{ color: '#475569', marginTop: 4 }}>{l.notes}</div>}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (sec === 'seo') {
    const upPostImg = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => setPostForm({ ...postForm, img: r.result });
      r.readAsDataURL(f);
    };
    return (
      <div>
        <div className="eqm-card">
          <h3 style={{ margin: '0 0 10px' }}>📣 Social & Content Studio</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 14 }}>
            {SOCIAL_ACCOUNTS.map((s) => (
              <div key={s.id} style={{ padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12 }}>
                <div style={{ fontWeight: 800 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{s.group} · {s.status}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!postForm.title.trim()) return;
              const entry = {
                id: Date.now(),
                title: postForm.title.trim(),
                channel: postForm.channel,
                scheduled_at: postForm.scheduled_at || 'Immédiat',
                body: postForm.body,
                img: postForm.img || '/assets/ad-container-freight.jpg',
                status: 'Programmé',
              };
              setPosts([entry, ...posts]);
              addLog?.(`Publication programmée (${entry.channel}) : ${entry.title}`);
              setPostForm({ title: '', channel: 'LinkedIn', scheduled_at: '', body: '', img: '' });
            }}
            style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 14 }}
          >
            <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>Créer / programmer une publication</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8 }}>
              <input required className="eqm-inp" placeholder="Titre de la publication *" value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} />
              <select className="eqm-inp" value={postForm.channel} onChange={(e) => setPostForm({ ...postForm, channel: e.target.value })}>
                {['LinkedIn', 'Facebook Page', 'Instagram', 'WhatsApp Business', 'YouTube'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="datetime-local" className="eqm-inp" value={postForm.scheduled_at} onChange={(e) => setPostForm({ ...postForm, scheduled_at: e.target.value })} />
            </div>
            <textarea rows={3} className="eqm-inp" style={{ marginTop: 8 }} placeholder="Contenu complet du message, hashtags, lien..." value={postForm.body} onChange={(e) => setPostForm({ ...postForm, body: e.target.value })} />
            <div style={{ marginTop: 8 }}>
              <input type="file" accept="image/*" onChange={upPostImg} />
            </div>
            <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 10 }}>
              + Ajouter à la file de publication
            </button>
          </form>

          {posts.map((p, i) => {
            const img = p.img || p.imageUrl || '/assets/ad-container-freight.jpg';
            return (
              <div key={p.id || i} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div className="eqm-thumb" onClick={() => onZoomImage?.(img, p.title || 'Publication', p.channel)} style={{ width: 72, height: 54 }}>
                  <img src={img} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{p.title || 'Publication'}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                    📡 {p.channel || 'Web'} · 🕒 {p.scheduled_at || 'Brouillon'} · {p.status || 'Programmé'}
                  </div>
                  {(p.body || p.content) && (
                    <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>{String(p.body || p.content).slice(0, 120)}</div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="eqm-btn"
                    onClick={() =>
                      onEditPost(p, [
                        ['title', 'Titre de la publication'],
                        ['channel', 'Réseau', ['LinkedIn', 'Facebook Page', 'Instagram', 'WhatsApp Business', 'YouTube']],
                        ['scheduled_at', 'Date programmée'],
                        ['status', 'Statut', ['Brouillon', 'Programmé', 'Publié', 'Archivé']],
                        ['body', 'Message complet publié', null, 'textarea'],
                      ])
                    }
                  >
                    👁 Lire / Éditer
                  </button>
                  <button type="button" className="eqm-btn eqm-btn-danger" onClick={() => setPosts(posts.filter((x) => x.id !== p.id))}>
                    Suppr
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="eqm-card">
          <h3 style={{ margin: '0 0 8px' }}>🔎 Search Engine & SEO Control Center</h3>
          {seoProps.map((sp, i) => (
            <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
              <b>{sp.engine || sp.provider || 'Moteur'}</b> · {sp.domain || sp.site_url} —{' '}
              <span className="eqm-badge eqm-badge-emerald">{sp.status || sp.verification_status || 'Actif'}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sec === 'ads') {
    const upAdImg = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => setAdForm({ ...adForm, img: r.result });
      r.readAsDataURL(f);
    };
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 10px' }}>📣 Publicités IAB & Campagnes Partenaires ({ads.length})</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!adForm.title.trim()) return;
            setAds([{ ...adForm, id: Date.now(), on: true }, ...ads]);
            addLog?.(`Nouvelle campagne IAB : ${adForm.title}`);
            setAdForm({ ...adForm, title: '', desc: '', url: '' });
          }}
          style={{ background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 14 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8 }}>
            <input required className="eqm-inp" placeholder="Titre de la campagne *" value={adForm.title} onChange={(e) => setAdForm({ ...adForm, title: e.target.value })} />
            <select className="eqm-inp" value={adForm.fmt} onChange={(e) => setAdForm({ ...adForm, fmt: e.target.value })}>
              {['Billboard IAB (970x250)', 'Leaderboard (728x90)', 'Pavé 300×250', 'Native Ad', 'Brand B2G'].map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <input className="eqm-inp" placeholder="Marché cible (ex: Togo, UEMOA)" value={adForm.market} onChange={(e) => setAdForm({ ...adForm, market: e.target.value })} />
            <input className="eqm-inp" placeholder="URL de destination (https://...)" value={adForm.url} onChange={(e) => setAdForm({ ...adForm, url: e.target.value })} />
          </div>
          <textarea rows={2} className="eqm-inp" style={{ marginTop: 8 }} placeholder="Message publicitaire & appel à l'action..." value={adForm.desc} onChange={(e) => setAdForm({ ...adForm, desc: e.target.value })} />
          <div style={{ marginTop: 8 }}>
            <input type="file" accept="image/*" onChange={upAdImg} />
          </div>
          <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 10, width: '100%' }}>
            + Publier la campagne
          </button>
        </form>

        {ads.map((a) => (
          <div key={a.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div
              className="eqm-thumb"
              onClick={() => onZoomImage?.(a.img, a.title, `${a.fmt || 'IAB'} · ${a.market || 'Tous les pays'}`)}
              style={{ width: 96, height: 60 }}
              title="Cliquer pour zoomer"
            >
              <img src={a.img} alt={a.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ flex: 1, minWidth: 190 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{a.title}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                📐 {a.fmt || 'Billboard IAB'} · 🌍 {a.market || 'Tous les pays'} ·{' '}
                <span className={`eqm-badge ${a.on ? 'eqm-badge-emerald' : 'eqm-badge-amber'}`}>
                  {a.on ? 'Active' : 'En pause'}
                </span>
              </div>
              {a.desc && <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{a.desc}</div>}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="eqm-btn"
                onClick={() =>
                  onEditAd(a, [
                    ['title', 'Titre de la campagne'],
                    ['fmt', 'Format IAB', ['Billboard IAB (970x250)', 'Leaderboard (728x90)', 'Pavé 300×250', 'Native Ad', 'Brand B2G']],
                    ['market', 'Marché cible'],
                    ['url', 'Lien de destination (URL)'],
                    ['desc', 'Message publicitaire complet', null, 'textarea'],
                  ])
                }
              >
                👁 Inspecter / Éditer
              </button>
              <button type="button" className="eqm-btn" onClick={() => setAds(ads.map((x) => (x.id === a.id ? { ...x, on: !x.on } : x)))}>
                {a.on ? 'Pause' : 'Activer'}
              </button>
              <button type="button" className="eqm-btn eqm-btn-danger" onClick={() => setAds(ads.filter((x) => x.id !== a.id))}>
                Suppr
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sec === 'connectors') {
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 6px' }}>🔌 Connecteurs Cloud, Google Ecosystem & PSP</h3>
        <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
          Configuration en panneau intégré (zéro boîte prompt). Les secrets FedaPay restent côté Edge Functions Supabase.
        </p>
        {conns.map((c) => (
          <div key={c.id} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{c.name}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{c.env} · <code>{c.endpoint}</code></div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="eqm-badge eqm-badge-emerald">{c.status}</span>
                <button type="button" className="eqm-btn" onClick={() => setEditConn(editConn?.id === c.id ? null : { ...c })}>
                  Configurer
                </button>
              </div>
            </div>
            {editConn?.id === c.id && (
              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12, marginTop: 10, border: '1px solid #cbd5e1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Endpoint / Identifiant public</label>
                <input className="eqm-inp" style={{ marginBottom: 8 }} value={editConn.endpoint} onChange={(e) => setEditConn({ ...editConn, endpoint: e.target.value })} />
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Environnement</label>
                <select className="eqm-inp" style={{ marginBottom: 10 }} value={editConn.env} onChange={(e) => setEditConn({ ...editConn, env: e.target.value })}>
                  {['Sandbox', 'Production', 'Edge Functions', 'Google Ecosystem'].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="eqm-btn eqm-btn-primary"
                    onClick={() => {
                      setConns(conns.map((x) => (x.id === c.id ? { ...editConn, status: 'Configuré' } : x)));
                      addLog?.(`Connecteur mis à jour : ${c.name}`);
                      setEditConn(null);
                    }}
                  >
                    Enregistrer
                  </button>
                  <button type="button" className="eqm-btn" onClick={() => setEditConn(null)}>Annuler</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return null;
}
