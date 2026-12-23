/**
 * EQUIPMALL V15.6 — Hub Intégrations API & Services Extérieurs (22 Connecteurs)
 * - Lecture littérale import.meta.env.VITE_SUPABASE_URL / ANON_KEY
 * - Zéro secret stocké dans le navigateur (les clés secrètes restent dans Supabase Secrets / Edge Functions)
 * - Catalogue complet de 22 connecteurs prêts-à-brancher avec test Edge Function live & commande supabase secrets set
 */

export interface PlatformIntegrationRow {
  provider_key: string;
  category: 'payments' | 'messaging' | 'ai_media' | 'logistics' | 'growth' | 'backend' | 'google_suite' | 'commerce_bridges';
  display_name: string;
  description: string;
  mode: 'disabled' | 'sandbox' | 'live';
  endpoint_url?: string;
  webhook_path?: string;
  edge_function?: string;
  public_config: Record<string, string>;
  secret_env_name: string;
  health_status: 'not_configured' | 'ready_for_key' | 'connected' | 'error';
  last_tested_at?: string | null;
  last_test_note?: string | null;
}

export interface PlatformFeatureRow {
  feature_key: string;
  domain: string;
  label: string;
  is_enabled: boolean;
  operational_stage: 'live' | 'beta' | 'api_ready' | 'simulation';
  notes?: string;
}

export const DEFAULT_32_INTEGRATIONS: PlatformIntegrationRow[] = [
  // 1. PAIEMENTS & MOBILE MONEY (6)
  {
    provider_key: 'paygate_global',
    category: 'payments',
    display_name: 'PayGate Global (TMoney & Flooz Togo)',
    description: 'Encaissement Mobile Money Togo (TMoney / Flooz) avec webhook signé serveur. Différé jusqu’à réception de la clé marchande.',
    mode: 'sandbox',
    endpoint_url: 'https://paygateglobal.com/api/v1/pay',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { merchant_country: 'TG', currency: 'XOF', channels: 'TMONEY,FLOOZ' },
    secret_env_name: 'PAYGATE_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'wave_business',
    category: 'payments',
    display_name: 'Wave Business (UEMOA)',
    description: 'Paiements instantanés Wave Sénégal, Côte d’Ivoire, Mali, Burkina, Bénin.',
    mode: 'disabled',
    endpoint_url: 'https://api.wave.com/v1/checkout/sessions',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { currency: 'XOF', zone: 'UEMOA' },
    secret_env_name: 'WAVE_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'orange_money_api',
    category: 'payments',
    display_name: 'Orange Money WebPay (Mali / CI / SN)',
    description: 'Encaissement Orange Money Afrique de l’Ouest (Mali, Côte d’Ivoire, Sénégal, Burkina).',
    mode: 'disabled',
    endpoint_url: 'https://api.orange.com/orange-money-webpay/dev/v1/webpayment',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { currency: 'XOF' },
    secret_env_name: 'ORANGE_MONEY_CLIENT_SECRET',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'mtn_momo_api',
    category: 'payments',
    display_name: 'MTN MoMo Collections (Bénin / CI / GH)',
    description: 'API Collections MTN Mobile Money pour commandes locales et e-Livret.',
    mode: 'disabled',
    endpoint_url: 'https://sandbox.momodeveloper.mtn.com/collection/v1_0/requesttopay',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { currency: 'XOF' },
    secret_env_name: 'MTN_MOMO_SUBSCRIPTION_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'fedapay_cinetpay',
    category: 'payments',
    display_name: 'FedaPay / CinetPay (Agrégateur Afrique)',
    description: 'Agrégateur multi-opérateurs Mobile Money & Cartes bancaires UEMOA/CEMAC.',
    mode: 'disabled',
    endpoint_url: 'https://api-checkout.cinetpay.com/v2/payment',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { currency: 'XOF' },
    secret_env_name: 'CINETPAY_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'stripe_cards',
    category: 'payments',
    display_name: 'Stripe (Visa / Mastercard / International)',
    description: 'Paiements cartes internationales EUR/USD pour achats diaspora et B2B import.',
    mode: 'disabled',
    endpoint_url: 'https://api.stripe.com/v1/checkout/sessions',
    webhook_path: '/functions/v1/payment-webhook',
    edge_function: 'payment-webhook',
    public_config: { currencies: 'EUR,USD,XOF' },
    secret_env_name: 'STRIPE_SECRET_KEY',
    health_status: 'ready_for_key',
  },

  // 2. MESSAGERIE, WHATSAPP, EMAIL & SMS (5)
  {
    provider_key: 'whatsapp_cloud_api',
    category: 'messaging',
    display_name: 'WhatsApp Business Cloud API (Meta)',
    description: 'Envoi automatisé de confirmations de commande, devis RFQ et notifications vendeurs via Edge Function whatsapp-dispatch.',
    mode: 'sandbox',
    endpoint_url: 'https://graph.facebook.com/v21.0',
    edge_function: 'whatsapp-dispatch',
    public_config: { official_number: '+228 92 36 67 89', fallback_number: '+228 98 67 59 20' },
    secret_env_name: 'WHATSAPP_ACCESS_TOKEN',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'resend_email',
    category: 'messaging',
    display_name: 'Resend (Email Transactionnel & Factures)',
    description: 'Envoi d’emails proformas, reçus e-Livret, alertes RFQ et invitations admin via Edge Function email-dispatch.',
    mode: 'sandbox',
    endpoint_url: 'https://api.resend.com/emails',
    edge_function: 'email-dispatch',
    public_config: { from_email: 'horizonxpert1@gmail.com' },
    secret_env_name: 'RESEND_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'africas_talking_sms',
    category: 'messaging',
    display_name: 'Africa’s Talking / Twilio (SMS & OTP)',
    description: 'Codes OTP de vérification compte, alertes livraison POD et relances e-Livret par SMS.',
    mode: 'disabled',
    endpoint_url: 'https://api.africastalking.com/version1/messaging',
    public_config: { sender_id: 'EQUIPMALL' },
    secret_env_name: 'AFRICASTALKING_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'web_push_vapid',
    category: 'messaging',
    display_name: 'Web Push PWA (VAPID Notifications)',
    description: 'Notifications push natives sur Android PWA (statut commande, message B2B, alerte stock).',
    mode: 'disabled',
    endpoint_url: '/sw.js',
    public_config: { sw_version: 'eqm15-shell-v2' },
    secret_env_name: 'VAPID_PRIVATE_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'supabase_realtime_chat',
    category: 'messaging',
    display_name: 'Supabase Realtime (Messagerie B2B CONNECT)',
    description: 'Messagerie acheteur-vendeur temps réel connectée sur EQUIPMALL-CORE.',
    mode: 'live',
    endpoint_url: 'https://yutawfvcbolsgnhjimsr.supabase.co/realtime/v1',
    public_config: { channel: 'eqm_b2b_connect' },
    secret_env_name: 'VITE_SUPABASE_ANON_KEY',
    health_status: 'connected',
  },

  // 3. IA, TRADUCTION & MÉDIAS (4)
  {
    provider_key: 'ai_copilot_gemini_openai',
    category: 'ai_media',
    display_name: 'Copilote IA Sourcing & Fiches Produits (Gemini / OpenAI)',
    description: 'Rédaction de fiches techniques, aide au sourcing B2B et classification nomenclature via Edge Function ai-copilot.',
    mode: 'sandbox',
    endpoint_url: 'https://generativelanguage.googleapis.com/v1beta',
    edge_function: 'ai-copilot',
    public_config: { model: 'gemini-2.5-flash' },
    secret_env_name: 'GEMINI_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'eule_translation_api',
    category: 'ai_media',
    display_name: 'Moteur Traduction EULE (DeepL / Google Translate)',
    description: 'Traduction automatique multilingue (FR/EN/AR/PT/ZH) des fiches catalogue et devis export.',
    mode: 'sandbox',
    endpoint_url: 'https://api-free.deepl.com/v2/translate',
    public_config: { default_lang: 'fr', supported: 'fr,en,es,pt,ar,zh' },
    secret_env_name: 'DEEPL_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'cloudinary_r2_cdn',
    category: 'ai_media',
    display_name: 'Cloudflare R2 / Cloudinary (CDN Médias & Studio HD)',
    description: 'Hébergement optimisé WebP/AVIF des photos produits, vidéos spots et pièces jointes RFQ.',
    mode: 'disabled',
    endpoint_url: 'https://api.cloudinary.com/v1_1',
    public_config: { auto_webp: 'true' },
    secret_env_name: 'CLOUDINARY_API_SECRET',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'remove_bg_studio',
    category: 'ai_media',
    display_name: 'Détourage Photo IA (Studio Produit Vendeur)',
    description: 'Suppression d’arrière-plan haute définition pour les fiches marchands.',
    mode: 'disabled',
    endpoint_url: 'https://api.remove.bg/v1.0/removebg',
    public_config: { format: 'png' },
    secret_env_name: 'REMOVEBG_API_KEY',
    health_status: 'ready_for_key',
  },

  // 4. LOGISTIQUE, CARTOGRAPHIE & FRET (3)
  {
    provider_key: 'google_maps_places',
    category: 'logistics',
    display_name: 'Google Maps / Places (Géolocalisation & Livraison)',
    description: 'Autocomplétion d’adresses, calcul de distance livraison locale et carte Annuaire Pro.',
    mode: 'disabled',
    endpoint_url: 'https://maps.googleapis.com/maps/api',
    public_config: { region: 'TG' },
    secret_env_name: 'GOOGLE_MAPS_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'freight_tracking_api',
    category: 'logistics',
    display_name: 'Suivi Fret Maritime & Aérien (Ports Lomé / Abidjan / Dakar)',
    description: 'Tracking conteneurs & colis import (17Track / Searates / DHL) relié aux commandes CIF.',
    mode: 'disabled',
    endpoint_url: 'https://api.17track.net/track/v2.2',
    public_config: { hub_ports: 'Lome,Cotonou,Abidjan,Dakar' },
    secret_env_name: 'TRACK17_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'fx_rates_api',
    category: 'logistics',
    display_name: 'Taux de Change Live (XOF / EUR / USD / CNY)',
    description: 'Actualisation automatique des devises pour les offres internationales et sourcing.',
    mode: 'sandbox',
    endpoint_url: 'https://open.er-api.com/v6/latest/XOF',
    public_config: { base_currency: 'XOF' },
    secret_env_name: 'FX_API_KEY',
    health_status: 'ready_for_key',
  },

  // 5. GROWTH, SEO & PIXELS PUBLICITAIRES (2)
  {
    provider_key: 'ga4_analytics',
    category: 'growth',
    display_name: 'Google Analytics 4 & Google Tag Manager',
    description: 'Mesure d’audience externe, entonnoirs e-commerce et campagnes Google Shopping.',
    mode: 'live',
    endpoint_url: 'https://www.googletagmanager.com/gtag/js',
    public_config: { measurement_id: 'G-CN8XT63E7P', gtm_id: 'GTM-TTQM8LGN' },
    secret_env_name: 'GA4_MEASUREMENT_ID',
    health_status: 'connected',
  },
  {
    provider_key: 'meta_tiktok_pixels',
    category: 'growth',
    display_name: 'Meta Pixel (Facebook/Instagram) & TikTok Pixel',
    description: 'Suivi conversions publicitaires, catalogues sociaux et retargeting Afrique.',
    mode: 'live',
    endpoint_url: 'https://graph.facebook.com/v21.0',
    public_config: { meta_pixel_id: '', tiktok_pixel_id: '' },
    secret_env_name: 'META_CAPI_TOKEN',
    health_status: 'connected',
  },

  // 6. BACKEND, RECHERCHE & SÉCURITÉ (2)
  {
    provider_key: 'supabase_core_pg_trgm',
    category: 'backend',
    display_name: 'Supabase EQUIPMALL-CORE (PostgreSQL + pg_trgm + RLS)',
    description: 'Base principale, authentification, recherche floue pg_trgm/unaccent et Edge Functions.',
    mode: 'live',
    endpoint_url: 'https://yutawfvcbolsgnhjimsr.supabase.co',
    public_config: { pg_trgm: 'active', unaccent: 'active' },
    secret_env_name: 'VITE_SUPABASE_ANON_KEY',
    health_status: 'connected',
  },
  {
    provider_key: 'cloudflare_turnstile_sentry',
    category: 'backend',
    display_name: 'Cloudflare Turnstile (Anti-Bot) & Sentry (Monitoring)',
    description: 'Protection anti-spam des formulaires RFQ/Inscription et remontée automatique des erreurs JS.',
    mode: 'disabled',
    endpoint_url: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    public_config: { turnstile_site_key: '', sentry_dsn: '' },
    secret_env_name: 'TURNSTILE_SECRET_KEY',
    health_status: 'ready_for_key',
  },

  // 7. SUITE GOOGLE E-COMMERCE, SEO & AUTH (4)
  {
    provider_key: 'google_merchant_center',
    category: 'google_suite',
    display_name: 'Google Merchant Center (Google Shopping Feed)',
    description: 'Diffusion automatique des offres chiffrées dans Google Shopping via flux XML conforme (disponible en export 1-clic ci-dessous).',
    mode: 'sandbox',
    endpoint_url: 'https://shoppingcontent.googleapis.com/content/v2.1',
    public_config: { feed_format: 'RSS_2.0_XML', currency: 'XOF' },
    secret_env_name: 'GOOGLE_MERCHANT_SERVICE_ACCOUNT_JSON',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'google_search_console',
    category: 'google_suite',
    display_name: 'Google Search Console & Sitemap XML',
    description: 'Indexation SEO Google, soumission Sitemap XML dynamique et données structurées Schema.org Product.',
    mode: 'sandbox',
    endpoint_url: 'https://www.googleapis.com/webmasters/v3',
    public_config: { sitemap_path: '/sitemap.xml' },
    secret_env_name: 'GOOGLE_SEARCH_CONSOLE_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'google_oauth_supabase',
    category: 'google_suite',
    display_name: 'Google OAuth (Sign in with Google · Supabase Auth)',
    description: 'Connexion et inscription en 1 clic des acheteurs et marchands avec leur compte Google.',
    mode: 'disabled',
    endpoint_url: 'https://accounts.google.com/o/oauth2/v2/auth',
    public_config: { provider: 'google' },
    secret_env_name: 'GOOGLE_OAUTH_CLIENT_SECRET',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'google_business_profile',
    category: 'google_suite',
    display_name: 'Google Business Profile (Lomé / Bamako & Avis)',
    description: 'Synchronisation des fiches locales HORIZONXPERT / EQUIPMALL et remontée des avis clients vérifiés.',
    mode: 'disabled',
    endpoint_url: 'https://mybusinessbusinessinformation.googleapis.com/v1',
    public_config: { cities: 'Lomé,Bamako' },
    secret_env_name: 'GOOGLE_BUSINESS_API_KEY',
    health_status: 'ready_for_key',
  },

  // 8. PONTS E-COMMERCE, WORDPRESS, WOOCOMMERCE, ERP & AUTOMATISATION (6)
  {
    provider_key: 'woocommerce_rest_api',
    category: 'commerce_bridges',
    display_name: 'WooCommerce REST API (Import & Sync Catalogue/Stock)',
    description: 'Synchronise automatiquement produits, prix et stocks depuis une boutique WordPress/WooCommerce vers le registre choisi (direct_owned ou third_party).',
    mode: 'sandbox',
    endpoint_url: 'https://votre-boutique.com/wp-json/wc/v3/products',
    edge_function: 'woocommerce-sync',
    public_config: { default_provenance: 'third_party' },
    secret_env_name: 'WOOCOMMERCE_CONSUMER_SECRET',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'wordpress_rest_api',
    category: 'commerce_bridges',
    display_name: 'WordPress REST API (Articles Blog & Guides SEO)',
    description: 'Importe les articles et actualités WordPress (/wp-json/wp/v2/posts) vers le CMS EQUIPMALL.',
    mode: 'sandbox',
    endpoint_url: 'https://votre-site.com/wp-json/wp/v2/posts',
    edge_function: 'woocommerce-sync',
    public_config: { post_type: 'posts' },
    secret_env_name: 'WORDPRESS_APP_PASSWORD',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'shopify_admin_api',
    category: 'commerce_bridges',
    display_name: 'Shopify Admin API (Marchands & Catalogues Externes)',
    description: 'Import catalogue, variantes et stocks depuis une boutique Shopify partenaire.',
    mode: 'disabled',
    endpoint_url: 'https://votre-boutique.myshopify.com/admin/api/2026-01/products.json',
    public_config: { api_version: '2026-01' },
    secret_env_name: 'SHOPIFY_ADMIN_ACCESS_TOKEN',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'prestashop_odoo_erp',
    category: 'commerce_bridges',
    display_name: 'PrestaShop Webservice & Odoo ERP (B2B Grossistes)',
    description: 'Connecteur ERP/PrestaShop pour synchronisation stocks industriels, références SKU et tarifs grossistes.',
    mode: 'disabled',
    endpoint_url: 'https://erp.votre-entreprise.com/jsonrpc',
    public_config: { protocol: 'JSON-RPC / REST' },
    secret_env_name: 'ODOO_PRESTASHOP_API_KEY',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'meta_commerce_catalog',
    category: 'commerce_bridges',
    display_name: 'Meta Commerce Manager (Facebook / Instagram / WhatsApp Catalog)',
    description: 'Diffusion du catalogue vers WhatsApp Business Catalog et Facebook/Instagram Shopping (export CSV 1-clic prêt ci-dessous).',
    mode: 'sandbox',
    endpoint_url: 'https://graph.facebook.com/v21.0/catalog_id/products',
    public_config: { feed_format: 'CSV_META' },
    secret_env_name: 'META_CATALOG_ACCESS_TOKEN',
    health_status: 'ready_for_key',
  },
  {
    provider_key: 'webhooks_zapier_make_n8n',
    category: 'commerce_bridges',
    display_name: 'Webhooks Sortants (Zapier / Make / n8n)',
    description: 'Déclenche automatiquement vos scénarios externes (Google Sheets, CRM, ERP, Slack) sur nouvelle commande, RFQ ou inscription marchand.',
    mode: 'disabled',
    endpoint_url: 'https://hooks.zapier.com/hooks/catch/',
    public_config: { events: 'order.created,rfq.created,seller.registered' },
    secret_env_name: 'OUTBOUND_WEBHOOK_SIGNING_SECRET',
    health_status: 'ready_for_key',
  },
];

export const DEFAULT_22_INTEGRATIONS = DEFAULT_32_INTEGRATIONS;

export const DEFAULT_FEATURES: PlatformFeatureRow[] = [
  { feature_key: 'v15_adaptive_home', domain: 'Vitrine V15', label: 'Accueil Adaptatif par Profil (4 profils)', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'v15_pg_trgm_search', domain: 'Recherche', label: 'Recherche Serveur Supabase pg_trgm + Unaccent', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'v15_pwa_network_only', domain: 'Mobile PWA', label: 'PWA Android Sécurisée (Stock/Prix Network-Only)', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'ten_marketplaces_home', domain: 'Offre', label: '10 Marketplaces visibles sur l’Accueil', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'elivret_tontine', domain: 'Finance', label: 'e-Livret & Achat Progressif Local', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'b2b_rfq_loi', domain: 'B2B', label: 'Demandes de Devis (RFQ) & Lettres d’Intention (LOI)', is_enabled: true, operational_stage: 'live' },
  { feature_key: 'mobile_money_paygate', domain: 'Paiements', label: 'Paiement Mobile Money Automatisé (PayGate / Wave)', is_enabled: false, operational_stage: 'api_ready', notes: 'En attente des clés API marchandes' },
  { feature_key: 'whatsapp_auto_dispatch', domain: 'Messagerie', label: 'Dispatch Automatique WhatsApp Cloud API', is_enabled: false, operational_stage: 'api_ready', notes: 'Prêt via Edge Function whatsapp-dispatch' },
  { feature_key: 'ai_copilot_sourcing', domain: 'IA', label: 'Copilote IA Sourcing & Fiches Produits', is_enabled: false, operational_stage: 'api_ready', notes: 'Prêt via Edge Function ai-copilot' },
  { feature_key: 'four_eyes_governance', domain: 'Sécurité', label: 'Double Validation 4-Eyes sur Actions Critiques', is_enabled: true, operational_stage: 'live' },
];

export function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const win = typeof window !== 'undefined' ? (window as unknown as Record<string, string | undefined>) : {};
  const url = String(import.meta.env.VITE_SUPABASE_URL || win.__EQUIPMALL_SUPABASE_URL__ || '').replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || win.__EQUIPMALL_SUPABASE_ANON_KEY__ || '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

async function callRpc<T>(fnName: string, body: Record<string, unknown> = {}): Promise<{ ok: boolean; data?: T; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquants.' };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Erreur réseau' };
  }
}

export async function fetchPlatformControlState(): Promise<{
  ok: boolean;
  integrations: PlatformIntegrationRow[];
  features: PlatformFeatureRow[];
  source: 'supabase' | 'merged_defaults';
  error?: string;
}> {
  const res = await callRpc<{ integrations?: PlatformIntegrationRow[]; features?: PlatformFeatureRow[] }>('get_platform_control_state');
  const remoteInt = Array.isArray(res.data?.integrations) ? res.data!.integrations! : [];
  const remoteFeat = Array.isArray(res.data?.features) ? res.data!.features! : [];

  // Fusionner les 22 connecteurs standards avec ceux sauvegardés dans Supabase (zéro connecteur manquant)
  const byKey = new Map<string, PlatformIntegrationRow>();
  for (const d of DEFAULT_22_INTEGRATIONS) byKey.set(d.provider_key, { ...d });
  for (const r of remoteInt) {
    const base = byKey.get(r.provider_key);
    byKey.set(r.provider_key, base ? { ...base, ...r, public_config: { ...base.public_config, ...(r.public_config || {}) } } : r);
  }

  const featByKey = new Map<string, PlatformFeatureRow>();
  for (const f of DEFAULT_FEATURES) featByKey.set(f.feature_key, { ...f });
  for (const rf of remoteFeat) {
    const base = featByKey.get(rf.feature_key);
    featByKey.set(rf.feature_key, base ? { ...base, ...rf } : rf);
  }

  return {
    ok: true,
    integrations: Array.from(byKey.values()),
    features: Array.from(featByKey.values()),
    source: res.ok && remoteInt.length > 0 ? 'supabase' : 'merged_defaults',
    error: res.ok ? undefined : res.error,
  };
}

export async function savePlatformIntegration(item: {
  provider_key: string;
  mode: string;
  endpoint_url?: string;
  public_config?: Record<string, string>;
  health_status?: string;
  last_test_note?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await callRpc('upsert_platform_integration', {
    p_provider_key: item.provider_key,
    p_mode: item.mode,
    p_endpoint_url: item.endpoint_url || '',
    p_public_config: item.public_config || {},
    p_health_status: item.health_status || 'ready_for_key',
    p_last_test_note: item.last_test_note || 'Enregistré depuis Control Center V15.6',
  });
  return { ok: res.ok, error: res.error };
}

export async function togglePlatformFeature(feature_key: string, is_enabled: boolean): Promise<{ ok: boolean; error?: string }> {
  const res = await callRpc('toggle_platform_feature', { p_feature_key: feature_key, p_is_enabled: is_enabled });
  return { ok: res.ok, error: res.error };
}

export async function testEdgeFunctionEndpoint(edgeFunction: string): Promise<{ ok: boolean; status: number; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, status: 0, message: 'Variables Supabase absentes.' };
  try {
    const res = await fetch(`${cfg.url}/functions/v1/${edgeFunction}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
      },
      body: JSON.stringify({ ping: true, dry_run: true, source: 'admin_v15_6_healthcheck' }),
    });
    const text = await res.text();
    if (res.status === 404) {
      return { ok: false, status: 404, message: `Edge Function "${edgeFunction}" non encore déployée sur Supabase.` };
    }
    return {
      ok: res.ok || res.status === 400 || res.status === 401,
      status: res.status,
      message: res.ok
        ? `Edge Function joignable (HTTP ${res.status}) : ${text.slice(0, 120)}`
        : `Endpoint détecté (HTTP ${res.status} — clé secrète à configurer via supabase secrets set) : ${text.slice(0, 120)}`,
    };
  } catch (e) {
    return { ok: false, status: 0, message: e instanceof Error ? e.message : 'Erreur réseau' };
  }
}
