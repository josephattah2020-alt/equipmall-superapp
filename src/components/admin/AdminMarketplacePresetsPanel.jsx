import React, { useMemo, useState } from 'react';
import { MARKETPLACES_V8 } from '../../services/ecosystemRegistry';
import {
  loadAdminPresets,
  saveAdminPreset,
  toggleAdminPreset,
  deleteAdminPreset,
  deletePresetsByMarketplace,
  restoreDefaultPresets,
} from '../../services/marketplacePresetsEngine';
import { MARKETPLACE_VERTICAL_CONFIG } from '../../services/marketplacePresetsEngine';

const EMPTY_FORM = {
  id: '',
  marketplaceSlug: 'parts',
  name: '',
  price: 0,
  priceOnQuote: false,
  country: 'Togo',
  countryCode: 'TG',
  city: 'Lomé',
  seller: 'EQUIPMALL Officiel',
  brand: 'EQUIPMALL Officiel',
  unitLabel: 'unité / forfait',
  leadTime: '24-72h',
  availableLocally: true,
  imageUrl: '/assets/togo_catalog/tg-01.jpg',
  images: [],
  videos: [],
  longDescription: '',
  desc: '',
  active: true,
};

export default function AdminMarketplacePresetsPanel({ addLog }) {
  const [presets, setPresets] = useState(() => loadAdminPresets());
  const [filterSlug, setFilterSlug] = useState('all');
  const [editing, setEditing] = useState(null); // null | form object
  const [statusMsg, setStatusMsg] = useState('');

  const countsBySlug = useMemo(() => {
    const map = {};
    for (const m of MARKETPLACES_V8) map[m.slug] = 0;
    for (const p of presets) {
      if (p.active !== false) map[p.marketplaceSlug] = (map[p.marketplaceSlug] || 0) + 1;
    }
    return map;
  }, [presets]);

  const filtered = useMemo(() => {
    if (filterSlug === 'all') return presets;
    return presets.filter((p) => p.marketplaceSlug === filterSlug);
  }, [presets, filterSlug]);

  const flash = (msg) => {
    setStatusMsg(msg);
    if (addLog) addLog(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing?.name?.trim()) return;
    const next = saveAdminPreset(editing);
    setPresets(next);
    flash(editing.id ? `Offre mise à jour : ${editing.name}` : `Nouvelle offre publiée : ${editing.name}`);
    setEditing(null);
  };

  const handleDelete = (item) => {
    const next = deleteAdminPreset(item.id);
    setPresets(next);
    flash(`Offre supprimée : ${item.name}`);
  };

  const handleToggle = (item) => {
    const next = toggleAdminPreset(item.id);
    setPresets(next);
    flash(`Visibilité modifiée : ${item.name}`);
  };

  const handlePurgeMarket = (slug) => {
    const mkt = MARKETPLACES_V8.find((m) => m.slug === slug);
    const next = deletePresetsByMarketplace(slug);
    setPresets(next);
    flash(`Pré-configurés retirés du marché ${mkt?.shortLabel || slug}`);
  };

  const handleRestore = () => {
    const next = restoreDefaultPresets();
    setPresets(next);
    flash('Pack expert des 32 offres pré-configurées restauré.');
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 12.5,
    background: '#fff',
    color: '#0f172a',
  };

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #130D2E 0%, #4C1D95 100%)',
          color: '#fff',
          borderRadius: 16,
          padding: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#FDBA74', letterSpacing: '0.06em' }}>
            ADMINISTRATION MARKETPLACES · OFFRE INITIALE OFFICIELLE
          </div>
          <h3 style={{ margin: '4px 0', fontSize: 17, fontWeight: 900 }}>
            Offres Pré-Configurées Expertes ({presets.filter((p) => p.active !== false).length} actives / {presets.length} total)
          </h3>
          <p style={{ margin: 0, fontSize: 12, color: '#DDD6FE' }}>
            Publiées au nom d’EQUIPMALL Officiel pour animer les 10 marketplaces dès le lancement. Modifiables, désactivables ou supprimables à tout moment dès que vos utilisateurs abonnés publient dans leur espace.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_FORM, marketplaceSlug: filterSlug === 'all' ? 'parts' : filterSlug })}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              border: 'none',
              background: '#EA580C',
              color: '#fff',
              fontWeight: 800,
              fontSize: 12.5,
              cursor: 'pointer',
            }}
          >
            + Nouvelle Offre Admin
          </button>
          <button
            type="button"
            onClick={handleRestore}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            ↺ Restaurer pack expert (32)
          </button>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: 10, background: '#ECFDF5', border: '1px solid #6EE7B7', color: '#065F46', fontSize: 12.5, fontWeight: 800 }}>
          ✓ {statusMsg}
        </div>
      )}

      {/* Filtres par marketplace */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setFilterSlug('all')}
          style={{
            padding: '6px 11px',
            borderRadius: 999,
            border: filterSlug === 'all' ? '1.5px solid #5B21B6' : '1px solid #cbd5e1',
            background: filterSlug === 'all' ? '#5B21B6' : '#fff',
            color: filterSlug === 'all' ? '#fff' : '#0f172a',
            fontSize: 11.5,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          Tous ({presets.length})
        </button>
        {MARKETPLACES_V8.map((m) => (
          <button
            key={m.slug}
            type="button"
            onClick={() => setFilterSlug(m.slug)}
            style={{
              padding: '6px 11px',
              borderRadius: 999,
              border: filterSlug === m.slug ? '1.5px solid #5B21B6' : '1px solid #cbd5e1',
              background: filterSlug === m.slug ? '#5B21B6' : '#fff',
              color: filterSlug === m.slug ? '#fff' : '#0f172a',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {m.icon} {m.shortLabel} ({countsBySlug[m.slug] || 0})
          </button>
        ))}
      </div>

      {filterSlug !== 'all' && filtered.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={() => handlePurgeMarket(filterSlug)}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid #FCA5A5',
              background: '#FEF2F2',
              color: '#991B1B',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            🗑 Supprimer tous les pré-configurés de ce marché
          </button>
        </div>
      )}

      {/* Formulaire de création / édition */}
      {editing && (
        <form
          onSubmit={handleSave}
          style={{
            background: '#F8FAFC',
            border: '2px solid #5B21B6',
            borderRadius: 14,
            padding: 16,
            display: 'grid',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 14, color: '#130D2E' }}>
              {editing.id ? '✏️ Modifier l’offre pré-configurée' : '➕ Publier une nouvelle offre pré-configurée'}
            </strong>
            <button
              type="button"
              onClick={() => setEditing(null)}
              style={{ border: 'none', background: 'transparent', fontSize: 16, cursor: 'pointer', fontWeight: 900 }}
            >
              ✕
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Marketplace cible</label>
              <select
                style={inputStyle}
                value={editing.marketplaceSlug}
                onChange={(e) => setEditing({ ...editing, marketplaceSlug: e.target.value })}
              >
                {MARKETPLACES_V8.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.icon} {m.shortLabel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Titre commercial de l’offre *</label>
              <input
                style={inputStyle}
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Ex: Installation Centrale Solaire 10 kW..."
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Prix indicatif (FCFA — 0 = Sur Devis)</label>
              <input
                type="number"
                min={0}
                style={inputStyle}
                value={editing.price}
                onChange={(e) => {
                  const val = Number(e.target.value) || 0;
                  setEditing({ ...editing, price: val, priceOnQuote: val <= 0 });
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Pays / Code (ex: TG, BJ, CI, CN, TR)</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  style={{ ...inputStyle, width: 70 }}
                  value={editing.countryCode}
                  onChange={(e) => setEditing({ ...editing, countryCode: e.target.value.toUpperCase() })}
                />
                <input
                  style={inputStyle}
                  value={editing.city}
                  onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                  placeholder="Ville / Zone"
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Publié sous le nom (Vendeur Officiel)</label>
              <input
                style={inputStyle}
                value={editing.seller}
                onChange={(e) => setEditing({ ...editing, seller: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800 }}>Image URL (locale ou externe)</label>
              <input
                style={inputStyle}
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 800 }}>Description commerciale experte</label>
            <textarea
              rows={3}
              style={inputStyle}
              value={editing.desc}
              onChange={(e) => setEditing({ ...editing, desc: e.target.value })}
            />
            <div style={{ marginTop: 10, display: 'grid', gap: 8, padding: 10, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug] && (
              <div style={{ marginBottom: 8, padding: 9, borderRadius: 9, background: '#f5f3ff', border: '1px solid #ddd6fe', display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 900, color: '#5b21b6' }}>
                    ⚙️ Champs Spécialisés — {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].highlightBadge}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, imageUrl: MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].hdImage })}
                    style={{ padding: '4px 9px', borderRadius: 7, border: 'none', background: '#5b21b6', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                  >
                    🖼️ Appliquer Visuel HD Métier
                  </button>
                </div>
                <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.4 }}>
                  <strong>Mission du marché :</strong> {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].mission}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 6 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 2 }}>Type de publication autorisé</label>
                    <select
                      value={editing.publicationType || MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].allowedPublicationTypes[0]}
                      onChange={(e) => setEditing({ ...editing, publicationType: e.target.value })}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}
                    >
                      {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].allowedPublicationTypes.map((pt) => (
                        <option key={pt} value={pt}>{pt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 2 }}>Mode tarifaire</label>
                    <select
                      value={editing.pricingMode || MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].pricingModes[0]}
                      onChange={(e) => setEditing({ ...editing, pricingMode: e.target.value })}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}
                    >
                      {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].pricingModes.map((pm) => (
                        <option key={pm} value={pm}>{pm}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 6 }}>
                  {MARKETPLACE_VERTICAL_CONFIG[editing.marketplaceSlug].fields.map((fld) => (
                    <div key={fld.key}>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 2 }}>{fld.label}</label>
                      <input
                        value={(editing.verticalMeta && editing.verticalMeta[fld.key]) || ''}
                        onChange={(e) => setEditing({ ...editing, verticalMeta: { ...(editing.verticalMeta || {}), [fld.key]: e.target.value } })}
                        placeholder={fld.placeholder}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                  ))}
                </div>
                {editing.marketplaceSlug === 'rental' && (
                  <div style={{ marginTop: 4 }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#0f766e', marginBottom: 3 }}>
                      📜 Termes & Conditions de Location / Leasing (Obligatoire : caution, durée min, opérateur, état des lieux, retour, option d’achat)
                    </label>
                    <textarea
                      rows={3}
                      value={editing.rentalTerms || ''}
                      onChange={(e) => setEditing({ ...editing, rentalTerms: e.target.value })}
                      placeholder="Ex: Caution 500 000 FCFA • Durée min 2 jours • Technicien inclus • État des lieux avant/après • Option d’achat LOA..."
                      style={{ width: '100%', padding: '7px 9px', borderRadius: 8, border: '1px solid #5eead4', fontSize: 12, color: '#0f172a', background: '#f0fdfa', boxSizing: 'border-box' }}
                    />
                  </div>
                )}
              </div>
            )}
            <div style={{ fontSize: 12, fontWeight: 800, color: '#5b21b6' }}>📸 Multi-Photos, Vidéos & Description Étendue (Style Alibaba)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 3 }}>
                    Photos supplémentaires (1 URL par ligne ou upload multiple)
                  </label>
                  <textarea
                    rows={2}
                    value={Array.isArray(editing.images) ? editing.images.join('\n') : ''}
                    onChange={(e) => setEditing({ ...editing, images: e.target.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) })}
                    placeholder="/assets/togo_catalog/tg-02.jpg"
                    style={{ width: '100%', padding: 7, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff', boxSizing: 'border-box' }}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []).slice(0, 6);
                      Promise.all(files.map((f) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.readAsDataURL(f); }))).then((urls) => {
                        const clean = urls.filter(Boolean);
                        if (clean.length) setEditing((prev) => ({ ...prev, imageUrl: prev.imageUrl || clean[0], images: [...(prev.images || []), ...clean] }));
                      });
                    }}
                    style={{ marginTop: 4, fontSize: 11 }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 3 }}>
                    Vidéos produit (URLs MP4 ou YouTube, 1 par ligne)
                  </label>
                  <textarea
                    rows={2}
                    value={Array.isArray(editing.videos) ? editing.videos.join('\n') : ''}
                    onChange={(e) => setEditing({ ...editing, videos: e.target.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) })}
                    placeholder="https://youtube.com/watch?v=... ou .mp4"
                    style={{ width: '100%', padding: 7, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 3 }}>
                  Description étendue / Fiche technique complète
                </label>
                <textarea
                  rows={3}
                  value={editing.longDescription || ''}
                  onChange={(e) => setEditing({ ...editing, longDescription: e.target.value })}
                  placeholder="Détails techniques complets, capacités, matériaux, certifications, conditions de livraison et garantie..."
                  style={{ width: '100%', padding: 7, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={editing.priceOnQuote}
                onChange={(e) => setEditing({ ...editing, priceOnQuote: e.target.checked })}
              />
              Sur Devis / LOI
            </label>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={editing.availableLocally}
                onChange={(e) => setEditing({ ...editing, availableLocally: e.target.checked })}
              />
              Disponible localement
            </label>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="checkbox"
                checked={editing.active !== false}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              Actif sur la vitrine
            </label>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => setEditing(null)}
              style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
            >
              Annuler
            </button>
            <button
              type="submit"
              style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#5B21B6', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
            >
              💾 Enregistrer & Publier en direct
            </button>
          </div>
        </form>
      )}

      {/* Liste des offres pré-configurées */}
      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map((item) => {
          const mkt = MARKETPLACES_V8.find((m) => m.slug === item.marketplaceSlug);
          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 10,
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                background: item.active === false ? '#f8fafc' : '#fff',
                opacity: item.active === false ? 0.65 : 1,
                flexWrap: 'wrap',
              }}
            >
              <img
                src={item.imageUrl || '/assets/togo_catalog/tg-01.jpg'}
                alt={item.name}
                style={{ width: 56, height: 46, objectFit: 'contain', borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0' }}
                onError={(e) => {
                  e.currentTarget.src = '/assets/togo_catalog/tg-01.jpg';
                }}
              />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 2 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: '#F3E8FF', color: '#5B21B6' }}>
                    {mkt?.icon} {mkt?.shortLabel || item.marketplaceSlug}
                  </span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: '#64748B' }}>
                    {item.countryCode} · {item.city}
                  </span>
                  <span style={{ fontSize: 10.5, fontWeight: 800, color: item.active === false ? '#DC2626' : '#059669' }}>
                    {item.active === false ? '● Masqué' : '● Publié Admin'}
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{item.name}</div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#EA580C' }}>
                  {item.priceOnQuote || !item.price ? 'Sur devis / LOI' : `${Number(item.price).toLocaleString('fr-FR')} FCFA (${item.unitLabel})`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleToggle(item)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#fff',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {item.active === false ? '👁 Activer' : '🙈 Masquer'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...item })}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 8,
                    border: '1px solid #C4B5FD',
                    background: '#F5F3FF',
                    color: '#5B21B6',
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  ✏️ Modifier
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 8,
                    border: '1px solid #FECACA',
                    background: '#FEF2F2',
                    color: '#DC2626',
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  🗑 Supprimer
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
