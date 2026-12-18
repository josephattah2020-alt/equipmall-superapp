import React, { useState, useEffect } from 'react';
import * as sbM from '../../utils/supabaseClient.js';

const sb = Object.values(sbM).find((v) => v && v.from) || null;

const makeSvgThumb = (emoji, bg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="100%" height="100%" rx="14" fill="${bg}"/><text x="50%" y="56%" font-size="44" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`
  )}`;

const ECO_FALLBACK = {
  service: makeSvgThumb('🛠️', '#eef2ff'),
  job: makeSvgThumb('💼', '#ecfdf5'),
  digital: makeSvgThumb('💻', '#f5f3ff'),
  company: makeSvgThumb('🏢', '#fffbeb'),
};

const resolveEcoImg = (item) => {
  if (item.imageUrl && /^https?:|^data:|^\/assets\//.test(item.imageUrl)) return item.imageUrl;
  if (item.img && /^https?:|^data:|^\/assets\//.test(item.img)) return item.img;
  const txt = `${item.type || ''} ${item.title || item.name || ''}`.toLowerCase();
  if (/emploi|job|recrut|ingénieur|technicien/.test(txt)) return ECO_FALLBACK.job;
  if (/saas|logiciel|digital|formation|erp/.test(txt)) return ECO_FALLBACK.digital;
  if (/sarl|sa\b|entreprise|groupe|industrie/.test(txt)) return ECO_FALLBACK.company;
  return ECO_FALLBACK.service;
};

const DEFAULT_SITE = {
  brand: 'EQUIPMALL',
  operator: 'HORIZONXPERT',
  slogan: 'Écosystème professionnel, commerce & croissance',
  banner: 'Lancement pilote EQUIPMALL — offres vérifiées localement et en import.',
  email: 'horizonxpert1@gmail.com',
  phone_tg_1: '+228 92 36 67 89',
  phone_tg_2: '+228 98 67 59 20',
  phone_ml: '+223 70 07 75 81',
  rccm: 'TG-LFW-01-2025-A10-00914',
  nif: '1002020014',
  address: 'Adidogomé Wessomé, Carrefour 4e Zone, Lomé, Togo',
  primary_color: '#4F46E5',
  accent_color: '#0F172A',
  facebook: '',
  linkedin: '',
  instagram: '',
  youtube: '',
};

export default function AdminSiteBrandPanel({
  sec,
  eco = [],
  setEco,
  onEditEco,
  onZoomImage,
  addLog,
}) {
  const [site, setSite] = useState(DEFAULT_SITE);
  const [savedMsg, setSavedMsg] = useState('');
  const [ecoFilter, setEcoFilter] = useState('');

  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem('eqm_v7_site_settings') || 'null');
      if (local) setSite((prev) => ({ ...prev, ...local }));
    } catch (_) {}
    if (!sb) return;
    sb.from('eqm_v54_site_settings')
      .select('*')
      .limit(1)
      .then(({ data }) => {
        if (data?.[0]) setSite((prev) => ({ ...prev, ...data[0] }));
      })
      .catch(() => {});
  }, []);

  const saveSite = async (e) => {
    e.preventDefault();
    localStorage.setItem('eqm_v7_site_settings', JSON.stringify(site));
    if (sb) {
      await sb.from('eqm_v54_site_settings').upsert({ id: 1, ...site }).catch(() => {});
    }
    addLog?.('Mise à jour Identité & Brand Studio');
    setSavedMsg('Identité, coordonnées officielles et thème enregistrés.');
    setTimeout(() => setSavedMsg(''), 3500);
  };

  if (sec === 'ecosystem') {
    const filteredEco = eco.filter(
      (x) =>
        !ecoFilter ||
        `${x.title || x.name || ''} ${x.org || ''} ${x.desc || ''}`
          .toLowerCase()
          .includes(ecoFilter.toLowerCase())
    );
    return (
      <div className="eqm-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>🌐 Écosystème (Services Pro, Emplois, Digital/SaaS, Annuaire)</h3>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {filteredEco.length} fiches — images réparées avec visuel de secours, zoom et remplacement direct.
            </div>
          </div>
        </div>
        <input
          className="eqm-inp"
          style={{ marginBottom: 12 }}
          value={ecoFilter}
          onChange={(e) => setEcoFilter(e.target.value)}
          placeholder="🔍 Filtrer services, emplois, SaaS, entreprises..."
        />
        {filteredEco.map((e) => {
          const thumb = resolveEcoImg(e);
          const title = e.title || e.name || 'Fiche Écosystème';
          return (
            <div
              key={e._k}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'center',
                padding: '11px 0',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <div
                className="eqm-thumb"
                onClick={() => onZoomImage?.(thumb, title, e.org || 'Écosystème EQUIPMALL')}
                style={{ width: 68, height: 52 }}
                title="Cliquer pour zoomer"
              >
                <img
                  src={thumb}
                  alt={title}
                  onError={(ev) => {
                    ev.currentTarget.src = ECO_FALLBACK.service;
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{title}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                  {e.org || e.company || 'EQUIPMALL'} {e.price ? `· ${e.price}` : ''} {e.city || e.country ? `· ${e.city || e.country}` : ''}
                </div>
                {e.desc && (
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>
                    {String(e.desc).slice(0, 95)}…
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="eqm-btn"
                  onClick={() =>
                    onEditEco({ ...e, img: thumb, title }, [
                      ['title', 'Titre / Intitulé'],
                      ['org', 'Organisation / Prestataire'],
                      ['price', 'Tarif / Rémunération'],
                      ['country', 'Pays / Ville'],
                      ['desc', 'Contenu & description complète', null, 'textarea'],
                    ])
                  }
                >
                  👁 Inspecter / Éditer
                </button>
                <button
                  type="button"
                  className="eqm-btn"
                  onClick={() => setEco(eco.map((x) => (x._k === e._k ? { ...x, ok: !x.ok } : x)))}
                >
                  {e.ok ? '🟢 Publié' : '⏸ Pause'}
                </button>
                <button
                  type="button"
                  className="eqm-btn eqm-btn-danger"
                  onClick={() => setEco(eco.filter((x) => x._k !== e._k))}
                >
                  Suppr
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (sec !== 'site') return null;

  return (
    <form onSubmit={saveSite}>
      <div
        className="eqm-card-hero"
        style={{
          background: `linear-gradient(135deg, ${site.accent_color || '#0F172A'}, ${site.primary_color || '#4F46E5'})`,
        }}
      >
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.8, opacity: 0.85 }}>
          APERÇU IDENTITÉ OFFICIELLE & BRAND STUDIO
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4 }}>
          {site.brand} <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.85 }}>par {site.operator}</span>
        </div>
        <div style={{ fontSize: 13, marginTop: 4, opacity: 0.92 }}>{site.slogan}</div>
        <div style={{ fontSize: 11, marginTop: 10, opacity: 0.88 }}>
          📍 {site.address} · RCCM : {site.rccm} · NIF : {site.nif}
        </div>
        <div style={{ fontSize: 11, marginTop: 4, opacity: 0.92 }}>
          ✉ {site.email} · 🇹🇬 {site.phone_tg_1} / {site.phone_tg_2} · 🇲🇱 {site.phone_ml}
        </div>
      </div>

      <div className="eqm-card">
        <h3 style={{ margin: '0 0 10px' }}>🏛 Identité légale, Coordonnées & Brand Studio</h3>
        {savedMsg && (
          <div style={{ background: '#ecfdf5', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 12, marginBottom: 12 }}>
            ✅ {savedMsg}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: 10 }}>
          {[
            ['brand', 'Nom de la plateforme'],
            ['operator', 'Opérateur légal'],
            ['slogan', 'Slogan principal'],
            ['banner', 'Bannière d’annonce publique'],
            ['email', 'Email officiel'],
            ['phone_tg_1', 'Téléphone Togo 1'],
            ['phone_tg_2', 'Téléphone Togo 2'],
            ['phone_ml', 'Téléphone Mali (+223)'],
            ['rccm', 'RCCM'],
            ['nif', 'NIF'],
            ['address', 'Adresse du siège'],
            ['facebook', 'Lien Facebook'],
            ['linkedin', 'Lien LinkedIn'],
            ['instagram', 'Lien Instagram'],
          ].map(([k, lb]) => (
            <div key={k}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>{lb}</label>
              <input className="eqm-inp" value={site[k] || ''} onChange={(e) => setSite({ ...site, [k]: e.target.value })} />
            </div>
          ))}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Couleur primaire</label>
            <input type="color" className="eqm-inp" value={site.primary_color || '#4F46E5'} onChange={(e) => setSite({ ...site, primary_color: e.target.value })} style={{ height: 40, padding: 3 }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Couleur secondaire</label>
            <input type="color" className="eqm-inp" value={site.accent_color || '#0F172A'} onChange={(e) => setSite({ ...site, accent_color: e.target.value })} style={{ height: 40, padding: 3 }} />
          </div>
        </div>
        <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 14 }}>
          ✓ Enregistrer l’identité & le thème
        </button>
      </div>
    </form>
  );
}
