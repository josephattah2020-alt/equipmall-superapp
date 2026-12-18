import React, { useState, useEffect, useMemo } from 'react';
import { DIVISIONS_15, resolveTaxCode } from '../utils/discoveryCore.js';

export default function AdminEditModal({
  item,
  title = 'Inspecteur & Édition complète',
  subtitle = '',
  fields = [],
  allowImage = true,
  taxonomy = null,
  enableTaxonomyCascade = false,
  onZoomImage,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState({});
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setForm(item ? { ...item } : {});
    setFullscreen(false);
  }, [item]);

  const taxDivisions = useMemo(() => taxonomy?.divisions || [], [taxonomy]);

  const selectedDivObj = useMemo(
    () =>
      taxDivisions.find((d) => d.label === form.division || d.code === form.divisionCode) || null,
    [taxDivisions, form.division, form.divisionCode]
  );

  const divSectors = useMemo(
    () => selectedDivObj?.sectors || taxonomy?.product_sectors || [],
    [selectedDivObj, taxonomy]
  );

  const selectedSectorObj = useMemo(
    () => divSectors.find((s) => s.label === form.sector || s.code === form.sectorCode) || null,
    [divSectors, form.sector, form.sectorCode]
  );

  const sectorCategories = useMemo(
    () => (selectedSectorObj?.categories || []).map((c) => c.name),
    [selectedSectorObj]
  );

  const selectedCatObj = useMemo(
    () => (selectedSectorObj?.categories || []).find((c) => c.name === form.cat) || null,
    [selectedSectorObj, form.cat]
  );

  const categorySubcats = useMemo(
    () =>
      (selectedCatObj?.subcategories || []).map((sc) =>
        typeof sc === 'string' ? sc : sc.name
      ),
    [selectedCatObj]
  );

  const liveTaxCode = useMemo(
    () =>
      resolveTaxCode(taxonomy, form.division, form.sector, form.cat, form.subcat) ||
      form.taxCode ||
      '',
    [taxonomy, form.division, form.sector, form.cat, form.subcat, form.taxCode]
  );

  if (!item) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setForm((prev) => ({ ...prev, img: reader.result, imageUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const previewImg = form.imageUrl || form.img || '';
  const previewTitle = form.name || form.title || form.brand || form.company || 'Élément sélectionné';
  const fullTextContent = form.desc || form.description || form.body || form.content || form.notes || '';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(11, 17, 32, 0.72)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: fullscreen ? 0 : 12,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: fullscreen ? 0 : 18,
          width: fullscreen ? '100vw' : '100%',
          maxWidth: fullscreen ? '100vw' : 780,
          height: fullscreen ? '100vh' : 'auto',
          maxHeight: fullscreen ? '100vh' : '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,.35)',
        }}
      >
        {/* En-tête fixe */}
        <div
          style={{
            padding: '14px 18px',
            background: '#0f172a',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
            {subtitle && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{subtitle}</div>}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="eqm-btn"
              onClick={() => setFullscreen(!fullscreen)}
              style={{ background: 'rgba(255,255,255,.12)', color: '#fff', border: 'none' }}
            >
              {fullscreen ? '🗗 Réduire' : '⛶ Plein écran'}
            </button>
            <button
              type="button"
              className="eqm-btn"
              onClick={onClose}
              style={{ background: '#dc2626', color: '#fff', border: 'none' }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Corps défilant */}
        <div style={{ padding: 18, overflowY: 'auto', flex: 1 }}>
          {/* Panneau d'analyse complète + Image zoomable */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: 14,
              marginBottom: 16,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              alignItems: 'flex-start',
            }}
          >
            {previewImg && (
              <div
                className="eqm-thumb"
                onClick={() => onZoomImage?.(previewImg, previewTitle, subtitle)}
                style={{ width: 130, height: 130 }}
                title="Cliquer pour zoomer l'image"
              >
                <img
                  src={previewImg}
                  alt={previewTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#fff' }}
                />
              </div>
            )}
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="eqm-badge eqm-badge-indigo">ANALYSE COMPLÈTE EN DIRECT</span>
                  {enableTaxonomyCascade && liveTaxCode && (
                    <span className="eqm-badge eqm-badge-emerald">CODE {liveTaxCode}</span>
                  )}
                </div>
                {previewImg && (
                  <button
                    type="button"
                    className="eqm-btn"
                    onClick={() => onZoomImage?.(previewImg, previewTitle, subtitle)}
                    style={{ padding: '4px 9px', fontSize: 11 }}
                  >
                    🔍 Zoomer l’image
                  </button>
                )}
              </div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', marginTop: 6 }}>
                {previewTitle}
              </div>
              {enableTaxonomyCascade && (
                <div style={{ fontSize: 12, color: '#4338ca', fontWeight: 700, marginTop: 4 }}>
                  📂 {form.division || 'Division ?'} › {form.sector || 'Secteur ?'} › {form.cat || 'Catégorie ?'}
                  {form.subcat ? ` › ${form.subcat}` : ''}
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {form.priceLabel && <span className="eqm-badge eqm-badge-emerald">💰 {form.priceLabel}</span>}
                {form.country && <span className="eqm-badge eqm-badge-slate">🌍 {form.country}</span>}
                {form.condition && <span className="eqm-badge eqm-badge-slate">🏷 {form.condition}</span>}
                {form.saleMode && <span className="eqm-badge eqm-badge-indigo">📄 {form.saleMode}</span>}
                {form.availabilityType && <span className="eqm-badge eqm-badge-amber">{form.availabilityType}</span>}
                {form.fmt && <span className="eqm-badge eqm-badge-slate">📐 {form.fmt}</span>}
                {form.channel && <span className="eqm-badge eqm-badge-slate">📡 {form.channel}</span>}
                {form.role && <span className="eqm-badge eqm-badge-indigo">🛡 {form.role}</span>}
              </div>
              {fullTextContent && (
                <div
                  style={{
                    marginTop: 8,
                    padding: 10,
                    background: '#fff',
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                    color: '#334155',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.5,
                  }}
                >
                  {fullTextContent}
                </div>
              )}
            </div>
          </div>

          <form
            id="eqm-edit-modal-form"
            onSubmit={(e) => {
              e.preventDefault();
              const finalPayload = {
                ...form,
                taxCode: liveTaxCode || form.taxCode || '',
                divisionCode: selectedDivObj?.code || form.divisionCode || '',
                sectorCode: selectedSectorObj?.code || form.sectorCode || '',
                usageTags:
                  typeof form.usageTags === 'string'
                    ? form.usageTags.split(',').map((t) => t.trim()).filter(Boolean)
                    : form.usageTags,
              };
              onSave(finalPayload);
              onClose();
            }}
          >
            {/* Cascade officielle 4 niveaux — Référentiel 15 Divisions / 90 Secteurs */}
            {enableTaxonomyCascade && (
              <div
                style={{
                  background: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  borderRadius: 14,
                  padding: 14,
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ fontSize: 12, fontWeight: 900, color: '#312e81' }}>
                    🗂 Référentiel officiel 4 niveaux (Division › Secteur › Catégorie › Sous-catégorie)
                  </div>
                  {liveTaxCode && (
                    <span style={{ fontSize: 11, fontWeight: 800, background: '#312e81', color: '#fff', padding: '3px 8px', borderRadius: 6 }}>
                      Codification : {liveTaxCode}
                    </span>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>
                      1. Division officielle (15)
                    </label>
                    <select
                      className="eqm-inp"
                      value={form.division || ''}
                      onChange={(e) => {
                        const dObj = taxDivisions.find((d) => d.label === e.target.value);
                        setForm({
                          ...form,
                          division: e.target.value,
                          divisionCode: dObj?.code || '',
                          sector: '',
                          sectorCode: '',
                          cat: '',
                          subcat: '',
                        });
                      }}
                    >
                      <option value="">— Choisir une division (01..15) —</option>
                      {(taxDivisions.length ? taxDivisions : DIVISIONS_15).map((d) => (
                        <option key={d.code} value={d.label}>
                          [{d.code}] {d.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>
                      2. Secteur ({divSectors.length})
                    </label>
                    <select
                      className="eqm-inp"
                      value={form.sector || ''}
                      onChange={(e) => {
                        const sObj = divSectors.find((s) => s.label === e.target.value);
                        setForm({
                          ...form,
                          sector: e.target.value,
                          sectorCode: sObj?.code || '',
                          cat: '',
                          subcat: '',
                        });
                      }}
                    >
                      <option value="">— Choisir un secteur —</option>
                      {divSectors.map((s) => (
                        <option key={s.code} value={s.label}>
                          [{s.code}] {s.label}
                        </option>
                      ))}
                      {form.sector && !divSectors.some((s) => s.label === form.sector) && (
                        <option value={form.sector}>{form.sector} (actuel)</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>
                      3. Catégorie {sectorCategories.length ? `(${sectorCategories.length})` : ''}
                    </label>
                    <input
                      list="eqm-cat-options"
                      className="eqm-inp"
                      placeholder="Sélectionner ou saisir une catégorie"
                      value={form.cat || ''}
                      onChange={(e) => setForm({ ...form, cat: e.target.value, subcat: '' })}
                    />
                    <datalist id="eqm-cat-options">
                      {sectorCategories.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#1e1b4b', marginBottom: 4 }}>
                      4. Sous-catégorie {categorySubcats.length ? `(${categorySubcats.length})` : ''}
                    </label>
                    <input
                      list="eqm-subcat-options"
                      className="eqm-inp"
                      placeholder="Sélectionner ou saisir une sous-catégorie"
                      value={form.subcat || ''}
                      onChange={(e) => setForm({ ...form, subcat: e.target.value })}
                    />
                    <datalist id="eqm-subcat-options">
                      {categorySubcats.map((sb) => (
                        <option key={sb} value={sb} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>
            )}

            {/* Autres champs pré-remplis */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {fields.map((cfg) => {
                const [key, label, opts, type] = Array.isArray(cfg)
                  ? cfg
                  : [cfg.key, cfg.label, cfg.options, cfg.type];
                const isFull =
                  type === 'textarea' ||
                  ['desc', 'description', 'body', 'content', 'notes'].includes(key);
                const rawVal = Array.isArray(form[key]) ? form[key].join(', ') : (form[key] ?? '');
                return (
                  <div key={key} style={{ gridColumn: isFull ? '1 / -1' : 'auto' }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                      {label}
                    </label>
                    {Array.isArray(opts) ? (
                      <select
                        className="eqm-inp"
                        value={rawVal}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      >
                        <option value="">— Sélectionner —</option>
                        {opts.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    ) : isFull ? (
                      <textarea
                        rows={4}
                        className="eqm-inp"
                        value={rawVal}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      />
                    ) : (
                      <input
                        className="eqm-inp"
                        type={type || (key === 'price' ? 'number' : 'text')}
                        value={rawVal}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {allowImage && (
              <div style={{ marginTop: 12, padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px dashed #cbd5e1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                  📷 Remplacer le visuel (fichier local ou URL directe)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
                  <input type="file" accept="image/*" onChange={handleImageUpload} />
                  <input
                    className="eqm-inp"
                    placeholder="Ou coller une URL d'image (https://...)"
                    value={form.imageUrl || form.img || ''}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value, img: e.target.value })}
                  />
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Barre d'actions fixe */}
        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}
        >
          <button type="button" className="eqm-btn" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" form="eqm-edit-modal-form" className="eqm-btn eqm-btn-primary">
            ✓ Enregistrer les modifications
          </button>
        </div>
      </div>
    </div>
  );
}
