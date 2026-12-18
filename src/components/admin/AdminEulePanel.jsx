import React, { useEffect, useState } from 'react';
import {
  loadTranslationMemory,
  upsertTranslationEntry,
  loadGlossary,
  saveGlossary,
  loadProviderConfig,
  saveProviderConfig,
} from '../../eule/translationProvider.js';
import { invalidateEuleCache, setEuleLanguage } from '../../eule/euleEngine.js';

export default function AdminEulePanel({ sec, addLog }) {
  const [tab, setTab] = useState('registry');
  const [registry, setRegistry] = useState([]);
  const [regionFilter, setRegionFilter] = useState('');
  const [tm, setTm] = useState(() => loadTranslationMemory());
  const [glossary, setGlossary] = useState(() => loadGlossary());
  const [provider, setProvider] = useState(() => loadProviderConfig());

  const [newTm, setNewTm] = useState({
    entity_type: 'product',
    entity_id: '',
    field_name: 'name',
    locale: 'en',
    source_text: '',
    translated_value: '',
    translation_status: 'approved',
  });

  const [newTerm, setNewTerm] = useState({
    source: '',
    en: '',
    es: '',
    pt: '',
    ar: '',
    domain: 'Industriel',
  });

  useEffect(() => {
    fetch('/data/eule_language_registry.json')
      .then((r) => (r.ok ? r.json() : { languages: [] }))
      .then((d) => setRegistry(d.languages || []))
      .catch(() => {});
  }, []);

  if (sec !== 'eule') return null;

  const completeCount = registry.filter((l) => l.coverage_status === 'complete').length;
  const rtlCount = registry.filter((l) => l.dir === 'rtl').length;
  const visibleLangs = registry.filter((l) => !regionFilter || l.region === regionFilter);

  return (
    <div className="eqm-card">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0 }}>🌍 EQUIPMALL Universal Language Engine (EULE)</h3>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
            Standard BCP 47 · Unicode CLDR/ICU · Architecture extensible 150+ langues · Indépendante de Google Translate.
          </p>
        </div>
        <span className="eqm-badge eqm-badge-indigo">
          {completeCount} actives (Phase 1) · {registry.length} pré-enregistrées · {rtlCount} RTL
        </span>
      </div>

      {/* Onglets EULE */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {[
          ['registry', `🗂 Registre BCP 47 (${registry.length})`],
          ['memory', `🧠 Mémoire entity_translations (${tm.length})`],
          ['glossary', `📘 Glossaire technique (${glossary.length})`],
          ['provider', '🔌 Moteur Open-Source (LibreTranslate / Argos / NLLB)'],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`eqm-btn ${tab === k ? 'eqm-btn-primary' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. Registre mondial BCP 47 */}
      {tab === 'registry' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {['', 'Afrique', 'Europe', 'Asie & Moyen-Orient', 'Amériques'].map((r) => (
              <button
                key={r || 'all'}
                type="button"
                className={`eqm-btn ${regionFilter === r ? 'eqm-btn-primary' : ''}`}
                onClick={() => setRegionFilter(r)}
              >
                {r || 'Toutes régions'}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
            {visibleLangs.map((l) => (
              <div key={l.locale} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 10, background: l.coverage_status === 'complete' ? '#f8fafc' : '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{l.name_fr}</span>
                  <span className="eqm-badge eqm-badge-slate">{l.locale}</span>
                </div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{l.native_name}</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                  <span className={`eqm-badge ${l.coverage_status === 'complete' ? 'eqm-badge-emerald' : 'eqm-badge-amber'}`}>
                    {l.coverage_status === 'complete' ? '✅ Phase 1 · Actif' : `Phase ${l.phase} · Prêt`}
                  </span>
                  <span className="eqm-badge eqm-badge-slate">{l.region}</span>
                  {l.dir === 'rtl' && <span className="eqm-badge eqm-badge-indigo">RTL</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Mémoire de traduction entity_translations */}
      {tab === 'memory' && (
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTm.source_text.trim() || !newTm.translated_value.trim()) return;
              const updated = upsertTranslationEntry(newTm);
              setTm(updated);
              invalidateEuleCache();
              setEuleLanguage(localStorage.getItem('eqm_lang') || 'fr');
              addLog?.(`EULE : traduction approuvée ajoutée (${newTm.locale}) pour "${newTm.source_text}"`);
              setNewTm({ ...newTm, source_text: '', translated_value: '', entity_id: '' });
            }}
            style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12, marginBottom: 14 }}
          >
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8, color: '#1e1b4b' }}>
              + Ajouter / Corriger une traduction dans la mémoire centrale (prioritaire sur tout le site)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
              <select className="eqm-inp" value={newTm.entity_type} onChange={(e) => setNewTm({ ...newTm, entity_type: e.target.value })}>
                <option value="ui">Interface (UI)</option>
                <option value="product">Produit</option>
                <option value="category">Catégorie / Division</option>
                <option value="ad">Publicité / Campagne</option>
                <option value="document">Document / Devis</option>
              </select>
              <select className="eqm-inp" value={newTm.locale} onChange={(e) => setNewTm({ ...newTm, locale: e.target.value })}>
                {['en', 'es', 'pt', 'ar', 'de', 'tr', 'zh-CN', 'hi', 'ru', 'ja', 'he'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <input required className="eqm-inp" placeholder="Texte source (FR) *" value={newTm.source_text} onChange={(e) => setNewTm({ ...newTm, source_text: e.target.value })} />
              <input required className="eqm-inp" placeholder="Traduction validée *" value={newTm.translated_value} onChange={(e) => setNewTm({ ...newTm, translated_value: e.target.value })} />
            </div>
            <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 8 }}>
              ✓ Enregistrer et appliquer immédiatement
            </button>
          </form>

          {tm.length === 0 ? (
            <div style={{ fontSize: 12, color: '#64748b' }}>
              Aucune surcharge personnalisée enregistrée pour le moment. Les 3 400+ clés natives 12 langues sont actives par défaut.
            </div>
          ) : (
            tm.map((row) => (
              <div key={row.id} style={{ borderBottom: '1px solid #f1f5f9', padding: '8px 0', fontSize: 12 }}>
                <span className="eqm-badge eqm-badge-indigo" style={{ marginRight: 6 }}>{row.locale}</span>
                <span className="eqm-badge eqm-badge-slate" style={{ marginRight: 6 }}>{row.entity_type}</span>
                <b>{row.source_text}</b> → <span style={{ color: '#047857', fontWeight: 700 }}>{row.translated_value}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. Glossaire technique protégé */}
      {tab === 'glossary' && (
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTerm.source.trim() || !newTerm.en.trim()) return;
              const next = [newTerm, ...glossary];
              setGlossary(next);
              saveGlossary(next);
              invalidateEuleCache();
              addLog?.(`EULE Glossaire : terme "${newTerm.source}" ajouté.`);
              setNewTerm({ source: '', en: '', es: '', pt: '', ar: '', domain: 'Industriel' });
            }}
            style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 12, marginBottom: 14 }}
          >
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8, color: '#1e1b4b' }}>
              + Nouveau terme technique (les codes modèles, kVA, V, Ah, mm sont automatiquement protégés)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
              <input required className="eqm-inp" placeholder="Terme FR *" value={newTerm.source} onChange={(e) => setNewTerm({ ...newTerm, source: e.target.value })} />
              <input required className="eqm-inp" placeholder="Anglais (en) *" value={newTerm.en} onChange={(e) => setNewTerm({ ...newTerm, en: e.target.value })} />
              <input className="eqm-inp" placeholder="Espagnol (es)" value={newTerm.es} onChange={(e) => setNewTerm({ ...newTerm, es: e.target.value })} />
              <input className="eqm-inp" placeholder="Portugais (pt)" value={newTerm.pt} onChange={(e) => setNewTerm({ ...newTerm, pt: e.target.value })} />
              <input className="eqm-inp" placeholder="Arabe (ar)" value={newTerm.ar} onChange={(e) => setNewTerm({ ...newTerm, ar: e.target.value })} />
            </div>
            <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 8 }}>
              + Ajouter au glossaire technique
            </button>
          </form>

          {glossary.map((g, i) => (
            <div key={g.source + i} style={{ borderBottom: '1px solid #f1f5f9', padding: '8px 0', fontSize: 12 }}>
              <span className="eqm-badge eqm-badge-slate" style={{ marginRight: 6 }}>{g.domain || 'Tech'}</span>
              <b>{g.source}</b> · EN: {g.en} {g.es ? `· ES: ${g.es}` : ''} {g.pt ? `· PT: ${g.pt}` : ''} {g.ar ? `· AR: ${g.ar}` : ''}
            </div>
          ))}
        </div>
      )}

      {/* 4. Adaptateur open-source interchangeable */}
      {tab === 'provider' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveProviderConfig(provider);
            addLog?.(`EULE Moteur de traduction configuré : ${provider.provider}`);
          }}
          style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 12, padding: 14 }}
        >
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 10 }}>
            Architecture indépendante (zéro dépendance Google Translate)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Moteur actif</label>
              <select className="eqm-inp" value={provider.provider} onChange={(e) => setProvider({ ...provider, provider: e.target.value })}>
                <option value="offline_native">Natif 100% Hors-ligne (Dictionnaires + Mémoire + Glossaire)</option>
                <option value="libretranslate">LibreTranslate (Open-source auto-hébergé)</option>
                <option value="argos">Argos Translate (Passerelle locale / serveur)</option>
                <option value="nllb">Meta NLLB-200 (Langues africaines & 200 langues)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>URL Endpoint auto-hébergé (optionnel)</label>
              <input className="eqm-inp" placeholder="https://translate.votre-serveur.com/translate" value={provider.endpoint || ''} onChange={(e) => setProvider({ ...provider, endpoint: e.target.value })} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Clé API (si requise)</label>
              <input type="password" className="eqm-inp" placeholder="Optionnel" value={provider.apiKey || ''} onChange={(e) => setProvider({ ...provider, apiKey: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 12 }}>
            ✓ Sauvegarder la configuration du moteur
          </button>
        </form>
      )}
    </div>
  );
}
