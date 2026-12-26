import React, { useEffect, useState } from 'react';

export const AD_CAMPAIGNS_KEY = 'eqm_v9_11_ad_campaigns';

export const HD_AD_PRESET_IMAGES = [
  { label: 'Port Conteneurs & Import Usine (HD)', url: '/assets/ads/ad_sourcing_containers_hd.jpg' },
  { label: 'Showroom Électroménager & e-Livret (HD)', url: '/assets/ads/ad_elivret_financing_hd.jpg' },
  { label: 'Entrepôt Fournisseur B2B & Énergie (HD)', url: '/assets/ads/ad_b2b_seller_pro_hd.jpg' },
  { label: 'Usine Agro-Industrielle & Solaire (HD)', url: '/assets/ads/ad_solar_agro_factory_hd.jpg' },
];

export const DEFAULT_AD_CAMPAIGNS = [
  {
    id: 'ad-video-flagship',
    slot: 'video',
    active: true,
    badge: 'SPOT VIDÉO • SPONSORISÉ',
    sponsor: 'EQUIPMALL Direct & Sourcing Usine',
    title: 'Équipez votre maison, commerce ou usine — Stock local & Import clé en main',
    subtitle: 'Livraison rapide dans les 10 pays pilotes + Sourcing direct usines (Asie, Europe, Turquie, Amérique) avec protection Séquestre.',
    ctaLabel: 'Lancer un devis / RFQ',
    ctaAction: 'rfq',
    imageUrl: '/assets/ads/ad_solar_agro_factory_hd.jpg',
    videoUrl: '',
    slides: [
      { img: '/assets/ads/ad_solar_agro_factory_hd.jpg', caption: 'Lignes Agro-Industrielles & Solaire — Clé en Main' },
      { img: '/assets/ads/ad_sourcing_containers_hd.jpg', caption: 'Groupage & Conteneurs 20’/40’ — Import Direct Usine' },
      { img: '/assets/ads/ad_elivret_financing_hd.jpg', caption: 'Électroménager & Froid Pro — Stock Local & e-Livret' },
      { img: '/assets/ads/ad_b2b_seller_pro_hd.jpg', caption: 'Groupes Électrogènes & Onduleurs — Fournisseurs Vérifiés' },
    ],
  },
  {
    id: 'ad-banner-sourcing',
    slot: 'hero_banner',
    active: true,
    badge: 'ESPACE PUB • PARTENAIRE OFFICIEL',
    sponsor: 'HorizonXpert Global Sourcing',
    title: 'Commandes Groupées & Importation Directe Usine (Conteneur 20’ / 40’ & Groupage)',
    subtitle: 'Économisez jusqu’à 32 % sur vos machines industrielles, panneaux solaires, BTP et lots commerciaux. Devis sous 24h.',
    ctaLabel: 'Négocier sur Chat Live',
    ctaAction: 'chat',
    imageUrl: '/assets/ads/ad_sourcing_containers_hd.jpg',
    accent: 'orange',
  },
  {
    id: 'ad-dual-1',
    slot: 'dual_promo',
    active: true,
    badge: 'PUB • FINANCEMENT',
    sponsor: 'e-Livret & Tontine Équipement',
    title: 'Achetez vos équipements progressivement sans pression',
    subtitle: 'Épargnez à votre rythme ou en groupe (tontine vérifiée) et débloquez votre équipement dès l’objectif atteint.',
    ctaLabel: 'Ouvrir e-Livret',
    ctaAction: 'elivret',
    imageUrl: '/assets/ads/ad_elivret_financing_hd.jpg',
    accent: 'violet',
  },
  {
    id: 'ad-dual-2',
    slot: 'dual_promo',
    active: true,
    badge: 'PUB • MARKETPLACE B2B',
    sponsor: 'Devenez Vendeur / Fournisseur Vérifié',
    title: 'Exposez vos produits dans 10 pays pilotes & 239 marchés import',
    subtitle: 'Boutique pro, messagerie Alibaba temps réel, devis RFQ/LOI et paiements Mobile Money & Séquestre.',
    ctaLabel: 'Ouvrir l’Espace Pro',
    ctaAction: 'account',
    imageUrl: '/assets/ads/ad_b2b_seller_pro_hd.jpg',
    accent: 'orange',
  },
];

export function loadAdCampaigns() {
  try {
    const raw = localStorage.getItem(AD_CAMPAIGNS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return DEFAULT_AD_CAMPAIGNS;
}

export function saveAdCampaigns(campaigns) {
  try {
    localStorage.setItem(AD_CAMPAIGNS_KEY, JSON.stringify(campaigns));
    window.dispatchEvent(new Event('eqm-v9-sync'));
  } catch {}
}

export function resetAdCampaignsToDefaults() {
  saveAdCampaigns(DEFAULT_AD_CAMPAIGNS);
  return DEFAULT_AD_CAMPAIGNS;
}

function getYoutubeEmbedUrl(url) {
  if (!url) return '';
  const m = String(url).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=0&rel=0` : '';
}

export function VideoCommercialAdSlot({ onAction }) {
  const [campaigns, setCampaigns] = useState(loadAdCampaigns);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onSync = () => setCampaigns(loadAdCampaigns());
    window.addEventListener('eqm-v9-sync', onSync);
    return () => window.removeEventListener('eqm-v9-sync', onSync);
  }, []);

  const ad = campaigns.find((c) => c.slot === 'video' && c.active !== false);
  const slides =
    ad?.slides && ad.slides.length
      ? ad.slides
      : ad?.imageUrl
        ? [{ img: ad.imageUrl, caption: ad.title }]
        : DEFAULT_AD_CAMPAIGNS[0].slides;

  useEffect(() => {
    if (!ad || !playing || ad.videoUrl) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setSlideIdx((s) => (s + 1) % slides.length);
          return 0;
        }
        return prev + 4;
      });
    }, 160);
    return () => clearInterval(timer);
  }, [ad, playing, slides.length]);

  if (!ad || ad.active === false) return null;

  const ytUrl = getYoutubeEmbedUrl(ad.videoUrl);
  const isDirectVideo = ad.videoUrl && !ytUrl;
  const currentSlide = slides[slideIdx % slides.length];

  return (
    <section className="eqm9-ad-video-card" aria-label="Espace publicitaire vidéo">
      <div className="eqm9-ad-video-stage">
        {ytUrl ? (
          <iframe
            src={ytUrl}
            title={ad.title}
            className="eqm9-ad-video-iframe"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : isDirectVideo ? (
          <video
            src={ad.videoUrl}
            className="eqm9-ad-video-el"
            autoPlay={playing}
            muted={muted}
            loop
            playsInline
            controls
          />
        ) : (
          <div className="eqm9-ad-motion-player">
            <img
              key={currentSlide.img}
              src={currentSlide.img}
              alt={currentSlide.caption}
              className={`eqm9-ad-motion-img ${playing ? 'is-playing' : ''}`}
              onError={(e) => {
                e.currentTarget.src = '/assets/ads/ad_solar_agro_factory_hd.jpg';
              }}
            />
            <div className="eqm9-ad-motion-scrim" />
            <div className="eqm9-ad-motion-top">
              <span className="eqm9-ad-live-pill">▶ HD • SPOT VIDÉO</span>
              <span className="eqm9-ad-slide-counter">
                {(slideIdx % slides.length) + 1} / {slides.length}
              </span>
            </div>
            <div className="eqm9-ad-motion-caption">{currentSlide.caption}</div>
            <div className="eqm9-ad-motion-controls">
              <button
                type="button"
                className="eqm9-ad-ctrl-btn"
                onClick={() => setPlaying((p) => !p)}
                title={playing ? 'Pause' : 'Lire'}
              >
                {playing ? '⏸ Pause' : '▶ Lire'}
              </button>
              <button
                type="button"
                className="eqm9-ad-ctrl-btn"
                onClick={() => {
                  setSlideIdx((s) => (s + 1) % slides.length);
                  setProgress(0);
                }}
              >
                ⏭ Suivant
              </button>
            </div>
            <div className="eqm9-ad-progress-track">
              <div className="eqm9-ad-progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="eqm9-ad-video-info">
        <div className="eqm9-ad-badge-row">
          <span className="eqm9-ad-tag">{ad.badge}</span>
          <span className="eqm9-ad-sponsor">{ad.sponsor}</span>
        </div>
        <h3>{ad.title}</h3>
        <p>{ad.subtitle}</p>
        <div className="eqm9-ad-actions">
          <button
            type="button"
            className="eqm9-ad-cta-primary"
            onClick={() => onAction && onAction(ad.ctaAction || 'rfq')}
          >
            {ad.ctaLabel || 'Découvrir l’offre'} →
          </button>
          <button
            type="button"
            className="eqm9-ad-cta-ghost"
            onClick={() => onAction && onAction('chat')}
          >
            💬 Chat Commercial
          </button>
        </div>
      </div>
    </section>
  );
}

export function BannerCommercialAdSlot({ onAction }) {
  const [campaigns, setCampaigns] = useState(loadAdCampaigns);
  useEffect(() => {
    const onSync = () => setCampaigns(loadAdCampaigns());
    window.addEventListener('eqm-v9-sync', onSync);
    return () => window.removeEventListener('eqm-v9-sync', onSync);
  }, []);

  const banners = campaigns.filter((c) => c.slot === 'hero_banner' && c.active !== false);
  if (!banners.length) return null;

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {banners.map((ad) => (
        <section
          key={ad.id}
          className="eqm9-ad-banner-strip eqm9-ad-hd-banner"
          aria-label="Bannière publicitaire sponsorisée"
          style={{
            backgroundImage: ad.imageUrl
              ? `linear-gradient(105deg, rgba(19,13,46,0.92) 0%, rgba(30,27,75,0.78) 54%, rgba(19,13,46,0.48) 100%), url("${ad.imageUrl}")`
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="eqm9-ad-banner-body">
            <div className="eqm9-ad-badge-row">
              <span className="eqm9-ad-tag is-orange">{ad.badge}</span>
              <span className="eqm9-ad-sponsor is-light">{ad.sponsor}</span>
            </div>
            <h3>{ad.title}</h3>
            <p>{ad.subtitle}</p>
          </div>
          <div className="eqm9-ad-banner-cta">
            <button
              type="button"
              className="eqm9-ad-cta-primary"
              onClick={() => onAction && onAction(ad.ctaAction || 'chat')}
            >
              {ad.ctaLabel} →
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}

export function DualPromoAdSlot({ onAction }) {
  const [campaigns, setCampaigns] = useState(loadAdCampaigns);
  useEffect(() => {
    const onSync = () => setCampaigns(loadAdCampaigns());
    window.addEventListener('eqm-v9-sync', onSync);
    return () => window.removeEventListener('eqm-v9-sync', onSync);
  }, []);

  const cards = campaigns.filter((c) => c.slot === 'dual_promo' && c.active !== false);
  if (!cards.length) return null;

  return (
    <section className="eqm9-ad-dual-grid" aria-label="Offres sponsorisées partenaires">
      {cards.map((ad) => (
        <article
          key={ad.id}
          className={`eqm9-ad-dual-card eqm9-ad-hd-dual ${ad.accent === 'orange' ? 'is-orange' : 'is-violet'}`}
        >
          {ad.imageUrl && (
            <div className="eqm9-ad-dual-visual">
              <img decoding="async" src={ad.imageUrl} alt={ad.title} loading="lazy" />
              <div className="eqm9-ad-dual-visual-scrim" />
              <span className="eqm9-ad-dual-badge-float">{ad.badge}</span>
            </div>
          )}
          <div className="eqm9-ad-dual-content">
            {!ad.imageUrl && (
              <div className="eqm9-ad-badge-row">
                <span className="eqm9-ad-tag">{ad.badge}</span>
              </div>
            )}
            <div className="eqm9-ad-sponsor is-light" style={{ marginBottom: 4 }}>{ad.sponsor}</div>
            <h4>{ad.title}</h4>
            <p>{ad.subtitle}</p>
            <button
              type="button"
              className="eqm9-ad-cta-pill"
              onClick={() => onAction && onAction(ad.ctaAction || 'rfq')}
            >
              {ad.ctaLabel} →
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
