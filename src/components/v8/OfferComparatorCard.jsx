import React, { useMemo, useState } from 'react';
import { formatProductPrice } from '../../utils/pricingEngine.ts';
import { checkELivretEligibility, resolveOfferModeV3 } from '../../services/v3NormativeEngine.ts';

const MODE_BADGE = {
  local: { label: 'Offre locale', bg: '#dcfce7', color: '#166534' },
  international: { label: 'Offre internationale', bg: '#e0f2fe', color: '#075985' },
  on_order: { label: 'Sur commande', bg: '#fef3c7', color: '#92400e' },
  quote_sourcing: { label: 'Devis / Sourcing', bg: '#f3e8ff', color: '#6b21a8' },
};

function fmtPrice(amountXof, name, lang, currency) {
  const n = Number(amountXof || 0);
  if (n <= 0) return 'Sur devis';
  try {
    const info = formatProductPrice({ price: n, priceOnQuote: false, name: name || '' }, { lang, currency });
    if (typeof info === 'string') return info;
    return info?.formatted || `${n.toLocaleString('fr-FR')} FCFA`;
  } catch {
    return `${n.toLocaleString('fr-FR')} FCFA`;
  }
}

function toEmbedVideoUrl(url) {
  const s = String(url || '').trim();
  if (!s) return null;
  const yt = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  if (yt) return { type: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}?rel=0` };
  return { type: 'video', src: s };
}

/**
 * EQUIPMALL V9.9 — Fiche Produit Style Alibaba (Galerie Multi-Photos + Vidéo + Description Étendue + Chat Multi-Fournisseurs)
 */
export default function OfferComparatorCard({
  product,
  lang = 'fr',
  currency = 'XOF',
  buyerCountry = 'TG',
  onSelectOffer,
  onOpenRfq,
  onOpenCrossBorder,
  onOpenELivret,
  onOpenSupplierChat,
  onFilterBySeller,
  onNotify,
}) {
  const [sortBy, setSortBy] = useState('price');
  const [channelFilter, setChannelFilter] = useState('all');
  const [mediaTab, setMediaTab] = useState('photos'); // 'photos' | 'video'
  const [photoIdx, setPhotoIdx] = useState(0);
  const [videoIdx, setVideoIdx] = useState(0);
  const [descExpanded, setDescExpanded] = useState(true);
  const [zoomPhoto, setZoomPhoto] = useState(null);

  const photos = useMemo(() => {
    const list = [];
    if (product?.image) list.push(product.image);
    if (Array.isArray(product?.images)) {
      for (const img of product.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    if (Array.isArray(product?.gallery)) {
      for (const img of product.gallery) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list.length > 0 ? list : ['/assets/logo.svg'];
  }, [product]);

  const videos = useMemo(() => {
    const list = [];
    if (product?.videoUrl) list.push(product.videoUrl);
    if (Array.isArray(product?.videos)) {
      for (const v of product.videos) {
        if (v && !list.includes(v)) list.push(v);
      }
    }
    return list;
  }, [product]);

  const offers = useMemo(() => {
    const raw = Array.isArray(product?.offers) ? product.offers : [];
    const filtered = raw.filter((o) => channelFilter === 'all' || o.channel === channelFilter);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'leadTime') return (a.leadTimeDays || 99) - (b.leadTimeDays || 99);
      if (sortBy === 'rating') return (b.sellerRating || 0) - (a.sellerRating || 0);
      const pa = a.priceXof > 0 ? a.priceXof : Number.MAX_SAFE_INTEGER;
      const pb = b.priceXof > 0 ? b.priceXof : Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  }, [product, sortBy, channelFilter]);

  const primaryOffer = offers[0] || product?.offers?.[0] || {
    id: `${product?.id || 'item'}-default`,
    sellerName: product?.seller || 'EQUIPMALL Officiel',
    sellerCountry: product?.originCountry || 'TG',
    sellerCity: 'Lomé',
    priceXof: Number(product?.priceXof || product?.price_xof || product?.price || 0),
    leadTimeDays: 2,
    warrantyMonths: 6,
    sellerRating: 4.9,
    verified: true,
    channel: 'equipmall_direct',
  };

  const extendedDescription = useMemo(() => {
    if (!product) return '';
    const base = String(product.longDescription || product.description || '').trim();
    if (base.length >= 140) return base;
    const parts = [
      base || `${product.name} — équipement sélectionné dans l’écosystème officiel EQUIPMALL (${product.division || 'Catalogue officiel'}).`,
      `Classé sous le référentiel officiel ${product.taxCode || 'EQUIPMALL'} (${product.division || 'Division'} › ${product.sector || 'Secteur'} › ${product.category || 'Catégorie'}).`,
      `Disponible pour commande directe ou approvisionnement B2B/B2G avec contrôle qualité, facturation transparente par ${primaryOffer.sellerName}, livraison locale dans les 10 pays pilotes et expédition internationale FOB/CIF vers 249 pays sous protection Séquestre MTCN.`,
    ];
    return parts.join('\n\n');
  }, [product, primaryOffer]);

  if (!product) return null;

  const basePriceXof = Number(primaryOffer.priceXof || 0);
  const safePhotoIdx = Math.min(photoIdx, Math.max(0, photos.length - 1));
  const activeVideo = videos[videoIdx] ? toEmbedVideoUrl(videos[videoIdx]) : null;

  const specsRows = [
    ['Code Taxonomie', product.taxCode || 'EQUIPMALL-STD'],
    ['Division officielle', product.division || 'Équipements'],
    ['Secteur', product.sector || 'Général'],
    ['Catégorie', product.category || product.cat || 'Standard'],
    ['Marque / Fabricant', product.brand || 'Vérifié EQUIPMALL'],
    ['Fournisseur principal', primaryOffer.sellerName],
    ['Origine & Stock', `${primaryOffer.sellerCity || 'Hub'}, ${primaryOffer.sellerCountry || 'TG'}`],
    ['Garantie & SAV', `${primaryOffer.warrantyMonths || 6} mois · Support technique`],
    ['Délai estimé', `~${primaryOffer.leadTimeDays || 3} jours`],
    ['Protection paiement', 'Séquestre MTCN · Trade Assurance EQUIPMALL'],
  ];

  return (
    <div style={{ display: 'grid', gap: 14, paddingBottom: 152, color: '#0f172a' }}>
      {/* 1. GALERIE MEDIA STYLE ALIBABA (MULTI-PHOTOS + VIDÉO) */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ position: 'relative', background: '#f8fafc', minHeight: 250, maxHeight: 340, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {mediaTab === 'photos' ? (
            <>
              <img
                src={photos[safePhotoIdx]}
                alt={product.name}
                onClick={() => setZoomPhoto(photos[safePhotoIdx])}
                style={{ width: '100%', height: 280, objectFit: 'contain', cursor: 'zoom-in', display: 'block', padding: 8, boxSizing: 'border-box' }}
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Photo précédente"
                    onClick={() => setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(15,23,42,.15)', background: 'rgba(255,255,255,.92)', color: '#0f172a', fontWeight: 900, cursor: 'pointer' }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Photo suivante"
                    onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(15,23,42,.15)', background: 'rgba(255,255,255,.92)', color: '#0f172a', fontWeight: 900, cursor: 'pointer' }}
                  >
                    ›
                  </button>
                </>
              )}
            </>
          ) : (
            <div style={{ width: '100%', height: 280, background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexDirection: 'column', gap: 10, padding: 14, boxSizing: 'border-box' }}>
              {activeVideo ? (
                activeVideo.type === 'iframe' ? (
                  <iframe
                    src={activeVideo.src}
                    title={`Vidéo ${product.name}`}
                    style={{ width: '100%', height: '100%', border: 'none', borderRadius: 10 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={activeVideo.src} controls style={{ width: '100%', height: '100%', maxHeight: 260, borderRadius: 10, background: '#000' }} />
                )
              ) : (
                <>
                  <div style={{ fontSize: 34 }}>🎬</div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, textAlign: 'center' }}>Vidéo de démonstration sur demande</div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'center', maxWidth: 320 }}>
                    Demandez au fournisseur une vidéo en direct (test machine, inspection atelier ou déballage) via la messagerie intégrée.
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSupplierChat?.(product, primaryOffer)}
                    style={{ padding: '8px 14px', borderRadius: 999, border: 'none', background: '#ea580c', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                  >
                    💬 Demander une vidéo au fournisseur
                  </button>
                </>
              )}
            </div>
          )}

          {/* Pill Toggle Photos 1/N | Vidéo (Exact Alibaba style) */}
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'inline-flex',
              background: 'rgba(15,23,42,.72)',
              backdropFilter: 'blur(6px)',
              borderRadius: 999,
              padding: 3,
              gap: 3,
            }}
          >
            <button
              type="button"
              onClick={() => setMediaTab('photos')}
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                border: 'none',
                background: mediaTab === 'photos' ? '#fff' : 'transparent',
                color: mediaTab === 'photos' ? '#0f172a' : '#f8fafc',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Photos {safePhotoIdx + 1}/{photos.length}
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('video')}
              style={{
                padding: '4px 12px',
                borderRadius: 999,
                border: 'none',
                background: mediaTab === 'video' ? '#fff' : 'transparent',
                color: mediaTab === 'video' ? '#0f172a' : '#f8fafc',
                fontSize: 11.5,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ▶ Vidéo{videos.length > 0 ? ` (${videos.length})` : ''}
            </button>
          </div>
        </div>

        {/* Bandeau miniatures si plusieurs photos */}
        {photos.length > 1 && mediaTab === 'photos' && (
          <div style={{ display: 'flex', gap: 8, padding: '8px 12px', overflowX: 'auto', borderTop: '1px solid #f1f5f9', background: '#fff' }}>
            {photos.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setPhotoIdx(i)}
                style={{
                  width: 54,
                  height: 54,
                  padding: 2,
                  borderRadius: 9,
                  border: i === safePhotoIdx ? '2px solid #5b21b6' : '1px solid #e2e8f0',
                  background: '#f8fafc',
                  flexShrink: 0,
                  cursor: 'pointer',
                  overflow: 'hidden',
                }}
              >
                <img loading="lazy" decoding="async" src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </button>
            ))}
          </div>
        )}

        {/* Titre + Prix dégressifs MOQ style Alibaba */}
        <div style={{ padding: 14, display: 'grid', gap: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#5b21b6', textTransform: 'uppercase' }}>
            {product.taxCode} · {product.division}
          </div>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#0f172a', lineHeight: 1.3 }}>
            {product.name}
          </h1>

          {/* Bloc Prix & Paliers Volume (MOQ) */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            {basePriceXof > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 900, color: '#130d2e' }}>
                    {fmtPrice(basePriceXof, product.name, lang, currency)}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Commande minimale : 1 unité</div>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#5b21b6' }}>
                    {fmtPrice(Math.round(basePriceXof * 0.94), product.name, lang, currency)}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>5–19 unités (-6%)</div>
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: '#ea580c' }}>
                    {fmtPrice(Math.round(basePriceXof * 0.88), product.name, lang, currency)}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>20+ unités (-12%)</div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 16, fontWeight: 900, color: '#ea580c' }}>Sur devis / LOI</div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  Tarification usine & fret CIF calculée sur mesure sous 24h par le fournisseur.
                </div>
              </div>
            )}
          </div>

          {/* Protection des commandes EQUIPMALL */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: '#fff7ed', border: '1px solid #fed7aa' }}>
            <span style={{ fontSize: 20 }}>🛡️</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 900, color: '#9a3412' }}>Protection des commandes EQUIPMALL</div>
              <div style={{ fontSize: 11.5, color: '#7c2d12', lineHeight: 1.35 }}>
                Seules les commandes passées et payées via EQUIPMALL sont protégées gratuitement par le Séquestre MTCN.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CARTE FOURNISSEUR VÉRIFIÉ + ACCÈS CHAT DIRECT */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, fontWeight: 900, color: '#0369a1', background: '#e0f2fe', padding: '2px 8px', borderRadius: 999 }}>
                ✓ Fournisseur Vérifié
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>
                ★ {primaryOffer.sellerRating || 4.9} · {primaryOffer.sellerCity || 'Lomé'}, {primaryOffer.sellerCountry || 'TG'}
              </span>
            </div>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#0f172a', marginTop: 4 }}>
              {primaryOffer.sellerName}
            </div>
            <div style={{ fontSize: 11.5, color: '#64748b' }}>
              Réponse moyenne &lt; 15 min · Expédition locale & export
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onFilterBySeller?.(primaryOffer.sellerName)}
              style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              🏪 Voir le magasin
            </button>
            <button
              type="button"
              onClick={() => onOpenSupplierChat?.(product, primaryOffer)}
              style={{ padding: '7px 12px', borderRadius: 10, border: 'none', background: '#5b21b6', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              💬 Discuter avec ce fournisseur
            </button>
          </div>
        </div>
      </div>

      {/* 3. DESCRIPTION ÉTENDUE & FICHE TECHNIQUE COMPLÈTE */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'grid', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: '#0f172a' }}>
          📋 Description détaillée & Caractéristiques techniques
        </h2>
        <div
          style={{
            fontSize: 13.5,
            color: '#1e293b',
            lineHeight: 1.62,
            whiteSpace: 'pre-line',
            ...(descExpanded
              ? {}
              : {
                  display: '-webkit-box',
                  WebkitLineClamp: 5,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }),
          }}
        >
          {extendedDescription}
        </div>
        {extendedDescription.length > 360 && (
          <button
            type="button"
            onClick={() => setDescExpanded((v) => !v)}
            style={{ justifySelf: 'start', padding: '6px 12px', borderRadius: 8, border: '1px solid #ddd6fe', background: '#f5f3ff', color: '#5b21b6', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
          >
            {descExpanded ? 'Réduire la description ▲' : 'Lire la description complète ▼'}
          </button>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 6, marginTop: 4 }}>
          {specsRows.map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '7px 10px', borderRadius: 8, background: '#f8fafc', border: '1px solid #f1f5f9', fontSize: 12 }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>{k}</span>
              <span style={{ color: '#0f172a', fontWeight: 800, textAlign: 'right' }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. COMPARATEUR MULTI-OFFRES & FOURNISSEURS */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 900, color: '#0f172a' }}>
            {offers.length} {offers.length > 1 ? 'offres disponibles' : 'offre disponible'} · Pays acheteur : {buyerCountry}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {[['all', 'Tous'], ['equipmall_direct', 'EQUIPMALL Direct'], ['marketplace', 'Marketplace']].map(([ch, chLabel]) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  border: channelFilter === ch ? '1.5px solid #5b21b6' : '1px solid #cbd5e1',
                  background: channelFilter === ch ? '#f5f3ff' : '#fff',
                  color: channelFilter === ch ? '#5b21b6' : '#334155',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {chLabel}
              </button>
            ))}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '5px 8px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 11.5, fontWeight: 700, color: '#0f172a', background: '#fff' }}
            >
              <option value="price">Tri : Prix</option>
              <option value="leadTime">Tri : Délai</option>
              <option value="rating">Tri : Note</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {offers.map((offer) => {
            const mode = resolveOfferModeV3(offer, buyerCountry);
            const badge = MODE_BADGE[mode] || MODE_BADGE.international;
            const elivretCheck = checkELivretEligibility(offer, buyerCountry);
            return (
              <div key={offer.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 12, display: 'grid', gap: 8, background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: '#5b21b6', color: '#fff' }}>
                        {offer.channel === 'equipmall_direct' ? 'EQUIPMALL Direct' : 'Marketplace'}
                      </span>
                      <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: badge.bg, color: badge.color }}>
                        {badge.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#0f172a' }}>
                      {offer.sellerName} {offer.verified !== false && <span style={{ color: '#16a34a', fontSize: 12 }}>✓ Vérifié</span>}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                      Origine : {offer.sellerCity || 'Hub'}, {offer.sellerCountry || 'TG'} · Délai ~{offer.leadTimeDays || 2}j · Garantie {offer.warrantyMonths || 6} mois · ★ {offer.sellerRating || 4.9}
                    </div>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#4f46e5', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {offer.priceXof > 0 ? fmtPrice(offer.priceXof, product.name, lang, currency) : 'Sur devis'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {offer.priceXof > 0 ? (
                    <button
                      type="button"
                      onClick={() => onSelectOffer?.(product, offer)}
                      style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#5b21b6', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                    >
                      + Ajouter au panier
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenRfq?.(product)}
                      style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#130d2e', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                    >
                      📄 Demander Devis / LOI
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenSupplierChat?.(product, offer)}
                    style={{ padding: '8px 14px', borderRadius: 10, border: '1.5px solid #5b21b6', background: '#f5f3ff', color: '#5b21b6', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                  >
                    💬 Discuter avec ce fournisseur
                  </button>

                  <button
                    type="button"
                    disabled={!elivretCheck.eligible}
                    onClick={() => {
                      if (elivretCheck.eligible) onOpenELivret?.(product, offer);
                      else onNotify?.(elivretCheck.reason || 'e-Livret disponible uniquement sur stock local.');
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      background: elivretCheck.eligible ? '#ecfdf5' : '#f1f5f9',
                      color: elivretCheck.eligible ? '#047857' : '#94a3b8',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: elivretCheck.eligible ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {elivretCheck.eligible ? '💳 Formule e-Livret' : 'e-Livret (local uniquement)'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenCrossBorder?.(product, offer)}
                    style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                  >
                    📦 Coût rendu
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. BARRE D'ACTION FIXE STYLE ALIBABA EN BAS D'ÉCRAN */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 62,
          zIndex: 460,
          background: 'rgba(255,255,255,.97)',
          backdropFilter: 'blur(8px)',
          borderTop: '1px solid #e2e8f0',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          boxShadow: '0 -4px 16px rgba(15,23,42,.08)',
        }}
      >
        <button
          type="button"
          onClick={() => onFilterBySeller?.(primaryOffer.sellerName)}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 56, padding: '4px 6px', border: 'none', background: 'transparent', color: '#0f172a', fontSize: 10.5, fontWeight: 800, cursor: 'pointer' }}
        >
          <span style={{ fontSize: 18 }}>🏪</span>
          <span>Magasin</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenSupplierChat?.(product, primaryOffer)}
          style={{
            flex: 1,
            padding: '10px 12px',
            borderRadius: 999,
            border: '1.5px solid #0f172a',
            background: '#fff',
            color: '#0f172a',
            fontSize: 13,
            fontWeight: 900,
            cursor: 'pointer',
          }}
        >
          💬 Discuter ici
        </button>

        <button
          type="button"
          onClick={() => (basePriceXof > 0 ? onSelectOffer?.(product, primaryOffer) : onOpenRfq?.(product))}
          style={{
            flex: 1,
            padding: '10px 12px',
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
            color: '#fff',
            fontSize: 13,
            fontWeight: 900,
            cursor: 'pointer',
          }}
        >
          {basePriceXof > 0 ? '🛒 Commander' : '📩 Envoyer demande'}
        </button>
      </div>

      {/* Lightbox zoom photo */}
      {zoomPhoto && (
        <div
          onClick={() => setZoomPhoto(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(0,0,0,.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <img loading="lazy" decoding="async" src={zoomPhoto} alt={product.name} style={{ maxWidth: '96%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }} />
        </div>
      )}
    </div>
  );
}
