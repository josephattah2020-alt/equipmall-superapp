import React, { useEffect, useMemo, useState } from 'react';
import {
  EARN_EVENT,
  buildProductPromoText,
  buildShopUrl,
  captureUrlEarnAttribution,
  computeWalletBalances,
  fetchCloudCommissions,
  fetchCloudEarnShops,
  fetchCloudPayouts,
  getMyShopSlug,
  loadEarnConfig,
  loadLocalCommissions,
  loadLocalEarnShops,
  loadLocalPayouts,
  requestEarnPayout,
  slugifyShop,
  upsertEarnShop,
} from '../../services/earnAffiliateEngine';

const PAYOUT_CHANNELS = [
  'Mixx by Yas (TMoney)',
  'Moov Money / Flooz',
  'Orange Money',
  'MTN MoMo',
  'Wave',
  'Carte Bancaire / Virement IBAN',
];

function getBestDirectPriceXof(product) {
  if (!product) return 0;
  if (Array.isArray(product.offers) && product.offers.length > 0) {
    const direct = product.offers.find((o) => o.channel === 'equipmall_direct') || product.offers[0];
    return Number(direct?.priceXof || direct?.price || 0);
  }
  return Number(product.priceXof || product.price || 0);
}

function getProductThumb(product) {
  if (!product) return '/icons/icon-192.png';
  return product.image || product.imageUrl || (Array.isArray(product.images) && product.images[0]) || '/icons/icon-192.png';
}

export default function EquipmallEarnHub({ catalogV8 = [], onOpenProduct }) {
  const [shops, setShops] = useState(() => loadLocalEarnShops());
  const [cfg, setCfg] = useState(() => loadEarnConfig());
  const [activeShopSlug, setActiveShopSlug] = useState(null);
  const [showPortal, setShowPortal] = useState(false);
  const [portalTab, setPortalTab] = useState('shop'); // 'shop' | 'products' | 'promo' | 'wallet'
  const [searchTerm, setSearchTerm] = useState('');
  const [notice, setNotice] = useState('');
  const [payoutAmount, setPayoutAmount] = useState('');

  // Catalogue officiel EQUIPMALL Direct (distinct des vendeurs tiers)
  const directCatalog = useMemo(() => {
    const list = Array.isArray(catalogV8) ? catalogV8 : [];
    const onlyDirect = list.filter((p) => Array.isArray(p.offers) && p.offers.some((o) => o.channel === 'equipmall_direct'));
    return onlyDirect.length > 0 ? onlyDirect : list;
  }, [catalogV8]);

  const mySlug = getMyShopSlug();
  const myShop = useMemo(() => shops.find((s) => s.slug === mySlug) || null, [shops, mySlug]);

  // Formulaire de création / édition de boutique privée
  const [shopName, setShopName] = useState(myShop?.shopName || '');
  const [ownerName, setOwnerName] = useState(myShop?.ownerName || '');
  const [ownerPhone, setOwnerPhone] = useState(myShop?.ownerPhone || '');
  const [ownerEmail, setOwnerEmail] = useState(myShop?.ownerEmail || '');
  const [bio, setBio] = useState(myShop?.bio || '');
  const [sponsorRef, setSponsorRef] = useState(myShop?.sponsorRefCode || '');
  const [payoutChannel, setPayoutChannel] = useState(myShop?.payoutChannel || PAYOUT_CHANNELS[0]);
  const [payoutAccount, setPayoutAccount] = useState(myShop?.payoutAccount || '');

  useEffect(() => {
    const { activeShopSlug: urlSlug } = captureUrlEarnAttribution();
    if (urlSlug) setActiveShopSlug(urlSlug);

    const sync = async () => {
      const [s] = await Promise.all([fetchCloudEarnShops(), fetchCloudCommissions(), fetchCloudPayouts()]);
      setShops(s);
      setCfg(loadEarnConfig());
    };
    sync();

    const onUpd = () => {
      setShops(loadLocalEarnShops());
      setCfg(loadEarnConfig());
    };
    window.addEventListener(EARN_EVENT, onUpd);
    return () => window.removeEventListener(EARN_EVENT, onUpd);
  }, []);

  useEffect(() => {
    if (myShop) {
      setShopName(myShop.shopName);
      setOwnerName(myShop.ownerName);
      setOwnerPhone(myShop.ownerPhone);
      setOwnerEmail(myShop.ownerEmail);
      setBio(myShop.bio);
      setSponsorRef(myShop.sponsorRefCode || '');
      setPayoutChannel(myShop.payoutChannel || PAYOUT_CHANNELS[0]);
      setPayoutAccount(myShop.payoutAccount || '');
    }
  }, [myShop?.slug]);

  const activeShop = useMemo(
    () => (activeShopSlug ? shops.find((s) => s.slug === activeShopSlug) || null : null),
    [shops, activeShopSlug]
  );

  const activeShopProducts = useMemo(() => {
    if (!activeShop) return [];
    const ids = new Set(activeShop.productIds || []);
    const matched = directCatalog.filter((p) => ids.has(String(p.id)));
    return matched.length > 0 ? matched : directCatalog.slice(0, 8);
  }, [activeShop, directCatalog]);

  const filteredDirectCatalog = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return directCatalog.slice(0, 30);
    return directCatalog
      .filter((p) => String(p.title || p.name || '').toLowerCase().includes(q))
      .slice(0, 30);
  }, [directCatalog, searchTerm]);

  const wallet = useMemo(
    () => (myShop ? computeWalletBalances(myShop.slug) : { pendingXof: 0, availableXof: 0, totalEarnedXof: 0, salesCount: 0 }),
    [myShop, shops]
  );

  const myCommissions = useMemo(
    () => (myShop ? loadLocalCommissions().filter((c) => c.shopSlug === myShop.slug) : []),
    [myShop, shops]
  );

  const myPayouts = useMemo(
    () => (myShop ? loadLocalPayouts().filter((p) => p.shopSlug === myShop.slug) : []),
    [myShop, shops]
  );

  const handleSaveShop = async (e) => {
    e.preventDefault();
    if (!shopName.trim() || !ownerName.trim()) {
      setNotice('Indiquez le nom de votre boutique et votre nom complet.');
      return;
    }
    const defaultIds = myShop?.productIds?.length
      ? myShop.productIds
      : directCatalog.slice(0, 6).map((p) => String(p.id));
    const saved = await upsertEarnShop({
      slug: myShop?.slug || slugifyShop(shopName),
      shopName,
      ownerName,
      ownerPhone,
      ownerEmail,
      bio,
      sponsorRefCode: sponsorRef,
      payoutChannel,
      payoutAccount: payoutAccount || ownerPhone,
      productIds: defaultIds,
    });
    setNotice(`✅ Boutique privée "${saved.shopName}" prête ! Lien : ${buildShopUrl(saved.slug)}`);
    setPortalTab('products');
  };

  const toggleProductInMyShop = async (productId) => {
    if (!myShop) return;
    const idStr = String(productId);
    const exists = (myShop.productIds || []).includes(idStr);
    const nextIds = exists
      ? myShop.productIds.filter((x) => x !== idStr)
      : [...(myShop.productIds || []), idStr];
    await upsertEarnShop({ ...myShop, productIds: nextIds });
  };

  const copyText = (txt, label) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    setNotice(`📋 ${label} copié !`);
    setTimeout(() => setNotice(''), 2200);
  };

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    if (!myShop) return;
    const amt = Number(payoutAmount);
    const res = await requestEarnPayout(myShop, amt);
    if (!res.ok) {
      setNotice(`⚠️ ${res.error}`);
    } else {
      setNotice(`✅ Demande de retrait de ${amt.toLocaleString('fr-FR')} FCFA envoyée (${myShop.payoutChannel}).`);
      setPayoutAmount('');
    }
  };

  return (
    <>
      {/* 1. MODE BOUTIQUE PRIVÉE (?shop=slug) — Vitrine dédiée de l'e-vendeur */}
      {activeShopSlug && (
        <section
          style={{
            margin: '0 0 14px',
            padding: 14,
            borderRadius: 18,
            background: '#FFFFFF',
            border: '2px solid #EA580C',
            boxShadow: '0 8px 26px rgba(19,13,46,0.1)',
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #130D2E 0%, #4C1D95 100%)',
              color: '#FFFFFF',
              borderRadius: 14,
              padding: 14,
              marginBottom: 12,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#FDBA74', textTransform: 'uppercase' }}>
                🏪 Boutique Privée Partenaire EQUIPMALL EARN · Vérifiée
              </div>
              <h2 style={{ margin: '4px 0 4px', fontSize: 19, fontWeight: 900 }}>
                {activeShop ? activeShop.shopName : `Boutique @${activeShopSlug}`}
              </h2>
              <div style={{ fontSize: 12, color: '#E2E8F0' }}>
                {activeShop?.bio || 'Sélection officielle du catalogue EQUIPMALL avec paiement sécurisé Escrow MTCN.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveShopSlug(null);
                if (typeof window !== 'undefined') {
                  const u = new URL(window.location.href);
                  u.searchParams.delete('shop');
                  window.history.replaceState({}, '', u.toString());
                }
              }}
              style={{
                padding: '7px 11px',
                borderRadius: 9,
                border: '1px solid rgba(255,255,255,0.28)',
                background: 'rgba(255,255,255,0.12)',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Tout EQUIPMALL →
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: 10,
            }}
          >
            {activeShopProducts.map((p) => {
              const priceXof = getBestDirectPriceXof(p);
              return (
                <div
                  key={p.id}
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    background: '#F8FAFC',
                    minWidth: 0,
                  }}
                >
                  <img
                    src={getProductThumb(p)}
                    alt={p.title || p.name}
                    style={{ width: '100%', height: 105, objectFit: 'cover', borderRadius: 9, background: '#fff' }}
                  />
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', lineHeight: 1.25 }}>
                    {String(p.title || p.name || 'Équipement EQUIPMALL').slice(0, 52)}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#EA580C' }}>
                    {priceXof > 0 ? `${Math.round(priceXof).toLocaleString('fr-FR')} FCFA` : 'Sur devis pro'}
                  </div>
                  <button
                    type="button"
                    onClick={() => typeof onOpenProduct === 'function' && onOpenProduct(p)}
                    style={{
                      marginTop: 'auto',
                      padding: '7px 8px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'linear-gradient(135deg, #EA580C, #F97316)',
                      color: '#FFFFFF',
                      fontSize: 11,
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    🛡️ Commander / Devis
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. BANDEAU COMPACT "EQUIPMALL EARN — DEVENEZ E-VENDEUR" */}
      <section
        style={{
          margin: '0 0 14px',
          padding: '14px',
          borderRadius: 16,
          background: 'linear-gradient(135deg, #FFF7ED 0%, #F5F3FF 100%)',
          border: '1.5px solid #FDBA74',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0, flex: '1 1 220px' }}>
          <div style={{ fontSize: 11, fontWeight: 900, color: '#C2410C', textTransform: 'uppercase' }}>
            💰 EQUIPMALL EARN · Programme E-Vendeurs ({cfg.defaultCommissionPct}% de commission)
          </div>
          <div style={{ fontSize: 14, fontWeight: 900, color: '#130D2E', marginTop: 2 }}>
            Créez votre boutique privée gratuite avec le catalogue EQUIPMALL
          </div>
          <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>
            Partagez votre lien sur WhatsApp, TikTok ou Facebook et encaissez vos commissions sur Mobile Money ou Carte Bancaire.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPortal(true)}
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            border: 'none',
            background: 'linear-gradient(135deg, #130D2E 0%, #5B21B6 100%)',
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 900,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {myShop ? '🏪 Ouvrir Ma Boutique Earn' : '🚀 Créer Ma Boutique E-Vendeur'}
        </button>
      </section>

      {/* 3. PORTAIL E-VENDEUR (MODAL COMPLET 4 ONGLETS) */}
      {showPortal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99992,
            background: 'rgba(15, 10, 36, 0.78)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 12,
          }}
          onClick={() => setShowPortal(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 640,
              maxHeight: '90vh',
              background: '#FFFFFF',
              borderRadius: 20,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div
              style={{
                background: 'linear-gradient(135deg, #130D2E 0%, #4C1D95 100%)',
                color: '#FFFFFF',
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#FDBA74' }}>
                  EQUIPMALL EARN · RÉSEAU D&apos;E-VENDEURS ({cfg.defaultCommissionPct}% + {cfg.sponsorBonusPct}% PARRAINAGE)
                </div>
                <div style={{ fontSize: 16, fontWeight: 900 }}>
                  {myShop ? `🏪 ${myShop.shopName}` : 'Créer votre Boutique Privée E-Vendeur'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPortal(false)}
                style={{
                  border: 'none',
                  background: 'rgba(255,255,255,0.18)',
                  color: '#fff',
                  width: 30,
                  height: 30,
                  borderRadius: 99,
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {/* Onglets */}
            <div style={{ display: 'flex', gap: 6, padding: '10px 14px', borderBottom: '1px solid #E2E8F0', overflowX: 'auto' }}>
              {[
                ['shop', '🏪 Ma Boutique'],
                ['products', `📦 Produits (${myShop?.productIds?.length || 0})`],
                ['promo', '📲 Lien, QR & Promo'],
                ['wallet', `💰 Wallet (${wallet.availableXof.toLocaleString('fr-FR')} F)`],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPortalTab(id)}
                  style={{
                    flex: '0 0 auto',
                    padding: '7px 11px',
                    borderRadius: 10,
                    border: portalTab === id ? 'none' : '1px solid #CBD5E1',
                    background: portalTab === id ? '#EA580C' : '#F8FAFC',
                    color: portalTab === id ? '#FFFFFF' : '#334155',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Contenu scrollable */}
            <div style={{ padding: 14, overflowY: 'auto', flex: 1 }}>
              {notice && (
                <div
                  style={{
                    marginBottom: 10,
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: '#ECFDF5',
                    border: '1px solid #6EE7B7',
                    color: '#065F46',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {notice}
                </div>
              )}

              {/* ONGLET 1 : MA BOUTIQUE */}
              {portalTab === 'shop' && (
                <form onSubmit={handleSaveShop} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    type="text"
                    required
                    placeholder="Nom de votre boutique privée (ex: Kossi Énergie & BTP)"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                    <input
                      type="text"
                      required
                      placeholder="Votre nom complet"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp / Mobile Money (+228...)"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                    <input
                      type="email"
                      placeholder="Email (optionnel)"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    />
                    <input
                      type="text"
                      placeholder="Code parrain 1TPE (optionnel)"
                      value={sponsorRef}
                      onChange={(e) => setSponsorRef(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Slogan / Bio de votre boutique privée..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                    <select
                      value={payoutChannel}
                      onChange={(e) => setPayoutChannel(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    >
                      {PAYOUT_CHANNELS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Numéro Mobile Money ou IBAN / Carte"
                      value={payoutAccount}
                      onChange={(e) => setPayoutAccount(e.target.value)}
                      style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: '11px 14px',
                      borderRadius: 12,
                      border: 'none',
                      background: 'linear-gradient(135deg, #EA580C, #F97316)',
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    ✅ Enregistrer & Activer ma Boutique Privée
                  </button>
                </form>
              )}

              {/* ONGLET 2 : EMPILER PRODUITS DU CATALOGUE OFFICIEL EQUIPMALL */}
              {portalTab === 'products' && (
                <div>
                  {!myShop ? (
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>
                      Créez d&apos;abord votre boutique dans l&apos;onglet « 🏪 Ma Boutique » pour empiler les produits EQUIPMALL.
                    </div>
                  ) : (
                    <>
                      <input
                        type="search"
                        placeholder="Rechercher un produit du catalogue EQUIPMALL..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, marginBottom: 10 }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {filteredDirectCatalog.map((p) => {
                          const idStr = String(p.id);
                          const checked = (myShop.productIds || []).includes(idStr);
                          const priceXof = getBestDirectPriceXof(p);
                          const estComm = Math.round((priceXof * cfg.defaultCommissionPct) / 100);
                          return (
                            <div
                              key={idStr}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 10,
                                padding: 9,
                                borderRadius: 12,
                                border: checked ? '1.5px solid #EA580C' : '1px solid #E2E8F0',
                                background: checked ? '#FFF7ED' : '#F8FAFC',
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A' }}>
                                  {String(p.title || p.name || 'Produit EQUIPMALL').slice(0, 56)}
                                </div>
                                <div style={{ fontSize: 11, color: '#475569' }}>
                                  Prix : {priceXof > 0 ? `${Math.round(priceXof).toLocaleString('fr-FR')} FCFA` : 'Sur devis'} ·{' '}
                                  <strong style={{ color: '#047857' }}>
                                    Gain : ~{estComm > 0 ? `${estComm.toLocaleString('fr-FR')} FCFA` : `${cfg.defaultCommissionPct}%`}
                                  </strong>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleProductInMyShop(idStr)}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: 8,
                                  border: 'none',
                                  background: checked ? '#EA580C' : '#130D2E',
                                  color: '#FFFFFF',
                                  fontSize: 11,
                                  fontWeight: 800,
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                }}
                              >
                                {checked ? '✓ Empilé' : '+ Ajouter'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ONGLET 3 : LIEN PRIVÉ, QR CODE & KIT PROMO WHATSAPP / TIKTOK */}
              {portalTab === 'promo' && (
                <div>
                  {!myShop ? (
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>
                      Créez d&apos;abord votre boutique dans l&apos;onglet « 🏪 Ma Boutique ».
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ padding: 12, borderRadius: 12, background: '#F5F3FF', border: '1px solid #DDD6FE' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#5B21B6' }}>
                          VOTRE LIEN BOUTIQUE PRIVÉE (Attribution {cfg.attributionDays} jours)
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 900, color: '#130D2E', wordBreak: 'break-all', margin: '4px 0 8px' }}>
                          {buildShopUrl(myShop.slug)}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => copyText(buildShopUrl(myShop.slug), 'Lien boutique')}
                            style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: '#EA580C', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                          >
                            📋 Copier le lien
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveShopSlug(myShop.slug);
                              setShowPortal(false);
                            }}
                            style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #5B21B6', background: '#fff', color: '#5B21B6', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                          >
                            👁️ Voir ma boutique
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(buildProductPromoText(myShop, myShop.shopName, 0))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ padding: '7px 12px', borderRadius: 9, background: '#16A34A', color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}
                          >
                            💬 Partager sur WhatsApp
                          </a>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 12, border: '1px solid #E2E8F0' }}>
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(buildShopUrl(myShop.slug))}`}
                          alt="QR Code Boutique Privée"
                          width={100}
                          height={100}
                          style={{ borderRadius: 8, border: '1px solid #E2E8F0' }}
                        />
                        <div style={{ fontSize: 12, color: '#334155' }}>
                          <div style={{ fontWeight: 900, color: '#130D2E', marginBottom: 3 }}>
                            QR Code Officiel · Code Parrain : {myShop.refCode}
                          </div>
                          Imprimez ce QR Code ou partagez-le en statut WhatsApp / TikTok. Chaque scan ouvre votre boutique privée et verrouille vos commissions pendant {cfg.attributionDays} jours.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ONGLET 4 : WALLET DOUBLE SOLDE & RETRAITS MOBILE MONEY / CARTE */}
              {portalTab === 'wallet' && (
                <div>
                  {!myShop ? (
                    <div style={{ fontSize: 12.5, color: '#64748B' }}>
                      Créez d&apos;abord votre boutique dans l&apos;onglet « 🏪 Ma Boutique ».
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                        <div style={{ padding: 12, borderRadius: 12, background: '#ECFDF5', border: '1px solid #6EE7B7' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: '#047857' }}>SOLDE DISPONIBLE</div>
                          <div style={{ fontSize: 19, fontWeight: 900, color: '#065F46' }}>
                            {wallet.availableXof.toLocaleString('fr-FR')} FCFA
                          </div>
                        </div>
                        <div style={{ padding: 12, borderRadius: 12, background: '#FFFBEB', border: '1px solid #FCD34D' }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: '#B45309' }}>EN ATTENTE (MTCN)</div>
                          <div style={{ fontSize: 19, fontWeight: 900, color: '#92400E' }}>
                            {wallet.pendingXof.toLocaleString('fr-FR')} FCFA
                          </div>
                        </div>
                      </div>

                      <form onSubmit={handleRequestPayout} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <input
                          type="number"
                          min={cfg.minPayoutXof}
                          placeholder={`Montant à retirer (min. ${cfg.minPayoutXof.toLocaleString('fr-FR')} FCFA)`}
                          value={payoutAmount}
                          onChange={(e) => setPayoutAmount(e.target.value)}
                          style={{ flex: '1 1 180px', padding: '9px 11px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
                        />
                        <button
                          type="submit"
                          style={{
                            padding: '9px 14px',
                            borderRadius: 10,
                            border: 'none',
                            background: '#130D2E',
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 900,
                            cursor: 'pointer',
                          }}
                        >
                          💸 Retirer vers {myShop.payoutChannel.split(' ')[0]}
                        </button>
                      </form>

                      <div style={{ fontSize: 12, fontWeight: 800, color: '#130D2E' }}>
                        Commissions ({myCommissions.length}) · Retraits ({myPayouts.length})
                      </div>
                      {myPayouts.map((po) => (
                        <div key={po.id} style={{ padding: 8, borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                          <span>{po.amountXof.toLocaleString('fr-FR')} FCFA → {po.channel} ({po.account})</span>
                          <strong style={{ color: po.status === 'PAID' ? '#16A34A' : '#D97706' }}>{po.status}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
