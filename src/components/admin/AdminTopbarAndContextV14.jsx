import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export function AdminGlobalTopbarV14({ activeSec, onNavigate, darkMode, onToggleDark, showContext, onToggleContext }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  async function runGlobalSearch(e) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setSearching(true);
    const { data } = await supabase.rpc('admin_global_search', { p_query: query.trim() });
    setResults(data || null);
    setSearching(false);
  }

  return (
    <div style={{
      background: darkMode ? '#0f172a' : '#ffffff',
      color: darkMode ? '#f8fafc' : '#0f172a',
      borderBottom: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
      padding: '10px 14px',
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      borderRadius: 10,
      marginBottom: 12,
    }}>
      <form onSubmit={runGlobalSearch} style={{ display: 'flex', gap: 6, flex: '1 1 280px', maxWidth: 480 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Recherche globale Control Center (orgs, RFQ, documents, pages)..."
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: 8,
            border: `1px solid ${darkMode ? '#475569' : '#cbd5e1'}`,
            background: darkMode ? '#1e293b' : '#f8fafc',
            color: darkMode ? '#fff' : '#0f172a',
            fontSize: 13,
          }}
        />
        <button type="submit" disabled={searching} style={{ padding: '7px 12px', borderRadius: 8, border: 0, background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
          {searching ? '...' : 'Chercher'}
        </button>
      </form>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <button type="button" onClick={() => onNavigate('studio_tasks_notifs')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 12 }}>
          Centre d'activité
        </button>
        <button type="button" onClick={() => onNavigate('enterprise_approvals_4eyes')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 12 }}>
          4-Eyes
        </button>
        <button type="button" onClick={() => onNavigate('api_hub')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #ffd5b8', background: '#fff4ec', color: '#c2410c', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>🔌 22 API & Services</button>
        <button type="button" onClick={() => onNavigate('storefront_v15_live')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #dcd6f2', background: '#f0ecfa', color: '#30106b', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>🖥️ Vitrine V15</button>
        <button type="button" onClick={onToggleDark} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 12 }}>
          {darkMode ? 'Mode Clair' : 'Mode Sombre'}
        </button>
        <button type="button" onClick={onToggleContext} style={{ padding: '6px 10px', borderRadius: 8, border: 0, background: showContext ? '#0f172a' : '#475569', color: '#fff', cursor: 'pointer', fontSize: 12 }}>
          {showContext ? 'Masquer Contexte' : 'Panneau Contextuel'}
        </button>
      </div>

      {results && (
        <div style={{ width: '100%', padding: 10, borderRadius: 8, background: darkMode ? '#1e293b' : '#f8fafc', fontSize: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong>Résultats :</strong> {(results.organizations || []).length} org(s) · {(results.rfqs || []).length} RFQ · {(results.documents || []).length} doc(s) · {(results.pages || []).length} page(s)
          </div>
          <button type="button" onClick={() => setResults(null)} style={{ border: 0, background: 'transparent', color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>Fermer</button>
        </div>
      )}
    </div>
  );
}

export function AdminContextPanelV14({ activeSec, onNavigate, darkMode }) {
  return (
    <aside style={{
      background: darkMode ? '#1e293b' : '#f8fafc',
      color: darkMode ? '#e2e8f0' : '#0f172a',
      border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
      borderRadius: 12,
      padding: 14,
      display: 'grid',
      gap: 12,
      alignContent: 'start',
      fontSize: 12,
    }}>
      <div>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.7 }}>Panneau Contextuel · Zone 4</div>
        <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>Module actif : {activeSec}</div>
      </div>

      <div style={{ padding: 10, borderRadius: 8, background: darkMode ? '#0f172a' : '#fff', border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}` }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Règles de Gouvernance</div>
        <ul style={{ margin: 0, paddingLeft: 16, display: 'grid', gap: 4 }}>
          <li>Niveau 3 autonome (isolé HX/NENYO)</li>
          <li>3 registres séparés (Direct / Preset / Tiers)</li>
          <li>Audit immuable (REC-020)</li>
          <li>Double validation 4-Eyes active</li>
        </ul>
      </div>

      <div style={{ display: 'grid', gap: 6 }}>
        <div style={{ fontWeight: 700 }}>Raccourcis Studios V14.0</div>
        <button type="button" onClick={() => onNavigate('studio_documents')} style={{ textAlign: 'left', padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>+ Nouveau Devis / Proforma PDF</button>
        <button type="button" onClick={() => onNavigate('studio_cms')} style={{ textAlign: 'left', padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>+ Nouvelle Landing Page SEO</button>
        <button type="button" onClick={() => onNavigate('studio_recette_20')} style={{ textAlign: 'left', padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>Lancer Recette REC-001→020</button>
      </div>
    </aside>
  );
}
