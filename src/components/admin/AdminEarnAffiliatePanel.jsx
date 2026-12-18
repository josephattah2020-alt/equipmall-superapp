import React, { useEffect, useState } from 'react';
import {
  EARN_EVENT,
  buildShopUrl,
  fetchCloudCommissions,
  fetchCloudEarnShops,
  fetchCloudPayouts,
  loadEarnConfig,
  loadLocalCommissions,
  loadLocalEarnShops,
  loadLocalPayouts,
  markEarnPayoutPaid,
  saveEarnConfig,
  updateEarnCommissionStatus,
} from '../../services/earnAffiliateEngine';

const card = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 16,
  padding: 16,
  marginBottom: 14,
};

export default function AdminEarnAffiliatePanel({ addLog }) {
  const [cfg, setCfg] = useState(() => loadEarnConfig());
  const [shops, setShops] = useState(() => loadLocalEarnShops());
  const [comms, setComms] = useState(() => loadLocalCommissions());
  const [payouts, setPayouts] = useState(() => loadLocalPayouts());
  const [msg, setMsg] = useState('');

  const refresh = async () => {
    const [s, c, p] = await Promise.all([fetchCloudEarnShops(), fetchCloudCommissions(), fetchCloudPayouts()]);
    setShops(s);
    setComms(c);
    setPayouts(p);
    setCfg(loadEarnConfig());
  };

  useEffect(() => {
    refresh();
    const onUpd = () => {
      setShops(loadLocalEarnShops());
      setComms(loadLocalCommissions());
      setPayouts(loadLocalPayouts());
      setCfg(loadEarnConfig());
    };
    window.addEventListener(EARN_EVENT, onUpd);
    return () => window.removeEventListener(EARN_EVENT, onUpd);
  }, []);

  const handleSaveCfg = (e) => {
    e.preventDefault();
    saveEarnConfig(cfg);
    setMsg('✅ Paramètres EQUIPMALL EARN enregistrés.');
    if (typeof addLog === 'function') addLog('Admin EARN V12.6 : taux commissions mis à jour');
    setTimeout(() => setMsg(''), 2200);
  };

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#130D2E' }}>
          💰 EQUIPMALL EARN — Réseau E-Vendeurs, Boutiques Privées & Retraits
        </h3>
        <button
          type="button"
          onClick={refresh}
          style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
        >
          🔄 Sync Cloud
        </button>
      </div>

      {/* Réglages Commissions */}
      <form onSubmit={handleSaveCfg} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 }}>
        <label style={{ fontSize: 11.5, fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 4 }}>
          Commission directe (%)
          <input
            type="number"
            min={1}
            max={40}
            value={cfg.defaultCommissionPct}
            onChange={(e) => setCfg({ ...cfg, defaultCommissionPct: Number(e.target.value) || 8 })}
            style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13 }}
          />
        </label>
        <label style={{ fontSize: 11.5, fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 4 }}>
          Bonus parrainage 1TPE (%)
          <input
            type="number"
            min={0}
            max={15}
            value={cfg.sponsorBonusPct}
            onChange={(e) => setCfg({ ...cfg, sponsorBonusPct: Number(e.target.value) || 0 })}
            style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13 }}
          />
        </label>
        <label style={{ fontSize: 11.5, fontWeight: 700, display: 'flex', flexDirection: 'column', gap: 4 }}>
          Seuil retrait (FCFA)
          <input
            type="number"
            min={1000}
            value={cfg.minPayoutXof}
            onChange={(e) => setCfg({ ...cfg, minPayoutXof: Number(e.target.value) || 5000 })}
            style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 13 }}
          />
        </label>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button
            type="submit"
            style={{ width: '100%', padding: '8px 12px', borderRadius: 9, border: 'none', background: '#EA580C', color: '#fff', fontSize: 12, fontWeight: 900, cursor: 'pointer' }}
          >
            💾 Sauver
          </button>
        </div>
      </form>
      {msg && <div style={{ fontSize: 12, fontWeight: 800, color: '#047857', marginBottom: 10 }}>{msg}</div>}

      {/* Boutiques Privées actives */}
      <div style={{ fontSize: 13, fontWeight: 900, color: '#130D2E', margin: '10px 0 6px' }}>
        🏪 Boutiques Privées E-Vendeurs ({shops.length})
      </div>
      {shops.length === 0 ? (
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 10 }}>Aucune boutique e-vendeur créée pour l&apos;instant.</div>
      ) : (
        shops.slice(0, 15).map((s) => (
          <div key={s.slug} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', background: '#F8FAFC', marginBottom: 6, fontSize: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <span>
              <strong>{s.shopName}</strong> ({s.ownerName} · {s.ownerPhone}) — {(s.productIds || []).length} produits · Code <code>{s.refCode}</code>
            </span>
            <a href={buildShopUrl(s.slug)} target="_blank" rel="noopener noreferrer" style={{ color: '#5B21B6', fontWeight: 800, textDecoration: 'none' }}>
              Ouvrir ?shop={s.slug} ↗
            </a>
          </div>
        ))
      )}

      {/* Commissions à valider (MTCN -> Disponible) */}
      <div style={{ fontSize: 13, fontWeight: 900, color: '#130D2E', margin: '12px 0 6px' }}>
        📈 Commissions ({comms.length})
      </div>
      {comms.slice(0, 15).map((c) => (
        <div key={c.id} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 6, fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <span>
            <strong>@{c.shopSlug}</strong> · {c.productTitle} — <strong>{c.commissionXof.toLocaleString('fr-FR')} FCFA</strong> ({c.status})
          </span>
          {c.status === 'PENDING' && (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => updateEarnCommissionStatus(c.id, 'AVAILABLE')}
                style={{ padding: '4px 9px', borderRadius: 7, border: 'none', background: '#16A34A', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                ✅ Débloquer
              </button>
              <button
                type="button"
                onClick={() => updateEarnCommissionStatus(c.id, 'CANCELLED')}
                style={{ padding: '4px 9px', borderRadius: 7, border: 'none', background: '#DC2626', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Retraits Mobile Money / Carte */}
      <div style={{ fontSize: 13, fontWeight: 900, color: '#130D2E', margin: '12px 0 6px' }}>
        💸 Demandes de Retrait Mobile Money / Carte ({payouts.length})
      </div>
      {payouts.slice(0, 15).map((po) => (
        <div key={po.id} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 6, fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <span>
            <strong>{po.ownerName}</strong> · <strong>{po.amountXof.toLocaleString('fr-FR')} FCFA</strong> → {po.channel} ({po.account}) — <strong>{po.status}</strong>
          </span>
          {po.status === 'PENDING' && (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => markEarnPayoutPaid(po.id, `TX-${Date.now().toString(36).toUpperCase()}`)}
                style={{ padding: '4px 9px', borderRadius: 7, border: 'none', background: '#16A34A', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
              >
                ✅ Marquer Payé
              </button>
              {po.ownerPhone && (
                <a
                  href={`https://wa.me/${po.ownerPhone.replace(/\D+/g, '')}?text=${encodeURIComponent(`Bonjour ${po.ownerName}, votre retrait EQUIPMALL EARN de ${po.amountXof.toLocaleString('fr-FR')} FCFA vient d'être envoyé sur ${po.channel} (${po.account}).`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '4px 9px', borderRadius: 7, background: '#25D366', color: '#fff', fontSize: 11, fontWeight: 800, textDecoration: 'none' }}
                >
                  💬 Notifier WA
                </a>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
