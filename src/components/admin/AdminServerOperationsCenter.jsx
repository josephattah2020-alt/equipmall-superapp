import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchFullServerOps,
  inspectLocalStorageHygiene,
  purgeLegacyBusinessLocalStorage,
  toggleMarketplaceVertical,
  updateAffiliateCommission,
  updateLeadStatus,
  updateOrgKyb,
  updateRfqStatus,
} from '../../services/adminServerOps.ts';

const TABS = [
  ['orgs', '🏢 Organisations & KYB'],
  ['crm', '📑 Leads CRM & RFQ'],
  ['messages', '💬 Messagerie B2B'],
  ['pods', '🚚 POD & SAV Passports'],
  ['billing', '💳 Abonnements & PSP'],
  ['verticals', '🏬 10 Marketplaces'],
  ['contacts', '📞 Contacts Pays'],
  ['affiliate', '💸 Commissions'],
  ['audit', '📜 Audit Serveur'],
  ['storage', '🧹 Hygiène localStorage'],
];

export default function AdminServerOperationsCenter({ addLog }) {
  const [sub, setSub] = useState('orgs');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [hygiene, setHygiene] = useState(() => inspectLocalStorageHygiene());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await fetchFullServerOps();
    if (!res.ok) {
      setError(res.error || 'Impossible de charger les opérations serveur.');
      setLoading(false);
      return;
    }
    setData(res.data || {});
    setHygiene(inspectLocalStorageHygiene());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const notify = (msg) => {
    setToast(msg);
    addLog?.(msg);
    load();
  };

  const d = data || {};

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ background: 'linear-gradient(135deg,#0f172a,#065f46)', color: '#fff', borderRadius: 16, padding: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#6ee7b7', textTransform: 'uppercase' }}>
            Source de Vérité Unique · PostgreSQL Supabase EQUIPMALL-CORE
          </div>
          <h2 style={{ margin: '4px 0 2px', fontSize: 19 }}>🏛️ Opérations Serveur 100 % Supabase (Zero-Mock)</h2>
          <div style={{ fontSize: 12, color: '#d1fae5' }}>
            Toutes les entités métier réelles (KYB, Leads, RFQ, Chat B2B, POD, Abonnements, Marketplaces, Audit) + nettoyage strict de localStorage.
          </div>
        </div>
        <button type="button" onClick={load} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
          🔄 Actualiser depuis Supabase
        </button>
      </div>

      {toast && <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '9px 12px', borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}>✓ {toast}</div>}
      {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: 12, borderRadius: 12, fontSize: 13, fontWeight: 600 }}>⚠️ {error}</div>}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {TABS.map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            style={{
              padding: '7px 11px',
              borderRadius: 10,
              border: sub === k ? '1px solid #0f172a' : '1px solid #cbd5e1',
              background: sub === k ? '#0f172a' : '#fff',
              color: sub === k ? '#fff' : '#334155',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      {loading && !data && <div style={{ padding: 18, background: '#fff', borderRadius: 14, textAlign: 'center', color: '#475569' }}>Chargement depuis Supabase…</div>}

      {sub === 'orgs' && (
        <div style={box}>
          <h3 style={h3}>🏢 Organisations & Validation KYB ({(d.organizations || []).length})</h3>
          {(d.organizations || []).length === 0 ? <Empty text="Aucune organisation enregistrée dans Supabase." /> : (d.organizations || []).map((o) => (
            <div key={o.id} style={row}>
              <div>
                <strong>{o.legal_name || o.name || o.id}</strong> · {o.country_code || '—'} · KYB : <code>{o.kyb_status || 'pending'}</code> (Niv. {o.verification_level ?? 0})
                <div style={meta}>NIF : {o.nif || '—'} · RCCM : {o.rccm || '—'}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" style={btnOk} onClick={async () => { await updateOrgKyb(o.id, 'verified', 2); notify(`Organisation ${o.legal_name || o.id} validée KYB`); }}>Valider KYB</button>
                <button type="button" style={btnWarn} onClick={async () => { await updateOrgKyb(o.id, 'rejected', 0); notify(`Organisation ${o.legal_name || o.id} rejetée`); }}>Rejeter</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'crm' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={box}>
            <h3 style={h3}>📥 Leads CRM Serveur ({(d.crm_leads || []).length})</h3>
            {(d.crm_leads || []).length === 0 ? <Empty text="Aucun lead CRM reçu." /> : (d.crm_leads || []).map((l) => (
              <div key={l.id} style={row}>
                <div>
                  <strong>{l.dossier_ref || 'LEAD'}</strong> · {l.full_name || l.company_name || 'Client'} ({l.country_code || 'TG'}) · <code>{l.status}</code>
                  <div style={meta}>{l.subject || l.message || ''} · {l.phone || l.email || ''}</div>
                </div>
                <select value={l.status || 'new'} onChange={async (e) => { await updateLeadStatus(l.id, e.target.value); notify(`Lead ${l.dossier_ref} → ${e.target.value}`); }} style={sel}>
                  {['new', 'qualified', 'quoted', 'won', 'lost'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div style={box}>
            <h3 style={h3}>📑 Demandes RFQ Serveur ({(d.rfq_requests || []).length})</h3>
            {(d.rfq_requests || []).length === 0 ? <Empty text="Aucune demande RFQ enregistrée." /> : (d.rfq_requests || []).map((r) => (
              <div key={r.id} style={row}>
                <div>
                  <strong>{r.rfq_ref || 'RFQ'}</strong> · {r.title} (Qté {r.quantity || 1}) · {r.desired_delivery_city || ''} ({r.country_code || 'TG'})
                </div>
                <select value={r.status || 'open'} onChange={async (e) => { await updateRfqStatus(r.id, e.target.value); notify(`RFQ ${r.rfq_ref} → ${e.target.value}`); }} style={sel}>
                  {['open', 'quoted', 'negotiating', 'awarded', 'closed'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'messages' && (
        <div style={box}>
          <h3 style={h3}>💬 Messages B2B Serveur ({(d.b2b_messages || []).length})</h3>
          {(d.b2b_messages || []).length === 0 ? <Empty text="Aucun message B2B persisté dans b2b_messages." /> : (d.b2b_messages || []).map((m) => (
            <div key={m.id} style={row}>
              <div><strong>{m.thread_key}</strong> : {m.body}</div>
              <span style={meta}>{m.created_at ? new Date(m.created_at).toLocaleString('fr-FR') : ''}</span>
            </div>
          ))}
        </div>
      )}

      {sub === 'pods' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={box}>
            <h3 style={h3}>🚚 Preuves de Livraison POD ({(d.delivery_pods || []).length})</h3>
            {(d.delivery_pods || []).length === 0 ? <Empty text="Aucune preuve POD enregistrée." /> : (d.delivery_pods || []).map((p) => (
              <div key={p.id} style={row}>
                <div><strong>{p.id}</strong> · Cmd {p.order_ref} · Client {p.customer_name || '—'} · MTCN <code>{p.mtcn_code || '—'}</code></div>
                <span style={meta}>GPS : {p.gps_coords || '—'}</span>
              </div>
            ))}
          </div>
          <div style={box}>
            <h3 style={h3}>🛡️ Equipment Passports SAV ({(d.equipment_passports || []).length})</h3>
            {(d.equipment_passports || []).length === 0 ? <Empty text="Aucun Equipment Passport créé." /> : (d.equipment_passports || []).map((ep) => (
              <div key={ep.id} style={row}>
                <div><strong>{ep.passport_code}</strong> · {ep.product_name} · Série : {ep.serial_number || '—'}</div>
                <code>{ep.status}</code>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'billing' && (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={box}>
            <h3 style={h3}>💳 Abonnements Serveur ({(d.subscriptions || []).length})</h3>
            {(d.subscriptions || []).length === 0 ? <Empty text="Aucun abonnement confirmé en base." /> : (d.subscriptions || []).map((s) => (
              <div key={s.id} style={row}>
                <div><strong>{s.plan_code}</strong> · Statut : <code>{s.status}</code></div>
                <span style={meta}>{s.created_at ? new Date(s.created_at).toLocaleDateString('fr-FR') : ''}</span>
              </div>
            ))}
          </div>
          <div style={box}>
            <h3 style={h3}>🧾 Transactions PSP ({(d.payment_transactions || []).length})</h3>
            {(d.payment_transactions || []).length === 0 ? <Empty text="Aucune transaction PSP enregistrée." /> : (d.payment_transactions || []).map((t) => (
              <div key={t.id} style={row}>
                <div><strong>{t.provider || 'PSP'}</strong> · {Number(t.amount_xof || 0).toLocaleString('fr-FR')} FCFA · <code>{t.status}</code></div>
                <span style={meta}>{t.external_ref || t.id}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'verticals' && (
        <div style={box}>
          <h3 style={h3}>🏬 10 Marketplaces Verticales (Supabase) ({(d.marketplace_verticals || []).length})</h3>
          {(d.marketplace_verticals || []).length === 0 ? <Empty text="Exécutez EQUIPMALL_P2_P3_MARKETPLACES_GROWTH.sql pour initialiser les 10 verticales." /> : (d.marketplace_verticals || []).map((v) => (
            <div key={v.slug} style={row}>
              <div><strong>{v.name_fr || v.slug}</strong> (<code>{v.slug}</code>)</div>
              <button type="button" style={v.is_enabled ? btnOk : btnWarn} onClick={async () => { await toggleMarketplaceVertical(v.slug, !v.is_enabled); notify(`Marketplace ${v.slug} → ${!v.is_enabled ? 'ON' : 'OFF'}`); }}>
                {v.is_enabled ? 'ON · Active' : 'OFF · Masquée'}
              </button>
            </div>
          ))}
        </div>
      )}

      {sub === 'contacts' && (
        <div style={box}>
          <h3 style={h3}>📞 Contacts Officiels & Continuité Pays ({(d.business_contacts || []).length})</h3>
          {(d.business_contacts || []).length === 0 ? <Empty text="Exécutez EQUIPMALL_V12_21_PRODUCT_OFFER_DB_AND_LEGACY_ROUTING.sql pour charger Togo & Mali." /> : (d.business_contacts || []).map((c, i) => (
            <div key={c.id || i} style={row}>
              <div>
                <strong>{c.entity_name} ({c.country_code})</strong>
                <div style={meta}>Tél/WA : {c.phone_whatsapp || '—'} · Email : {c.email || '—'} · {c.address || ''}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'affiliate' && (
        <div style={box}>
          <h3 style={h3}>💸 Commissions Affiliation Serveur ({(d.affiliate_commissions || []).length})</h3>
          {(d.affiliate_commissions || []).length === 0 ? <Empty text="Aucune commission serveur enregistrée." /> : (d.affiliate_commissions || []).map((c) => (
            <div key={c.id} style={row}>
              <div><strong>{c.affiliate_code || c.id}</strong> · {Number(c.commission_xof || 0).toLocaleString('fr-FR')} FCFA · <code>{c.status}</code></div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" style={btnOk} onClick={async () => { await updateAffiliateCommission(c.id, 'approved'); notify(`Commission ${c.id} approuvée`); }}>Approuver</button>
                <button type="button" style={btnWarn} onClick={async () => { await updateAffiliateCommission(c.id, 'paid'); notify(`Commission ${c.id} marquée payée`); }}>Payée</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'audit' && (
        <div style={box}>
          <h3 style={h3}>📜 Journal d'Audit Serveur ({(d.audit_events || []).length})</h3>
          {(d.audit_events || []).length === 0 ? <Empty text="Aucun événement d'audit serveur enregistré." /> : (d.audit_events || []).map((a) => (
            <div key={a.id} style={row}>
              <div><strong>{a.action}</strong> · {a.entity_type} {a.entity_id ? `(${a.entity_id})` : ''}</div>
              <span style={meta}>{a.created_at ? new Date(a.created_at).toLocaleString('fr-FR') : ''}</span>
            </div>
          ))}
        </div>
      )}

      {sub === 'storage' && (
        <div style={box}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>🧹 Audit & Purge stricte de localStorage</h3>
            <button
              type="button"
              style={btnWarn}
              onClick={() => {
                const { removedKeys } = purgeLegacyBusinessLocalStorage();
                setHygiene(inspectLocalStorageHygiene());
                notify(removedKeys.length ? `${removedKeys.length} clés métier purgées de localStorage.` : 'Aucune clé métier obsolète à purger.');
              }}
            >
              🗑️ Purger toutes les données métier de localStorage ({hygiene.legacyBusiness.length})
            </button>
          </div>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>
            Seules les préférences UI locales (langue, devise, pays, zoom, panier brouillon, session auth, ID visiteur anonyme) doivent rester dans le navigateur. Tout le métier appartient à Supabase.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: 10 }}>
              <strong style={{ fontSize: 12.5, color: '#991b1b' }}>🔴 Clés métier à supprimer ({hygiene.legacyBusiness.length})</strong>
              {hygiene.legacyBusiness.length === 0 ? (
                <div style={{ fontSize: 12, color: '#166534', marginTop: 6 }}>✓ Propre — aucune donnée métier en localStorage.</div>
              ) : (
                hygiene.legacyBusiness.map((x) => (
                  <div key={x.key} style={{ fontSize: 11.5, marginTop: 4 }}><code>{x.key}</code> ({x.bytes} o)</div>
                ))
              )}
            </div>
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 10, padding: 10 }}>
              <strong style={{ fontSize: 12.5, color: '#065f46' }}>🟢 Clés UI légitimes conservées ({hygiene.allowedUi.length})</strong>
              {hygiene.allowedUi.map((x) => (
                <div key={x.key} style={{ fontSize: 11.5, marginTop: 4 }}><code>{x.key}</code> ({x.bytes} o)</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Empty({ text }) {
  return <div style={{ fontSize: 12.5, color: '#64748b', padding: '6px 0' }}>{text}</div>;
}
const box = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, display: 'grid', gap: 8 };
const h3 = { margin: '0 0 4px', fontSize: 15, color: '#0f172a' };
const row = { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9', fontSize: 12.5 };
const meta = { fontSize: 11.5, color: '#64748b' };
const btnOk = { padding: '5px 10px', borderRadius: 8, border: 'none', background: '#059669', color: '#fff', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' };
const btnWarn = { padding: '5px 10px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' };
const sel = { padding: '5px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 12, fontWeight: 700 };
