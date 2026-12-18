/**
 * EQUIPMALL R53 — CORE Extensible Platform Bus + Smart Geolocation & Diaspora Delivery Engine
 * Conforme V2.0, V3.1, V4.0 (§3.1-3.3), V4.1 (§2, §4, §22), V4.2 (§31.1), V5.5 (§0.1, §7)
 * - Architecture modulaire & évolutive (window.EQM_CORE) pour accueillir tout futur module/technologie
 * - Détecteur de géolocalisation non bloquant + Mode Diaspora (Position acheteur vs Pays de livraison)
 * - Feature Flags par pays/marché (dont Crypto/Blockchain désactivé par défaut selon V3.1 §19.2 & V4.0 §21.3)
 */
(function () {
  'use strict';

  const LS_GEO_KEY = 'eqm_r53_geo_state_v1';
  const LS_FLAGS_KEY = 'eqm_r53_feature_flags_v1';
  const LS_PLUGINS_KEY = 'eqm_r53_custom_plugins_v1';

  const MARKETS = [
    { code: 'TG', name: 'Togo', city: 'Lomé', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / CEDEAO', currency: 'XOF', symbol: 'FCFA', status: 'pilote', tz: ['Africa/Lome'], cod: true, showroom: 'Showroom EQUIPMALL Lomé (Pilote)' },
    { code: 'BJ', name: 'Bénin', city: 'Cotonou', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / CEDEAO', currency: 'XOF', symbol: 'FCFA', status: 'actif', tz: ['Africa/Porto-Novo'], cod: true, showroom: 'Relais Cotonou Akpakpa' },
    { code: 'CI', name: 'Côte d\'Ivoire', city: 'Abidjan', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / CEDEAO', currency: 'XOF', symbol: 'FCFA', status: 'actif', tz: ['Africa/Abidjan'], cod: true, showroom: 'Hub Abidjan Marcory' },
    { code: 'GH', name: 'Ghana', city: 'Accra', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'CEDEAO', currency: 'GHS', symbol: 'GHS', status: 'actif', tz: ['Africa/Accra'], cod: true, showroom: 'Partner Hub Accra Tema' },
    { code: 'NG', name: 'Nigeria', city: 'Lagos', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'CEDEAO', currency: 'NGN', symbol: '₦', status: 'actif', tz: ['Africa/Lagos'], cod: true, showroom: 'Partner Hub Lagos Apapa' },
    { code: 'SN', name: 'Sénégal', city: 'Dakar', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / CEDEAO', currency: 'XOF', symbol: 'FCFA', status: 'actif', tz: ['Africa/Dakar'], cod: true, showroom: 'Relais Dakar Plateau' },
    { code: 'BF', name: 'Burkina Faso', city: 'Ouagadougou', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / AES', currency: 'XOF', symbol: 'FCFA', status: 'actif', tz: ['Africa/Ouagadougou'], cod: true, showroom: 'Relais Ouagadougou' },
    { code: 'ML', name: 'Mali', city: 'Bamako', continent: 'Afrique', region: 'Afrique de l\'Ouest', bloc: 'UEMOA / AES', currency: 'XOF', symbol: 'FCFA', status: 'preparation', tz: ['Africa/Bamako'], cod: false, showroom: 'Point partenaire Bamako' },
    { code: 'CM', name: 'Cameroun', city: 'Douala', continent: 'Afrique', region: 'Afrique Centrale', bloc: 'CEMAC', currency: 'XAF', symbol: 'FCFA', status: 'actif', tz: ['Africa/Douala'], cod: true, showroom: 'Hub Douala Bonabéri' },
    { code: 'KE', name: 'Kenya', city: 'Nairobi', continent: 'Afrique', region: 'Afrique de l\'Est', bloc: 'EAC', currency: 'KES', symbol: 'KES', status: 'actif', tz: ['Africa/Nairobi'], cod: true, showroom: 'Partner Hub Nairobi' },
    { code: 'ZA', name: 'Afrique du Sud', city: 'Johannesburg', continent: 'Afrique', region: 'Afrique Australe', bloc: 'SADC', currency: 'ZAR', symbol: 'R', status: 'actif', tz: ['Africa/Johannesburg'], cod: false, showroom: 'Corridor Industriel JHB' },
    { code: 'MA', name: 'Maroc', city: 'Casablanca', continent: 'Afrique', region: 'Afrique du Nord', bloc: 'UMA', currency: 'MAD', symbol: 'MAD', status: 'preparation', tz: ['Africa/Casablanca'], cod: false, showroom: 'Corridor Export Casablanca' },
    { code: 'FR', name: 'France (Diaspora / Europe)', city: 'Paris', continent: 'Europe', region: 'Europe de l\'Ouest', bloc: 'UE', currency: 'EUR', symbol: '€', status: 'diaspora', tz: ['Europe/Paris'], cod: false, showroom: 'Expédition & Commande Diaspora' },
    { code: 'BE', name: 'Belgique (Diaspora / Europe)', city: 'Bruxelles', continent: 'Europe', region: 'Europe de l\'Ouest', bloc: 'UE', currency: 'EUR', symbol: '€', status: 'diaspora', tz: ['Europe/Brussels'], cod: false, showroom: 'Commande Diaspora' },
    { code: 'DE', name: 'Allemagne (Diaspora / Sourcing)', city: 'Berlin', continent: 'Europe', region: 'Europe de l\'Ouest', bloc: 'UE', currency: 'EUR', symbol: '€', status: 'diaspora', tz: ['Europe/Berlin'], cod: false, showroom: 'Corridor Sourcing Machines' },
    { code: 'GB', name: 'Royaume-Uni (Diaspora)', city: 'Londres', continent: 'Europe', region: 'Europe du Nord', bloc: 'UK', currency: 'GBP', symbol: '£', status: 'diaspora', tz: ['Europe/London'], cod: false, showroom: 'Commande Diaspora' },
    { code: 'US', name: 'États-Unis (Diaspora)', city: 'New York', continent: 'Amériques', region: 'Amérique du Nord', bloc: 'USMCA', currency: 'USD', symbol: '$', status: 'diaspora', tz: ['America/New_York', 'America/Chicago', 'America/Los_Angeles', 'America/Denver'], cod: false, showroom: 'Commande Diaspora' },
    { code: 'CA', name: 'Canada (Diaspora)', city: 'Montréal', continent: 'Amériques', region: 'Amérique du Nord', bloc: 'USMCA', currency: 'CAD', symbol: 'CA$', status: 'diaspora', tz: ['America/Toronto', 'America/Montreal', 'America/Vancouver'], cod: false, showroom: 'Commande Diaspora' },
    { code: 'CN', name: 'Chine (Sourcing Usines)', city: 'Guangzhou', continent: 'Asie', region: 'Asie de l\'Est', bloc: 'APAC', currency: 'CNY', symbol: '¥', status: 'sourcing', tz: ['Asia/Shanghai'], cod: false, showroom: 'Corridor Sourcing Direct Usines' },
    { code: 'AE', name: 'Émirats Arabes Unis (Hub Trade)', city: 'Dubaï', continent: 'Asie', region: 'Moyen-Orient', bloc: 'GCC', currency: 'AED', symbol: 'AED', status: 'sourcing', tz: ['Asia/Dubai'], cod: false, showroom: 'Hub Réexportation Dubaï' }
  ];

  const DEFAULT_FLAGS = {
    geolocation_autodetect: true,
    diaspora_delivery_mode: true,
    bceao_6_compartments: true,
    elivret_tontine_layaway: true,
    cod_otp_qr: true,
    import_for_me_9states: true,
    landed_cost_incoterms: true,
    equipmall_earn_6profiles: true,
    equipmall_connect_b2b: true,
    doc_intelligence_qr_sha256: true,
    equipment_passport_circular: true,
    funding_donations_v43: true,
    market_intelligence_v42: true,
    v55_revenue_engine: true,
    crypto_blockchain_beta: false, // V3.1 §19.2 & V4.0 §21.3: désactivé par défaut jusqu'à validation juridique
    ai_gateway_multi_llm: true,
    iot_paygo_telemetry: true,
    webxr_3d_ar_viewer: true,
    pispi_papss_adapter: false // En attente d'homologation/contrat partenaire
  };

  function safeParse(str, fb) {
    try { return JSON.parse(str); } catch (_) { return fb; }
  }

  function loadFlags() {
    const saved = safeParse(localStorage.getItem(LS_FLAGS_KEY) || '{}', {});
    return Object.assign({}, DEFAULT_FLAGS, saved);
  }

  function saveFlags(flags) {
    try { localStorage.setItem(LS_FLAGS_KEY, JSON.stringify(flags)); } catch (_) {}
  }

  // Event Bus & Extensible Core Registry (Future-Proof Architecture)
  const listeners = {};
  const modules = new Map();
  const paymentAdapters = new Map();
  const aiProviders = new Map();

  const CORE = {
    version: '6.0.53-v55',
    divisions: ['EQUIPMENT', 'MATERIALS', 'GLOBAL TRADE', 'INTELLIGENCE'],
    markets: MARKETS,
    flags: loadFlags(),

    on(event, fn) {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(fn);
      return () => {
        listeners[event] = (listeners[event] || []).filter(f => f !== fn);
      };
    },

    emit(event, payload) {
      (listeners[event] || []).forEach(fn => {
        try { fn(payload); } catch (e) { console.warn('[EQM_CORE event err]', event, e); }
      });
    },

    isEnabled(flagName) {
      return Boolean(this.flags[flagName]);
    },

    setFlag(flagName, value) {
      this.flags[flagName] = Boolean(value);
      saveFlags(this.flags);
      this.emit('flag:changed', { flag: flagName, value: this.flags[flagName] });
      applyCryptoFeatureFlag();
    },

    registerModule(mod) {
      if (!mod || !mod.id) return false;
      const entry = Object.assign({
        version: '1.0.0',
        division: 'INTELLIGENCE',
        status: 'active',
        futureReady: true,
        registeredAt: new Date().toISOString()
      }, mod);
      modules.set(mod.id, entry);
      this.emit('module:registered', entry);
      return true;
    },

    listModules() {
      return Array.from(modules.values());
    },

    registerPaymentAdapter(adapter) {
      if (!adapter || !adapter.id) return;
      paymentAdapters.set(adapter.id, adapter);
    },

    listPaymentAdapters() {
      return Array.from(paymentAdapters.values());
    },

    registerAIProvider(provider) {
      if (!provider || !provider.id) return;
      aiProviders.set(provider.id, provider);
    },

    aiGateway: {
      route(taskType, payload) {
        const providers = Array.from(aiProviders.values());
        const chosen = providers.find(p => p.capabilities && p.capabilities.includes(taskType)) || { id: 'horizonxpert-local-engine', name: 'HorizonXpert Local Governed AI' };
        return {
          provider: chosen.id,
          taskType,
          humanValidationRequired: ['credit', 'legal', 'payout', 'kyb', 'pricing_override'].includes(taskType),
          timestamp: new Date().toISOString(),
          payloadPreview: payload ? String(payload).slice(0, 120) : ''
        };
      }
    },

    getMarketByCode(code) {
      return MARKETS.find(m => m.code === code) || MARKETS[0];
    }
  };

  // Pre-register built-in Payment Adapters (strictly respecting V5.5 §1.1 & §7)
  CORE.registerPaymentAdapter({ id: 'fedapay', name: 'FedaPay (Mobile Money UEMOA & Cartes)', status: 'active_sandbox', countries: ['TG', 'BJ', 'CI', 'SN', 'BF', 'ML'], type: 'psp_hosted' });
  CORE.registerPaymentAdapter({ id: 'cinetpay', name: 'CinetPay (Afrique Ouest & Centrale)', status: 'active_sandbox', countries: ['TG', 'BJ', 'CI', 'CM', 'SN', 'BF'], type: 'psp_hosted' });
  CORE.registerPaymentAdapter({ id: 'stripe_cards', name: 'Cartes Visa / Mastercard (Tokenisé PCI-DSS)', status: 'active_sandbox', countries: ['ALL'], type: 'card_token' });
  CORE.registerPaymentAdapter({ id: 'cod_otp', name: 'Paiement à la Livraison (COD + OTP/QR)', status: 'active', countries: ['TG', 'BJ', 'CI', 'GH', 'NG', 'SN', 'CM', 'KE'], type: 'cod' });
  CORE.registerPaymentAdapter({ id: 'bank_transfer', name: 'Virement Bancaire (Référence unique)', status: 'active', countries: ['ALL'], type: 'bank_wire' });
  CORE.registerPaymentAdapter({ id: 'pispi_uemoa', name: 'BCEAO PI-SPI (Paiement Instantané XOF)', status: 'en_preparation', countries: ['TG', 'BJ', 'CI', 'SN', 'BF', 'ML'], type: 'instant_rail' });
  CORE.registerPaymentAdapter({ id: 'papss', name: 'PAPSS (Paiements Transfrontaliers Africains)', status: 'en_preparation', countries: ['GH', 'NG', 'KE', 'ZA'], type: 'cross_border' });
  CORE.registerPaymentAdapter({ id: 'western_union_ria_gozem', name: 'Western Union / Ria / Gozem (Rapprochement manuel uniquement)', status: 'en_preparation', countries: ['ALL'], type: 'manual_reconciliation_only' });

  // Pre-register AI Gateway adapters (V4.2 §31.1)
  CORE.registerAIProvider({ id: 'ai-commerce-copilot', name: 'Copilote Commercial & RFQ', capabilities: ['rfq', 'comparison', 'catalog', 'support'] });
  CORE.registerAIProvider({ id: 'ai-doc-ocr', name: 'Document Intelligence & OCR', capabilities: ['ocr', 'loi', 'proforma', 'translation'] });
  CORE.registerAIProvider({ id: 'ai-media-studio', name: 'AI Media & 3D/AR Studio', capabilities: ['image_enhance', '3d_model', 'video_short'] });

  // Restore any user-added custom future plugins from localStorage
  const savedPlugins = safeParse(localStorage.getItem(LS_PLUGINS_KEY) || '[]', []);
  savedPlugins.forEach(p => CORE.registerModule(p));

  window.EQM_CORE = CORE;

  // --- SMART GEOLOCATION + DIASPORA DELIVERY ENGINE ---
  function detectCountryFromBrowser() {
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    if (tz) {
      const byTz = MARKETS.find(m => m.tz && m.tz.includes(tz));
      if (byTz) return { code: byTz.code, method: 'fuseau horaire (' + tz + ')' };
      if (tz.startsWith('Europe/')) return { code: 'FR', method: 'fuseau horaire (' + tz + ')' };
      if (tz.startsWith('America/')) return { code: 'US', method: 'fuseau horaire (' + tz + ')' };
      if (tz.startsWith('Asia/')) return { code: 'AE', method: 'fuseau horaire (' + tz + ')' };
    }
    const lang = (navigator.language || 'fr-TG').toUpperCase();
    const regionPart = lang.split('-')[1];
    if (regionPart) {
      const byLang = MARKETS.find(m => m.code === regionPart);
      if (byLang) return { code: byLang.code, method: 'langue navigateur (' + lang + ')' };
    }
    return { code: 'TG', method: 'marché pilote par défaut (Lomé, Togo)' };
  }

  function loadGeoState() {
    const saved = safeParse(localStorage.getItem(LS_GEO_KEY) || 'null', null);
    if (saved && saved.deliveryCountry) return saved;
    const det = detectCountryFromBrowser();
    const isDiaspora = ['FR', 'BE', 'DE', 'GB', 'US', 'CA'].includes(det.code);
    return {
      detectedCountry: det.code,
      detectionMethod: det.method,
      buyerCountry: det.code,
      deliveryCountry: isDiaspora ? 'TG' : det.code,
      deliveryCity: isDiaspora ? 'Lomé' : CORE.getMarketByCode(det.code).city,
      diasporaMode: isDiaspora,
      recipientName: '',
      recipientPhone: '',
      deliveryMode: 'domicile', // domicile | chantier | showroom
      availabilityFilter: 'all', // all | local_stock | cross_border | import_on_demand
      bannerDismissed: false,
      gpsCoords: null
    };
  }

  let geoState = loadGeoState();

  function saveGeoState() {
    try { localStorage.setItem(LS_GEO_KEY, JSON.stringify(geoState)); } catch (_) {}
    CORE.geo = geoState;
    CORE.emit('geo:changed', geoState);
    syncNativeMarketSelectors();
    updateGeoPillUI();
  }

  CORE.geo = geoState;
  CORE.updateGeo = function (patch) {
    geoState = Object.assign({}, geoState, patch);
    saveGeoState();
  };

  function syncNativeMarketSelectors() {
    const market = CORE.getMarketByCode(geoState.deliveryCountry);
    const marketSel = document.getElementById('market-select');
    if (marketSel && marketSel.options && marketSel.options.length) {
      const targetCode = market.code.toLowerCase();
      for (let i = 0; i < marketSel.options.length; i++) {
        const opt = marketSel.options[i];
        const val = (opt.value || '').toLowerCase();
        const txt = (opt.textContent || '').toLowerCase();
        if (val === targetCode || val.includes(targetCode) || txt.includes(market.name.toLowerCase().split(' ')[0])) {
          if (marketSel.selectedIndex !== i) {
            marketSel.selectedIndex = i;
            marketSel.dispatchEvent(new Event('change', { bubbles: true }));
          }
          break;
        }
      }
    }
  }

  function applyCryptoFeatureFlag() {
    const enabled = CORE.isEnabled('crypto_blockchain_beta');
    document.querySelectorAll('[data-eqm-crypto-tab], .eqm-crypto-only').forEach(el => {
      el.style.display = enabled ? '' : 'none';
    });
  }

  function injectStyles() {
    if (document.getElementById('eqm-r53-core-css')) return;
    const style = document.createElement('style');
    style.id = 'eqm-r53-core-css';
    style.textContent = `
      :root {
        --hx-blue: #092E5C;
        --hx-deep: #061C3D;
        --hx-orange: #E85B12;
        --hx-orange-light: #F28C28;
        --hx-yellow: #F5C400;
        --hx-green: #16845B;
        --hx-red: #C62828;
        --hx-bg: #F3F6F9;
        --hx-text: #263238;
      }
      #eqm-r53-geo-banner {
        position: relative; z-index: 920;
        background: linear-gradient(90deg, #061C3D 0%, #092E5C 65%, #123e75 100%);
        color: #fff; padding: 9px 14px; font-family: Inter, system-ui, sans-serif;
        font-size: 13px; display: flex; flex-wrap: wrap; align-items: center;
        justify-content: space-between; gap: 8px; border-bottom: 2px solid #E85B12;
      }
      #eqm-r53-geo-banner .eqm-geo-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      #eqm-r53-geo-banner button {
        border: none; border-radius: 999px; padding: 6px 12px; font-size: 12px;
        font-weight: 700; cursor: pointer; transition: transform .15s ease;
      }
      #eqm-r53-geo-banner .btn-local { background: #16845B; color: #fff; }
      #eqm-r53-geo-banner .btn-diaspora { background: #E85B12; color: #fff; }
      #eqm-r53-geo-banner .btn-close { background: rgba(255,255,255,.16); color: #fff; padding: 5px 9px; }

      #eqm-r53-launcher-bar {
        display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 8px;
        padding: 8px 12px; background: #fff; border-bottom: 1px solid #e2e8f0;
        -webkit-overflow-scrolling: touch; scrollbar-width: none;
        position: relative; z-index: 880;
      }
      #eqm-r53-launcher-bar::-webkit-scrollbar { display: none; }
      .eqm-r53-chip {
        flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px;
        padding: 7px 12px; border-radius: 999px; border: 1px solid #cbd5e1;
        background: #F3F6F9; color: #092E5C; font-size: 12px; font-weight: 700;
        cursor: pointer; white-space: nowrap; text-decoration: none;
        transition: all .15s ease;
      }
      .eqm-r53-chip:hover, .eqm-r53-chip.active {
        background: #092E5C; color: #fff; border-color: #092E5C;
      }
      .eqm-r53-chip.geo-chip { background: #fff7ed; border-color: #E85B12; color: #9a3412; }
      .eqm-r53-chip.geo-chip:hover { background: #E85B12; color: #fff; }

      .eqm-r53-modal-backdrop {
        position: fixed; inset: 0; background: rgba(6,28,61,.72); z-index: 10050;
        display: flex; align-items: center; justify-content: center; padding: 12px;
        backdrop-filter: blur(3px);
      }
      .eqm-r53-modal {
        background: #fff; color: #263238; width: 100%; max-width: 780px;
        max-height: 90vh; overflow-y: auto; border-radius: 16px;
        box-shadow: 0 24px 60px rgba(0,0,0,.35); font-family: Inter, system-ui, sans-serif;
      }
      .eqm-r53-modal-head {
        background: linear-gradient(135deg, #061C3D, #092E5C); color: #fff;
        padding: 16px 20px; display: flex; align-items: center; justify-content: space-between;
        position: sticky; top: 0; z-index: 5;
      }
      .eqm-r53-modal-head h3 { margin: 0; font-size: 16px; font-weight: 800; }
      .eqm-r53-modal-close {
        background: rgba(255,255,255,.18); color: #fff; border: none; border-radius: 50%;
        width: 32px; height: 32px; font-size: 18px; cursor: pointer; font-weight: 700;
      }
      .eqm-r53-modal-body { padding: 18px 20px; }
      .eqm-r53-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; }
      .eqm-r53-card {
        background: #F3F6F9; border: 1px solid #dbe4ee; border-radius: 12px; padding: 14px;
      }
      .eqm-r53-card h4 { margin: 0 0 6px; color: #092E5C; font-size: 14px; }
      .eqm-r53-field { margin-bottom: 10px; }
      .eqm-r53-field label { display: block; font-size: 12px; font-weight: 700; color: #092E5C; margin-bottom: 4px; }
      .eqm-r53-field input, .eqm-r53-field select, .eqm-r53-field textarea {
        width: 100%; box-sizing: border-box; padding: 9px 11px; border: 1px solid #cbd5e1;
        border-radius: 8px; font-size: 13px; background: #fff; color: #263238;
      }
      .eqm-r53-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 9px 15px; border-radius: 9px; border: none; font-weight: 700;
        font-size: 13px; cursor: pointer;
      }
      .eqm-r53-btn-primary { background: #E85B12; color: #fff; }
      .eqm-r53-btn-navy { background: #092E5C; color: #fff; }
      .eqm-r53-btn-green { background: #16845B; color: #fff; }
      .eqm-r53-btn-soft { background: #e2e8f0; color: #092E5C; }
      .eqm-r53-badge {
        display: inline-block; padding: 3px 8px; border-radius: 999px;
        font-size: 11px; font-weight: 700;
      }
      .eqm-r53-badge-green { background: #dcfce7; color: #166534; }
      .eqm-r53-badge-orange { background: #ffedd5; color: #9a3412; }
      .eqm-r53-badge-blue { background: #dbeafe; color: #1e3a8a; }
      .eqm-r53-badge-red { background: #fee2e2; color: #991b1b; }
      .eqm-r53-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
      .eqm-r53-tab {
        padding: 7px 12px; border-radius: 8px; border: 1px solid #cbd5e1;
        background: #fff; color: #092E5C; font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .eqm-r53-tab.active { background: #092E5C; color: #fff; border-color: #092E5C; }
      .eqm-r53-notice {
        background: #fffbeb; border-left: 4px solid #F5C400; padding: 10px 12px;
        border-radius: 6px; font-size: 12px; color: #713f12; margin: 10px 0;
      }
    `;
    document.head.appendChild(style);
  }

  function renderGeoBanner() {
    // R59: Merged cleanly into the single slim corporate utility bar
    return;
  }

  function renderLauncherBar() {
    if (document.getElementById('eqm-r53-launcher-bar')) return;
    if (!document.getElementById('eqm-r59-pro-header-css')) {
      const st = document.createElement('style');
      st.id = 'eqm-r59-pro-header-css';
      st.textContent = `
        #eqm-r53-geo-banner, #eqm-r58-topbar-cta { display: none !important; }
        #eqm-r53-launcher-bar {
          position: relative; z-index: 950;
          display: flex !important; flex-wrap: nowrap !important; align-items: center; gap: 6px;
          background: #0F172A !important; color: #F8FAFC !important;
          border-bottom: 1px solid rgba(255,255,255,.09) !important;
          padding: 7px 14px !important; margin: 0 !important;
          overflow-x: auto !important; -webkit-overflow-scrolling: touch;
          scrollbar-width: none; white-space: nowrap;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif !important;
          box-shadow: 0 1px 2px rgba(15,23,42,.12);
        }
        #eqm-r53-launcher-bar::-webkit-scrollbar { display: none; }
        #eqm-r53-launcher-bar .eqm-r53-chip {
          flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px;
          background: rgba(255,255,255,.07) !important; color: #E2E8F0 !important;
          border: 1px solid rgba(255,255,255,.12) !important; border-radius: 999px !important;
          padding: 5px 11px !important; font-size: 12px !important; font-weight: 600 !important;
          line-height: 1.2 !important; cursor: pointer; transition: background .15s, border-color .15s;
          white-space: nowrap;
        }
        #eqm-r53-launcher-bar .eqm-r53-chip:hover {
          background: rgba(255,255,255,.15) !important; color: #FFFFFF !important; border-color: rgba(255,255,255,.28) !important;
        }
        #eqm-r53-launcher-bar .eqm-r53-chip.geo-chip {
          background: #4F46E5 !important; color: #FFFFFF !important; border-color: #6366F1 !important;
        }
        #eqm-r53-launcher-bar .eqm-r53-chip.eqm-pro-accent {
          background: rgba(99,102,241,.22) !important; color: #E0E7FF !important; border-color: rgba(129,140,248,.4) !important;
        }
        #eqm-r53-launcher-bar .eqm-r59-sep {
          flex: 0 0 auto; width: 1px; height: 16px; background: rgba(255,255,255,.15); margin: 0 2px;
        }
        body { overflow-x: hidden; }
        #eqm-r54-fab, #eqm-r54-share-fab { display: none !important; }
      `;
      document.head.appendChild(st);
    }

    const bar = document.createElement('div');
    bar.id = 'eqm-r53-launcher-bar';
    bar.setAttribute('aria-label', 'Barre de navigation rapide EQUIPMALL');
    bar.innerHTML = `
      <button type="button" class="eqm-r53-chip geo-chip" id="eqm-r53-geo-pill"></button>
      <span class="eqm-r59-sep" aria-hidden="true"></span>
      <button type="button" class="eqm-r53-chip eqm-pro-accent" data-r59-jump="ALL">Explorer le catalogue</button>
      <button type="button" class="eqm-r53-chip" data-r59-jump="SN">🇸🇳 Sénégal</button>
      <button type="button" class="eqm-r53-chip" data-r59-jump="ML">🇲🇱 Mali</button>
      <button type="button" class="eqm-r53-chip" data-r59-jump="ALL">🌍 Tous les pays</button>
      <span class="eqm-r59-sep" aria-hidden="true"></span>
      <button type="button" class="eqm-r53-chip" data-r53-open="fintech">FinTech &amp; E-Livret</button>
      <button type="button" class="eqm-r53-chip" data-r53-open="trade">Importer pour moi</button>
      <button type="button" class="eqm-r53-chip" data-r53-open="earn">EARN</button>
      <button type="button" class="eqm-r53-chip" data-r53-open="connect">CONNECT B2B</button>
      <button type="button" class="eqm-r53-chip" data-r53-open="docs">Docs QR</button>
      <button type="button" class="eqm-r53-chip" id="eqm-r59-share-btn">Partager</button>
    `;

    document.body.insertBefore(bar, document.body.firstChild);

    document.getElementById('eqm-r53-geo-pill').onclick = openGeoDiasporaModal;
    bar.querySelectorAll('[data-r53-open]').forEach(btn => {
      btn.onclick = function () {
        const key = btn.getAttribute('data-r53-open');
        CORE.emit('hub:open', { key });
      };
    });
    bar.querySelectorAll('[data-r59-jump]').forEach(btn => {
      btn.onclick = function () {
        const code = btn.getAttribute('data-r59-jump');
        if (window.EQM_REGIONAL && typeof window.EQM_REGIONAL.jumpToCountry === 'function') {
          window.EQM_REGIONAL.jumpToCountry(code);
        } else {
          const el = document.getElementById('eqm-regional-hub');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    });
    const shareBtn = document.getElementById('eqm-r59-share-btn');
    if (shareBtn) {
      shareBtn.onclick = function () {
        if (window.EQM_LAUNCH && typeof window.EQM_LAUNCH.openShareStudio === 'function') {
          window.EQM_LAUNCH.openShareStudio('share');
        }
      };
    }
    updateGeoPillUI();
  }

  function updateGeoPillUI() {
    const pill = document.getElementById('eqm-r53-geo-pill');
    if (!pill) return;
    const del = CORE.getMarketByCode(geoState.deliveryCountry);
    const buyer = CORE.getMarketByCode(geoState.buyerCountry);
    if (geoState.diasporaMode && geoState.buyerCountry !== geoState.deliveryCountry) {
      pill.textContent = `🌍 ${buyer.code} → ${del.name} (${geoState.deliveryCity || del.city}) ▾`;
    } else {
      pill.textContent = `📍 ${del.name} · ${geoState.deliveryCity || del.city} ▾`;
    }
  }

  function openGeoDiasporaModal() {
    const old = document.getElementById('eqm-geo-modal');
    if (old) old.remove();

    const opts = MARKETS.map(m => `<option value="${m.code}">${m.name} — ${m.city} (${m.currency} · ${m.status})</option>`).join('');
    const del = CORE.getMarketByCode(geoState.deliveryCountry);

    const wrap = document.createElement('div');
    wrap.id = 'eqm-geo-modal';
    wrap.className = 'eqm-r53-modal-backdrop';
    wrap.innerHTML = `
      <div class="eqm-r53-modal" role="dialog" aria-modal="true" aria-label="Géolocalisation et Mode Diaspora">
        <div class="eqm-r53-modal-head">
          <h3>📍 Géolocalisation Intelligente &amp; Mode Diaspora</h3>
          <button type="button" class="eqm-r53-modal-close" id="eqm-geo-close">✕</button>
        </div>
        <div class="eqm-r53-modal-body">
          <div class="eqm-r53-notice">
            <strong>Livraison sans frontières :</strong> Nous détectons votre position à titre indicatif pour vous proposer les produits locaux, mais vous pouvez librement choisir n'importe quel autre pays de livraison (ex. commander depuis l'Europe/Amérique pour livrer un proche au Togo ou ailleurs en Afrique).
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;align-items:center">
            <button type="button" class="eqm-r53-btn eqm-r53-btn-navy" id="eqm-gps-btn">📡 Détecter ma position GPS exacte</button>
            <span id="eqm-gps-status" style="font-size:12px;color:#475569">
              Détection actuelle : <strong>${CORE.getMarketByCode(geoState.detectedCountry).name}</strong> (${geoState.detectionMethod})
            </span>
          </div>

          <div class="eqm-r53-grid-2">
            <div class="eqm-r53-card">
              <h4>1. Où vous trouvez-vous ? (Acheteur)</h4>
              <div class="eqm-r53-field">
                <label>Pays de résidence / paiement</label>
                <select id="eqm-geo-buyer">${opts}</select>
              </div>
              <div class="eqm-r53-field">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                  <input type="checkbox" id="eqm-geo-diaspora" style="width:auto" ${geoState.diasporaMode ? 'checked' : ''}>
                  <span>Activer le Mode Diaspora (livrer à un proche)</span>
                </label>
              </div>
            </div>

            <div class="eqm-r53-card">
              <h4>2. Où livrer la commande ? (Marché cible)</h4>
              <div class="eqm-r53-field">
                <label>Pays de livraison / catalogue affiché</label>
                <select id="eqm-geo-delivery">${opts}</select>
              </div>
              <div class="eqm-r53-field">
                <label>Ville / Zone de livraison</label>
                <input type="text" id="eqm-geo-city" value="${geoState.deliveryCity || del.city}" placeholder="Ex: Lomé, Cotonou, Abidjan...">
              </div>
            </div>
          </div>

          <div class="eqm-r53-card" style="margin-top:12px" id="eqm-diaspora-box">
            <h4>3. Bénéficiaire &amp; Disponibilité des stocks (V4.1 §4)</h4>
            <div class="eqm-r53-grid-2">
              <div class="eqm-r53-field">
                <label>Nom du proche / bénéficiaire (optionnel)</label>
                <input type="text" id="eqm-geo-recipient" value="${geoState.recipientName || ''}" placeholder="Ex: Kossi Mensah (Famille / Chantier)">
              </div>
              <div class="eqm-r53-field">
                <label>Téléphone / WhatsApp bénéficiaire</label>
                <input type="tel" id="eqm-geo-phone" value="${geoState.recipientPhone || ''}" placeholder="Ex: +228 90 XX XX XX">
              </div>
              <div class="eqm-r53-field">
                <label>Mode de remise</label>
                <select id="eqm-geo-mode">
                  <option value="domicile" ${geoState.deliveryMode === 'domicile' ? 'selected' : ''}>Livraison à domicile</option>
                  <option value="chantier" ${geoState.deliveryMode === 'chantier' ? 'selected' : ''}>Livraison sur chantier / entreprise</option>
                  <option value="showroom" ${geoState.deliveryMode === 'showroom' ? 'selected' : ''}>Retrait Showroom (${del.showroom})</option>
                </select>
              </div>
              <div class="eqm-r53-field">
                <label>Filtre de disponibilité catalogue</label>
                <select id="eqm-geo-avail">
                  <option value="all" ${geoState.availabilityFilter === 'all' ? 'selected' : ''}>Toutes les offres (Local + Export + Import)</option>
                  <option value="local_stock" ${geoState.availabilityFilter === 'local_stock' ? 'selected' : ''}>Stock local disponible immédiatement</option>
                  <option value="cross_border" ${geoState.availabilityFilter === 'cross_border' ? 'selected' : ''}>Expédition transfrontalière</option>
                  <option value="import_on_demand" ${geoState.availabilityFilter === 'import_on_demand' ? 'selected' : ''}>Sourcing / Importation à la demande</option>
                </select>
              </div>
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px">
            <button type="button" class="eqm-r53-btn eqm-r53-btn-soft" id="eqm-geo-cancel">Annuler</button>
            <button type="button" class="eqm-r53-btn eqm-r53-btn-primary" id="eqm-geo-save">Enregistrer ma localisation</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    const buyerSel = document.getElementById('eqm-geo-buyer');
    const delSel = document.getElementById('eqm-geo-delivery');
    const cityInp = document.getElementById('eqm-geo-city');
    const diaChk = document.getElementById('eqm-geo-diaspora');
    buyerSel.value = geoState.buyerCountry;
    delSel.value = geoState.deliveryCountry;

    delSel.onchange = function () {
      const m = CORE.getMarketByCode(delSel.value);
      cityInp.value = m.city;
      if (delSel.value !== buyerSel.value) diaChk.checked = true;
    };

    document.getElementById('eqm-gps-btn').onclick = function () {
      const st = document.getElementById('eqm-gps-status');
      if (!navigator.geolocation) {
        st.textContent = 'GPS non supporté par ce navigateur — utilisez le sélecteur manuel ci-dessous.';
        return;
      }
      st.textContent = 'Localisation GPS en cours...';
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          // Approximation simple hors-ligne des principales zones (Togo/Afrique de l'Ouest/Europe/Amérique)
          let guessed = 'TG';
          if (lat >= 5.5 && lat <= 11.2 && lon >= -0.2 && lon <= 1.9) guessed = 'TG';
          else if (lat >= 6.0 && lat <= 12.5 && lon > 1.9 && lon <= 3.9) guessed = 'BJ';
          else if (lat >= 4.5 && lat <= 11.2 && lon >= -3.3 && lon < -0.2) guessed = 'GH';
          else if (lat >= 4.3 && lat <= 10.7 && lon >= -8.6 && lon < -3.3) guessed = 'CI';
          else if (lat >= 4.0 && lat <= 14.0 && lon > 3.9 && lon <= 14.5) guessed = 'NG';
          else if (lat >= 41.0 && lat <= 51.5 && lon >= -5.5 && lon <= 9.5) guessed = 'FR';
          else if (lat >= 24.0 && lat <= 49.5 && lon >= -125.0 && lon <= -66.0) guessed = 'US';
          const m = CORE.getMarketByCode(guessed);
          buyerSel.value = guessed;
          if (!diaChk.checked) {
            delSel.value = guessed;
            cityInp.value = m.city;
          }
          geoState.gpsCoords = { lat: Number(lat.toFixed(4)), lon: Number(lon.toFixed(4)) };
          st.innerHTML = `✅ GPS capté (${geoState.gpsCoords.lat}, ${geoState.gpsCoords.lon}) → <strong>${m.name}</strong>`;
        },
        function () {
          st.textContent = 'Permission GPS refusée ou indisponible — vous pouvez choisir librement votre pays ci-dessous.';
        },
        { timeout: 6000 }
      );
    };

    function close() { wrap.remove(); }
    document.getElementById('eqm-geo-close').onclick = close;
    document.getElementById('eqm-geo-cancel').onclick = close;
    wrap.onclick = function (e) { if (e.target === wrap) close(); };

    document.getElementById('eqm-geo-save').onclick = function () {
      CORE.updateGeo({
        buyerCountry: buyerSel.value,
        deliveryCountry: delSel.value,
        deliveryCity: cityInp.value.trim() || CORE.getMarketByCode(delSel.value).city,
        diasporaMode: diaChk.checked || (buyerSel.value !== delSel.value),
        recipientName: document.getElementById('eqm-geo-recipient').value.trim(),
        recipientPhone: document.getElementById('eqm-geo-phone').value.trim(),
        deliveryMode: document.getElementById('eqm-geo-mode').value,
        availabilityFilter: document.getElementById('eqm-geo-avail').value,
        bannerDismissed: true
      });
      const b = document.getElementById('eqm-r53-geo-banner');
      if (b) b.remove();
      close();
    };
  }

  CORE.openGeoModal = openGeoDiasporaModal;
  CORE.registerModule({
    id: 'core-geo-diaspora',
    name: 'Moteur Géolocalisation & Diaspora',
    version: '5.5.0',
    division: 'GLOBAL TRADE',
    route: '#/geo',
    featureFlag: 'geolocation_autodetect'
  });

  function init() {
    injectStyles();
    renderGeoBanner();
    renderLauncherBar();
    applyCryptoFeatureFlag();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
