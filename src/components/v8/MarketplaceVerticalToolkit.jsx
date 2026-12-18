import React, { useState } from 'react';
import { MARKETPLACE_VERTICAL_CONFIG } from '../../services/marketplacePresetsEngine';

/**
 * EQUIPMALL V9.14 — Boîte à Outils Métier Personnalisée par Marketplace
 * Chaque marketplace (Location, Services, Fret, Matériaux, Pièces, Projets, Emplois, SaaS)
 * dispose de son propre outil interactif, simulateur et bouton d'action métier.
 */
export default function MarketplaceVerticalToolkit({
  slug,
  onOpenRfq,
  onOpenCrossBorder,
  onOpenChat,
  onOpenAccount,
  onNotify,
}) {
  const [days, setDays] = useState(7);
  const [withOperator, setWithOperator] = useState(true);
  const [tonnage, setTonnage] = useState(10);
  const [saasUsers, setSaasUsers] = useState(10);
  const [freightMode, setFreightMode] = useState('lcl');
  const [siteType, setSiteType] = useState('PME / Commerce');
  const [jobType, setJobType] = useState('CDI / Temps plein');
  const [oemQuery, setOemQuery] = useState('');

  const cfg = MARKETPLACE_VERTICAL_CONFIG[slug];
  if (!cfg) return null;

  const boxStyle = {
    background: '#fff',
    border: '1px solid #ddd6fe',
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
    display: 'grid',
    gap: 10,
    color: '#0f172a',
    boxShadow: '0 4px 14px rgba(91,33,182,0.06)',
  };

  const pillBtn = {
    padding: '7px 12px',
    borderRadius: 9,
    border: 'none',
    background: '#5b21b6',
    color: '#fff',
    fontSize: 12,
    fontWeight: 800,
    cursor: 'pointer',
  };

  return (
    <div style={boxStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontSize: 12.5, fontWeight: 900, color: '#5b21b6' }}>
          🧰 Outils & Simulateur Métier — {cfg.highlightBadge}
        </div>
        <button
          type="button"
          onClick={() => onOpenAccount?.()}
          style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid #c4b5fd', background: '#f5f3ff', color: '#5b21b6', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}
        >
          ➕ Publier dans ce marché
        </button>
      </div>

      {slug === 'rental' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Durée (jours) : <strong>{days} j</strong>
            <input type="range" min={1} max={60} value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={withOperator} onChange={(e) => setWithOperator(e.target.checked)} />
            Opérateur & Maintenance inclus
          </label>
          <div style={{ fontSize: 12, background: '#f8fafc', padding: '7px 10px', borderRadius: 9, border: '1px solid #e2e8f0' }}>
            Remise durée : <strong style={{ color: '#047857' }}>{days >= 30 ? '-20%' : days >= 7 ? '-10%' : 'Tarif standard'}</strong> · Caution : <strong>20%</strong>
          </div>
          <button type="button" style={pillBtn} onClick={() => onOpenRfq?.()}>
            📅 Demander Contrat Location ({days}j)
          </button>
        </div>
      )}

      {slug === 'services' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <select value={siteType} onChange={(e) => setSiteType(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}>
            <option>Maison / Résidence</option>
            <option>PME / Commerce</option>
            <option>Usine / Site Industriel</option>
            <option>Institution / Chantier B2G</option>
          </select>
          <div style={{ fontSize: 12, color: '#334155' }}>
            ✅ Diagnostic technique · Devis forfaitaire · Garantie travaux 12 mois
          </div>
          <button type="button" style={pillBtn} onClick={() => onOpenRfq?.()}>
            🛠️ Planifier Intervention ({siteType})
          </button>
        </div>
      )}

      {slug === 'logistics' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <select value={freightMode} onChange={(e) => setFreightMode(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}>
            <option value="lcl">Groupage Maritime (LCL · m³)</option>
            <option value="fcl20">Conteneur Complet 20 pieds</option>
            <option value="fcl40">Conteneur Complet 40 pieds HC</option>
            <option value="air">Fret Aérien Express (5–7j)</option>
            <option value="road">Corridor Routier CEDEAO</option>
          </select>
          <button type="button" style={{ ...pillBtn, background: '#ea580c' }} onClick={() => onOpenCrossBorder?.()}>
            🧮 Ouvrir Calculateur Coût Rendu CIF
          </button>
          <button type="button" style={pillBtn} onClick={() => onOpenChat?.()}>
            💬 Contacter le Desk Transitaire
          </button>
        </div>
      )}

      {slug === 'materials' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Volume chantier : <strong>{tonnage} tonnes</strong>
            <input type="range" min={1} max={100} value={tonnage} onChange={(e) => setTonnage(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <div style={{ fontSize: 12, background: '#f8fafc', padding: '7px 10px', borderRadius: 9, border: '1px solid #e2e8f0' }}>
            Remise gros : <strong style={{ color: '#047857' }}>{tonnage >= 50 ? '-12%' : tonnage >= 20 ? '-7%' : '-3%'}</strong> · Livraison camion plateau
          </div>
          <button type="button" style={pillBtn} onClick={() => onOpenRfq?.()}>
            📦 Cotation Lot ({tonnage}T)
          </button>
        </div>
      )}

      {slug === 'parts' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <input
            value={oemQuery}
            onChange={(e) => setOemQuery(e.target.value)}
            placeholder="Réf. OEM, marque ou n° série machine..."
            style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}
          />
          <button
            type="button"
            style={pillBtn}
            onClick={() => {
              onNotify?.(oemQuery ? `Recherche pièce OEM « ${oemQuery} » transmise au Desk SAV` : 'Demande de pièce OEM ouverte');
              onOpenRfq?.();
            }}
          >
            ⚙️ Sourcer une pièce OEM
          </button>
        </div>
      )}

      {slug === 'projects' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: '#334155' }}>
            🏛️ Appels d’offres B2G, usines clé en main, consortiums & financements bailleurs avec protection LOI / Séquestre.
          </div>
          <button type="button" style={{ ...pillBtn, background: '#130d2e' }} onClick={() => onOpenRfq?.()}>
            📑 Déposer un Appel d’Offres / DAO
          </button>
        </div>
      )}

      {slug === 'jobs' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <select value={jobType} onChange={(e) => setJobType(e.target.value)} style={{ padding: '8px 10px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, color: '#0f172a', background: '#fff' }}>
            <option>CDI / Temps plein</option>
            <option>CDD / Chantier</option>
            <option>Mission Technicien / Freelance</option>
            <option>Stage Ingénieur / Formation</option>
          </select>
          <button type="button" style={pillBtn} onClick={() => onOpenChat?.()}>
            📩 Déposer mon CV / Candidature ({jobType})
          </button>
        </div>
      )}

      {slug === 'digital' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Utilisateurs : <strong>{saasUsers} comptes</strong>
            <input type="range" min={1} max={100} value={saasUsers} onChange={(e) => setSaasUsers(Number(e.target.value))} style={{ width: '100%' }} />
          </label>
          <div style={{ fontSize: 12, background: '#f8fafc', padding: '7px 10px', borderRadius: 9, border: '1px solid #e2e8f0' }}>
            Pack conseillé : <strong style={{ color: '#5b21b6' }}>{saasUsers > 25 ? 'Enterprise Cloud + API' : saasUsers > 5 ? 'Business PME' : 'Starter'}</strong>
          </div>
          <button type="button" style={pillBtn} onClick={() => onOpenRfq?.()}>
            ⚡ Demander Démo Gratuite ({saasUsers} util.)
          </button>
        </div>
      )}
    </div>
  );
}
