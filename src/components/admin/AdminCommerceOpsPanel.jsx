import React, { useState, useEffect } from 'react';
import * as sbM from '../../utils/supabaseClient.js';
import { ORDERS_INIT, KYC_INIT } from '../../data/adminSeed.js';
import {
  MODULE_CATALOG,
  ADOPTION_PRESETS,
  loadModuleFlags,
  saveModuleFlags,
  applyPreset,
} from '../../utils/moduleFlags.js';

const sb = Object.values(sbM).find((v) => v && v.from) || null;

export default function AdminCommerceOpsPanel({
  sec,
  mkts = [],
  setMkts,
  flags,
  setFlags,
  addLog,
}) {
  const [orders, setOrders] = useState(ORDERS_INIT || []);
  const [kycs, setKycs] = useState(KYC_INIT || []);
  const [modQuery, setModQuery] = useState('');
  const [modNotice, setModNotice] = useState('');

  useEffect(() => {
    if (!sb) return;
    sb.from('eqm_orders').select('*').order('created_at', { ascending: false }).limit(30).then(({ data }) => {
      if (data?.length) {
        setOrders(
          data.map((o) => ({
            id: o.id,
            client: o.buyer_name || o.email || 'Client',
            amt: `${Number(o.amount || 0).toLocaleString()} ${o.currency || 'FCFA'}`,
            mtcn: o.payment_ref || 'PSP',
            st: o.status || 'En attente',
          }))
        );
      }
    }).catch(() => {});

    sb.from('eqm_loi_documents').select('*').order('created_at', { ascending: false }).limit(30).then(({ data }) => {
      if (data?.length) {
        setKycs(
          data.map((d) => ({
            id: d.id,
            name: d.company || d.buyer_name || 'Dossier LOI',
            doc: d.ref_code || 'LOI B2B',
            st: d.status || 'En attente',
          }))
        );
      }
    }).catch(() => {});
  }, []);

  if (sec === 'orders') {
    const updateOrder = (id, st) => {
      setOrders(orders.map((x) => (x.id === id ? { ...x, st } : x)));
      addLog?.(`Escrow ${id} → ${st}`);
    };
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 10px' }}>🚚 Commandes, Escrow & Contrôle MTCN ({orders.length})</h3>
        {orders.map((o) => (
          <div key={o.id} style={{ padding: '11px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div>
              <b>{o.id}</b> · {o.client} · <b style={{ color: '#4f46e5' }}>{o.amt}</b> · Réf : {o.mtcn} —{' '}
              <span className="eqm-badge eqm-badge-indigo">{o.st}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              <button type="button" className="eqm-btn" onClick={() => updateOrder(o.id, 'MTCN Vérifié')}>✓ Vérifier MTCN</button>
              <button type="button" className="eqm-btn eqm-btn-primary" onClick={() => updateOrder(o.id, 'Fonds débloqués')}>Débloquer Escrow</button>
              <button type="button" className="eqm-btn" onClick={() => updateOrder(o.id, 'En arbitrage')}>Arbitrage</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sec === 'kyc') {
    const updateKyc = (id, st) => {
      setKycs(kycs.map((x) => (x.id === id ? { ...x, st } : x)));
      addLog?.(`Validation KYC/LOI ${id} → ${st}`);
    };
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 10px' }}>✅ Validations KYC / KYB Fournisseurs & LOI B2B ({kycs.length})</h3>
        {kycs.map((k) => (
          <div key={k.id} style={{ padding: '11px 0', borderBottom: '1px solid #f1f5f9', fontSize: 12 }}>
            <div>
              <b>{k.name}</b> · {k.doc} — <span className="eqm-badge eqm-badge-indigo">{k.st}</span>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <button type="button" className="eqm-btn eqm-btn-primary" onClick={() => updateKyc(k.id, 'Approuvé')}>✓ Approuver</button>
              <button type="button" className="eqm-btn" onClick={() => updateKyc(k.id, 'Pièces demandées')}>Demander pièces</button>
              <button type="button" className="eqm-btn eqm-btn-danger" onClick={() => updateKyc(k.id, 'Rejeté')}>Rejeter</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sec === 'markets') {
    return (
      <div className="eqm-card">
        <h3 style={{ margin: '0 0 10px' }}>🌍 CORE International, Marketplaces & Commissions</h3>
        {mkts.map((m) => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
            <span><b>{m.name}</b> · Commission plateforme : <b>{m.fee}%</b></span>
            <button type="button" className="eqm-btn" onClick={() => setMkts(mkts.map((x) => (x.id === m.id ? { ...x, on: !x.on } : x)))}>
              {m.on ? '🟢 Actif' : '⏸ Pause'}
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (sec === 'modules50') {
    const activeFlags = flags || loadModuleFlags();
    const activeCount = MODULE_CATALOG.filter((m) => activeFlags[m.key]).length;
    const visible = MODULE_CATALOG.filter(
      (m) => !modQuery || `${m.name} ${m.group} ${m.desc}`.toLowerCase().includes(modQuery.toLowerCase())
    );

    const toggleOne = (m) => {
      if (m.essential) return;
      const next = saveModuleFlags({ ...activeFlags, [m.key]: !activeFlags[m.key] });
      setFlags(next);
      addLog?.(`Module ${m.name} → ${next[m.key] ? 'ACTIVÉ' : 'DÉSACTIVÉ'}`);
      setModNotice(`${m.name} ${next[m.key] ? 'activé' : 'désactivé'} en temps réel.`);
      setTimeout(() => setModNotice(''), 2500);
    };

    const runPreset = (key) => {
      const next = applyPreset(key);
      setFlags(next);
      addLog?.(`Profil d'adoption appliqué : ${ADOPTION_PRESETS[key].label}`);
      setModNotice(`Profil « ${ADOPTION_PRESETS[key].label} » appliqué.`);
      setTimeout(() => setModNotice(''), 3000);
    };

    const exportJson = () => {
      const blob = new Blob([JSON.stringify(activeFlags, null, 2)], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = `equipmall_modules_config_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(u);
    };

    return (
      <div>
        <div className="eqm-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div>
              <h3 style={{ margin: 0 }}>🧩 Modules activables / désactivables ({activeCount} / {MODULE_CATALOG.length} actifs)</h3>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Adaptez EQUIPMALL en 1 clic selon le profil de votre équipe ou activez chaque pilier à la carte.
              </div>
            </div>
            <button type="button" className="eqm-btn" onClick={exportJson}>⬇ Exporter JSON</button>
          </div>

          {modNotice && (
            <div style={{ background: '#ecfdf5', color: '#065f46', padding: '8px 12px', borderRadius: 10, fontSize: 12, marginBottom: 12 }}>
              ✅ {modNotice}
            </div>
          )}

          {/* 3 Profils d'adoption en 1 clic */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, marginBottom: 14 }}>
            {Object.entries(ADOPTION_PRESETS).map(([k, p]) => (
              <div key={k} style={{ padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #cbd5e1' }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{p.label}</div>
                <div style={{ fontSize: 11, color: '#64748b', margin: '4px 0 10px', lineHeight: 1.4 }}>{p.desc}</div>
                <button type="button" className="eqm-btn eqm-btn-primary" style={{ width: '100%' }} onClick={() => runPreset(k)}>
                  Appliquer ce mode
                </button>
              </div>
            ))}
          </div>

          <input
            className="eqm-inp"
            style={{ marginBottom: 12 }}
            value={modQuery}
            onChange={(e) => setModQuery(e.target.value)}
            placeholder="🔍 Filtrer un module (Finance, Emplois, Pubs, CONNECT...)"
          />

          {visible.map((m) => {
            const on = Boolean(activeFlags[m.key]);
            return (
              <div key={m.key} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '11px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ flex: 1, minWidth: 210 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                    {m.name} <span className="eqm-badge eqm-badge-slate" style={{ marginLeft: 4 }}>{m.group}</span>
                    {m.essential && <span className="eqm-badge eqm-badge-indigo" style={{ marginLeft: 4 }}>Socle requis</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{m.desc}</div>
                </div>
                <button
                  type="button"
                  disabled={m.essential}
                  className={`eqm-btn ${on ? 'eqm-btn-primary' : ''}`}
                  style={{ minWidth: 110, opacity: m.essential ? 0.7 : 1 }}
                  onClick={() => toggleOne(m)}
                >
                  {on ? '🟢 Activé' : '⚪ Désactivé'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
