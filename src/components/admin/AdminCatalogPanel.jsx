import React, { useState, useMemo } from 'react';
import {
  DIVISIONS_15,
  OFFICIAL_SECTORS,
  COMPLEMENTARY_AXES,
  matchesProduct,
  uniqueValues,
} from '../../utils/discoveryCore.js';
import { buildImageUsageMap, classifyProductImage } from '../../utils/imageAudit.js';
import { auditProductPrice, formatProductPrice } from '../../utils/pricingEngine.ts';

export default function AdminCatalogPanel({
  sec,
  products = [],
  setProducts,
  taxonomy,
  onEditProduct,
  onZoomImage,
}) {
  const [query, setQuery] = useState('');
  const [fDiv, setFDiv] = useState('');
  const [fSec, setFSec] = useState('');
  const [fCountry, setFCountry] = useState('');
  const [fCondition, setFCondition] = useState('');
  const [fSaleMode, setFSaleMode] = useState('');
  const [onlyUnclassified, setOnlyUnclassified] = useState(false);
  const [onlyGenericImg, setOnlyGenericImg] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [priceFilter, setPriceFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  const [newProd, setNewProd] = useState({
    name: '',
    price: '',
    brand: '',
    division: DIVISIONS_15[0].label,
    sector: OFFICIAL_SECTORS[0],
    cat: '',
    subcat: '',
    country: 'TG',
    condition: 'Neuf',
    saleMode: 'Achat',
    availabilityType: 'Disponible localement',
    moq: '1 unité',
    leadTime: '24-48h',
    desc: '',
    imageUrl: '',
  });

  const [calc, setCalc] = useState({
    fob: 1500000,
    freight: 250000,
    insurancePct: 1.5,
    dutyPct: 20,
    vatPct: 18,
    marginPct: 15,
  });

  const imgUsageMap = useMemo(() => buildImageUsageMap(products), [products]);

  const priceAnomalyCount = useMemo(
    () => products.filter((p) => auditProductPrice(p).hasAnomaly).length,
    [products]
  );
  const quoteCount = useMemo(
    () => products.filter((p) => auditProductPrice(p).isQuote).length,
    [products]
  );
  const genericImgCount = useMemo(
    () => products.filter((p) => classifyProductImage(p, imgUsageMap).isGeneric).length,
    [products, imgUsageMap]
  );

  const sectorsInCatalog = useMemo(
    () => uniqueValues([...OFFICIAL_SECTORS, ...products.map((p) => p.sector)]),
    [products]
  );

  const countriesInCatalog = useMemo(
    () => uniqueValues(products.map((p) => p.country)).sort(),
    [products]
  );

  const unclassifiedCount = useMemo(
    () =>
      products.filter(
        (p) => !p.sector || p.sector === 'À classifier' || !p.cat || p.cat === 'À classifier'
      ).length,
    [products]
  );

  const filtered = useMemo(() => {
    const res = products.filter((p) => {
      if (onlyUnclassified) {
        const isUnc = !p.sector || p.sector === 'À classifier' || !p.cat || p.cat === 'À classifier';
        if (!isUnc) return false;
      }
      if (onlyGenericImg && !classifyProductImage(p, imgUsageMap).isGeneric) return false;
      if (fDiv && p.division !== fDiv) return false;
      if (fSec && p.sector !== fSec) return false;
      if (fCountry && p.country !== fCountry) return false;
      if (fCondition && (p.condition || 'Neuf') !== fCondition) return false;
      if (fSaleMode && (p.saleMode || 'Achat') !== fSaleMode) return false;
      return matchesProduct(p, query);
    });
    return [...res].sort((a, b) => {
      if (sortBy === 'price_asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortBy === 'price_desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sortBy === 'code') return String(a.taxCode || '').localeCompare(String(b.taxCode || ''));
      return String(a.name || '').localeCompare(String(b.name || ''), 'fr');
    });
  }, [products, fDiv, fSec, fCountry, fCondition, fSaleMode, onlyUnclassified, onlyGenericImg, imgUsageMap, query, sortBy]);

  const exportCsv = () => {
    const cols = [
      'id', 'taxCode', 'name', 'price', 'currency', 'division', 'sector', 'cat', 'subcat',
      'brand', 'condition', 'saleMode', 'country', 'origin', 'availabilityType', 'imageUrl', 'imageStatus',
    ];
    const rows = [
      cols.join(';'),
      ...filtered.map((p) => cols.map((k) => `"${String(p[k] ?? '').replace(/"/g, '""')}"`).join(';')),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `equipmall_catalogue_15div_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (sec === 'taxonomy') {
    const divs = taxonomy?.divisions || [];
    const totalSecs = divs.reduce((n, d) => n + (d.sectors?.length || 0), 0);
    const totalCats = divs.reduce(
      (n, d) => n + (d.sectors || []).reduce((m, s) => m + (s.categories?.length || 0), 0),
      0
    );
    const totalSubs = divs.reduce(
      (n, d) =>
        n +
        (d.sectors || []).reduce(
          (m, s) => m + (s.categories || []).reduce((k, c) => k + (c.subcategories?.length || 0), 0),
          0
        ),
      0
    );

    return (
      <div className="eqm-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>🗂 Référentiel Officiel EQUIPMALL — 15 Divisions (UNSPSC / GS1 GPC)</h3>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
              {divs.length || 15} Divisions · {totalSecs || 90} Secteurs · {totalCats} Catégories · {totalSubs} Sous-catégories · Codification 8 chiffres (DD.SS.CC.SC).
            </p>
          </div>
          <span className="eqm-badge eqm-badge-indigo">taxonomy_15_divisions.json actif</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8, marginBottom: 16 }}>
          {DIVISIONS_15.map((d) => {
            const cnt = products.filter((p) => p.division === d.label).length;
            return (
              <div key={d.code} className="eqm-kpi" style={{ padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>{d.icon}</span>
                  <span className="eqm-badge eqm-badge-slate">DIV {d.code}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', marginTop: 6, lineHeight: 1.25 }}>
                  {d.short}
                </div>
                <div style={{ fontSize: 18, fontWeight: 900, color: cnt ? '#4f46e5' : '#94a3b8', marginTop: 4 }}>
                  {cnt} <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>offres</span>
                </div>
              </div>
            );
          })}
        </div>

        {divs.map((d) => {
          const divCount = products.filter((p) => p.division === d.label).length;
          return (
            <details key={d.code} style={{ borderBottom: '1px solid #e2e8f0', padding: '10px 0' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 13, color: '#0f172a' }}>
                <span className="eqm-badge eqm-badge-indigo" style={{ marginRight: 6 }}>{d.code}</span>
                {d.icon} {d.label}{' '}
                <span className="eqm-badge eqm-badge-slate" style={{ marginLeft: 6 }}>
                  {d.sectors?.length || 0} secteurs · {divCount} offres
                </span>
              </summary>
              <div style={{ paddingLeft: 16, marginTop: 8 }}>
                {(d.sectors || []).map((s) => {
                  const secCount = products.filter((p) => p.sector === s.label).length;
                  return (
                    <details key={s.code} style={{ marginBottom: 6, padding: '4px 8px', background: '#f8fafc', borderRadius: 8 }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 12, color: '#1e293b' }}>
                        <b>{s.code}</b> — {s.label}{' '}
                        <span style={{ color: '#4f46e5', fontWeight: 800 }}>({secCount})</span>
                      </summary>
                      <div style={{ paddingLeft: 14, marginTop: 6 }}>
                        {(s.categories || []).map((c) => (
                          <div key={c.code} style={{ marginBottom: 6, fontSize: 12 }}>
                            <div style={{ fontWeight: 800, color: '#0f172a' }}>
                              {c.code} · {c.name}
                            </div>
                            <div style={{ color: '#64748b', paddingLeft: 12, marginTop: 2, lineHeight: 1.5 }}>
                              {(c.subcategories || [])
                                .map((sc) => (typeof sc === 'string' ? sc : `${sc.code} ${sc.name}`))
                                .join(' · ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    );
  }

  if (sec === 'pricing') {
    const cif = calc.fob + calc.freight + (calc.fob * calc.insurancePct) / 100;
    const duty = (cif * calc.dutyPct) / 100;
    const vat = ((cif + duty) * calc.vatPct) / 100;
    const landed = Math.round(cif + duty + vat);
    const sellPrice = Math.round(landed * (1 + calc.marginPct / 100));
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 6px' }}>🧮 Simulateur Coût Rendu Import & Marges (Zone UEMOA)</h3>
        <p style={{ margin: '0 0 14px', fontSize: 12, color: '#64748b' }}>
          Estimation complète du coût rendu Lomé / Bamako (CAF + Droits de douane + TVA + Marge EQUIPMALL).
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          {[
            ['fob', 'Valeur FOB (FCFA)'],
            ['freight', 'Fret & Transit (FCFA)'],
            ['insurancePct', 'Assurance (%)'],
            ['dutyPct', 'Droits & Taxes UEMOA (%)'],
            ['vatPct', 'TVA (%)'],
            ['marginPct', 'Marge commerciale (%)'],
          ].map(([k, lb]) => (
            <div key={k}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>{lb}</label>
              <input
                type="number"
                step="0.5"
                className="eqm-inp"
                value={calc[k]}
                onChange={(e) => setCalc({ ...calc, [k]: Number(e.target.value) || 0 })}
              />
            </div>
          ))}
        </div>
        <div className="eqm-kpi-grid" style={{ marginTop: 16 }}>
          {[
            ['Valeur CAF', `${Math.round(cif).toLocaleString()} FCFA`, '#334155'],
            ['Douane + TVA', `${Math.round(duty + vat).toLocaleString()} FCFA`, '#b45309'],
            ['Coût rendu net', `${landed.toLocaleString()} FCFA`, '#0f172a'],
            ['Prix de vente conseillé', `${sellPrice.toLocaleString()} FCFA`, '#4f46e5'],
          ].map(([k, v, col]) => (
            <div key={k} className="eqm-kpi">
              <div style={{ fontSize: 11, color: '#64748b' }}>{k}</div>
              <div style={{ fontSize: 17, fontWeight: 900, color: col, marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sec !== 'products') return null;

  const localCount = products.filter((p) =>
    String(p.availabilityType || '').toLowerCase().includes('local')
  ).length;

  return (
    <div className="eqm-card">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0 }}>📦 Gestion complète du Catalogue ({filtered.length} / {products.length})</h3>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
            Local : <b>{localCount}</b> · Import : <b>{products.length - localCount}</b> ·{' '}
            <span style={{ color: genericImgCount ? '#b45309' : '#047857', fontWeight: 700 }}>
              Images génériques : {genericImgCount}
            </span>{' '}
            ·{' '}
            <span style={{ color: unclassifiedCount ? '#b45309' : '#047857', fontWeight: 700 }}>
              À classifier : {unclassifiedCount}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            className={`eqm-btn ${onlyGenericImg ? 'eqm-btn-primary' : ''}`}
            onClick={() => setOnlyGenericImg(!onlyGenericImg)}
          >
            🖼️ Images génériques ({genericImgCount})
          </button>
          {unclassifiedCount > 0 && (
            <button
              type="button"
              className={`eqm-btn ${onlyUnclassified ? 'eqm-btn-primary' : ''}`}
              onClick={() => setOnlyUnclassified(!onlyUnclassified)}
            >
              🏷 À classifier ({unclassifiedCount})
            </button>
          )}
          <button type="button" className="eqm-btn eqm-btn-primary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? '✕ Fermer' : '+ Nouveau produit'}
          </button>
          <button type="button" className="eqm-btn" onClick={exportCsv}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newProd.name.trim()) return;
            const created = {
              ...newProd,
              id: 'eqm-' + Date.now(),
              price: Number(newProd.price) || 0,
              priceLabel: newProd.price ? `${Number(newProd.price).toLocaleString()} FCFA` : 'Sur devis',
              currency: 'XOF',
              channel: 'equipmall',
              isMarketplace: false,
              seller: 'EQUIPMALL',
              imageStatus: newProd.imageUrl ? 'verified_real' : 'pending',
            };
            setProducts([created, ...products]);
            setNewProd({ ...newProd, name: '', price: '', brand: '', cat: '', subcat: '', desc: '', imageUrl: '' });
            setShowCreate(false);
          }}
          style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 14, marginBottom: 14 }}
        >
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 10, color: '#1e1b4b' }}>
            Nouvelle offre catalogue EQUIPMALL (15 Divisions)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
            <input required className="eqm-inp" placeholder="Nom du produit *" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} />
            <input type="number" className="eqm-inp" placeholder="Prix FCFA (vide = Sur devis)" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} />
            <input className="eqm-inp" placeholder="Marque / Fabricant" value={newProd.brand} onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })} />
            <select className="eqm-inp" value={newProd.division} onChange={(e) => setNewProd({ ...newProd, division: e.target.value })}>
              {DIVISIONS_15.map((d) => <option key={d.code} value={d.label}>[{d.code}] {d.short}</option>)}
            </select>
            <select className="eqm-inp" value={newProd.sector} onChange={(e) => setNewProd({ ...newProd, sector: e.target.value })}>
              {sectorsInCatalog.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input className="eqm-inp" placeholder="Catégorie" value={newProd.cat} onChange={(e) => setNewProd({ ...newProd, cat: e.target.value })} />
            <input className="eqm-inp" placeholder="Sous-catégorie" value={newProd.subcat} onChange={(e) => setNewProd({ ...newProd, subcat: e.target.value })} />
            <select className="eqm-inp" value={newProd.condition} onChange={(e) => setNewProd({ ...newProd, condition: e.target.value })}>
              {COMPLEMENTARY_AXES.conditions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="eqm-inp" value={newProd.saleMode} onChange={(e) => setNewProd({ ...newProd, saleMode: e.target.value })}>
              {COMPLEMENTARY_AXES.saleModes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input className="eqm-inp" placeholder="URL vraie photo produit" value={newProd.imageUrl} onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })} />
          </div>
          <textarea rows={2} className="eqm-inp" style={{ marginTop: 8 }} placeholder="Description complète, fiche technique..." value={newProd.desc} onChange={(e) => setNewProd({ ...newProd, desc: e.target.value })} />
          <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 10, width: '100%' }}>
            Enregistrer le produit
          </button>
        </form>
      )}

      {/* Filtres multi-axes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8, marginBottom: 14 }}>
        <input className="eqm-inp" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="🔍 Nom, code 04.02, marque..." />
        <select className="eqm-inp" value={fDiv} onChange={(e) => setFDiv(e.target.value)}>
          <option value="">Toutes divisions (15)</option>
          {DIVISIONS_15.map((d) => <option key={d.code} value={d.label}>[{d.code}] {d.short}</option>)}
        </select>
        <select className="eqm-inp" value={fSec} onChange={(e) => setFSec(e.target.value)}>
          <option value="">Tous secteurs</option>
          {sectorsInCatalog.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="eqm-inp" value={fCondition} onChange={(e) => setFCondition(e.target.value)}>
          <option value="">Tous états</option>
          {COMPLEMENTARY_AXES.conditions.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="eqm-inp" value={fSaleMode} onChange={(e) => setFSaleMode(e.target.value)}>
          <option value="">Tous modes</option>
          {COMPLEMENTARY_AXES.saleModes.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="eqm-inp" value={fCountry} onChange={(e) => setFCountry(e.target.value)}>
          <option value="">Tous pays</option>
          {countriesInCatalog.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="eqm-inp" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Tri : Nom A→Z</option>
          <option value="code">Tri : Code DD.SS.CC.SC</option>
          <option value="price_asc">Tri : Prix croissant</option>
          <option value="price_desc">Tri : Prix décroissant</option>
        </select>
        <select className="eqm-inp" style={{ width: 'auto' }} value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
          <option value="all">Tous les tarifs</option>
          <option value="anomaly">⚠️ Anomalies prix ({priceAnomalyCount})</option>
          <option value="quote">📋 Sur devis ({quoteCount})</option>
          <option value="priced">💰 Prix fixe</option>
        </select>
      </div>

      {/* Liste produits avec statut image réelle vs générique */}
      {filtered.slice(0, 45).map((p) => {
        const imgSrc = p.imageUrl || p.img || '';
        const imgAudit = classifyProductImage(p, imgUsageMap);
        const priceAudit = auditProductPrice(p);
        return (
          <div
            key={p.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'flex-start',
              padding: '12px 0',
              borderBottom: '1px solid #f1f5f9',
            }}
          >
            <div
              className="eqm-thumb"
              onClick={() => imgSrc && onZoomImage?.(imgSrc, p.name, `${p.taxCode || ''} · ${imgAudit.reason}`)}
              style={{
                width: 68,
                height: 68,
                border: imgAudit.isGeneric ? '2px solid #f59e0b' : '1px solid #e2e8f0',
              }}
              title="Cliquer pour zoomer"
            >
              {imgSrc ? (
                <img src={imgSrc} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#fff' }} />
              ) : (
                <span style={{ fontSize: 11, color: '#94a3b8' }}>Vide</span>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 210 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {p.taxCode && <span className="eqm-badge eqm-badge-indigo">{p.taxCode}</span>}
                <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{p.name}</span>
              </div>
              <div style={{ fontSize: 12, color: '#4f46e5', fontWeight: 800, marginTop: 2 }}>
                {formatProductPrice(p, { lang: 'fr', currency: 'XOF' }).formatted}
                {p.brand ? ` · ${p.brand}` : ''}
              </div>
              <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
                📂 <b>{p.division || '—'}</b> › {p.sector || 'À classifier'} › {p.cat || 'À classifier'}
                {p.subcat ? ` › ${p.subcat}` : ''}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 5 }}>
                <span className={`eqm-badge ${imgAudit.isGeneric ? 'eqm-badge-amber' : 'eqm-badge-emerald'}`}>
                  {imgAudit.isGeneric ? `⚠️ ${imgAudit.reason}` : '✅ Photo réelle'}
                </span>
                <span className="eqm-badge eqm-badge-slate">🌍 {p.country || 'TG'}</span>
                <span className="eqm-badge eqm-badge-slate">{p.condition || 'Neuf'} · {p.saleMode || 'Achat'}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              <button
                type="button"
                className="eqm-btn"
                onClick={() =>
                  onEditProduct(p, [
                    ['name', 'Nom du produit'],
                    ['price', 'Prix (FCFA)', null, 'number'],
                    ['brand', 'Marque / Fabricant'],
                    ['condition', 'État du produit', COMPLEMENTARY_AXES.conditions],
                    ['saleMode', 'Mode de vente', COMPLEMENTARY_AXES.saleModes],
                    ['availabilityType', 'Disponibilité', COMPLEMENTARY_AXES.availability],
                    ['country', 'Pays de stock'],
                    ['origin', 'Origine / Fabrication'],
                    ['usageTags', 'Secteurs compatibles (séparés par virgule)'],
                    ['moq', 'MOQ (Quantité min.)'],
                    ['leadTime', 'Délai de livraison'],
                    ['desc', 'Description complète & spécifications techniques', null, 'textarea'],
                  ])
                }
              >
                {imgAudit.isGeneric ? '🖼️ Remplacer photo / Éditer' : '👁 Inspecter / Éditer'}
              </button>
              <button
                type="button"
                className="eqm-btn eqm-btn-danger"
                onClick={() => setProducts(products.filter((x) => x.id !== p.id))}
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
