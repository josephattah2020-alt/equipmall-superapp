import React, { useMemo, useState } from 'react';
import {
  loadCustomOffers,
  MARKETPLACES_V8,
  normalizeCatalogToProductsAndOffers,
} from '../../services/ecosystemRegistry.ts';
import { formatProductPrice } from '../../utils/pricingEngine.ts';
import OfferComparatorCard from './OfferComparatorCard.jsx';
import RfqAndLoiCenter from './RfqAndLoiCenter.jsx';
import CrossBorderAndLifecyclePanel from './CrossBorderAndLifecyclePanel.jsx';
import AccountCentersHub from './AccountCentersHub.jsx';

const PERSONA_KEY = 'eqm_v8_persona';
const PERSONAS = [
  { id: 'individual', label: 'Particulier', icon: '👤', hint: 'Achat simple & rapide' },
  { id: 'pro_buyer', label: 'Acheteur Pro', icon: '🏗️', hint: 'Devis, LOI & import' },
  { id: 'business', label: 'Entreprise / Vendeur', icon: '🏪', hint: 'Offres, stocks & RFQ' },
];

/**
 * EQUIPMALL V8.0 -> V8.2 — Portail Écosystème Global (Mobile-First, Progressif, Zéro Surcharge)
 * La complexité reste dans l'infrastructure ; l'interface s'adapte au profil choisi.
 */
export default function EcosystemV8Hub({
  rawProducts = [],
  lang = 'fr',
  currency = 'XOF',
  countryCode = 'TG',
  onClose,
  onAddToCart,
}) {
  const [persona, setPersona] = useState(() => {
    try {
      return localStorage.getItem(PERSONA_KEY) || 'individual';
    } catch {
      return 'individual';
    }
  });
  const [view, setView] = useState('home'); // home | comparator | rfq | crossborder | account
  const [query, setQuery] = useState('');
  const [activeMarket, setActiveMarket] = useState('all');
  const [universeFilter, setUniverseFilter] = useState('all'); // all | equipmall_direct | marketplace
  const [showAllMarkets, setShowAllMarkets] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [rfqTarget, setRfqTarget] = useState(null);
  const [crossBorderTarget, setCrossBorderTarget] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const selectPersona = (id) => {
    setPersona(id);
    try {
      localStorage.setItem(PERSONA_KEY, id);
    } catch {}
  };

  // Normalisation Produit ≠ Offres + fusion des offres Marketplace personnalisées
  const catalogV8 = useMemo(() => {
    const base = normalizeCatalogToProductsAndOffers(rawProducts);
    const customOffers = loadCustomOffers();
    if (!customOffers.length) return base;
    const byProd = new Map();
    for (const o of customOffers) {
      const arr = byProd.get(o.productId) || [];
      arr.push(o);
      byProd.set(o.productId, arr);
    }
    return base.map((p) => {
      const extras = byProd.get(p.id);
      return extras ? { ...p, offers: [...p.offers, ...extras] } : p;
    });
  }, [rawProducts, refreshTick]);

  // Recherche universelle simultanée sur tous les marketplaces
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogV8.filter((p) => {
      if (activeMarket !== 'all' && p.marketplaceSlug !== activeMarket) return false;
      if (universeFilter !== 'all' && !p.offers.some((o) => o.channel === universeFilter)) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.brand} ${p.division} ${p.sector} ${p.category} ${p.taxCode}`.toLowerCase();
      return hay.includes(q);
    });
  }, [catalogV8, query, activeMarket, universeFilter]);

  const selectedProduct = useMemo(
    () => catalogV8.find((p) => p.id === selectedProductId) || searchResults[0] || null,
    [catalogV8, selectedProductId, searchResults]
  );

  // Progressive disclosure : 4 marketplaces principaux visibles, le reste dans "Tous les marketplaces"
  const visibleMarkets = showAllMarkets ? MARKETPLACES_V8 : MARKETPLACES_V8.slice(0, 4);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9500,
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* En-tête épuré */}
      <header
        style={{
          background: '#0f172a',
          color: '#fff',
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 900, letterSpacing: 0.3 }}>EQUIPMALL · Écosystème V8</div>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>Un compte · Une recherche · Direct & Marketplaces</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #334155',
              background: '#1e293b',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ← Retour vitrine
          </button>
        )}
      </header>

      {/* Sélecteur discret des 3 profils utilisateurs */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '8px 14px', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {PERSONAS.map((ps) => {
          const active = persona === ps.id;
          return (
            <button
              key={ps.id}
              type="button"
              onClick={() => selectPersona(ps.id)}
              style={{
                padding: '6px 11px',
                borderRadius: 999,
                border: '1px solid ' + (active ? '#4f46e5' : '#e2e8f0'),
                background: active ? '#eef2ff' : '#fff',
                color: active ? '#3730a3' : '#475569',
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
            >
              {ps.icon} {ps.label}
            </button>
          );
        })}
      </div>

      {/* Contenu principal scrollable */}
      <main style={{ flex: 1, overflowY: 'auto', padding: 14, maxWidth: 960, width: '100%', margin: '0 auto', boxSizing: 'border-box', display: 'grid', gap: 14, alignContent: 'start' }}>
        {/* Recherche universelle toujours accessible */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 12, display: 'grid', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Que recherchez-vous aujourd’hui ?</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (view !== 'home') setView('home');
              }}
              placeholder="Ex : Groupe électrogène 25 kVA, Bétonnière, Pièces, Installation..."
              style={{ flex: 1, padding: '10px 12px', borderRadius: 12, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{ padding: '0 12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
              >
                ✕
              </button>
            )}
          </div>
          {/* Séparation claire Univers A / Univers B */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              ['all', 'Tout l’écosystème'],
              ['equipmall_direct', '🔵 EQUIPMALL Direct'],
              ['marketplace', '🟢 Marketplaces Vendeurs'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setUniverseFilter(k);
                  setView('home');
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  border: '1px solid ' + (universeFilter === k ? '#0f172a' : '#e2e8f0'),
                  background: universeFilter === k ? '#0f172a' : '#fff',
                  color: universeFilter === k ? '#fff' : '#334155',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Vue ACCUEIL / RECHERCHE UNIVERSELLE */}
        {view === 'home' && (
          <>
            {/* Explorer les marketplaces (4 visibles + tiroir "Tous les marketplaces") */}
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13, color: '#0f172a' }}>Explorer les marketplaces</strong>
                <button
                  type="button"
                  onClick={() => setShowAllMarkets((v) => !v)}
                  style={{ border: 'none', background: 'transparent', color: '#4f46e5', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  {showAllMarkets ? 'Réduire' : `Tous les marketplaces (${MARKETPLACES_V8.length}) →`}
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                {visibleMarkets.map((m) => {
                  const active = activeMarket === m.slug;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => setActiveMarket(active ? 'all' : m.slug)}
                      style={{
                        textAlign: 'left',
                        padding: 10,
                        borderRadius: 12,
                        border: '1px solid ' + (active ? '#4f46e5' : '#e2e8f0'),
                        background: active ? '#eef2ff' : '#fff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{m.icon} {m.shortLabel}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{m.path}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Raccourcis adaptés au profil (Particulier reste ultra-simple, Pro & Entreprise voient leurs outils) */}
            {persona !== 'individual' && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setView('rfq')}
                  style={{ flex: 1, minWidth: 160, padding: 11, borderRadius: 12, border: '1px solid #c7d2fe', background: '#eef2ff', color: '#312e81', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
                >
                  📑 Demandes inversées (RFQ / LOI)
                </button>
                <button
                  type="button"
                  onClick={() => setView('crossborder')}
                  style={{ flex: 1, minWidth: 160, padding: 11, borderRadius: 12, border: '1px solid #bae6fd', background: '#f0f9ff', color: '#075985', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
                >
                  🌍 Transfrontalier & Cycle de vie
                </button>
                {persona === 'business' && (
                  <button
                    type="button"
                    onClick={() => setView('account')}
                    style={{ flex: 1, minWidth: 160, padding: 11, borderRadius: 12, border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#065f46', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
                  >
                    🏪 Seller & Business Center
                  </button>
                )}
              </div>
            )}

            {/* Résultats de recherche universelle */}
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>
                {searchResults.length} référence{searchResults.length > 1 ? 's' : ''} trouvée{searchResults.length > 1 ? 's' : ''}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                {searchResults.slice(0, 24).map((prod) => {
                  const bestOffer = prod.offers[0];
                  const priceInfo = formatProductPrice(
                    { price: bestOffer?.priceXof || 0, priceOnQuote: bestOffer?.pricingMode !== 'public', name: prod.name },
                    { lang, currency }
                  );
                  return (
                    <div
                      key={prod.id}
                      style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      {prod.image && (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          loading="lazy"
                          style={{ width: '100%', height: 120, objectFit: 'contain', borderRadius: 10, background: '#f8fafc' }}
                        />
                      )}
                      <div style={{ fontSize: 11, color: '#4f46e5', fontWeight: 700 }}>
                        {bestOffer?.channel === 'equipmall_direct' ? '🔵 EQUIPMALL Direct' : '🟢 Marketplace'} · {prod.offers.length} offre{prod.offers.length > 1 ? 's' : ''}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>{prod.name}</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: priceInfo.isQuote ? '#b45309' : '#4f46e5', marginTop: 'auto' }}>
                        {priceInfo.formatted}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProductId(prod.id);
                          setView('comparator');
                        }}
                        style={{ padding: '7px 10px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                      >
                        Comparer les offres →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Vue COMPARATEUR MULTI-OFFRES */}
        {view === 'comparator' && (
          <div style={{ display: 'grid', gap: 10 }}>
            <button
              type="button"
              onClick={() => setView('home')}
              style={{ justifySelf: 'start', border: 'none', background: 'transparent', color: '#4f46e5', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
            >
              ← Retour aux résultats
            </button>
            <OfferComparatorCard
              product={selectedProduct}
              lang={lang}
              currency={currency}
              onSelectOffer={(prod, offer) => {
                onAddToCart?.({
                  id: prod.id,
                  name: prod.name,
                  price: offer.priceXof,
                  image: prod.image,
                  seller: offer.sellerName,
                });
              }}
              onOpenRfq={(prod) => {
                setRfqTarget(prod);
                setView('rfq');
              }}
              onOpenCrossBorder={(prod, offer) => {
                setCrossBorderTarget({ name: prod.name, priceXof: offer.priceXof, sellerCountry: offer.sellerCountry });
                setView('crossborder');
              }}
            />
          </div>
        )}

        {/* Vue RFQ / LOI */}
        {view === 'rfq' && (
          <RfqAndLoiCenter
            initialProduct={rfqTarget}
            defaultCountry={countryCode}
            isSellerMode={persona === 'business'}
          />
        )}

        {/* Vue TRANSFRONTALIER & CYCLE DE VIE */}
        {view === 'crossborder' && (
          <CrossBorderAndLifecyclePanel
            initialEquipment={crossBorderTarget}
            defaultDestination={countryCode}
          />
        )}

        {/* Vue MON ESPACE (Buyer / Seller / Business Center) */}
        {view === 'account' && (
          <AccountCentersHub
            products={catalogV8}
            defaultCountry={countryCode}
            onOfferAdded={() => setRefreshTick((t) => t + 1)}
          />
        )}
      </main>

      {/* Barre de navigation basse mobile-first (4 entrées claires max) */}
      <nav
        style={{
          background: '#fff',
          borderTop: '1px solid #e2e8f0',
          padding: '8px 10px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 4,
        }}
      >
        {[
          ['home', '🏠', 'Accueil'],
          ['rfq', '📑', 'Devis / RFQ'],
          ['crossborder', '🌍', 'Import & SAV'],
          ['account', '👤', 'Mon Espace'],
        ].map(([k, ic, lbl]) => {
          const active = view === k || (k === 'home' && view === 'comparator');
          return (
            <button
              key={k}
              type="button"
              onClick={() => setView(k)}
              style={{
                border: 'none',
                background: active ? '#eef2ff' : 'transparent',
                color: active ? '#4f46e5' : '#475569',
                borderRadius: 10,
                padding: '6px 4px',
                fontSize: 11,
                fontWeight: active ? 800 : 600,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <span style={{ fontSize: 16 }}>{ic}</span>
              <span>{lbl}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
