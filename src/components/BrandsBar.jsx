import React, { useEffect, useState, useMemo } from 'react';
import { tr } from '../utils/uiTr.js';
import { DIVISIONS_15, COMPLEMENTARY_AXES, uniqueValues, norm } from '../utils/discoveryCore.js';

// Liste blanche élargie de fabricants / marques industrielles et grand public officiels
const OFFICIAL_BRAND_WHITELIST = new Set([
  'bosch', 'makita', 'dewalt', 'stanley', 'milwaukee', 'hilti', 'metabo', 'ingco', 'total', 'karcher',
  'caterpillar', 'cat', 'komatsu', 'jcb', 'volvo', 'perkins', 'cummins', 'honda', 'yamaha', 'toyota',
  'samsung', 'lg', 'sony', 'hisense', 'tcl', 'sharp', 'panasonic', 'philips', 'whirlpool', 'beko',
  'midea', 'haier', 'electrolux', 'siemens', 'schneider', 'schneider electric', 'legrand', 'abb',
  'dell', 'hp', 'lenovo', 'asus', 'acer', 'apple', 'epson', 'canon', 'brother', 'cisco', 'mikrotik',
  'hikvision', 'dahua', 'ubiquiti', 'tp-link', 'huawei', 'xiaomi', 'infinix', 'tecno', 'itel',
  'victron', 'victron energy', 'jinko', 'longi', 'trina', 'canadian solar', 'sma', 'growatt', 'deye',
  'roch', 'nasco', 'binatone', 'bruhm', 'saro', 'ge', 'mindray', 'omron', 'drager', 'stihl', 'husqvarna',
  'michelin', 'bridgestone', 'pirelli', 'totalenergies', 'castrol', 'shell', 'mobil', 'lafarge', 'holcim',
]);

const NON_BRAND_BLACKLIST = /fedapay|tmoney|flooz|moov|mtn|orange|wave|visa|mastercard|paypal|stripe|ecobank|orabank|boa|uba|coris|uemoa|cedeao|boad|bceao|chambre|ministere|adtpme|faiej|horizonxpert|equipmall|partner|inst|pay|placeholder|default|generic|favicon|logo-light/i;

const resolveBrandImg = (x) => {
  if (!x) return '';
  if (typeof x === 'string') return x;
  return x.img || x.logo || x.src || x.url || x.image || x.imageUrl || x.file || '';
};

const resolveBrandName = (x) => {
  if (!x) return '';
  if (typeof x === 'string') return x.split('/').pop().replace(/\.[a-z]+$/i, '');
  return x.name || x.label || x.title || x.brand || '';
};

const isOfficialBrand = (entry) => {
  const src = resolveBrandImg(entry);
  const name = resolveBrandName(entry);
  if (!src || !name) return false;
  if (NON_BRAND_BLACKLIST.test(src) || NON_BRAND_BLACKLIST.test(name)) return false;
  if (src.startsWith('data:image/svg')) return false;
  const n = norm(name);
  if (OFFICIAL_BRAND_WHITELIST.has(n)) return true;
  for (const b of OFFICIAL_BRAND_WHITELIST) {
    if (n.includes(b) || b.includes(n)) return true;
  }
  return false;
};

export default function BrandsBar({ items = [], filter = {}, onFilter, lang }) {
  const [brands, setBrands] = useState([]);
  const [brokenIdx, setBrokenIdx] = useState({});

  useEffect(() => {
    fetch('/data/showcase_media.json')
      .then((r) => r.json())
      .then((d) => {
        // Uniquement les marques officielles (jamais les partenaires / institutions / icônes génériques)
        const rawBrands = Array.isArray(d?.brands) ? d.brands : [];
        const seen = new Set();
        const verified = [];
        for (const entry of rawBrands) {
          if (!isOfficialBrand(entry)) continue;
          const key = norm(resolveBrandName(entry));
          if (!key || seen.has(key)) continue;
          seen.add(key);
          verified.push(entry);
        }
        setBrands(verified);
      })
      .catch(() => {});
  }, []);

  const fDiv = useMemo(
    () => items.filter((x) => !filter.div || x.division === filter.div),
    [items, filter.div]
  );

  const sectors = useMemo(
    () => uniqueValues(fDiv.map((x) => x.sector)).sort((a, b) => a.localeCompare(b, 'fr')),
    [fDiv]
  );

  const fSec = useMemo(
    () => fDiv.filter((x) => !filter.sec || x.sector === filter.sec),
    [fDiv, filter.sec]
  );

  const categories = useMemo(
    () => uniqueValues(fSec.map((x) => x.cat)).sort((a, b) => a.localeCompare(b, 'fr')),
    [fSec]
  );

  const fCat = useMemo(
    () => fSec.filter((x) => !filter.cat || x.cat === filter.cat),
    [fSec, filter.cat]
  );

  const subcategories = useMemo(
    () => uniqueValues(fCat.map((x) => x.subcat)).sort((a, b) => a.localeCompare(b, 'fr')),
    [fCat]
  );

  const countries = useMemo(
    () => uniqueValues(items.map((x) => x.country)).slice(0, 12),
    [items]
  );

  const hasFilter = Boolean(
    filter.div ||
      filter.sec ||
      filter.cat ||
      filter.sub ||
      filter.stock ||
      filter.country ||
      filter.brand ||
      filter.condition ||
      filter.saleMode
  );

  const pill = (active, accent = '#0f172a') => ({
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    border: active ? `1px solid ${accent}` : '1px solid #cbd5e1',
    background: active ? accent : '#fff',
    color: active ? '#fff' : '#1e293b',
  });

  const visibleBrands = brands.filter((_, i) => !brokenIdx[i]);

  return (
    <section
      style={{
        background: '#fff',
        margin: '10px 12px',
        padding: 14,
        borderRadius: 16,
        border: '1px solid #e2e8f0',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, color: '#4F46E5', letterSpacing: 0.5, textTransform: 'uppercase' }}>
        RÉFÉRENTIEL COMMERCIAL & INDUSTRIEL · 15 DIVISIONS
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, margin: '4px 0 8px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>
            {tr(lang, 'Explorer par Division & Secteur')}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
            Nomenclature hiérarchique 4 niveaux (Division › Secteur › Catégorie › Sous-catégorie) — local et import.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, background: '#f1f5f9', color: '#0f172a', padding: '5px 10px', borderRadius: 999 }}>
            🟢 {items.length} offres · {filter.country || 'Tous les pays'}
          </span>
          {hasFilter && (
            <button
              type="button"
              onClick={() => onFilter({})}
              style={{ fontSize: 11, fontWeight: 700, background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '5px 10px', borderRadius: 999, cursor: 'pointer' }}
            >
              ✕ Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Bandeau Marques Officielles vérifiées uniquement */}
      {visibleBrands.length > 0 && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: '#64748b', letterSpacing: 0.6, marginBottom: 6 }}>
            MARQUES OFFICIELLES VÉRIFIÉES
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            {brands.map((x, i) => {
              if (brokenIdx[i]) return null;
              const src = resolveBrandImg(x);
              const name = resolveBrandName(x);
              const isSelected = filter.brand && norm(filter.brand) === norm(name);
              return (
                <button
                  key={name + i}
                  type="button"
                  title={`Filtrer par ${name}`}
                  onClick={() => onFilter({ ...filter, brand: isSelected ? '' : name })}
                  style={{
                    minWidth: 94,
                    height: 44,
                    border: isSelected ? '2px solid #4F46E5' : '1px solid #e2e8f0',
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px 10px',
                    background: isSelected ? '#eef2ff' : '#fff',
                    flexShrink: 0,
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={src}
                    alt={name}
                    onError={() => setBrokenIdx((prev) => ({ ...prev, [i]: true }))}
                    style={{ maxHeight: 26, maxWidth: 78, objectFit: 'contain' }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Niveau 1 — Les 15 Divisions Officielles */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '4px 0 10px' }}>
        {DIVISIONS_15.map((d) => {
          const active = filter.div === d.label;
          const divItems = items.filter((x) => x.division === d.label);
          const secCount = uniqueValues(divItems.map((x) => x.sector)).length;
          return (
            <div
              key={d.code}
              onClick={() => onFilter(active ? {} : { div: d.label })}
              style={{
                minWidth: 168,
                maxWidth: 195,
                flexShrink: 0,
                padding: 11,
                borderRadius: 14,
                border: active ? '2px solid #4F46E5' : '1px solid #e2e8f0',
                background: active ? '#eef2ff' : '#fff',
                opacity: divItems.length ? 1 : 0.72,
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    background: active ? '#4F46E5' : '#f1f5f9',
                    color: active ? '#fff' : '#0f172a',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 15,
                  }}
                >
                  {d.icon}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: active ? '#4F46E5' : '#f1f5f9',
                    color: active ? '#fff' : '#475569',
                  }}
                >
                  DIV {d.code}
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', marginTop: 7, lineHeight: 1.25 }}>
                {d.short}
              </div>
              <div style={{ fontSize: 11, color: '#4F46E5', fontWeight: 700, marginTop: 3 }}>
                {secCount} sec. · {divItems.length} offres
              </div>
            </div>
          );
        })}
      </div>

      {/* Niveaux 2, 3, 4 + Axes complémentaires */}
      <div style={{ background: '#f8fafc', padding: 10, borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 800, color: '#64748b', marginBottom: 6, textTransform: 'uppercase' }}>
          <span>SECTEURS · {filter.div || 'TOUTES LES 15 DIVISIONS'}</span>
          <span>{sectors.length} SECTEURS ACTIFS</span>
        </div>

        {/* Niveau 2 — Secteurs */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
          <button type="button" style={pill(!filter.sec)} onClick={() => onFilter({ ...filter, sec: '', cat: '', sub: '' })}>
            Tous ({fDiv.length})
          </button>
          {sectors.map((s) => {
            const cnt = fDiv.filter((x) => x.sector === s).length;
            return (
              <button
                key={s}
                type="button"
                style={pill(filter.sec === s)}
                onClick={() => onFilter({ ...filter, sec: filter.sec === s ? '' : s, cat: '', sub: '' })}
              >
                {s} ({cnt})
              </button>
            );
          })}
        </div>

        {/* Niveau 3 — Catégories */}
        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
            <button type="button" style={pill(!filter.cat, '#334155')} onClick={() => onFilter({ ...filter, cat: '', sub: '' })}>
              Toutes catégories
            </button>
            {categories.map((c) => {
              const cnt = fSec.filter((x) => x.cat === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  style={pill(filter.cat === c, '#334155')}
                  onClick={() => onFilter({ ...filter, cat: filter.cat === c ? '' : c, sub: '' })}
                >
                  {c} ({cnt})
                </button>
              );
            })}
          </div>
        )}

        {/* Niveau 4 — Sous-catégories */}
        {subcategories.length > 0 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
            {subcategories.map((sb) => {
              const cnt = fCat.filter((x) => x.subcat === sb).length;
              return (
                <button
                  key={sb}
                  type="button"
                  style={pill(filter.sub === sb, '#4338ca')}
                  onClick={() => onFilter({ ...filter, sub: filter.sub === sb ? '' : sb })}
                >
                  {sb} ({cnt})
                </button>
              );
            })}
          </div>
        )}

        {/* Axes complémentaires : Disponibilité, État, Mode de vente, Pays */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingTop: 2 }}>
          {[
            ['', 'Tous les stocks'],
            ['local', '✅ Disponible localement'],
            ['import', '✈️ Sur commande / Import'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              style={pill((filter.stock || '') === k, '#4F46E5')}
              onClick={() => onFilter({ ...filter, stock: k })}
            >
              {label}
            </button>
          ))}

          {COMPLEMENTARY_AXES.conditions.map((cond) => (
            <button
              key={cond}
              type="button"
              style={pill(filter.condition === cond, '#0f766e')}
              onClick={() => onFilter({ ...filter, condition: filter.condition === cond ? '' : cond })}
            >
              {cond}
            </button>
          ))}

          {COMPLEMENTARY_AXES.saleModes.map((mode) => (
            <button
              key={mode}
              type="button"
              style={pill(filter.saleMode === mode, '#7c3aed')}
              onClick={() => onFilter({ ...filter, saleMode: filter.saleMode === mode ? '' : mode })}
            >
              {mode}
            </button>
          ))}

          {countries.map((c) => (
            <button
              key={c}
              type="button"
              style={pill(filter.country === c)}
              onClick={() => onFilter({ ...filter, country: filter.country === c ? '' : c })}
            >
              {c} ({items.filter((x) => x.country === c).length})
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
