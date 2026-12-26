/* V15.13_SUSPENSE_WRAP */
import NetworkStatusBannerV15 from './NetworkStatusBannerV15.jsx';
import ToolsAndAlertsSheetV15 from './ToolsAndAlertsSheetV15.jsx';
import AdaptiveProfileShortcutsV15 from './AdaptiveProfileShortcutsV15.jsx';
import UniversalSearchV15 from './UniversalSearchV15.jsx';
import QuickUxControlCenter from './QuickUxControlCenter.jsx';
import '../../styles/v14PremiumUx.css';
import React, { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/v8Flagship.css';
import {
  loadCustomOffers,
  loadRfqRequests,
  MARKETPLACES_V8,
  normalizeCatalogToProductsAndOffers,
} from '../../services/ecosystemRegistry.ts';
import {
  CONTINENT_ORDER_V8,
  CORE_LANGUAGES_V8,
  EULE_LANGUAGES_V8,
  getWorldCountry,
  MAJOR_CURRENCIES_V8,
  WORLD_COUNTRIES_V8,
} from '../../data/worldCountriesV8.ts';
import { formatProductPrice } from '../../utils/pricingEngine.ts';
import { isRtlLang, tV8 } from '../../services/v8I18n.ts';
import { setEuleLanguage } from '../../eule/euleEngine.js';
import { applyUniversalDomTranslation, matchesMultilingualSearch } from '../../services/universalDomTranslator';
import { scoreSmartMultilingualSearch } from '../../services/smartSearchEngine';
import {
  loadAuditEvents,
  loadDirectoryOrgs,
  recordAuditEvent,
  resolveOfferModeV3,
} from '../../services/v3NormativeEngine.ts';
const OfferComparatorCard = lazy(() => import('./OfferComparatorCard.jsx'));
const AlibabaMoqTradeBox = lazy(() => import('./AlibabaMoqTradeBox.jsx'));
const EquipmentTwinAndBankablePanel = lazy(() => import('../../modules/v16/EquipmentTwinAndBankablePanel.jsx'));
const TradeTechInnovationHub = lazy(() => import('../../modules/v16/TradeTechInnovationHub.jsx'));
import { applyOgMultiFormatsToHead, loadOgMultiFormats } from '../../services/socialCatalogFeedEngine';

/* Code-splitting React.lazy pour réactivité maximale sur mobile Android */
const RfqAndLoiCenter = lazy(() => import('./RfqAndLoiCenter.jsx'));
const CrossBorderAndLifecyclePanel = lazy(() => import('./CrossBorderAndLifecyclePanel.jsx'));
const AccountCentersHub = lazy(() => import('./AccountCentersHub.jsx'));
const DirectoryProPanel = lazy(() => import('./DirectoryProPanel.jsx'));
const ELivretAndTontinePanel = lazy(() => import('./ELivretAndTontinePanel.jsx'));
const SubscriptionBillingHub = lazy(() => import('./SubscriptionBillingHub.jsx'));
const SubscriptionGateModal = lazy(() => import('./SubscriptionBillingHub.jsx').then((m) => ({ default: m.SubscriptionGateModal })));
const SocialSyndicationModal = lazy(() => import('./SocialSyndicationModal.jsx'));
const AiSmartSourcingModal = lazy(() => import('./AiSmartSourcingModal.jsx'));
const SellerSpacePanel = lazy(() => import('./SellerSpacePanel.jsx'));
const UnifiedAccountPortal = lazy(() => import('./UnifiedAccountPortal.jsx'));
import { AUTH_EVENT, loadAuthUser } from '../../services/equipmallCloudSync';
const DeliveryPodPanel = lazy(() => import('./DeliveryPodPanel.jsx'));
const EquipmallProFooter = lazy(() => import('./EquipmallProFooter.jsx'));
const EquipmallEarnHub = lazy(() => import('./EquipmallEarnHub.jsx'));
const EquipmallGrowthLayer = lazy(() => import('./EquipmallGrowthLayer.jsx'));
const IndustrialB2BHub = lazy(() => import('./IndustrialB2BHub.jsx'));
import {
  computeLocalPriorityRank,
  detectVisitorGeoAuto,
  hasManualCountryOverride,
  hasRealProductImage,
  markManualCountryOverride,
} from '../../services/autoGeoEngine.ts';
import { resolveCountryFromUrl, resolveBrandFromUrl, resolveOfferModeFromUrl, buildCountryShareUrl, buildBrandShareUrl, syncCountryUrlAndSeo, syncBrandUrl } from '../../services/countryRouter.ts';
import CountryHubBanner from './CountryHubBanner.jsx';
import { trackAnalyticsEvent } from '../../services/liveAnalyticsTracker.ts';
const AlibabaPhotoStudio = lazy(() => import('./AlibabaPhotoStudio.jsx'));
import { syncAllFromSupabaseCloud } from '../../services/industrialCloudEngine';
import { loadSyncedSellerListingsAsRawCatalog, SELLER_LISTINGS_EVENT } from '../../services/sellerMarketplaceEngine';
import { ADMIN_CONFIG_EVENT } from '../../services/platformConfigEngine';
import { applySavedThemeToCss, loadCmsBanners, loadV6PublishedRawCatalog, V6_BRIDGE_EVENT } from '../../services/v6ToV11LiveBridge';
import {
  canAccessFeature,
  computeListingVisibilityScore,
  getPlanSpec,
  loadActiveSubscription,
} from '../../services/subscriptionBillingEngine.ts';
import { applyFullEcosystemSeo } from '../../services/seoSocialEngine.ts';
const AdminSuiteLazy = lazy(() => import('../AdminSuite.jsx'));
const TransversalHubPanel = lazy(() => import('./TransversalHubPanel.jsx'));
const AlibabaTradeMessenger = lazy(() => import('./AlibabaTradeMessenger.jsx'));
const PartnerLogoMarquee = lazy(() => import('./PartnerLogoMarquee.jsx'));
import { VideoCommercialAdSlot, BannerCommercialAdSlot, DualPromoAdSlot } from './CommercialAdSlots.jsx';
import AlibabaShelfBlock from './AlibabaShelfBlock.jsx';
import { loadActiveAdminPresetsAsRawCatalog, MARKETPLACE_VERTICAL_CONFIG } from '../../services/marketplacePresetsEngine';
const MarketplaceVerticalToolkit = lazy(() => import('./MarketplaceVerticalToolkit.jsx'));
import {
  applyThemePaletteLive,
  createEscrowOrder,
  EQM_SYNC_EVENT,
  injectDynamicSeoMeta,
  loadFeatureFlagsV9,
  loadMarketplaceToggles,
  printProformaInvoice,
} from '../../services/transversalEngine.ts';

const PERSONA_KEY = 'eqm_v8_persona';
const CART_KEY = 'eqm_v85_cart';

const PERSONAS = [
  { id: 'individual', label: 'Particulier' },
  { id: 'pro_buyer', label: 'Acheteur Pro' },
  { id: 'business', label: 'Entreprise' },
  { id: 'institution', label: 'Institution / Org.' },
];

function inferBuyerSegments(prod) {
  const segs = new Set();
  const div = String(prod.division || '').toLowerCase();
  const mkt = String(prod.marketplaceSlug || '').toLowerCase();
  const name = String(prod.name || '').toLowerCase();
  const isQuote = prod.offers?.[0]?.pricingMode !== 'public';

  // Particulier : électroménager domestique, mobilier maison, tech grand public, petit solaire
  if (
    div.includes('domestique') ||
    div.includes('mobilier') ||
    div.includes('informatique') ||
    (div.includes('électricité') && !/100\s*kva|150\s*kva|200\s*kva|250\s*kva|500\s*kva|industriel/i.test(name))
  ) {
    segs.add('individual');
  }

  // Acheteur Pro : commerçants, artisans, CHR, outillage, pièces & SAV, services, fret, digital
  if (
    div.includes('commerciaux') ||
    div.includes('outillage') ||
    div.includes('pièces') ||
    div.includes('informatique') ||
    div.includes('électricité') ||
    div.includes('domestique') ||
    ['parts', 'services', 'logistics', 'digital', 'materials'].includes(mkt)
  ) {
    segs.add('pro_buyer');
  }

  // Entreprise : PME/PMI, industrie, BTP, agro, matériaux, location/leasing, logistique, sécurité, digital
  if (
    div.includes('machines') ||
    div.includes('construction') ||
    div.includes('agriculture') ||
    div.includes('matières') ||
    div.includes('transport') ||
    div.includes('sécurité') ||
    div.includes('commerciaux') ||
    div.includes('électricité') ||
    ['industrial', 'materials', 'rental', 'logistics', 'projects', 'jobs', 'digital', 'services'].includes(mkt) ||
    isQuote
  ) {
    segs.add('business');
  }

  // Institution / Organisation : État, ONG, hôpitaux, écoles/universités, projets clé en main, appels d'offres, énergie, sécurité, transport
  if (
    div.includes('éducatif') ||
    div.includes('médic') ||
    div.includes('sécurité') ||
    div.includes('électricité') ||
    div.includes('agriculture') ||
    div.includes('construction') ||
    div.includes('mobilier') ||
    div.includes('informatique') ||
    ['projects', 'services', 'logistics', 'jobs', 'digital', 'industrial'].includes(mkt) ||
    isQuote
  ) {
    segs.add('institution');
  }

  if (segs.size === 0) {
    segs.add('individual');
    segs.add('pro_buyer');
    segs.add('business');
  }
  return Array.from(segs);
}

const QUICK_MARKETS = ['products', 'industrial', 'services', 'parts', 'rental', 'logistics'];

const OFFER_MODES = [
  { id: 'all', label: 'Tous modes' },
  { id: 'local', label: 'Offre locale' },
  { id: 'international', label: 'International' },
  { id: 'on_order', label: 'Sur commande' },
  { id: 'quote_sourcing', label: 'Devis / Sourcing' },
];

class SafeBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(err) {
    return { hasError: true, errorMsg: String(err?.stack || err?.message || err || "") };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, background: '#fff', borderRadius: 14, border: '1px solid #fecaca', color: '#991b1b', fontSize: 13 }}>
          <strong>Module temporairement indisponible.</strong>
          {this.state?.errorMsg && <div style={{ fontSize: 12, color: "#991b1b", marginTop: 6, wordBreak: "break-word" }}>{this.state.errorMsg}</div>}
          <div style={{ marginTop: 6 }}>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onReset?.();
              }}
              style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: '#5422A5', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
            >
              Recharger le module
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LazyFallback = () => (
  <div style={{ padding: 28, textAlign: 'center', color: '#64748b', fontSize: 13, fontWeight: 600 }}>
    Chargement du module...
  </div>
);

/* Icônes SVG vectorielles nettes */
const Icon = ({ name, size = 18 }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'home':
      return <svg {...props}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>;
    case 'grid':
      return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>;
    case 'building':
      return <svg {...props}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1"/><path d="M14 7h1"/><path d="M9 11h1"/><path d="M14 11h1"/><path d="M9 15h6"/></svg>;
    case 'wallet':
      return <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4"/></svg>;
    case 'doc':
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>;
    case 'user':
      return <svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>;
    case 'cart':
      return <svg {...props}><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/></svg>;
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case 'box':
      return <svg {...props}><path d="M12 2 3 7l9 5 9-5-9-5z"/><path d="M3 7v10l9 5 9-5V7"/><path d="M12 12v10"/></svg>;
    case 'factory':
      return <svg {...props}><path d="M2 20h20"/><path d="M4 20V9l6 4V9l6 4V4h4v16"/></svg>;
    case 'wrench':
      return <svg {...props}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.5-2.5z"/></svg>;
    case 'truck':
      return <svg {...props}><path d="M1 3h14v13H1z"/><path d="M15 8h4l3 4v4h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></svg>;
    case 'globe':
      return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="8"/></svg>;
  }
};

const COUNTRY_META_V87 = {
  TG: { flag: '🇹🇬', label: 'Togo' },
  BJ: { flag: '🇧🇯', label: 'Bénin' },
  BF: { flag: '🇧🇫', label: 'Burkina Faso' },
  CI: { flag: '🇨🇮', label: "Côte d'Ivoire" },
  GH: { flag: '🇬🇭', label: 'Ghana' },
  GM: { flag: '🇬🇲', label: 'Gambie' },
  ML: { flag: '🇲🇱', label: 'Mali' },
  NE: { flag: '🇳🇪', label: 'Niger' },
  NG: { flag: '🇳🇬', label: 'Nigeria' },
  SN: { flag: '🇸🇳', label: 'Sénégal' },
  INTL: { flag: '🌍', label: 'Sourcing / Sur devis' },
};

const PILOT_COUNTRY_ORDER = ['TG', 'BJ', 'GM', 'GH', 'NE', 'NG', 'CI', 'ML', 'SN', 'BF', 'INTL'];
const CHAT_STORAGE_KEY = 'eqm_v87_product_chats';

function maskAntiBypassText(text) {
  return String(text || '')
    .replace(/(\+?\d[\d\s\-().]{7,}\d)/g, '[numéro masqué — utilisez le chat séquestre EQUIPMALL]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email masqué — utilisez le chat séquestre EQUIPMALL]');
}

function loadStoredChats() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const MKT_ICON_MAP = {
  products: 'box',
  industrial: 'factory',
  materials: 'grid',
  parts: 'wrench',
  services: 'wrench',
  rental: 'box',
  logistics: 'truck',
  projects: 'doc',
  jobs: 'user',
  digital: 'globe',
};

const EquipmallLogo = ({ light = false, height = 34 }) => {
  const iconSize = Math.round(height * 0.96);
  const titleSize = Math.round(height * 0.50);
  const subSize = Math.max(7, Math.round(height * 0.19));
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.max(7, Math.round(height * 0.24)),
        height,
        userSelect: 'none',
        lineHeight: 1,
      }}
      aria-label="EQUIPMALL — HorizonXpert Ecosystem"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 96 96"
        fill="none"
        style={{
          flexShrink: 0,
          display: 'block',
          borderRadius: Math.round(iconSize * 0.24),
          boxShadow: light ? '0 2px 10px rgba(124,58,237,0.45)' : '0 2px 8px rgba(45,14,100,0.22)',
        }}
      >
        <defs>
          <linearGradient id="eqmHdrGrad" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2B0E64" />
            <stop offset="100%" stopColor="#7325E8" />
          </linearGradient>
        </defs>
        <rect width="96" height="96" rx="22" fill="url(#eqmHdrGrad)" />
        <polygon points="48,18 75,33 48,48 21,33" fill="#EC5908" />
        <polygon points="21,33 48,48 48,74 21,60" fill="#FFFFFF" />
        <polygon points="48,48 75,33 75,60 48,74" fill="#E5DFF7" />
        <path d="M16 63 Q48 82 80 63" stroke="#EC5908" strokeWidth="6" strokeLinecap="round" fill="none" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2 }}>
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 900,
            letterSpacing: '0.03em',
            lineHeight: 1,
            display: 'flex',
            alignItems: 'baseline',
          }}
        >
          <span style={{ color: light ? '#FFFFFF' : '#130D2E' }}>EQUIP</span>
          <span style={{ color: light ? '#F97316' : '#EA580C' }}>MALL</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span
            style={{
              width: Math.max(10, Math.round(height * 0.42)),
              height: 2,
              borderRadius: 2,
              background: light ? '#F97316' : '#EA580C',
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: subSize,
              fontWeight: 700,
              letterSpacing: '0.11em',
              color: light ? '#DDD6FE' : '#5B21B6',
              whiteSpace: 'nowrap',
            }}
          >
            HORIZONXPERT ECOSYSTEM
          </span>
        </div>
      </div>
    </div>
  );
};

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function EquipmallV8Shell({
  rawProducts = [],
  lang = 'fr',
  setLang,
  market = { code: 'TG', name: 'Togo', currency: 'XOF' },
  cartCount = 0,
  onAddToCart,
  onOpenCart,
  onOpenAdmin,
  onSwitchClassicV7,
}) {
  const [showToolsSheetV15, setShowToolsSheetV15] = useState(false);

  const [persona, setPersona] = useState(() => {
    try {
      return localStorage.getItem(PERSONA_KEY) || 'individual';
    } catch {
      return 'individual';
    }
  });
  const [tab, setTab] = useState('home'); // home | markets | directory | elivret | rfq | crossborder | account | comparator
  const [query, setQuery] = useState('');
  const [personaFilterActive, setPersonaFilterActive] = useState(false);
  const [universe, setUniverse] = useState('all'); // all | equipmall_direct | marketplace
  const [offerModeFilter, setOfferModeFilter] = useState(() => resolveOfferModeFromUrl()); // all | local | international | on_order | quote_sourcing
  const [activeMarket, setActiveMarket] = useState('all');
  const [activeDivision, setActiveDivision] = useState('');
  const [activeSector, setActiveSector] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [activeSubcategory, setActiveSubcategory] = useState('');
  const [originCountryFilter, setOriginCountryFilter] = useState('all');
  const [includeGlobalSourcing, setIncludeGlobalSourcing] = useState(true);
  const [activeSupplier, setActiveSupplier] = useState('');
  const [activeBrand, setActiveBrand] = useState(() => resolveBrandFromUrl());
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('shelves');
  const [fallbackRawProducts, setFallbackRawProducts] = useState([]);
  const [shelfOrder, setShelfOrder] = useState([]);
  const draggedShelfIdx = React.useRef(null); // grid | carousel
  const [chatProduct, setChatProduct] = useState(null);
  const [termsModalProd, setTermsModalProd] = useState(null);
  const [gateFeatureKey, setGateFeatureKey] = useState(null);
  const [socialModalItem, setSocialModalItem] = useState(null);
  const [billingTargetPlan, setBillingTargetPlan] = useState(null);
  const [activeSub, setActiveSub] = useState(() => loadActiveSubscription());
  const [showAiSourcing, setShowAiSourcing] = useState(false);
  const [chatPeer, setChatPeer] = useState(null);
  const [showTradeMessenger, setShowTradeMessenger] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState(() => loadStoredChats());
  // V12.19 — Sélection propre d'une marque avec lien URL partageable (?brand=...)
  const handleSelectBrand = (brandName) => {
    const clean = String(brandName || '').trim();
    setActiveBrand(clean);
    if (clean) {
      setQuery('');
      setOriginCountryFilter('all');
      setViewMode('grid');
      setVisibleCount(24);
      syncBrandUrl(clean);
      showToast(`Marque sélectionnée : ${clean}`);
    } else {
      syncBrandUrl('');
    }
  };

  const [localCountry, setLocalCountry] = useState(() => {
    const fromUrl = resolveCountryFromUrl();
    if (fromUrl?.code) return fromUrl.code;
    try {
      const saved = localStorage.getItem('eqm_v89_country');
      if (saved) return saved.toUpperCase();
    } catch {}
    return String(market?.code || 'TG').toUpperCase();
  });
  const [activeCurrency, setActiveCurrency] = useState(() => {
    try {
      const savedCur = localStorage.getItem('eqm_v89_currency');
      if (savedCur) return savedCur.toUpperCase();
    } catch {}
    return getWorldCountry(market?.code || 'TG').currency || String(market?.currency || 'XOF').toUpperCase();
  });
  const [activeLang, setActiveLang] = useState(() => {
    try {
      const savedLang = localStorage.getItem('eqm_v89_lang');
      if (savedLang) return String(savedLang).toLowerCase();
    } catch {}
    return String(lang || 'fr').toLowerCase();
  });
  const [detectedGeo, setDetectedGeo] = useState(null);

  // V12.9 — Détection automatique de la localisation visiteur (IP HTTPS, non-bloquante)
  useEffect(() => {
    if (resolveCountryFromUrl() || hasManualCountryOverride()) return;
    let cancelled = false;
    detectVisitorGeoAuto().then((geo) => {
      if (cancelled || !geo || !geo.countryCode) return;
      const matched = getWorldCountry(geo.countryCode);
      if (!matched || !matched.code) return;
      setDetectedGeo(geo);
      setLocalCountry(matched.code);
      try {
        if (!localStorage.getItem('eqm_v89_currency') && matched.currency) {
          setActiveCurrency(matched.currency);
        }
        if (!localStorage.getItem('eqm_v89_lang') && matched.defaultLang) {
          const autoL = String(matched.defaultLang).toLowerCase();
          setActiveLang(autoL);
          if (typeof setLang === 'function') setLang(autoL);
        }
      } catch {}
    });
    return () => { cancelled = true; };
  }, []);

  // Connexion active au moteur universel EULE (traduction 100 % site + catalogue + DOM + RTL)
  useEffect(() => {
    const euleCode = activeLang === 'zh' ? 'zh-CN' : activeLang;
    setEuleLanguage(euleCode, localCountry);
    if (euleCode !== 'fr') applyUniversalDomTranslation(euleCode);
    syncCountryUrlAndSeo(getWorldCountry(localCountry));
  }, [activeLang, localCountry]);

  // V12.13 — Écoute navigation navigateur (popstate / hashchange) pour basculer le pays en direct
  useEffect(() => {
    const onNavCountry = () => {
      const fromUrl = resolveCountryFromUrl();
      if (fromUrl?.code && fromUrl.code !== localCountry) {
        const c = getWorldCountry(fromUrl.code);
        setLocalCountry(fromUrl.code);
        if (c?.currency) setActiveCurrency(c.currency);
      }
    };
    window.addEventListener('popstate', onNavCountry);
    window.addEventListener('hashchange', onNavCountry);
    return () => {
      window.removeEventListener('popstate', onNavCountry);
      window.removeEventListener('hashchange', onNavCountry);
    };
  }, [localCountry]);

  const [showAllMarkets, setShowAllMarkets] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [rfqTarget, setRfqTarget] = useState(null);
  const [crossBorderTarget, setCrossBorderTarget] = useState(null);
  const [elivretTarget, setElivretTarget] = useState(null);
  const [visibleCount, setVisibleCount] = useState(24);
  const [refreshTick, setRefreshTick] = useState(0);

  /* Panier autonome V8.5 + tiroir + toast + overlay Admin */
  const [cartItems, setCartItems] = useState(() => loadStoredCart());
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showAdminOverlay, setShowAdminOverlay] = useState(false);
  const [v11SyncTick, setV11SyncTick] = useState(0);
  const [accountSubView, setAccountSubView] = useState('seller'); // seller | plans | pod | audit
  const [headerUser, setHeaderUser] = useState(() => loadAuthUser());
  useEffect(() => {
    const syncAuth = () => setHeaderUser(loadAuthUser());
    window.addEventListener(AUTH_EVENT, syncAuth);
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.get('tab') === 'account' || window.location.hash.includes('access_token=')) {
        setTab('account');
      }
    } catch {}
    return () => window.removeEventListener(AUTH_EVENT, syncAuth);
  }, []);

  useEffect(() => {
    if (activeLang === 'fr') return;
    const t = window.setTimeout(() => {
      const euleCode = activeLang === 'zh' ? 'zh-CN' : activeLang;
      applyUniversalDomTranslation(euleCode);
    }, 220);
    return () => window.clearTimeout(t);
  }, [tab, activeMarket, activeLang, v11SyncTick]);

  useEffect(() => {
    const bump = () => setV11SyncTick((n) => n + 1);
    window.addEventListener(SELLER_LISTINGS_EVENT, bump);
    window.addEventListener(ADMIN_CONFIG_EVENT, bump);
    window.addEventListener(V6_BRIDGE_EVENT, bump);
    applySavedThemeToCss();
    syncAllFromSupabaseCloud().catch(() => {});
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('org') || window.location.hash.startsWith('#org-')) {
        setTab('directory');
      }
      if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      }
    } catch {}
    return () => {
      window.removeEventListener(SELLER_LISTINGS_EVENT, bump);
      window.removeEventListener(ADMIN_CONFIG_EVENT, bump);
      window.removeEventListener(V6_BRIDGE_EVENT, bump);
    };
  }, []);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const [mktToggles, setMktToggles] = useState(() => loadMarketplaceToggles());
  const [v9Flags, setV9Flags] = useState(() => loadFeatureFlagsV9());
  const [hubInitialTab, setHubInitialTab] = useState('connect');
  const [pwaPrompt, setPwaPrompt] = useState(null);
  const [escrowMethod, setEscrowMethod] = useState('FedaPay / Mobile Money (Séquestre MTCN)');
  const [rgpdAccepted, setRgpdAccepted] = useState(() => {
    try { return localStorage.getItem('eqm_v9_rgpd_ok') === '1'; } catch { return false; }
  });

  useEffect(() => {
    applyThemePaletteLive();
    try {
      const savedZoom = Number(localStorage.getItem('eqm_v9_ui_zoom') || '100');
      if ([85, 92, 100, 110].includes(savedZoom) && savedZoom !== 100) {
        document.documentElement.style.zoom = `${savedZoom}%`;
      }
    } catch {}
    injectDynamicSeoMeta({ title: 'EQUIPMALL — HorizonXpert Ecosystem (249 Pays · 12 Langues)' });
    const onSync = () => {
      applyThemePaletteLive();
      setMktToggles(loadMarketplaceToggles());
      setV9Flags(loadFeatureFlagsV9());
    };
    const onHash = () => {
      if (window.location.hash === '#admin') setShowAdminOverlay(true);
    };
    const onPwa = (e) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    onHash();
    window.addEventListener(EQM_SYNC_EVENT, onSync);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('beforeinstallprompt', onPwa);
    return () => {
      window.removeEventListener(EQM_SYNC_EVENT, onSync);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('beforeinstallprompt', onPwa);
    };
  }, []);

  const activeCountryObj = useMemo(() => getWorldCountry(localCountry), [localCountry]);
  const currency = String(activeCurrency || activeCountryObj.currency || 'XOF').toUpperCase();
  const pilotCountries = useMemo(() => WORLD_COUNTRIES_V8.filter((c) => c.isPilot), []);
  const worldCountriesByContinent = useMemo(() => {
    const groups = [];
    for (const cont of CONTINENT_ORDER_V8) {
      const items = WORLD_COUNTRIES_V8.filter((c) => !c.isPilot && c.continent === cont.code);
      if (items.length) groups.push({ ...cont, items });
    }
    return groups;
  }, []);
  const extraEuleLanguages = useMemo(() => {
    const coreSet = new Set(CORE_LANGUAGES_V8.map((l) => l.code));
    return EULE_LANGUAGES_V8.filter((l) => !coreSet.has(l.base));
  }, []);
  const currencyOptions = useMemo(() => {
    const list = [...MAJOR_CURRENCIES_V8];
    const activeCode = activeCountryObj.currency;
    if (activeCode && !list.some((c) => c.code === activeCode)) {
      list.unshift({ code: activeCode, label: `${activeCode} · Devise officielle (${activeCountryObj.nameFr})` });
    }
    return list;
  }, [activeCountryObj]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3800);
  };

  const selectPersona = (id) => {
    setPersona(id);
    setPersonaFilterActive(true);
    try { localStorage.setItem(PERSONA_KEY, id); } catch {}
  };


  // V12.25 — Suivi Visiteurs Live vers Supabase (pages, pays, villes, produits vus, recherches, clics WhatsApp)
  useEffect(() => {
    if (showAdminOverlay) return;
    trackAnalyticsEvent({
      event_type: 'page_view',
      country_code: localCountry,
      city: detectedGeo?.city || undefined,
      marketplace_slug: activeMarket && activeMarket !== 'all' ? activeMarket : undefined,
      lang_code: activeLang,
      metadata: { tab },
    });
  }, [tab, activeMarket, localCountry, detectedGeo?.city, showAdminOverlay]);

  useEffect(() => {
    if (showAdminOverlay || !selectedProductId) return;
    const prod = (catalogV8 || []).find((p) => p.id === selectedProductId);
    if (!prod) return;
    trackAnalyticsEvent({
      event_type: 'product_view',
      country_code: localCountry,
      city: detectedGeo?.city || undefined,
      product_id: String(prod.id),
      product_name: prod.name,
      brand_name: prod.brand || undefined,
      marketplace_slug: prod.marketplaceSlug || undefined,
      lang_code: activeLang,
    });
  }, [selectedProductId, showAdminOverlay]);

  useEffect(() => {
    if (showAdminOverlay) return;
    const q = String(query || '').trim();
    if (q.length < 2) return;
    const t = window.setTimeout(() => {
      trackAnalyticsEvent({
        event_type: 'search',
        country_code: localCountry,
        city: detectedGeo?.city || undefined,
        search_query: q,
        lang_code: activeLang,
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [query, localCountry, detectedGeo?.city, showAdminOverlay]);

  useEffect(() => {
    const onWaClick = (ev) => {
      const a = ev.target?.closest?.('a[href*="wa.me"]');
      if (!a || showAdminOverlay) return;
      trackAnalyticsEvent({
        event_type: 'whatsapp_click',
        country_code: localCountry,
        city: detectedGeo?.city || undefined,
        lang_code: activeLang,
        metadata: { href: String(a.getAttribute('href') || '').slice(0, 180) },
      });
    };
    document.addEventListener('click', onWaClick, { passive: true });
    return () => document.removeEventListener('click', onWaClick);
  }, [localCountry, detectedGeo?.city, activeLang, showAdminOverlay]);

  const handleCountryChange = (nextCode) => {
    const code = String(nextCode || 'TG').toUpperCase();
    markManualCountryOverride();
    const c = getWorldCountry(code);
    setLocalCountry(code);
    trackAnalyticsEvent({ event_type: 'country_switch', country_code: code, city: detectedGeo?.city || undefined, lang_code: activeLang });
    setActiveCurrency(c.currency || 'USD');
    const officialLang = String(c.defaultLang || 'fr').toLowerCase();
    setActiveLang(officialLang);
    try {
      localStorage.setItem('eqm_v89_country', code);
      localStorage.setItem('eqm_v89_currency', c.currency || 'USD');
      localStorage.setItem('eqm_v89_lang', officialLang);
      if (typeof onChangeLang === 'function') onChangeLang(officialLang);
    } catch {}
    const euleCode = officialLang === 'zh' ? 'zh-CN' : officialLang;
    setEuleLanguage(euleCode, code);
    applyUniversalDomTranslation(euleCode);
    if (c.isPilot) {
      showToast(`${c.flag} ${c.nameFr} · ${c.currency} · ${officialLang.toUpperCase()}`);
    } else {
      showToast(`${c.flag} ${c.nameFr} · ${c.currency} · ${officialLang.toUpperCase()}`);
    }
  };

  const handleCurrencyChange = (nextCur) => {
    const cur = String(nextCur || 'XOF').toUpperCase();
    setActiveCurrency(cur);
    try {
      localStorage.setItem('eqm_v89_currency', cur);
    } catch {}
    showToast(`Devise affichée : ${cur}`);
  };

  const handleLangChange = (nextLang) => {
    const normLang = String(nextLang || 'fr').toLowerCase();
    setActiveLang(normLang);
    try {
      localStorage.setItem('eqm_v89_lang', normLang);
    } catch {}
    if (typeof setLang === 'function') setLang(nextLang);
    if (typeof window !== 'undefined' && typeof window.__EQM_SET_LANG__ === 'function') {
      window.__EQM_SET_LANG__(nextLang);
    }
    const coreMatch = CORE_LANGUAGES_V8.find((l) => l.code === nextLang);
    const euleMatch = EULE_LANGUAGES_V8.find((l) => l.locale === nextLang);
    const label = coreMatch ? `${coreMatch.native} (${coreMatch.code.toUpperCase()})` : euleMatch ? `${euleMatch.nativeName} (EULE)` : nextLang.toUpperCase();
    showToast(`Langue active : ${label}`);
  };

  /* Gestion Panier 100% autonome + synchronisation parent */
  const handleAddOfferToCart = (product, offer) => {
    const unitPrice = Number(offer?.priceXof || 0);
    const key = `${product.id}::${offer.id}`;
    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.key === key);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          offerId: offer.id,
          name: product.name,
          image: product.image,
          sellerName: offer.sellerName,
          channel: offer.channel,
          priceXof: unitPrice,
          qty: 1,
        },
      ];
    });
    if (typeof onAddToCart === 'function') {
      try {
        onAddToCart({
          ...(product.raw || {}),
          id: product.id,
          name: product.name,
          price: unitPrice,
          selectedOfferId: offer.id,
          sellerName: offer.sellerName,
        });
      } catch {}
    }
    recordAuditEvent('CartItemAdded', 'buyer', 'offer', offer.id, `Ajout panier : ${product.name}`);
    showToast(`Ajouté au panier : ${product.name}`);
  };

  const updateCartQty = (key, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalCartQty = useMemo(() => {
    return cartItems.reduce((acc, it) => acc + (it.qty || 1), 0);
  }, [cartItems, cartCount]);

  const totalCartXof = useMemo(
    () => cartItems.reduce((acc, it) => acc + (Number(it.priceXof || 0) * (it.qty || 1)), 0),
    [cartItems]
  );

  // Auto-chargement résilient du catalogue (empêche tout affichage à 0 produit si App.jsx tarde ou cache vide)
  useEffect(() => {
    if (Array.isArray(rawProducts) && rawProducts.length > 0) return;
    let cancelled = false;
    (async () => {
      for (const url of ['/data/v7_catalog.json?v=93', '/data/v7_catalog.json', '/data/catalogue.json']) {
        try {
          const res = await fetch(url, { cache: 'no-store' });
          if (!res.ok) continue;
          const json = await res.json();
          const list = Array.isArray(json) ? json : Array.isArray(json?.products) ? json.products : [];
          if (list.length > 0 && !cancelled) {
            setFallbackRawProducts(list);
            if (typeof setRawProducts === 'function') {
              try { setRawProducts(list); } catch {}
            }
            return;
          }
        } catch {}
      }
    })();
    return () => { cancelled = true; };
  }, [rawProducts]);

  const effectiveRawProducts = useMemo(
    () => (Array.isArray(rawProducts) && rawProducts.length > 0 ? rawProducts : fallbackRawProducts),
    [rawProducts, fallbackRawProducts]
  );

  // Normalisation Produit ≠ Offres + fusion offres Marketplace publiées
  const catalogV8 = useMemo(() => {
    const adminPresetsRaw = loadActiveAdminPresetsAsRawCatalog();
    const presetById = new Map(adminPresetsRaw.map((pr) => [pr.id, pr]));
    const syncedSellersRaw = loadSyncedSellerListingsAsRawCatalog();
    const v6CsvRaw = loadV6PublishedRawCatalog();
    const base = normalizeCatalogToProductsAndOffers([...syncedSellersRaw, ...v6CsvRaw, ...effectiveRawProducts, ...adminPresetsRaw]);
    const customOffers = loadCustomOffers();
    const byProd = new Map();
    for (const o of customOffers) {
      const arr = byProd.get(o.productId) || [];
      arr.push(o);
      byProd.set(o.productId, arr);
    }
    return base.map((p) => {
      const extras = byProd.get(p.id);
      const pr = presetById.get(p.id);
      const enriched = pr
        ? {
            ...p,
            image: pr.imageUrl || p.image,
            images: Array.isArray(pr.images) && pr.images.length ? pr.images : [pr.imageUrl || p.image],
            longDescription: pr.longDescription || p.longDescription || p.description,
            verticalMeta: pr.verticalMeta || {},
            rentalTerms: pr.rentalTerms || '',
            publicationType: pr.publicationType || 'Offre',
            pricingMode: pr.pricingMode || '',
          }
        : p;
      return {
        ...(extras ? { ...enriched, offers: [...enriched.offers, ...extras] } : enriched),
        buyerSegments: inferBuyerSegments(enriched),
      };
    });
  }, [effectiveRawProducts, refreshTick, v11SyncTick]);

  // Compteurs exacts Direct vs Marketplace
  const channelCounts = useMemo(() => {
    let direct = 0;
    let mkt = 0;
    for (const p of catalogV8) {
      if (p.offers.some((o) => o.channel === 'equipmall_direct')) direct++;
      if (p.offers.some((o) => o.channel === 'marketplace')) mkt++;
    }
    return { total: catalogV8.length, direct, mkt };
  }, [catalogV8]);

  const personaCounts = useMemo(() => {
    const counts = { individual: 0, pro_buyer: 0, business: 0, institution: 0 };
    for (const p of catalogV8) {
      for (const s of p.buyerSegments || []) {
        if (counts[s] !== undefined) counts[s]++;
      }
    }
    return counts;
  }, [catalogV8]);

  const marketCounts = useMemo(() => {
    const map = {};
    for (const p of catalogV8) {
      if (universe !== 'all' && !p.offers.some((o) => o.channel === universe)) continue;
      map[p.marketplaceSlug] = (map[p.marketplaceSlug] || 0) + 1;
    }
    return map;
  }, [catalogV8, universe]);

  const divisionsList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      const d = p.division || 'Autres';
      map.set(d, (map.get(d) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  }, [catalogV8]);

  const sectorsList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      if (activeDivision && p.division !== activeDivision) continue;
      if (p.sector) map.set(p.sector, (map.get(p.sector) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [catalogV8, activeDivision]);

  const categoriesList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      if (activeDivision && p.division !== activeDivision) continue;
      if (activeSector && p.sector !== activeSector) continue;
      if (p.category) map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [catalogV8, activeDivision, activeSector]);

  const subcategoriesList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      if (activeDivision && p.division !== activeDivision) continue;
      if (activeSector && p.sector !== activeSector) continue;
      if (activeCategory && p.category !== activeCategory) continue;
      if (p.subcategory) map.set(p.subcategory, (map.get(p.subcategory) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [catalogV8, activeDivision, activeSector, activeCategory]);

  const countryOriginCounts = useMemo(() => {
    const map = {};
    for (const p of catalogV8) {
      const c = p.offers[0]?.sellerCountry || 'INTL';
      map[c] = (map[c] || 0) + 1;
    }
    return map;
  }, [catalogV8]);

  const suppliersList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      const s = p.offers[0]?.sellerName || 'EQUIPMALL';
      map.set(s, (map.get(s) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 60);
  }, [catalogV8]);

  const brandsList = useMemo(() => {
    const map = new Map();
    for (const p of catalogV8) {
      const b = p.brand || 'EQUIPMALL';
      map.set(b, (map.get(b) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 60);
  }, [catalogV8]);

  // V12.13 — Compteurs en direct du Portail Pays actif (Stock local / Sur commande / Sourcing international)
  const countryPortalStats = useMemo(() => {
    let local = 0;
    let onOrder = 0;
    let international = 0;
    for (const p of catalogV8) {
      const modes = new Set(p.offers.map((o) => resolveOfferModeV3(o, localCountry)));
      if (modes.has('local')) local += 1;
      if (modes.has('on_order') || modes.has('quote_sourcing')) onOrder += 1;
      if (modes.has('international')) international += 1;
    }
    return {
      total: catalogV8.length,
      local,
      onOrder,
      international,
    };
  }, [catalogV8, localCountry]);

  // Résultats Produits filtrés (4 niveaux + Pays d'origine + Sourcing mondial + Fournisseur + Marque + Tri)
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = catalogV8.filter((p) => {
      const primary = p.offers[0];
      const originCode = primary?.sellerCountry || 'INTL';
      if (activeMarket !== 'all' && p.marketplaceSlug !== activeMarket) return false;
      if (activeDivision && p.division !== activeDivision) return false;
      if (activeSector && p.sector !== activeSector) return false;
      if (activeCategory && p.category !== activeCategory) return false;
      if (activeSubcategory && p.subcategory !== activeSubcategory) return false;
      if (universe !== 'all' && !p.offers.some((o) => o.channel === universe)) return false;
      if (personaFilterActive && !(p.buyerSegments || []).includes(persona)) return false;
      if (originCountryFilter !== 'all') {
        if (originCountryFilter === 'INTL') {
          if (originCode !== 'INTL') return false;
        } else {
          const matchesCountry = originCode === originCountryFilter;
          const matchesSourcing = includeGlobalSourcing && originCode === 'INTL';
          if (!matchesCountry && !matchesSourcing) return false;
        }
      }
      if (activeSupplier && (primary?.sellerName || '') !== activeSupplier) return false;
      if (activeBrand && (p.brand || '').trim().toLowerCase() !== activeBrand.trim().toLowerCase()) return false;
      if (offerModeFilter !== 'all') {
        const hasMode = p.offers.some((o) => {
          const m = resolveOfferModeV3(o, localCountry);
          if (offerModeFilter === 'on_order') return m === 'on_order' || m === 'quote_sourcing';
          return m === offerModeFilter;
        });
        if (!hasMode) return false;
      }
      if (!q) return true;
      return scoreSmartMultilingualSearch({
        name: p.name,
        brand: p.brand,
        division: p.division,
        sector: p.sector,
        category: p.category,
        subcategory: p.subcategory,
        taxCode: p.taxCode,
        sellerName: primary?.sellerName || '',
        originCode,
      }, q) > 0;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => (a.offers[0]?.priceXof || 9e12) - (b.offers[0]?.priceXof || 9e12));
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => (b.offers[0]?.priceXof || 0) - (a.offers[0]?.priceXof || 0));
    }
    if (sortBy === 'name_asc') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    }
    // V12.9 — Tri Prioritaire Local-First :
    // 1) En stock dans le pays du visiteur -> 2) Sur devis/commande dans ce pays -> 3) Sourcing mondial & autres pays (tous visibles)
    return [...filtered].sort((a, b) => {
      const ra = computeLocalPriorityRank(a, localCountry);
      const rb = computeLocalPriorityRank(b, localCountry);
      if (ra !== rb) return ra - rb;
      const ia = hasRealProductImage(a) ? 1 : 0;
      const ib = hasRealProductImage(b) ? 1 : 0;
      return ib - ia;
    });
  }, [
    catalogV8,
    query,
    activeMarket,
    activeDivision,
    activeSector,
    activeCategory,
    activeSubcategory,
    universe,
    persona,
    personaFilterActive,
    originCountryFilter,
    includeGlobalSourcing,
    activeSupplier,
    activeBrand,
    offerModeFilter,
    localCountry,
    sortBy,
  ]);

  const sendProductChatMessage = (prod, rawText) => {
    const clean = maskAntiBypassText(rawText).trim();
    if (!clean || !prod) return;
    const primary = prod.offers[0];
    const origin = COUNTRY_META_V87[primary?.sellerCountry || 'INTL']?.label || primary?.sellerCountry || 'Sourcing';
    const userMsg = { id: `u-${Date.now()}`, sender: 'buyer', text: clean, time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) };
    const autoReply = {
      id: `a-${Date.now() + 1}`,
      sender: 'seller',
      text: `Merci pour votre message sur « ${prod.name} » (${primary?.sellerName || 'EQUIPMALL'}, origine ${origin}). Un conseiller EQUIPMALL vérifié répond sous 15 min. Paiement protégé par séquestre FedaPay / Mobile Money / e-Livret. Pour un devis immédiat ou livraison vers votre pays (${localCountry}), utilisez le bouton WhatsApp ou Devis/LOI ci-dessous.`,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
    setChatHistory((prev) => {
      const next = { ...prev, [prod.id]: [...(prev[prod.id] || []), userMsg, autoReply] };
      try {
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    setChatInput('');
    recordAuditEvent('ProductChatSent', 'buyer', 'product', prod.id, `Chat produit : ${prod.name}`);
  };

  // Recherche universelle multi-entités : Organisations de l'Annuaire + Demandes RFQ
  const multiEntityHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { orgs: [], rfqs: [] };
    const orgs = loadDirectoryOrgs().filter((o) =>
      `${o.legalName} ${o.tradeName} ${o.actorType} ${o.city} ${o.activities.join(' ')}`.toLowerCase().includes(q)
    );
    const rfqs = loadRfqRequests().filter((r) =>
      `${r.title} ${r.description} ${r.destinationCountry}`.toLowerCase().includes(q)
    );
    return { orgs: orgs.slice(0, 3), rfqs: rfqs.slice(0, 2) };
  }, [query, refreshTick]);

  const selectedProduct = useMemo(
    () => catalogV8.find((p) => p.id === selectedProductId) || results[0] || null,
    [catalogV8, selectedProductId, results]
  );

  const enabledMarkets = useMemo(
    () => MARKETPLACES_V8.filter((m) => mktToggles[m.slug] !== false),
    [mktToggles]
  );
  const displayedMarkets = enabledMarkets;

    useEffect(() => {
    const syncSub = () => setActiveSub(loadActiveSubscription());
    window.addEventListener('eqm-v9-sync', syncSub);
    return () => window.removeEventListener('eqm-v9-sync', syncSub);
  }, []);

  useEffect(() => {
    const mktObj = MARKETPLACES_V8.find((m) => m.slug === activeMarket);
    applyFullEcosystemSeo({
      tab,
      activeMarket,
      marketLabel: mktObj ? (mktObj.label || mktObj.shortLabel) : '',
      product: tab === 'comparator' ? selectedProduct : null,
      lang: activeLang,
    });
  }, [tab, activeMarket, selectedProduct, activeLang]);

    // V10.0 — Deep-Linking Universel : ouvrir directement un produit (?item= / #item-) ou une marketplace (?market= / #market-)
  const deepLinkAppliedRef = useRef(false);
  useEffect(() => {
    if (deepLinkAppliedRef.current || !catalogV8.length) return;
    try {
      const sp = new URLSearchParams(window.location.search);
      const hash = window.location.hash || '';
      const itemParam = sp.get('item') || (hash.startsWith('#item-') ? decodeURIComponent(hash.slice(6)) : '');
      const mktParam = sp.get('market') || (hash.startsWith('#market-') ? hash.slice(8) : '');
      if (itemParam) {
        const found = catalogV8.find((p) => p.id === itemParam);
        if (found) {
          deepLinkAppliedRef.current = true;
          setSelectedProductId(found.id);
          setTab('comparator');
          return;
        }
      }
      if (mktParam && MARKETPLACES_V8.some((m) => m.slug === mktParam)) {
        deepLinkAppliedRef.current = true;
        setActiveMarket(mktParam);
        setViewMode('grid');
        setTab('home');
      }
    } catch {}
  }, [catalogV8]);

  const copyProductShareLink = (prod) => {
    const url = `https://equipmall-horizonxpert.netlify.app/?item=${encodeURIComponent(prod.id)}#item-${encodeURIComponent(prod.id)}`;
    try {
      navigator.clipboard.writeText(url);
      showToast('Lien partageable du produit copié !');
    } catch {
      showToast(url);
    }
  };

  const openBillingView = (planId = null) => {
    setBillingTargetPlan(planId);
    setTab('billing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMarketplaceView = (slug) => {
    setQuery('');
    setActiveDivision('');
    setActiveSector('');
    setActiveCategory('');
    setActiveSubcategory('');
    setActiveSupplier('');
    setActiveBrand('');
    setOriginCountryFilter('all');
    setOfferModeFilter('all');
    setPersonaFilterActive(false);
    setActiveMarket(slug);
    if (slug !== 'all') {
      setViewMode('grid');
    }
    setTab('home');
    setTimeout(() => {
      const el = document.getElementById('eqm8-catalog-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 320, behavior: 'smooth' });
      }
    }, 60);
  };

  const openProductComparator = (prod) => {
    setSelectedProductId(prod.id);
    setTab('comparator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // V9.16 — Gestion native du bouton Retour mobile (Android / iOS / Navigateur)
  const navStateRef = useRef({
    tab: 'home',
    activeMarket: 'all',
    termsModalProd: null,
    chatProduct: null,
    showTradeMessenger: false,
    showCartDrawer: false,
    showAdminOverlay: false,
  });
  const isPoppingHistoryRef = useRef(false);
  const lastHistoryKeyRef = useRef('home|all|0|0|0|0|0');

  useEffect(() => {
    navStateRef.current = {
      tab,
      activeMarket,
      termsModalProd,
      chatProduct,
      showTradeMessenger,
      showCartDrawer,
      showAdminOverlay,
    };
    const key = [
      tab,
      activeMarket,
      termsModalProd ? 1 : 0,
      chatProduct ? 1 : 0,
      showTradeMessenger ? 1 : 0,
      showCartDrawer ? 1 : 0,
      showAdminOverlay ? 1 : 0,
    ].join('|');

    if (isPoppingHistoryRef.current) {
      lastHistoryKeyRef.current = key;
      return;
    }

    const isRoot = key === 'home|all|0|0|0|0|0';
    if (!isRoot && key !== lastHistoryKeyRef.current) {
      try {
        const hash =
          tab === 'comparator'
            ? `#item-${encodeURIComponent(selectedProductId || 'view')}`
            : tab !== 'home'
              ? `#${tab}`
              : activeMarket !== 'all'
                ? `#market-${activeMarket}`
                : '#overlay';
        window.history.pushState({ eqmNav: true, key }, '', hash);
      } catch {}
    }
    lastHistoryKeyRef.current = key;
  }, [tab, activeMarket, selectedProductId, termsModalProd, chatProduct, showTradeMessenger, showCartDrawer, showAdminOverlay]);

  useEffect(() => {
    try {
      if (!window.history.state || !window.history.state.eqmRoot) {
        window.history.replaceState(
          { eqmRoot: true, key: 'home|all|0|0|0|0|0' },
          '',
          window.location.pathname + window.location.search
        );
      }
    } catch {}

    const handlePopState = () => {
      const s = navStateRef.current;
      isPoppingHistoryRef.current = true;

      if (s.termsModalProd) {
        setTermsModalProd(null);
      } else if (s.chatProduct) {
        setChatProduct(null);
      } else if (s.showTradeMessenger) {
        setShowTradeMessenger(false);
      } else if (s.showCartDrawer) {
        setShowCartDrawer(false);
      } else if (s.showAdminOverlay) {
        if (typeof window.__EQM_ADMIN_BACK__ === 'function' && window.__EQM_ADMIN_BACK__()) {
          // Navigation interne consommée dans AdminSuite
        } else {
          setShowAdminOverlay(false);
        }
      } else if (s.tab === 'comparator') {
        setTab('home');
        setSelectedProductId(null);
        setTimeout(() => {
          const el = document.getElementById('eqm8-catalog-section');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (s.tab !== 'home') {
        setTab('home');
        if (s.activeMarket !== 'all') {
          setTimeout(() => {
            const el = document.getElementById('eqm8-catalog-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        }
      } else if (s.activeMarket !== 'all') {
        setActiveMarket('all');
        setViewMode('shelves');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      setTimeout(() => {
        isPoppingHistoryRef.current = false;
      }, 80);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const resetAllFilters = () => {
    setQuery('');
    setActiveMarket('all');
    setActiveDivision('');
    setActiveSector('');
    setActiveCategory('');
    setActiveSubcategory('');
    setPersonaFilterActive(false);
    setOriginCountryFilter('all');
    setIncludeGlobalSourcing(true);
    setActiveSupplier('');
    setActiveBrand('');
    setSortBy('default');
    setUniverse('all');
    setOfferModeFilter('all');
    setVisibleCount(24);
  };

  // Groupement intelligent en blocs/rayons Alibaba (déplaçables gauche/droite & haut/bas)
  const rawShelfBlocks = useMemo(() => {
    if (!results.length) return [];
    const byDiv = new Map();
    for (const p of results) {
      const key = p.division || 'Équipements EQUIPMALL';
      if (!byDiv.has(key)) byDiv.set(key, []);
      byDiv.get(key).push(p);
    }
    const blocks = [];
    // V12.9 — Premier rayon dynamique Local-First selon le pays détecté ou sélectionné
    if (!activeDivision && !query && results.length > 12) {
      const countryStock = results.filter((p) => computeLocalPriorityRank(p, localCountry) === 0);
      const countryQuote = results.filter((p) => computeLocalPriorityRank(p, localCountry) === 1);
      const fallbackStock = results.filter((p) => computeLocalPriorityRank(p, localCountry) >= 2 && p.offers?.[0]?.stockStatus === 'in_stock');
      const localFeatured = [...countryStock, ...countryQuote, ...fallbackStock].slice(0, 18);
      if (localFeatured.length >= 4) {
        const hasLocalHits = countryStock.length + countryQuote.length > 0;
        const geoLabel = detectedGeo?.city && detectedGeo?.countryCode === localCountry
          ? `${activeCountryObj.flag} ${detectedGeo.city}, ${activeCountryObj.nameFr}`
          : `${activeCountryObj.flag} ${activeCountryObj.nameFr}`;
        blocks.push({
          id: '__featured_local__',
          title: hasLocalHits
            ? `Disponible en priorité — ${geoLabel}`
            : `Sélection Commerciale & Sourcing vers ${geoLabel}`,
          badge: countryStock.length > 0 ? `STOCK LOCAL ${localCountry} • PRIORITAIRE` : `SOURCING & ÉCOSYSTÈME`,
          division: '',
          items: localFeatured,
        });
      }
    }
    for (const [divName, items] of byDiv.entries()) {
      blocks.push({
        id: divName,
        title: divName,
        badge: 'DIVISION OFFICIELLE',
        division: divName,
        items,
      });
    }
    return blocks;
  }, [results, activeDivision, query, localCountry, activeCountryObj, detectedGeo]);

  const orderedShelfBlocks = useMemo(() => {
    if (!shelfOrder.length) return rawShelfBlocks;
    const rank = new Map(shelfOrder.map((id, idx) => [id, idx]));
    return [...rawShelfBlocks].sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id) : 9999;
      const rb = rank.has(b.id) ? rank.get(b.id) : 9999;
      return ra - rb;
    });
  }, [rawShelfBlocks, shelfOrder]);

  const reorderShelves = (fromIdx, toIdx) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    const ids = orderedShelfBlocks.map((b) => b.id);
    if (fromIdx >= ids.length || toIdx >= ids.length) return;
    const [moved] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, moved);
    setShelfOrder(ids);
  };

  const handleAdAction = (action) => {
    if (action === 'chat') {
      setChatOpen(true);
    } else if (action === 'rfq') {
      setTab('rfq');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'elivret') {
      setTab('elivret');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'account') {
      setTab('account');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };


  const openAdminAction = () => {
    setShowAdminOverlay(true);
    recordAuditEvent('AdminSuiteOpened', 'user', 'admin', 'suite', 'Ouverture directe AdminSuite depuis V8.5');
  };

  const waCartUrl = useMemo(() => {
    if (!cartItems.length) return 'https://wa.me/22892366789';
    const lines = cartItems.map(
      (it) => `- ${it.qty}x ${it.name} (${it.sellerName}) : ${(it.priceXof * it.qty).toLocaleString('fr-FR')} FCFA`
    );
    const msg = `Bonjour EQUIPMALL, je souhaite confirmer ma commande (${localCountry}) :\n${lines.join('\n')}\nTotal estimé : ${totalCartXof.toLocaleString('fr-FR')} FCFA`;
    return `https://wa.me/22892366789?text=${encodeURIComponent(msg)}`;
  }, [cartItems, totalCartXof, localCountry]);

  return (
    <div className="eqm8-root" dir={isRtlLang(activeLang) ? "rtl" : "ltr"}>
      {/* 1. HEADER FLAGSHIP V8.9 — Zéro chevauchement mobile + 249 Pays + Devises + 12 Langues & EULE */}
      <NetworkStatusBannerV15 />
      <header className="eqm8-header">
        <div className="eqm8-header-inner">
          <div className="eqm8-header-top">
            <div className="eqm8-brand" onClick={() => setTab('home')} style={{ flexShrink: 0, cursor: 'pointer' }}>
              <EquipmallLogo light height={30} />
            </div>

            <div className="eqm8-header-actions">
              {pwaPrompt && v9Flags.pwaInstall && (
                <button
                  type="button"
                  className="v15-hdr-icon-btn"
                  onClick={() => { pwaPrompt.prompt(); setPwaPrompt(null); }}
                  title="Installer l'application EQUIPMALL"
                  aria-label="Installer l'application"
                >
                  📲
                </button>
              )}
              <button
                type="button"
                className="v15-hdr-icon-btn"
                onClick={() => setShowToolsSheetV15(true)}
                title="Explorer les outils (Hub, Pro, IA) & Alertes"
                aria-label="Outils et alertes"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                {(totalCartQty > 0 || (offerModeFilter && offerModeFilter !== 'all')) && (
                  <span className="v15-hdr-badge">{(totalCartQty > 0 ? 1 : 0) + (offerModeFilter && offerModeFilter !== 'all' ? 1 : 0)}</span>
                )}
              </button>
              <button
                type="button"
                className="v15-hdr-icon-btn"
                onClick={() => setShowCartDrawer(true)}
                aria-label="Ouvrir le panier"
              >
                <Icon name="cart" size={17} />
                {totalCartQty > 0 && <span className="v15-hdr-badge">{totalCartQty}</span>}
              </button>
              <button
                type="button"
                className="v15-hdr-icon-btn"
                onClick={openAdminAction}
                title="Control Center Admin"
                aria-label="Administration"
              >
                ⚙️
              </button>
            </div>
          </div>

          <div className="eqm8-header-controls">
            <select
              aria-label="Pays et marché"
              className="eqm8-select-dark eqm8-select-country"
              value={localCountry}
              onChange={(e) => handleCountryChange(e.target.value)}
            >
              <optgroup label="⭐ 10 Pays Pilotes (Offres locales + Import/Devis)">
                {pilotCountries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} · {c.nameFr} ({c.currency})
                  </option>
                ))}
              </optgroup>
              {worldCountriesByContinent.map((grp) => (
                <optgroup key={grp.code} label={grp.label}>
                  {grp.items.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} · {c.nameFr} ({c.currency})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                const url = buildCountryShareUrl(localCountry);
                navigator.clipboard?.writeText(url).catch(() => {});
                showToast(`Lien pays copié : ${url}`);
              }}
              title={`Copier le lien direct ${localCountry} (/${String(localCountry).toLowerCase()})`}
              style={{
                padding: '6px 10px',
                borderRadius: 9,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.1)',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              🔗 /{String(localCountry).toLowerCase()}
            </button>

            <select
              aria-label="Devise"
              className="eqm8-select-dark eqm8-select-currency"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
            >
              {currencyOptions.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.code}
                </option>
              ))}
            </select>

            <select
              aria-label="Langue (12 complètes + EULE)"
              className="eqm8-select-dark eqm8-select-lang" data-no-translate="true"
              value={activeLang}
              onChange={(e) => handleLangChange(e.target.value)}
            >
              <optgroup label="🌐 12 Langues complètes">
                {CORE_LANGUAGES_V8.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code.toUpperCase()} · {l.native}
                  </option>
                ))}
              </optgroup>
              <optgroup label="✨ EULE (Langues mondiales & africaines)">
                {extraEuleLanguages.map((l) => (
                  <option key={l.locale} value={l.locale}>
                    {l.base.toUpperCase()} · {l.nativeName}
                  </option>
                ))}
              </optgroup>
            </select>
            <button type="button" className="v15-hdr-tools-btn" onClick={() => setShowToolsSheetV15(true)}>
              Outils ▾
            </button>
          </div>
        </div>
      </header>

      {/* 2. BARRE SEGMENTÉE 3 PERSONAS */}
      <div className="eqm8-persona-bar">
        <div className="eqm8-persona-inner">
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`eqm8-persona-btn ${persona === p.id && personaFilterActive ? 'active' : ''}`}
              onClick={() => selectPersona(p.id)}
            >
              <span>
                {p.id === 'individual'
                  ? tV8(activeLang, 'personaIndividual')
                  : p.id === 'pro_buyer'
                  ? tV8(activeLang, 'personaProBuyer')
                  : p.id === 'business'
                  ? tV8(activeLang, 'personaBusiness')
                  : tV8(activeLang, 'personaInstitution')}
              </span>
              <small style={{ opacity: 0.75, fontSize: 10, marginLeft: 4 }}>({personaCounts[p.id] || 0} offres)</small>
            </button>
          ))}
        </div>
      </div>

      {/* 2b. BANDEAU STATUT PAYS (10 Pays Pilotes vs Marché Ouvert Import/Devis) */}
      <div className="eqm8-market-strip">
        <div className="eqm8-market-strip-inner">
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <span className={`eqm8-market-pill ${activeCountryObj.isPilot ? 'pilot' : 'open'}`}>
              {activeCountryObj.flag} {activeCountryObj.nameFr} · {currency} · {activeCountryObj.isPilot ? tV8(activeLang, 'marketPilotBadge') : tV8(activeLang, 'marketOpenBadge')}
            </span>
            <span style={{ color: '#475569' }}>
              {activeCountryObj.isPilot ? tV8(activeLang, 'marketPilotDesc') : tV8(activeLang, 'marketOpenDesc')}
            </span>
          </div>
          {activeCountryObj.defaultLang &&
            activeCountryObj.defaultLang !== String(activeLang).toLowerCase().split('-')[0] &&
            CORE_LANGUAGES_V8.some((l) => l.code === activeCountryObj.defaultLang) && (
              <button
                type="button"
                className="eqm8-market-lang-btn"
                onClick={() => handleLangChange(activeCountryObj.defaultLang)}
              >
                {tV8(activeLang, 'officialLangShort')} : {activeCountryObj.defaultLang.toUpperCase()} ↗
              </button>
            )}
        </div>
      </div>

      {/* 3. CONTENU PRINCIPAL */}
      <main className="eqm8-main">
        {loadCmsBanners().filter((b) => b.active).map((b) => {
          const bg =
            b.tone === 'orange'
              ? 'linear-gradient(135deg,#ea580c,#f97316)'
              : b.tone === 'emerald'
                ? 'linear-gradient(135deg,#047857,#16a34a)'
                : b.tone === 'navy'
                  ? 'linear-gradient(135deg,#0f172a,#1e3a8a)'
                  : 'linear-gradient(135deg,#3b0764,#5b21b6)';
          return (
            <div
              key={b.id}
              style={{
                background: bg,
                color: '#fff',
                borderRadius: 14,
                padding: '10px 14px',
                marginBottom: 10,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>
                <strong>📢 {b.title}</strong> {b.body ? `— ${b.body}` : ''}
              </div>
            </div>
          );
        })}
        {/* HERO RECHERCHE UNIVERSELLE MULTI-ENTITÉS */}
        {(tab === 'home' || tab === 'markets') && (
          <div style={{ display: 'grid', gap: 10 }}>
            <UniversalSearchV15
              query={query}
              onQueryChange={(val) => { setQuery(val); setVisibleCount(24); }}
              onSubmitSearch={() => {
                setTab('home');
                const el = document.getElementById('eqm8-catalog-section');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              activeMarket={activeMarket}
              onSelectScope={(sc) => {
                if (sc === 'all') { setActiveMarket('all'); setTab('home'); }
                else if (sc === 'directory') { setTab('directory'); }
                else if (sc === 'rfq') { setTab('rfq'); }
                else { openMarketplaceView(sc); }
              }}
              offerModeFilter={offerModeFilter}
              onSelectOfferMode={(m) => setOfferModeFilter(m)}
              universe={universe}
              onSelectUniverse={(u) => setUniverse(u)}
              channelCounts={channelCounts}
              catalogProducts={catalogV8}
              onOpenToolsSheet={() => setShowToolsSheetV15(true)}
            />
            <AdaptiveProfileShortcutsV15
              persona={persona}
              onSelectOfferMode={(m) => setOfferModeFilter(m)}
              onOpenMarket={(slug) => openMarketplaceView(slug)}
              onNavigateTab={(t) => { setTab(t); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onOpenAi={() => setShowAiSourcing(true)}
              onOpenBilling={() => openBillingView()}
            />
          </div>
        )}

        {/* RÉSULTATS MULTI-ENTITÉS (Annuaire & RFQ) quand une recherche est tapée */}
        {tab === 'home' && (multiEntityHits.orgs.length > 0 || multiEntityHits.rfqs.length > 0) && (
          <section style={{ background: '#fff', border: '1px solid #c7d2fe', borderRadius: 14, padding: 12, display: 'grid', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#3730a3' }}>
              Correspondances Annuaire & Appels d’offres pour « {query} »
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {multiEntityHits.orgs.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setTab('directory')}
                  style={{ padding: '6px 10px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}
                >
                  {o.tradeName} ({o.city}, {o.countryCode}) →
                </button>
              ))}
              {multiEntityHits.rfqs.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setTab('rfq')}
                  style={{ padding: '6px 10px', borderRadius: 10, border: '1px solid #fde68a', background: '#fffbeb', fontSize: 12, fontWeight: 700, color: '#92400e', cursor: 'pointer' }}
                >
                  RFQ : {r.title} →
                </button>
              ))}
            </div>
          </section>
        )}

        {/* VUE ACCUEIL */}
        {tab === 'home' && (
          <>
            {/* V12.13 — PORTAIL PAYS UNIVERSEL VISIBLE (.tg / .ml / .bj / ?country=XX) */}
            <CountryHubBanner
              activeCountry={activeCountryObj}
              currency={currency}
              pilotCountries={pilotCountries}
              stats={countryPortalStats}
              offerModeFilter={offerModeFilter}
              onSelectOfferMode={(modeId) => {
                setOfferModeFilter(modeId);
                setVisibleCount(24);
                showToast(
                  modeId === 'all'
                    ? `Toutes les offres EQUIPMALL ${activeCountryObj.nameFr}`
                    : modeId === 'local'
                    ? `Filtre actif : Stock local ${activeCountryObj.nameFr}`
                    : modeId === 'on_order'
                    ? `Filtre actif : Sur commande & Devis (${activeCountryObj.nameFr})`
                    : `Filtre actif : Sourcing international vers ${activeCountryObj.nameFr}`
                );
              }}
              onSelectCountry={(nextCode) => {
                handleCountryChange(nextCode);
                setOfferModeFilter('all');
                const c = getWorldCountry(nextCode);
                showToast(`Portail activé : ${c.flag} EQUIPMALL ${c.nameFr} (.${String(nextCode).toLowerCase()})`);
              }}
              onCopyLink={(url, cCode) => {
                navigator.clipboard?.writeText(url).catch(() => {});
                showToast(`Lien portail ${cCode} copié : ${url}`);
              }}
            />

            {/* EXPLORER LES MARKETPLACES */}
            <section style={{ display: 'grid', gap: 10 }}>
              <div className="eqm8-sec-head">
                <div className="eqm14-sec-head-meta">
                  <h2 className="eqm8-sec-title">{tV8(activeLang, 'exploreMarkets')}</h2>
                  <span className="eqm14-swipe-hint">Glisser <span className="eqm14-arrow">→</span></span>
                </div>
                <button
                  type="button"
                  className="eqm8-link-btn"
                  onClick={() => setShowAllMarkets((v) => !v)}
                >
                  {showAllMarkets ? 'Réduire' : `Voir les ${MARKETPLACES_V8.length} →`}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: -4 }}>
                <div className="v15-carousel-controls">
                  <button type="button" className="v15-car-btn" aria-label="Marchés précédents" onClick={() => { const el = document.getElementById('eqm15-mkt-rail'); if (el) el.scrollBy({ left: -220, behavior: 'smooth' }); }}>‹</button>
                  <button type="button" className="v15-car-btn" aria-label="Marchés suivants" onClick={() => { const el = document.getElementById('eqm15-mkt-rail'); if (el) el.scrollBy({ left: 220, behavior: 'smooth' }); }}>›</button>
                </div>
              </div>
              <div id="eqm15-mkt-rail" className="eqm8-mkt-grid">
                {displayedMarkets.map((m) => {
                  const count = marketCounts[m.slug] || 0;
                  const active = activeMarket === m.slug;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      className={`eqm8-mkt-card ${active ? 'active' : ''}`}
                      onClick={() => openMarketplaceView(active ? 'all' : m.slug)}
                    >
                      <div className="eqm8-mkt-icon">
                        <Icon name={MKT_ICON_MAP[m.slug] || 'grid'} size={18} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="eqm8-mkt-title-full">
                          {m.shortLabel}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>
                          {count > 0 ? `${count} offres` : 'Bientôt / Devis'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* RACCOURCIS SERVICES ÉCOSYSTÈME V3.0 */}
            <section style={{ display: 'grid', gap: 10 }}>
              <div className="eqm8-sec-head">
                <h2 className="eqm8-sec-title">{tV8(activeLang, 'servicesTitle')}</h2>
                <span className="eqm14-swipe-hint">Glisser <span className="eqm14-arrow">→</span></span>
              </div>
              <div className="eqm8-pro-grid">
                <button type="button" className="eqm8-pro-card accent" onClick={() => setTab('directory')}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1e1b4b' }}>Annuaire Pro</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>Acteurs vérifiés & inscription</div>
                </button>
                <button type="button" className="eqm8-pro-card" onClick={() => setTab('elivret')}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#065f46' }}>e-Livret & Tontine</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>Achat progressif local & collectif</div>
                </button>
                <button type="button" className="eqm8-pro-card" onClick={() => setTab('rfq')}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Devis & LOI</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>Appels d’offres & sourcing</div>
                </button>
                <button type="button" className="eqm8-pro-card" onClick={() => setTab('crossborder')}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>Import & SAV</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>Coût rendu, crédit & cycle</div>
                </button>
                <button type="button" className="eqm8-pro-card accent" onClick={() => setTab('industrial')}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#5B21B6' }}>🏭 Suite Industrielle</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>CIF Lomé, OHADA PDF, SAV & Leasing</div>
                </button>
                              <button type="button" className="eqm8-pro-card accent" onClick={() => setTab('v16_hub')} style={{ borderColor: '#f97316', background: 'linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%)' }}>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#1e3a8a' }}>🚀 Need-to-Solution &amp; LCL</div>
                  <div style={{ fontSize: 11, color: '#9a3412', fontWeight: 700 }}>Pack IA, Conteneur partagé &amp; Trust</div>
                </button>
</div>
            </section>

            {/* FILTRE 4 MODES D'OFFRE (Ch. 07.1 & 28.2) */}
            <section style={{ display: 'grid', gap: 10 }}>
              <div id="eqm8-catalog-section" style={{ scrollMarginTop: 84 }}>
                {activeMarket !== 'all' && (() => {
                  const curMkt = MARKETPLACES_V8.find((m) => m.slug === activeMarket);
                  if (!curMkt) return null;
                  return (
                    <div
                      style={{
                        background: 'linear-gradient(135deg, #130d2e 0%, #3b0764 60%, #5b21b6 100%)',
                        color: '#fff',
                        borderRadius: 16,
                        padding: '14px 16px',
                        marginBottom: 12,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                        <div style={{ fontSize: 10.5, fontWeight: 800, color: '#fdba74', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                          MARKETPLACE OFFICIELLE · {curMkt.pillar}
                        </div>
                        <div style={{ fontSize: 17, fontWeight: 900, marginTop: 2 }}>
                          {curMkt.icon} {curMkt.shortLabel} ({results.length} {results.length > 1 ? 'offres' : 'offre'})
                        </div>
                        <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 3, lineHeight: 1.4 }}>
                          {curMkt.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openMarketplaceView('all')}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 999,
                          border: '1px solid rgba(255,255,255,.35)',
                          background: 'rgba(255,255,255,.14)',
                          color: '#fff',
                          fontSize: 12,
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        ← Tous les marchés
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const gate = canAccessFeature('socialAutoSyndication');
                          if (!gate.allowed) {
                            setGateFeatureKey('socialAutoSyndication');
                          } else {
                            setSocialModalItem({ id: `market-${activeMarket}`, name: `Marketplace ${activeMarket} — EQUIPMALL`, image: MARKETPLACE_VERTICAL_CONFIG[activeMarket]?.hdImage });
                          }
                        }}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: 'none',
                          background: '#ea580c',
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        📣 Diffuser FB/X/TikTok
                      </button>
                    </div>
                  );
                })()}
                {activeMarket !== 'all' && MARKETPLACE_VERTICAL_CONFIG[activeMarket] && (
                  <Suspense fallback={null}><MarketplaceVerticalToolkit
                    slug={activeMarket}
                    onOpenRfq={() => { setTab('rfq'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onOpenCrossBorder={() => { setTab('crossborder'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onOpenChat={() => setShowTradeMessenger(true)}
                    onOpenAccount={() => { setTab('account'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onNotify={showToast}
                  /></Suspense>
                )}
              </div>
              <div className="eqm8-sec-head">
                <h2 className="eqm8-sec-title">
                  {activeMarket !== 'all'
                    ? `${MARKETPLACES_V8.find((m) => m.slug === activeMarket)?.shortLabel || 'Offres'} (${results.length})`
                    : `Catalogue & Offres (${results.length})`}
                </h2>
                {(activeMarket !== 'all' || activeDivision || activeSector || activeCategory || activeSubcategory || originCountryFilter !== 'all' || activeSupplier || activeBrand || sortBy !== 'default' || query || universe !== 'all' || offerModeFilter !== 'all') && (
                  <button type="button" className="eqm8-link-btn" onClick={resetAllFilters}>
                    Réinitialiser tout
                  </button>
                )}
              </div>

              {/* BARRE PAYS D'ORIGINE (10 PAYS PILOTES + SOURCING MONDIAL TOUS PAYS) */}
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
                <button
                  type="button"
                  onClick={() => setOriginCountryFilter('all')}
                  style={{
                    flexShrink: 0,
                    padding: '6px 11px',
                    borderRadius: 999,
                    border: originCountryFilter === 'all' ? '1px solid #4f46e5' : '1px solid #cbd5e1',
                    background: originCountryFilter === 'all' ? '#4f46e5' : '#fff',
                    color: originCountryFilter === 'all' ? '#fff' : '#0f172a',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  🌍 Tous pays ({catalogV8.length})
                </button>
                {PILOT_COUNTRY_ORDER.map((cCode) => {
                  const cnt = countryOriginCounts[cCode] || 0;
                  if (!cnt) return null;
                  const meta = COUNTRY_META_V87[cCode] || { flag: '🏳️', label: cCode };
                  const isAct = originCountryFilter === cCode;
                  return (
                    <button
                      key={cCode}
                      type="button"
                      onClick={() => setOriginCountryFilter(isAct ? 'all' : cCode)}
                      style={{
                        flexShrink: 0,
                        padding: '6px 11px',
                        borderRadius: 999,
                        border: isAct ? '1px solid #4f46e5' : '1px solid #e2e8f0',
                        background: isAct ? '#eef2ff' : '#fff',
                        color: isAct ? '#3730a3' : '#334155',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {meta.flag} {meta.label} ({cnt})
                    </button>
                  );
                })}
              </div>

              {originCountryFilter !== 'all' && originCountryFilter !== 'INTL' && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#334155', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={includeGlobalSourcing}
                    onChange={(e) => setIncludeGlobalSourcing(e.target.checked)}
                  />
                  Inclure aussi les offres 🌍 Sourcing / Sur devis disponibles pour tous les pays ({countryOriginCounts.INTL || 0})
                </label>
              )}

              {/* FILTRES CASCADE 4 NIVEAUX + FOURNISSEUR + MARQUE + TRI + VUE */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 10 }}>
                <select
                  aria-label="Division"
                  value={activeDivision}
                  onChange={(e) => {
                    setActiveDivision(e.target.value);
                    setActiveSector('');
                    setActiveCategory('');
                    setActiveSubcategory('');
                  }}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a', fontWeight: 600 }}
                >
                  <option value="">Toutes divisions ({divisionsList.length})</option>
                  {divisionsList.map(([divName, cnt]) => (
                    <option key={divName} value={divName}>
                      {divName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Secteur"
                  value={activeSector}
                  onChange={(e) => {
                    setActiveSector(e.target.value);
                    setActiveCategory('');
                    setActiveSubcategory('');
                  }}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="">Tous secteurs ({sectorsList.length})</option>
                  {sectorsList.map(([secName, cnt]) => (
                    <option key={secName} value={secName}>
                      {secName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Catégorie"
                  value={activeCategory}
                  onChange={(e) => {
                    setActiveCategory(e.target.value);
                    setActiveSubcategory('');
                  }}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="">Toutes catégories ({categoriesList.length})</option>
                  {categoriesList.map(([catName, cnt]) => (
                    <option key={catName} value={catName}>
                      {catName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sous-catégorie"
                  value={activeSubcategory}
                  onChange={(e) => setActiveSubcategory(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="">Sous-catégories ({subcategoriesList.length})</option>
                  {subcategoriesList.map(([subName, cnt]) => (
                    <option key={subName} value={subName}>
                      {subName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Fournisseur"
                  value={activeSupplier}
                  onChange={(e) => setActiveSupplier(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="">Tous fournisseurs ({suppliersList.length})</option>
                  {suppliersList.map(([supName, cnt]) => (
                    <option key={supName} value={supName}>
                      {supName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Marque"
                  value={activeBrand}
                  onChange={(e) => setActiveBrand(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="">Toutes marques ({brandsList.length})</option>
                  {brandsList.map(([brName, cnt]) => (
                    <option key={brName} value={brName}>
                      {brName} ({cnt})
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Trier par"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12, background: '#f8fafc', color: '#0f172a' }}
                >
                  <option value="default">Tri : Pertinence</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                  <option value="name_asc">Nom (A → Z)</option>
                </select>

                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    onClick={() => setViewMode('shelves')}
                    style={{
                      flex: 1,
                      padding: '7px 6px',
                      borderRadius: 9,
                      border: viewMode === 'shelves' ? '1.5px solid #5B21B6' : '1px solid #cbd5e1',
                      background: viewMode === 'shelves' ? '#F3E8FF' : '#fff',
                      color: viewMode === 'shelves' ? '#5B21B6' : '#475569',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                    title="Blocs Alibaba déplaçables gauche/droite et haut/bas"
                  >
                    {tV8(activeLang, 'blocks2d')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    style={{
                      flex: 1,
                      padding: '7px 6px',
                      borderRadius: 9,
                      border: viewMode === 'grid' ? '1.5px solid #5B21B6' : '1px solid #cbd5e1',
                      background: viewMode === 'grid' ? '#F3E8FF' : '#fff',
                      color: viewMode === 'grid' ? '#5B21B6' : '#475569',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {tV8(activeLang, 'grid')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('carousel')}
                    style={{
                      flex: 1,
                      padding: '7px 6px',
                      borderRadius: 9,
                      border: viewMode === 'carousel' ? '1.5px solid #5B21B6' : '1px solid #cbd5e1',
                      background: viewMode === 'carousel' ? '#F3E8FF' : '#fff',
                      color: viewMode === 'carousel' ? '#5B21B6' : '#475569',
                      fontSize: 11,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {tV8(activeLang, 'rail')}
                  </button>
                </div>
              </div>

              <div className="eqm8-mode-strip">
                {OFFER_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`eqm8-mode-chip ${offerModeFilter === m.id ? 'active' : ''}`}
                    onClick={() => setOfferModeFilter(m.id)}
                  >
                    {m.id === 'all' ? tV8(activeLang, 'modeAll') : m.id === 'local' ? tV8(activeLang, 'modeLocal') : m.id === 'international' ? tV8(activeLang, 'modeIntl') : m.id === 'on_order' ? tV8(activeLang, 'modeOnOrder') : tV8(activeLang, 'modeQuote')}
                  </button>
                ))}
              </div>

              {personaFilterActive && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '8px 12px', borderRadius: 12, background: '#F5F3FF', border: '1px solid #DDD6FE', marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#5B21B6' }}>
                    🎯 Nomenclature profil : {PERSONAS.find((x) => x.id === persona)?.label} ({results.length} offres adaptées)
                  </span>
                  <button
                    type="button"
                    onClick={() => setPersonaFilterActive(false)}
                    style={{ padding: '4px 10px', borderRadius: 999, border: '1px solid #C4B5FD', background: '#fff', color: '#5B21B6', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                  >
                    Afficher tous les profils ({catalogV8.length})
                  </button>
                </div>
              )}

              {divisionsList.length > 0 && (
                <div className="eqm9-nomenclature-bar" aria-label="Nomenclature 15 divisions">
                  <button
                    type="button"
                    className={`eqm9-div-pill ${!activeDivision ? 'active' : ''}`}
                    onClick={() => {
                      setActiveDivision('');
                      setActiveSector('');
                      setActiveCategory('');
                      setActiveSubcategory('');
                    }}
                  >
                    Toutes ({catalogV8.length})
                  </button>
                  {divisionsList.map(([divName, cnt]) => (
                    <button
                      key={divName}
                      type="button"
                      className={`eqm9-div-pill ${activeDivision === divName ? 'active' : ''}`}
                      onClick={() => {
                        setActiveDivision(activeDivision === divName ? '' : divName);
                        setActiveSector('');
                        setActiveCategory('');
                        setActiveSubcategory('');
                      }}
                    >
                      {divName.split(',')[0].split('&')[0].trim()} <span>{cnt}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.length === 0 ? (
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, textAlign: 'center', display: 'grid', gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>
                    Aucune offre publiée pour cette combinaison de filtres.
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Vous pouvez réinitialiser les filtres ou lancer une demande de sourcing / devis.
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      Voir tout le catalogue
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('rfq')}
                      style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#5422A5', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      Demander un sourcing / devis
                    </button>
                  </div>
                </div>
              ) : (() => {
                const renderCommercialCard = (prod, isRail = false) => {
                      const primary = prod.offers[0];
                      const isDirect = primary?.channel === 'equipmall_direct';
                      const modeV3 = resolveOfferModeV3(primary, localCountry);
                      const originCode = primary?.sellerCountry || 'INTL';
                      const originMeta = COUNTRY_META_V87[originCode] || { flag: '🌍', label: originCode };
                      const priceInfo = formatProductPrice(
                        {
                          price: primary?.priceXof || 0,
                          priceOnQuote: !primary || primary.pricingMode !== 'public' || primary.priceXof <= 0,
                          name: prod.name,
                        },
                        { lang: activeLang, currency }
                      );

                      const modeShort =
                        modeV3 === 'local'
                          ? `Local ${originCode}`
                          : modeV3 === 'international'
                          ? 'Import'
                          : modeV3 === 'on_order'
                          ? 'Sur cmd'
                          : 'Devis';

                      const monthlyElivret = !priceInfo.isQuote && primary?.priceXof > 0
                        ? Math.ceil(primary.priceXof / 6)
                        : 0;

                      return (
                        <article
                          key={prod.id}
                          className="eqm8-prod-card"
                          style={isRail ? { width: '100%', height: '100%' } : undefined}
                          onClick={() => openProductComparator(prod)}
                        >
                          <div
                            className="eqm8-prod-media"
                            style={
                              prod.marketplaceSlug && !['products', 'industrial'].includes(prod.marketplaceSlug)
                                ? { padding: 0, overflow: 'hidden', background: '#30106B' }
                                : undefined
                            }
                          >
                            {prod.image ? (
                              <img
                        src={prod.image}
                        alt={prod.name}
                        loading="lazy"
                        style={
                          prod.marketplaceSlug && !['products', 'industrial'].includes(prod.marketplaceSlug)
                            ? { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }
                            : undefined
                        }
                        onError={(e) => {
                          if (!e.currentTarget.dataset.fb) {
                            e.currentTarget.dataset.fb = '1';
                            const vFb = MARKETPLACE_VERTICAL_CONFIG[prod.marketplaceSlug]?.hdImage;
                            e.currentTarget.src = vFb || '/assets/togo_catalog/tg-01.jpg';
                          }
                        }}
                      />
                            ) : (
                              <div style={{ color: '#94a3b8' }}>
                                <Icon name="box" size={28} />
                              </div>
                            )}
                            <span className={`eqm8-prod-badge ${isDirect ? 'direct' : 'mkt'}`}>
                              {isDirect ? 'Direct' : 'Vendeur'}
                            </span>
                            <span className="eqm8-prod-stock">{originMeta.flag} {modeShort}</span>
                            {(() => {
                              const vis = computeListingVisibilityScore(prod, activeSub.planId);
                              return vis.tierBadge ? (
                                <span
                                  style={{
                                    position: 'absolute',
                                    top: 6,
                                    right: 6,
                                    background: vis.tierColor,
                                    color: '#fff',
                                    fontSize: 9,
                                    fontWeight: 900,
                                    padding: '2px 6px',
                                    borderRadius: 999,
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                                  }}
                                >
                                  {vis.tierBadge}
                                </span>
                              ) : null;
                            })()}
                          </div>

                          <div className="eqm8-prod-body" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div className="eqm8-prod-title">{prod.name}</div>
                            <div style={{ fontSize: 10.5, color: '#475569', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              <span style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>
                                {originMeta.flag} {originMeta.label}
                              </span>
                              <span style={{ background: '#eef2ff', color: '#3730a3', padding: '2px 6px', borderRadius: 6, fontWeight: 700, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {primary?.sellerName || 'EQUIPMALL'}
                              </span>
                            </div>
                            <div className="eqm8-prod-meta" style={{ fontSize: 10.5 }}>
                              {prod.division} {prod.category ? `› ${prod.category}` : ''}
                            </div>
                            {(() => {
                              const vCfg = MARKETPLACE_VERTICAL_CONFIG[prod.marketplaceSlug];
                              return (
                                <>
                                  <div className={`eqm8-prod-price ${priceInfo.isQuote ? 'quote' : ''}`}>
                                    {priceInfo.formatted}
                                    {!priceInfo.isQuote && vCfg?.unitSuffix ? (
                                      <span style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', marginLeft: 4 }}>
                                        {vCfg.unitSuffix}
                                      </span>
                                    ) : null}
                                  </div>

                                  {vCfg && !['products', 'industrial'].includes(prod.marketplaceSlug) ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                      <div style={{ fontSize: 10.2, color: vCfg.accentColor || '#5b21b6', fontWeight: 800 }}>
                                        {vCfg.highlightBadge}
                                      </div>
                                      {prod.verticalMeta && Object.keys(prod.verticalMeta).length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                                          {Object.entries(prod.verticalMeta).slice(0, 2).map(([mk, mv]) => (
                                            <span
                                              key={mk}
                                              style={{
                                                fontSize: 9.5,
                                                background: vCfg.badgeBg || '#f5f3ff',
                                                color: '#1e293b',
                                                border: '1px solid rgba(15,23,42,0.08)',
                                                borderRadius: 6,
                                                padding: '2px 5px',
                                                fontWeight: 700,
                                                maxWidth: '100%',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                              }}
                                            >
                                              {mk}: {mv}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                      {prod.rentalTerms && (
                                        <div
                                          style={{
                                            fontSize: 9.8,
                                            color: '#0f766e',
                                            background: '#f0fdfa',
                                            border: '1px solid #99f6e4',
                                            borderRadius: 6,
                                            padding: '3px 6px',
                                            fontWeight: 700,
                                            lineHeight: 1.3,
                                          }}
                                        >
                                          📜 {prod.rentalTerms.slice(0, 74)}…
                                        </div>
                                      )}
                                    </div>
                                  ) : monthlyElivret > 0 ? (
                                    <div style={{ fontSize: 10.5, color: '#047857', fontWeight: 700 }}>
                                      Formule e-Livret : dès {monthlyElivret.toLocaleString('fr-FR')} FCFA/mois
                                    </div>
                                  ) : (
                                    <div style={{ fontSize: 10.5, color: '#6366f1', fontWeight: 700 }}>
                                      Formule Sourcing / Fret CIF : disponible tous pays
                                    </div>
                                  )}
                                </>
                              );
                            })()}

                            {/* BOUTONS D'ACTION ADAPTÉS À CHAQUE MARKETPLACE */}
                            <div
                              style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 4 }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {(() => {
                                const vCfg = MARKETPLACE_VERTICAL_CONFIG[prod.marketplaceSlug];
                                if (vCfg && ['services', 'rental', 'logistics', 'projects', 'jobs', 'digital'].includes(prod.marketplaceSlug)) {
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (prod.marketplaceSlug === 'jobs') {
                                          setChatProduct(prod);
                                          setChatPeer(primary?.sellerName || null);
                                          setShowTradeMessenger(true);
                                        } else {
                                          setRfqTarget({ product: prod, offer: primary });
                                          setTab('rfq');
                                          window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }
                                      }}
                                      style={{ padding: '6px 6px', borderRadius: 8, border: 'none', background: '#5b21b6', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                                    >
                                      {vCfg.primaryCta}
                                    </button>
                                  );
                                }
                                return !priceInfo.isQuote ? (
                                  <button
                                    type="button"
                                    onClick={() => handleAddOfferToCart(prod, primary)}
                                    style={{ padding: '6px 6px', borderRadius: 8, border: 'none', background: '#5422A5', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                                  >
                                    {vCfg ? vCfg.primaryCta : tV8(activeLang, 'addToCart')}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRfqTarget({ product: prod, offer: primary });
                                      setTab('rfq');
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    style={{ padding: '6px 6px', borderRadius: 8, border: 'none', background: '#30106B', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                                  >
                                    {vCfg ? vCfg.primaryCta : tV8(activeLang, 'quoteLoi')}
                                  </button>
                                );
                              })()}

                              {(() => {
                                const vCfg = MARKETPLACE_VERTICAL_CONFIG[prod.marketplaceSlug];
                                if (vCfg && !vCfg.allowElivret) {
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (vCfg.secondaryAction === 'terms' || vCfg.secondaryAction === 'compat' || vCfg.secondaryAction === 'job' || vCfg.secondaryAction === 'dao') {
                                          setTermsModalProd(prod);
                                        } else if (vCfg.secondaryAction === 'freight') {
                                          setCrossBorderTarget({ product: prod, offer: primary });
                                          setTab('crossborder');
                                          window.scrollTo({ top: 0, behavior: 'smooth' });
                                        } else if (vCfg.secondaryAction === 'quote' || vCfg.secondaryAction === 'demo') {
                                          setRfqTarget({ product: prod, offer: primary });
                                          setTab('rfq');
                                          window.scrollTo({ top: 0, behavior: 'smooth' });
                                        } else {
                                          openProductComparator(prod);
                                        }
                                      }}
                                      style={{
                                        padding: '6px 6px',
                                        borderRadius: 8,
                                        border: `1px solid ${vCfg.accentColor || '#5b21b6'}33`,
                                        background: vCfg.badgeBg || '#f5f3ff',
                                        color: vCfg.accentColor || '#5b21b6',
                                        fontSize: 10.5,
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      {vCfg.secondaryCta}
                                    </button>
                                  );
                                }
                                return (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!priceInfo.isQuote) {
                                        setElivretTarget({ product: prod, offer: primary });
                                        setTab('elivret');
                                      } else {
                                        setCrossBorderTarget({ product: prod, offer: primary });
                                        setTab('crossborder');
                                      }
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    style={{ padding: '6px 6px', borderRadius: 8, border: '1px solid #a7f3d0', background: '#ecfdf5', color: '#065f46', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                                  >
                                    {priceInfo.isQuote ? '📦 Fret/CIF' : '💳 Formule'}
                                  </button>
                                );
                              })()}

                              <button
                                type="button"
                                onClick={() => setChatProduct(prod)}
                                style={{ padding: '6px 6px', borderRadius: 8, border: '1px solid #c7d2fe', background: '#eef2ff', color: '#3730a3', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}
                              >
                                💬 Chat
                              </button>

                              <button
                                type="button"
                                onClick={() => openProductComparator(prod)}
                                style={{ padding: '6px 6px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                              >
                                {tV8(activeLang, 'details')}
                              </button>
                            </div>
                          </div>
                        </article>
                      );

                };

                if (viewMode === 'shelves') {
                  return (
                    <div className="eqm9-shelves-stack">
                      {orderedShelfBlocks.map((block, bIdx) => (
                        <React.Fragment key={block.id}>
                          <AlibabaShelfBlock
                            title={block.title}
                            badge={block.badge}
                            totalCount={block.items.length}
                            products={block.items}
                            index={bIdx}
                            totalBlocks={orderedShelfBlocks.length}
                            onMoveUp={(i) => reorderShelves(i, i - 1)}
                            onMoveDown={(i) => reorderShelves(i, i + 1)}
                            onDragStartBlock={(_e, i) => { draggedShelfIdx.current = i; }}
                            onDropBlock={(_e, targetIdx) => {
                              if (draggedShelfIdx.current !== null && draggedShelfIdx.current !== targetIdx) {
                                reorderShelves(draggedShelfIdx.current, targetIdx);
                              }
                              draggedShelfIdx.current = null;
                            }}
                            onViewAll={
                              block.division
                                ? () => {
                                    setActiveDivision(block.division);
                                    setViewMode('grid');
                                    window.scrollTo({ top: 320, behavior: 'smooth' });
                                  }
                                : () => setViewMode('grid')
                            }
                            viewAllLabel={tV8(activeLang, 'viewAll')}
                            offersLabel={tV8(activeLang, 'offersWord')}
                            swipeLabel={tV8(activeLang, 'swipeHint')}
                            renderProductCard={(prod) => renderCommercialCard(prod, true)}
                          />

                          {bIdx === 0 && (
                            <Suspense fallback={null}><PartnerLogoMarquee
                              variant="brands"
                              brandsList={brandsList}
                              activeBrand={activeBrand}
                              countryCode={localCountry}
                              onSelectBrand={handleSelectBrand}
                            /></Suspense>
                          )}
                          {bIdx === 1 && <VideoCommercialAdSlot onAction={handleAdAction} />}

                          {bIdx === 3 && <BannerCommercialAdSlot onAction={handleAdAction} />}
                          {bIdx === 4 && (
                            <Suspense fallback={null}><PartnerLogoMarquee
                              variant="payments"
                            /></Suspense>
                          )}
                          {bIdx === 5 && <DualPromoAdSlot onAction={handleAdAction} />}
                        </React.Fragment>
                      ))}

                      {orderedShelfBlocks.length <= 1 && (
                        <>
                          <Suspense fallback={null}><PartnerLogoMarquee
                            variant="brands"
                            brandsList={brandsList}
                            activeBrand={activeBrand}
                            countryCode={localCountry}
                            onSelectBrand={handleSelectBrand}
                          /></Suspense>
                          <VideoCommercialAdSlot onAction={handleAdAction} />
                        </>
                      )}
                    </div>
                  );
                }

                return (
                <>
                  {activeBrand && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 14px',
                        marginBottom: 10,
                        borderRadius: 12,
                        background: '#EEF2FF',
                        border: '1px solid #C7D2FE',
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#312E81' }}>
                        Marque : {activeBrand} · {results.length} offre{results.length > 1 ? 's' : ''}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const url = buildBrandShareUrl(activeBrand, localCountry);
                            navigator.clipboard?.writeText(url).catch(() => {});
                            showToast(`Lien marque copié : ${url}`);
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 999,
                            border: '1px solid #4F46E5',
                            background: '#4F46E5',
                            color: '#FFFFFF',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Copier le lien marque
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectBrand('')}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 999,
                            border: '1px solid #CBD5E1',
                            background: '#FFFFFF',
                            color: '#0F172A',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Toutes les marques
                        </button>
                      </div>
                    </div>
                  )}
                  <div
                    className="eqm8-prod-grid"
                    style={
                      viewMode === 'carousel'
                        ? { display: 'flex', overflowX: 'auto', gap: 12, paddingBottom: 8, scrollSnapType: 'x mandatory' }
                        : undefined
                    }
                  >
                    {results.slice(0, visibleCount).map((prod) => (
                      <div
                        key={prod.id}
                        style={viewMode === 'carousel' ? { minWidth: 235, maxWidth: 250, flexShrink: 0, scrollSnapAlign: 'start' } : undefined}
                      >
                        {renderCommercialCard(prod, viewMode === 'carousel')}
                      </div>
                    ))}
                  </div>
                  <Suspense fallback={null}><PartnerLogoMarquee
                    variant="brands"
                    brandsList={brandsList}
                    activeBrand={activeBrand}
                    countryCode={localCountry}
                    onSelectBrand={handleSelectBrand}
                  /></Suspense>
                  <VideoCommercialAdSlot onAction={handleAdAction} />


                  {results.length > visibleCount && (
                    <div style={{ textAlign: 'center', marginTop: 4 }}>
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + 24)}
                        style={{
                          padding: '10px 20px',
                          borderRadius: 12,
                          border: '1px solid #cbd5e1',
                          background: '#fff',
                          color: '#0f172a',
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Afficher plus d’offres ({results.length - visibleCount} restantes)
                      </button>
                    </div>
                  )}
                </>
                );
              })()}
            </section>
          </>
        )}

        {/* VUE MARCHÉS & 15 DIVISIONS */}
        {tab === 'markets' && (
          <section style={{ display: 'grid', gap: 16 }}>
            <h2 className="eqm8-sec-title">Les {MARKETPLACES_V8.length} marketplaces spécialisés</h2>
            <div className="eqm8-mkt-grid">
              {MARKETPLACES_V8.map((m) => (
                <button
                  key={m.slug}
                  type="button"
                  className={`eqm8-mkt-card ${activeMarket === m.slug ? 'active' : ''}`}
                  onClick={() => openMarketplaceView(m.slug)}
                >
                  <div className="eqm8-mkt-icon">
                    <Icon name={MKT_ICON_MAP[m.slug] || 'grid'} size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>{m.shortLabel}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {marketCounts[m.slug] || 0} offres · {m.pillar}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <h2 className="eqm8-sec-title">Référentiel 15 divisions ({divisionsList.length} actives)</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {divisionsList.map(([divName, cnt]) => (
                <button
                  key={divName}
                  type="button"
                  onClick={() => {
                    setActiveDivision(divName);
                    setActiveMarket('all');
                    setTab('home');
                  }}
                  style={{
                    padding: '7px 11px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    background: '#fff',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#1e293b',
                    cursor: 'pointer',
                  }}
                >
                  {divName} ({cnt})
                </button>
              ))}
            </div>
          </section>
        )}

        {/* VUE COMPARATEUR MULTI-OFFRES */}
        {tab === 'comparator' && selectedProduct && (
          <section style={{ display: 'grid', gap: 12 }}>
            <button
              type="button"
              onClick={() => setTab('home')}
              style={{
                justifySelf: 'start',
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#fff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tV8(activeLang, 'backCatalog')}
            </button>
            <button
              type="button"
              onClick={() => setSocialModalItem(selectedProduct)}
              style={{
                marginLeft: 8,
                padding: '7px 12px',
                borderRadius: 10,
                border: 'none',
                background: 'linear-gradient(135deg, #5b21b6, #ea580c)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              📣 Diffuser FB / X / TikTok
            </button>
            <button
              type="button"
              onClick={() => copyProductShareLink(selectedProduct)}
              style={{
                marginLeft: 6,
                padding: '7px 11px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#fff',
                color: '#0f172a',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              🔗 Copier le lien
            </button>
            <SafeBoundary onReset={() => setTab('home')}>
            <Suspense fallback={null}><OfferComparatorCard
              product={selectedProduct}
              lang={activeLang}
              currency={currency}
              buyerCountry={localCountry}
              onSelectOffer={(prod, offer) => handleAddOfferToCart(prod, offer)}
              onOpenRfq={(prod) => {
                setRfqTarget(prod);
                setTab('rfq');
              }}
              onOpenCrossBorder={(prod, offer) => {
                setCrossBorderTarget({ product: prod, offer });
                setTab('crossborder');
              }}
              onOpenELivret={(prod, offer) => {
                setElivretTarget({ id: prod.id, name: prod.name, priceXof: offer.priceXof });
                setTab('elivret');
              }}
              onOpenSupplierChat={(prod, offer) => {
                setChatProduct(prod);
                setChatPeer(offer?.sellerName || prod?.offers?.[0]?.sellerName || null);
                setShowTradeMessenger(true);
              }}
              onFilterBySeller={(sellerName) => {
                if (sellerName) {
                  setSellerFilter(sellerName);
                  setTab('home');
                  showToast(`Magasin fournisseur : ${sellerName}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onNotify={showToast}
            /></Suspense>
            <Suspense fallback={null}><AlibabaMoqTradeBox product={selectedProduct} onToast={showToast} /></Suspense>
            <Suspense fallback={null}><EquipmentTwinAndBankablePanel product={selectedProduct} buyerCountry={localCountry} onToast={showToast} /></Suspense>
            </SafeBoundary>
          </section>
        )}

                {/* VUE ABONNEMENTS PRO, FACTURATION OHADA & FEATURE GATING (V9.17) */}
        {tab === 'billing' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <SubscriptionBillingHub
                initialPlanId={billingTargetPlan}
                onNotify={showToast}
              />
            </Suspense>
          </SafeBoundary>
        )}

        {/* VUE ANNUAIRE PRO AUTONOME */}
        {tab === 'directory' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <Suspense fallback={null}><DirectoryProPanel defaultCountry={localCountry} onRequireUpgrade={(fk) => setGateFeatureKey(fk)} onOpenPlans={() => { setTab('account'); setAccountSubView('plans'); }} onNotify={showToast} /></Suspense>
            </Suspense>
          </SafeBoundary>
        )}

        {/* VUE e-LIVRET & TONTINE COLLECTIVE */}
        {tab === 'elivret' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <Suspense fallback={null}><ELivretAndTontinePanel
                catalogProducts={catalogV8}
                initialLocalProduct={elivretTarget}
                defaultCountry={localCountry}
                onOpenProduct={(p) => openProductComparator(p)}
                onNotify={showToast}
              /></Suspense>
            </Suspense>
          </SafeBoundary>
        )}
        {/* VUE V16.3 : NEED-TO-SOLUTION, CO-IMPORTATION LCL & TRUST & TRACE */}
        {tab === 'v16_hub' && (
          <SafeBoundary onReset={() => setTab('home')}>
            <Suspense fallback={<div style={{ padding: 24, textAlign: 'center' }}>Chargement TradeTech V16...</div>}>
              <TradeTechInnovationHub
                rawProducts={typeof normalizedCatalog !== 'undefined' ? normalizedCatalog : (typeof rawProducts !== 'undefined' ? rawProducts : [])}
                buyerCountry={localCountry}
                onBack={() => setTab('home')}
                onSelectProduct={(prod) => {
                  setSelectedProduct(prod);
                  setTab('comparator');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToast={showToast}
              />
            </Suspense>
          </SafeBoundary>
        )}



        {/* VUE DEVIS & LOI */}
        {tab === 'rfq' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <RfqAndLoiCenter
                initialProduct={rfqTarget}
                defaultCountry={localCountry}
                isSellerMode={persona === 'business'}
                onNotify={showToast}
                onCreated={() => {
                  setRefreshTick((t) => t + 1);
                  showToast('Demande de devis / LOI enregistrée.');
                }}
              />
            </Suspense>
          </SafeBoundary>
        )}

        {/* VUE IMPORT & CYCLE DE VIE */}
        {tab === 'industrial' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <Suspense fallback={null}><IndustrialB2BHub onBack={() => setTab('home')} /></Suspense>
            </Suspense>
          </SafeBoundary>
        )}

        {tab === 'crossborder' && (
          <SafeBoundary>
            <Suspense fallback={<LazyFallback />}>
              <CrossBorderAndLifecyclePanel
                product={crossBorderTarget?.product || selectedProduct}
                offer={crossBorderTarget?.offer || selectedProduct?.offers?.[0]}
                defaultCountry={localCountry}
                onNotify={showToast}
              />
            </Suspense>
          </SafeBoundary>
        )}

        {/* VUE COMPTE, ADMIN & AUDIT */}
        {tab === 'account' && (
          <section style={{ display: 'grid', gap: 14 }}>
            <SafeBoundary>
              <Suspense fallback={<LazyFallback />}>
                <UnifiedAccountPortal
                  defaultCountry={localCountry}
                  onSelectSubView={(v) => setAccountSubView(v)}
                  onOpenAdmin={openAdminAction}
                  onOpenBilling={() => {
                    setTab('billing');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onNotify={showToast}
                />
              </Suspense>
            </SafeBoundary>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                ['seller', '🏪 Mon Espace Vendeur'],
                ['plans', '💳 Abonnements & Facturation'],
                ['pod', '🚚 Portail Livreur POD'],
                ['photo_studio', '📸 Studio Photo IA (Alibaba)'],
                ['audit', '⚙️ Centre Compte & Audit'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAccountSubView(id)}
                  style={{
                    padding: '9px 13px',
                    borderRadius: 10,
                    border: 'none',
                    background: accountSubView === id ? '#5b21b6' : '#f1f5f9',
                    color: accountSubView === id ? '#fff' : '#334155',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {accountSubView === 'seller' && (
              <SafeBoundary>
                <Suspense fallback={<LazyFallback />}>
                  <Suspense fallback={null}><SellerSpacePanel
                  onOpenPlans={() => setAccountSubView('plans')}
                  onRequireUpgrade={(fk) => setGateFeatureKey(fk)}
                  onOpenProduct={(pid) => {
                    setSelectedProductId(pid);
                    setTab('home');
                  }}
                /></Suspense>
                </Suspense>
              </SafeBoundary>
            )}

            {accountSubView === 'pod' && (
              <SafeBoundary>
                <Suspense fallback={<LazyFallback />}>
                  <Suspense fallback={null}><DeliveryPodPanel /></Suspense>
                </Suspense>
              </SafeBoundary>
            )}

            {accountSubView === 'photo_studio' && (
              <SafeBoundary>
                <Suspense fallback={<LazyFallback />}>
                  <AlibabaPhotoStudio defaultCountry={localCountry} onNotify={showToast} />
                </Suspense>
              </SafeBoundary>
            )}

            {(accountSubView === 'plans' || accountSubView === 'audit') && (
            <SafeBoundary>
              <Suspense fallback={<LazyFallback />}>
                <AccountCentersHub
                  products={catalogV8}
                  defaultCountry={localCountry}
                  onNotify={showToast}
                  onOfferAdded={() => {
                    setRefreshTick((t) => t + 1);
                    showToast('Offre publiée dans le comparateur Marketplace.');
                  }}
                />
              </Suspense>
            </SafeBoundary>
            )}

            {/* Mini journal d'audit local (V3.0 Ch. 29.3) */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 13, display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                Journal d’activité récent (Traçabilité V3.0)
              </div>
              {loadAuditEvents().slice(0, 5).map((ev) => (
                <div key={ev.id} style={{ fontSize: 11.5, color: '#475569', borderBottom: '1px solid #f1f5f9', paddingBottom: 4 }}>
                  <strong>{ev.eventType}</strong> — {ev.summary}
                </div>
              ))}
              {loadAuditEvents().length === 0 && (
                <div style={{ fontSize: 11.5, color: '#64748b' }}>Aucune action enregistrée sur cette session.</div>
              )}
            </div>
          </section>
        )}
        <Suspense fallback={null}><EquipmallEarnHub catalogV8={catalogV8} onOpenProduct={openProductComparator} /></Suspense>
        <Suspense fallback={null}><EquipmallGrowthLayer activeTab={tab} cartCount={Array.isArray(cartItems) ? cartItems.length : 0} onSelectCategory={(cat) => setTab(cat)} /></Suspense>
        <Suspense fallback={null}><EquipmallProFooter onNavigateTab={(t) => setTab(t)} onOpenAdmin={openAdminAction} /></Suspense>
      </main>

      {tab === 'hub' && (
        <main className="eqm8-main">
          <button
            type="button"
            onClick={() => setTab('home')}
            style={{ justifySelf: 'start', padding: '7px 12px', borderRadius: 9, border: '1px solid #cbd5e1', background: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
          >
            {tV8(activeLang, 'backCatalog')}
          </button>
          <SafeBoundary onReset={() => setTab('home')}>
            <Suspense fallback={<LazyFallback />}>
              <TransversalHubPanel
                initialTab={hubInitialTab}
                catalogV8={catalogV8}
                localCountry={localCountry}
                currency={currency}
                onOpenProduct={(p) => openProductComparator(p)}
                onOpenRfq={() => {
                  setTab('rfq');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onToast={showToast}
              />
            </Suspense>
          </SafeBoundary>
        </main>
      )}

      {/* 4. TIROIR PANIER AUTONOME + CHECKOUT SÉQUESTRE MTCN / PROFORMA PDF */}
      {showCartDrawer && (
        <div className="eqm8-overlay" onClick={() => setShowCartDrawer(false)}>
          <div className="eqm8-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 15, color: '#0f172a' }}>{tV8(activeLang, 'cartTitle')} ({totalCartQty})</strong>
              <button
                type="button"
                onClick={() => setShowCartDrawer(false)}
                style={{ border: 'none', background: '#f1f5f9', borderRadius: 8, padding: '6px 10px', fontWeight: 800, cursor: 'pointer' }}
              >
                Fermer ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'grid', gap: 10, alignContent: 'start' }}>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 24, color: '#64748b', fontSize: 13 }}>
                  Votre panier est vide. Ouvrez un produit et cliquez sur « + Ajouter au panier ».
                </div>
              ) : (
                cartItems.map((it) => (
                  <div key={it.key} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
                    {it.image && (
                      <img loading="lazy" decoding="async" src={it.image} alt={it.name} style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 8, background: '#f8fafc' }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0f172a' }}>{it.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{it.sellerName}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#4f46e5', marginTop: 2 }}>
                        {(it.priceXof * it.qty).toLocaleString('fr-FR')} FCFA
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button type="button" onClick={() => updateCartQty(it.key, -1)} style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>−</button>
                      <span style={{ fontSize: 12.5, fontWeight: 800 }}>{it.qty}</span>
                      <button type="button" onClick={() => updateCartQty(it.key, 1)} style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>+</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div style={{ padding: 14, borderTop: '1px solid #e2e8f0', display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 900 }}>
                  <span>Total estimé</span>
                  <span style={{ color: '#4f46e5' }}>{totalCartXof.toLocaleString('fr-FR')} FCFA</span>
                </div>
                {v9Flags.escrowFedaPay && (
                  <div style={{ display: 'grid', gap: 6, background: '#f5f3ff', padding: 10, borderRadius: 11, border: '1px solid #ddd6fe' }}>
                    <select
                      value={escrowMethod}
                      onChange={(e) => setEscrowMethod(e.target.value)}
                      style={{ padding: 8, borderRadius: 8, border: '1px solid #c4b5fd', fontSize: 12, fontWeight: 700 }}
                    >
                      <option>FedaPay / Mobile Money (Séquestre MTCN)</option>
                      <option>TMoney / Mixx by Yas / Flooz (Séquestre MTCN)</option>
                      <option>Carte Visa / Mastercard / Stripe (Séquestre MTCN)</option>
                      <option>Virement Bancaire B2B / Proforma</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        const ord = await createEscrowOrder({
                          buyerName: `Client EQUIPMALL (${localCountry})`,
                          buyerPhone: '',
                          buyerCountry: localCountry,
                          currency,
                          paymentMethod: escrowMethod,
                          items: cartItems.map((it) => ({ name: it.name, qty: it.qty, priceXof: it.priceXof, sellerName: it.sellerName })),
                          totalXof: totalCartXof,
                        });
                        setCartItems([]);
                        setShowCartDrawer(false);
                        showToast(`Commande Séquestre ${ord.id} créée (MTCN ${ord.mtcn}). Proforma PDF prête !`);
                        printProformaInvoice(ord);
                      }}
                      style={{ padding: '11px 14px', borderRadius: 10, border: 'none', background: '#4c1d95', color: '#fff', fontSize: 13, fontWeight: 900, cursor: 'pointer' }}
                    >
                      🔐 Payer sous Séquestre MTCN & Facture Proforma PDF
                    </button>
                  </div>
                )}
                <a
                  href={waCartUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'block', textAlign: 'center', padding: '11px 14px', borderRadius: 11, background: '#16a34a', color: '#fff', fontSize: 13, fontWeight: 800, textDecoration: 'none' }}
                >
                  {tV8(activeLang, 'cartWa')}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCartItems([]);
                    showToast('Panier vidé.');
                  }}
                  style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  {tV8(activeLang, 'cartClear')}
                </button>
                {typeof onOpenCart === 'function' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCartDrawer(false);
                      onOpenCart();
                    }}
                    style={{ padding: '9px 14px', borderRadius: 11, border: '1px solid #4f46e5', background: '#eef2ff', color: '#3730a3', fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}
                  >
                    Ouvrir le paiement FedaPay / V7
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. OVERLAY ADMIN DIRECT (Lazy-loaded AdminSuite) */}
      {showAdminOverlay && (
        <div className="eqm8-admin-modal">
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, width: '100%' }}>
            <SafeBoundary onReset={() => setShowAdminOverlay(false)}>
              <Suspense fallback={<LazyFallback />}>
                <AdminSuiteLazy
                  onClose={() => setShowAdminOverlay(false)}
                  onExit={() => setShowAdminOverlay(false)}
                  products={effectiveRawProducts}
                  lang={activeLang}
                />
              </Suspense>
            </SafeBoundary>
          </div>
        </div>
      )}

      {/* 5B. MODAL CHAT PRODUIT STYLE AMAZON (ANTI-CONTOURNEMENT + WHATSAPP DIRECT) */}
      {false && chatProduct && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.58)', zIndex: 1200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 12 }}
          onClick={() => setChatProduct(null)}
        >
          <div
            style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 20px 50px rgba(15,23,42,0.3)', display: 'flex', flexDirection: 'column', maxHeight: '82vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ background: '#30106B', color: '#fff', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  💬 Chat Direct · {chatProduct.name}
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1' }}>
                  {chatProduct.offers[0]?.sellerName || 'EQUIPMALL'} · Séquestre anti-contournement actif
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatProduct(null)}
                style={{ border: 'none', background: '#1e293b', color: '#fff', borderRadius: 8, padding: '5px 10px', fontWeight: 800, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: 12, overflowY: 'auto', flex: 1, display: 'grid', gap: 8, background: '#f8fafc' }}>
              <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 10, padding: '8px 10px', fontSize: 11.5, color: '#3730a3' }}>
                Posez une question au fournisseur ou à EQUIPMALL sur ce produit ({chatProduct.division}). Les échanges et paiements sont protégés par séquestre.
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[
                  `Disponible pour livraison (${localCountry}) ?`,
                  'Quel est le meilleur tarif pour achat en gros ?',
                  'Délai de livraison, garantie et SAV ?',
                  'Peut-on payer via e-Livret / tranches ?',
                ].map((qTxt) => (
                  <button
                    key={qTxt}
                    type="button"
                    onClick={() => sendProductChatMessage(chatProduct, qTxt)}
                    style={{ padding: '5px 9px', borderRadius: 999, border: '1px solid #cbd5e1', background: '#fff', fontSize: 11, fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}
                  >
                    {qTxt}
                  </button>
                ))}
              </div>

              {(chatHistory[chatProduct.id] || []).map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    justifySelf: msg.sender === 'buyer' ? 'end' : 'start',
                    maxWidth: '86%',
                    background: msg.sender === 'buyer' ? '#4f46e5' : '#fff',
                    color: msg.sender === 'buyer' ? '#fff' : '#0f172a',
                    border: msg.sender === 'buyer' ? 'none' : '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: '8px 11px',
                    fontSize: 12,
                    lineHeight: 1.4,
                  }}
                >
                  <div>{msg.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.72, marginTop: 3, textAlign: 'right' }}>{msg.time}</div>
                </div>
              ))}
            </div>

            <div style={{ padding: 10, borderTop: '1px solid #e2e8f0', display: 'grid', gap: 8, background: '#fff' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendProductChatMessage(chatProduct, chatInput);
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Écrire votre question produit..."
                  style={{ flex: 1, padding: '8px 10px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 12.5 }}
                />
                <button
                  type="submit"
                  style={{ padding: '8px 13px', borderRadius: 10, border: 'none', background: '#5422A5', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                >
                  Envoyer
                </button>
              </form>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={`https://wa.me/22892366789?text=${encodeURIComponent(`Bonjour EQUIPMALL, question produit : ${chatProduct.name} (${chatProduct.offers[0]?.sellerName || 'EQUIPMALL'}) - Pays : ${localCountry}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ flex: 1, textAlign: 'center', padding: '7px 10px', borderRadius: 9, background: '#16a34a', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}
                >
                  WhatsApp Direct (+228 92 36 67 89)
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const target = chatProduct;
                    setChatProduct(null);
                    setRfqTarget({ product: target, offer: target.offers[0] });
                    setTab('rfq');
                  }}
                  style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #4f46e5', background: '#eef2ff', color: '#3730a3', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}
                >
                  Ouvrir Devis / LOI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5b. BANDEAU RGPD / CONFORMITÉ UEMOA */}
      {v9Flags.rgpdBanner && !rgpdAccepted && (
        <div style={{ position: 'fixed', bottom: 72, left: 12, right: 12, maxWidth: 680, margin: '0 auto', zIndex: 550, background: '#30106B', color: '#f8fafc', padding: '10px 14px', borderRadius: 13, border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', fontSize: 12, boxShadow: '0 10px 25px rgba(0,0,0,0.35)' }}>
          <span>🛡️ Conformité RGPD & UEMOA : EQUIPMALL utilise le stockage local sécurisé pour votre panier, pays, devise et séquestre MTCN.</span>
          <button
            type="button"
            onClick={() => {
              try { localStorage.setItem('eqm_v9_rgpd_ok', '1'); } catch {}
              setRgpdAccepted(true);
            }}
            style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#5422A5', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
          >
            Accepter
          </button>
        </div>
      )}

      {/* 5c. MESSAGERIE ALIBABA TRADE REALTIME (Supabase eqm_connect_messages) */}
      {(showTradeMessenger || chatProduct) && (
        <Suspense fallback={<LazyFallback />}>
          <AlibabaTradeMessenger
            open={true}
            product={chatProduct}
            initialPeer={chatPeer}
            catalogProducts={catalogV8}
            localCountry={localCountry}
            currency={currency}
            activeLang={activeLang}
            onClose={() => {
              setShowTradeMessenger(false);
              setChatProduct(null);
              setChatPeer(null);
            }}
            onOpenRfq={(prod) => {
              setRfqTarget(prod);
              setTab('rfq');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToast={showToast}
          />
        </Suspense>
      )}

      {/* 6. TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="eqm8-toast" role="status">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg('')}
            style={{ border: 'none', background: 'transparent', color: '#94a3b8', fontWeight: 800, cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 7. BARRE DE NAVIGATION MOBILE FIXE (5 PILIERS V3.0) */}
      <QuickUxControlCenter
        activeCountry={activeCountryObj}
        currency={currency}
        totalCartQty={totalCartQty}
        offerModeFilter={offerModeFilter}
        onSelectOfferMode={(mode) => setOfferModeFilter(mode)}
        onNavigateTab={(t) => {
          setTab(t);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onResetFilters={resetAllFilters}
      />

      <ToolsAndAlertsSheetV15
        open={showToolsSheetV15}
        onClose={() => setShowToolsSheetV15(false)}
        activeCountry={activeCountryObj}
        currency={currency}
        totalCartQty={totalCartQty}
        offerModeFilter={offerModeFilter}
        onSelectOfferMode={(m) => setOfferModeFilter(m)}
        onResetFilters={resetAllFilters}
        onOpenHub={() => { setHubInitialTab('copilot'); setTab('hub'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        onOpenBilling={() => openBillingView()}
        onOpenAi={() => setShowAiSourcing(true)}
        onOpenCart={() => setShowCartDrawer(true)}
        onOpenAdmin={openAdminAction}
      />

      <nav className="eqm8-bottom-nav" aria-label="Navigation principale">
        <button type="button" className={`eqm8-nav-btn ${tab === 'home' ? 'active' : ''}`} onClick={() => { setTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <Icon name="home" size={18} />
          <span>{tV8(activeLang, 'navHome')}</span>
        </button>
        <button type="button" className={`eqm8-nav-btn ${tab === 'markets' ? 'active' : ''}`} onClick={() => { setTab('markets'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <Icon name="grid" size={18} />
          <span>{tV8(activeLang, 'navMarkets')}</span>
        </button>
        <button
          type="button"
          className={`eqm8-nav-btn ${showTradeMessenger ? 'active' : ''}`}
          onClick={() => setShowTradeMessenger(true)}
          aria-label="Messagerie B2B EQUIPMALL"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
          <span>Messages</span>
        </button>
        <button type="button" className={`eqm8-nav-btn ${tab === 'elivret' ? 'active' : ''}`} onClick={() => { setTab('elivret'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <Icon name="wallet" size={18} />
          <span>{tV8(activeLang, 'navELivret')}</span>
        </button>
        <button type="button" className={`eqm8-nav-btn ${tab === 'account' ? 'active' : ''}`} onClick={() => { setTab('account'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <Icon name="user" size={18} />
          <span>{tV8(activeLang, 'navAccount')}</span>
        </button>
      </nav>
    
            {showAiSourcing && (
        <Suspense fallback={null}><AiSmartSourcingModal
          catalogProducts={catalogV8}
          onClose={() => setShowAiSourcing(false)}
          onSelectProduct={(p) => openProductComparator(p)}
          onLaunchRfq={(desc) => {
            setRfqTarget({ product: { id: 'ai-rfq', name: desc }, offer: null });
            setTab('rfq');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNotify={showToast}
        /></Suspense>
      )}

      {gateFeatureKey && (
        <Suspense fallback={null}>
          <SubscriptionGateModal
            featureKey={gateFeatureKey}
            onClose={() => setGateFeatureKey(null)}
            onOpenBilling={(planId) => openBillingView(planId)}
          />
        </Suspense>
      )}

      {socialModalItem && (
        <Suspense fallback={null}><SocialSyndicationModal
          item={socialModalItem}
          onClose={() => setSocialModalItem(null)}
          onRequireUpgrade={(fk) => {
            setSocialModalItem(null);
            setGateFeatureKey(fk);
          }}
          onNotify={showToast}
        /></Suspense>
      )}

      {/* MODALE TERMES & CONDITIONS / FICHE MÉTIER SPÉCIALISÉE (V9.15) */}
      {termsModalProd && (() => {
        const vCfg = MARKETPLACE_VERTICAL_CONFIG[termsModalProd.marketplaceSlug];
        const primaryOffer = termsModalProd.offers?.[0];
        return (
          <div
            onClick={() => setTermsModalProd(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1300,
              background: 'rgba(15, 23, 42, 0.72)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 14,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 520,
                maxHeight: '88vh',
                overflowY: 'auto',
                background: '#fff',
                borderRadius: 18,
                boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'relative', height: 210, background: '#30106B' }}>
                <img
                  src={termsModalProd.image}
                  alt={termsModalProd.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <button
                  type="button"
                  onClick={() => setTermsModalProd(null)}
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: 'none',
                    background: 'rgba(15,23,42,0.85)',
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: 16,
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
                <span
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    left: 12,
                    background: vCfg?.accentColor || '#5b21b6',
                    color: '#fff',
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {vCfg?.highlightBadge || 'Fiche Spécialisée'}
                </span>
              </div>

              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a', lineHeight: 1.3 }}>
                    {termsModalProd.name}
                  </div>
                  {termsModalProd.pricingMode && (
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 3, fontWeight: 700 }}>
                      Type : {termsModalProd.publicationType || 'Offre'} · {termsModalProd.pricingMode}
                    </div>
                  )}
                </div>

                {termsModalProd.rentalTerms && (
                  <div
                    style={{
                      background: '#f0fdfa',
                      border: '1px solid #5eead4',
                      borderRadius: 12,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#0f766e', marginBottom: 6 }}>
                      📜 Termes & Conditions Officiels de Location / Leasing
                    </div>
                    <div style={{ fontSize: 12, color: '#134e4a', lineHeight: 1.55 }}>
                      {termsModalProd.rentalTerms}
                    </div>
                  </div>
                )}

                {termsModalProd.verticalMeta && Object.keys(termsModalProd.verticalMeta).length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {Object.entries(termsModalProd.verticalMeta).map(([k, v]) => (
                      <div
                        key={k}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: 10,
                          padding: '8px 10px',
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>{k}</div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', marginTop: 2 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const target = termsModalProd;
                      setTermsModalProd(null);
                      setRfqTarget({ product: target, offer: primaryOffer });
                      setTab('rfq');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: 'none',
                      background: vCfg?.accentColor || '#5b21b6',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    {vCfg?.primaryCta || 'Réserver / Contacter'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = termsModalProd;
                      setTermsModalProd(null);
                      openProductComparator(target);
                    }}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      color: '#0f172a',
                      fontWeight: 800,
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    Voir fiche complète →
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

</div>
  );
}
