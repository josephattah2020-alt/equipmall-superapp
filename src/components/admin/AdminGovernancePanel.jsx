import React, { useState, useEffect } from 'react';
import * as sbM from '../../utils/supabaseClient.js';

const sb = Object.values(sbM).find((v) => v && v.from) || null;
const ROLES = ['super_admin', 'admin', 'editor', 'moderator', 'finance_escrow'];
const SCOPES = ['global', 'continent', 'region', 'country'];

export default function AdminGovernancePanel({
  sec,
  admins = [],
  setAdmins,
  auditLogs = [],
  addLog,
  onEditAdmin,
}) {
  const [liveScopes, setLiveScopes] = useState([]);
  const [liveAudit, setLiveAudit] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'admin',
    scope_level: 'country',
    scope_code: 'TG',
    country: 'Togo',
    capabilities: 'read,write',
  });
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!sb) return;
    sb.from('eqm_admin_scopes').select('id,user_id,scope_level,scope_code,capabilities,active,created_at').limit(50).then(({ data }) => {
      if (data?.length) setLiveScopes(data);
    }).catch(() => {});
    sb.from('eqm_audit_logs').select('*').order('created_at', { ascending: false }).limit(40).then(({ data }) => {
      if (data?.length) setLiveAudit(data);
    }).catch(() => {});
    sb.from('eqm_organizations').select('*').limit(25).then(({ data }) => {
      if (data?.length) setOrgs(data);
    }).catch(() => {});
  }, []);

  if (sec === 'audit') {
    const merged = [
      ...auditLogs.map((l, i) => ({ id: 'loc-' + i, action: l, actor: 'Session active', created_at: 'Maintenant' })),
      ...liveAudit.map((r) => ({
        id: r.id,
        action: `${r.action || r.event_type || 'ACTION'} · ${r.entity_type || r.table_name || ''}`,
        actor: r.actor_email || r.user_id || 'Système',
        created_at: r.created_at ? new Date(r.created_at).toLocaleString('fr-FR') : '—',
      })),
    ];

    const exportLogs = () => {
      const csv = ['Date;Acteur;Action', ...merged.map((m) => `"${m.created_at}";"${m.actor}";"${m.action}"`)].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = `equipmall_audit_${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(u);
    };

    return (
      <div className="eqm-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>📜 Journal des actions administratives ({merged.length})</h3>
            <div style={{ fontSize: 12, color: '#64748b' }}>Traçabilité locale + table Supabase `eqm_audit_logs`.</div>
          </div>
          <button type="button" className="eqm-btn" onClick={exportLogs}>⬇ Exporter CSV</button>
        </div>
        {merged.map((m) => (
          <div key={m.id} style={{ padding: '9px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.action}</div>
            <div style={{ color: '#64748b', marginTop: 2 }}>👤 {m.actor} · 🕒 {m.created_at}</div>
          </div>
        ))}
      </div>
    );
  }

  if (sec !== 'admins') return null;

  return (
    <div>
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 4px' }}>👥 Gouvernance & Multi-Administrateurs ({admins.length})</h3>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: '#64748b' }}>
          Rôles RBAC/ABAC, périmètres géographiques (`global`, `continent`, `region`, `country`) et capacités RLS.
        </p>
        {statusMsg && (
          <div style={{ background: '#ecfdf5', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 12, marginBottom: 12 }}>
            ✅ {statusMsg}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.name.trim() || !form.email.trim()) return;
            const entry = {
              id: Date.now(),
              name: form.name.trim(),
              email: form.email.trim(),
              role: form.role,
              scope_level: form.scope_level,
              scope_code: form.scope_code || 'TG',
              country: form.country || 'Togo',
              capabilities: form.capabilities,
              on: true,
            };
            setAdmins([...admins, entry]);
            addLog?.(`Ajout administrateur ${entry.name} (${entry.role} · ${entry.scope_level}:${entry.scope_code})`);
            setStatusMsg(`Administrateur ${entry.name} ajouté.`);
            setForm({ ...form, name: '', email: '' });
          }}
          style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, marginBottom: 14 }}
        >
          <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8, color: '#1e1b4b' }}>
            Inviter / attribuer un accès administrateur
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8 }}>
            <input required className="eqm-inp" placeholder="Nom complet *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required type="email" className="eqm-inp" placeholder="Email professionnel *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <select className="eqm-inp" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select className="eqm-inp" value={form.scope_level} onChange={(e) => setForm({ ...form, scope_level: e.target.value })}>
              {SCOPES.map((s) => <option key={s} value={s}>Périmètre : {s}</option>)}
            </select>
            <input className="eqm-inp" placeholder="Code périmètre (*, TG, ML)" value={form.scope_code} onChange={(e) => setForm({ ...form, scope_code: e.target.value })} />
            <input className="eqm-inp" placeholder="Pays / Bureau" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <button type="submit" className="eqm-btn eqm-btn-primary" style={{ marginTop: 10, width: '100%' }}>
            + Ajouter cet administrateur
          </button>
        </form>

        {admins.map((a) => (
          <div key={a.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', padding: '11px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                {a.name} <span className="eqm-badge eqm-badge-indigo" style={{ marginLeft: 4 }}>{a.role}</span>
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>✉ {a.email} · 🌍 {a.country || 'Togo'}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                Périmètre : <b>{a.scope_level || 'country'}:{a.scope_code || 'TG'}</b> · Droits : {a.capabilities || 'read,write'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="eqm-btn"
                onClick={() =>
                  onEditAdmin(a, [
                    ['name', 'Nom complet'],
                    ['email', 'Email professionnel'],
                    ['role', 'Rôle', ROLES],
                    ['scope_level', 'Niveau de périmètre', SCOPES],
                    ['scope_code', 'Code périmètre (*, TG, ML, UEMOA)'],
                    ['country', 'Pays / Bureau'],
                    ['capabilities', 'Capacités (ex: read,write,approve,platform.manage)'],
                  ])
                }
              >
                👁 Inspecter / Éditer
              </button>
              <button
                type="button"
                className="eqm-btn"
                onClick={() => {
                  setAdmins(admins.map((x) => (x.id === a.id ? { ...x, on: !x.on } : x)));
                  addLog?.(`${a.on ? 'Suspension' : 'Réactivation'} admin ${a.email}`);
                }}
              >
                {a.on ? '🟢 Actif' : '⛔ Suspendu'}
              </button>
              <button
                type="button"
                className="eqm-btn eqm-btn-danger"
                onClick={() => {
                  setAdmins(admins.filter((x) => x.id !== a.id));
                  addLog?.(`Suppression admin ${a.email}`);
                }}
              >
                Suppr
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="eqm-card">
        <h3 style={{ margin: '0 0 8px' }}>🛡 Périmètres RLS Supabase (`eqm_admin_scopes` : {liveScopes.length}) & Organisations ({orgs.length})</h3>
        {!liveScopes.length ? (
          <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>
            Aucun périmètre distant retourné (mode local ou session non authentifiée).
          </p>
        ) : (
          liveScopes.map((sc) => (
            <div key={sc.id} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
              <b>{sc.scope_level}:{sc.scope_code}</b> ·{' '}
              <span className={`eqm-badge ${sc.active ? 'eqm-badge-emerald' : 'eqm-badge-amber'}`}>
                {sc.active ? 'Actif' : 'Inactif'}
              </span>{' '}
              · Droits : {(sc.capabilities || []).join(', ')}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
