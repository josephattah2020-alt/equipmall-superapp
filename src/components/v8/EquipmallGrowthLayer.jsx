import React, { useEffect, useState } from 'react';
import {
  GROWTH_EVENT,
  INTEREST_CATEGORIES,
  getCookieConsent,
  getTopInterestCategories,
  initSocialPixels,
  loadGrowthConfig,
  requestMobilePushPermission,
  saveMarketingLead,
  sendLocalPushNotification,
  setCookieConsent,
  trackVisitorEvent,
} from '../../services/growthAutomationEngine';

const SESSION_POPUP_KEY = 'equipmall_v12_5_popup_shown';

export default function EquipmallGrowthLayer({ activeTab = 'home', cartCount = 0, onSelectCategory }) {
  const [cfg, setCfg] = useState(() => loadGrowthConfig());
  const [consent, setConsent] = useState(() => getCookieConsent());
  const [topInterests, setTopInterests] = useState(() => getTopInterestCategories(3));
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [modalMode, setModalMode] = useState('welcome'); // 'welcome' | 'cart'
  const [pushStatus, setPushStatus] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  // Formulaire Lead
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [picked, setPicked] = useState(() => getTopInterestCategories(2));
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    initSocialPixels(loadGrowthConfig());
    const onUpdate = () => {
      setCfg(loadGrowthConfig());
      setConsent(getCookieConsent());
      setTopInterests(getTopInterestCategories(3));
    };
    window.addEventListener(GROWTH_EVENT, onUpdate);
    return () => window.removeEventListener(GROWTH_EVENT, onUpdate);
  }, []);

  // Suivi automatique de la navigation entre onglets / marketplaces
  useEffect(() => {
    if (!activeTab) return;
    trackVisitorEvent('page_view', { category: activeTab, title: `Tab:${activeTab}` });
  }, [activeTab]);

  // Déclenchement intelligent du Popup de bienvenue / intérêts (1 seule fois par session)
  useEffect(() => {
    if (!cfg.enableWelcomePopup) return;
    try {
      if (sessionStorage.getItem(SESSION_POPUP_KEY)) return;
    } catch {
      return;
    }
    const delayMs = Math.max(6, Number(cfg.welcomeDelaySeconds) || 16) * 1000;
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(SESSION_POPUP_KEY)) return;
        sessionStorage.setItem(SESSION_POPUP_KEY, '1');
      } catch {
        // ignore
      }
      setModalMode(cartCount > 0 && cfg.enableCartRecoveryPopup ? 'cart' : 'welcome');
      setShowLeadModal(true);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [cfg.enableWelcomePopup, cfg.welcomeDelaySeconds, cfg.enableCartRecoveryPopup, cartCount]);

  const toggleInterest = (id) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleEnablePush = async () => {
    const res = await requestMobilePushPermission();
    setPushStatus(res);
    if (res === 'granted') {
      await sendLocalPushNotification(
        'EQUIPMALL — Alertes activées 🔔',
        'Vous recevrez les baisses de prix, réponses fournisseurs et suivis Escrow MTCN.'
      );
    }
  };

  const handleSubmitLead = async (e) => {
    e.preventDefault();
    if (!email.trim() && !whatsapp.trim()) {
      setSavedMsg('Indiquez au moins un Email ou un numéro WhatsApp.');
      return;
    }
    await saveMarketingLead({
      name: name || 'Client EQUIPMALL',
      email,
      whatsapp,
      interests: picked,
      source: modalMode === 'cart' ? 'cart_recovery_popup' : 'interest_welcome_popup',
      pushEnabled: pushStatus === 'granted',
    });
    setSavedMsg('✅ Préférences enregistrées ! Vous recevrez nos alertes ciblées.');
    setTimeout(() => {
      setShowLeadModal(false);
      setSavedMsg('');
    }, 1400);
  };

  const interestMeta = (id) =>
    INTEREST_CATEGORIES.find((c) => c.id === id) || { id, label: id, icon: '✨' };

  return (
    <>
      {/* 1. Barre horizontale "Recommandé pour vous" basée sur le profil d'intérêt */}
      <section
        aria-label="Recommandations personnalisées"
        style={{
          margin: '12px 0 16px',
          padding: '12px 14px',
          borderRadius: 16,
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #130D2E 0%, #2E1065 100%)',
          border: '1px solid rgba(139, 92, 246, 0.35)',
          color: '#FFFFFF',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 10,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: '0.01em' }}>
            🎯 Recommandé selon vos centres d&apos;intérêt
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {cfg.enablePushPrompt && pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
              <button
                type="button"
                onClick={handleEnablePush}
                style={{
                  padding: '5px 10px',
                  borderRadius: 99,
                  border: '1px solid rgba(251,146,60,0.6)',
                  background: 'rgba(234,88,12,0.18)',
                  color: '#FDBA74',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                🔔 Activer Notifs Mobile
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setModalMode('welcome');
                setShowLeadModal(true);
              }}
              style={{
                padding: '5px 10px',
                borderRadius: 99,
                border: 'none',
                background: 'linear-gradient(135deg, #EA580C, #F97316)',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ⚡ Alertes Prix / WhatsApp
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 2,
            scrollbarWidth: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {[...new Set([...topInterests, 'machines', 'products', 'solar', 'parts'])].slice(0, 6).map((catId) => {
            const meta = interestMeta(catId);
            const isTop = topInterests[0] === catId;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => {
                  trackVisitorEvent('view_item', { category: catId, title: meta.label });
                  if (typeof onSelectCategory === 'function') onSelectCategory(catId);
                }}
                style={{
                  flex: '0 0 auto',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  borderRadius: 12,
                  border: isTop ? '1px solid #F97316' : '1px solid rgba(255,255,255,0.16)',
                  background: isTop ? 'rgba(249,115,22,0.22)' : 'rgba(255,255,255,0.08)',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{meta.icon}</span>
                <span>{meta.label}</span>
                {isTop && (
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 900,
                      padding: '2px 5px',
                      borderRadius: 99,
                      background: '#F97316',
                      color: '#fff',
                    }}
                  >
                    TOP
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Smart Popup (Centres d'intérêt + Email + WhatsApp + Push Mobile) */}
      {showLeadModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99990,
            background: 'rgba(15, 10, 36, 0.72)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setShowLeadModal(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: '#FFFFFF',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.38)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #130D2E 0%, #4C1D95 100%)',
                color: '#FFFFFF',
                padding: '16px 18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#FDBA74', textTransform: 'uppercase' }}>
                  {modalMode === 'cart' ? '🛒 Votre sélection EQUIPMALL' : '🎯 Alertes Personnalisées B2B'}
                </div>
                <div style={{ fontSize: 17, fontWeight: 900, marginTop: 3 }}>
                  {modalMode === 'cart'
                    ? 'Recevez votre proforma & suivi sur WhatsApp'
                    : 'Offres ciblées selon vos centres d’intérêt'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLeadModal(false)}
                aria-label="Fermer"
                style={{
                  border: 'none',
                  background: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  width: 30,
                  height: 30,
                  borderRadius: 99,
                  fontWeight: 900,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitLead} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#1E1B4B' }}>
                Choisissez ce qui vous intéresse :
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {INTEREST_CATEGORIES.map((cat) => {
                  const active = picked.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleInterest(cat.id)}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 99,
                        border: active ? '1.5px solid #EA580C' : '1px solid #CBD5E1',
                        background: active ? '#FFF7ED' : '#F8FAFC',
                        color: active ? '#C2410C' : '#334155',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {cat.icon} {cat.label}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                placeholder="Votre nom ou entreprise"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
              />
              <input
                type="tel"
                placeholder="WhatsApp (ex: +228 92 00 00 00)"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
              />
              <input
                type="email"
                placeholder="Email professionnel (optionnel)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13 }}
              />

              {pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '1px dashed #7C3AED',
                    background: '#F5F3FF',
                    color: '#5B21B6',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  🔔 Activer aussi les notifications directes sur ce téléphone
                </button>
              )}

              {savedMsg && (
                <div style={{ fontSize: 12, fontWeight: 700, color: '#047857', textAlign: 'center' }}>{savedMsg}</div>
              )}

              <button
                type="submit"
                style={{
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #EA580C 0%, #F97316 100%)',
                  color: '#FFFFFF',
                  fontSize: 13,
                  fontWeight: 900,
                  cursor: 'pointer',
                }}
              >
                ✅ Recevoir mes offres & alertes gratuites
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Bannière discrète Cookies & Personnalisation (disparaît après choix) */}
      {consent === null && (
        <div
          style={{
            position: 'fixed',
            bottom: 74,
            left: 10,
            right: 10,
            zIndex: 9990,
            maxWidth: 520,
            margin: '0 auto',
            background: '#130D2E',
            color: '#FFFFFF',
            border: '1px solid rgba(139, 92, 246, 0.5)',
            borderRadius: 14,
            padding: '10px 12px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 11, lineHeight: 1.35, color: '#E2E8F0' }}>
            🍪 EQUIPMALL utilise des cookies pour personnaliser les équipements selon vos intérêts et mesurer nos campagnes.
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setCookieConsent('declined')}
              style={{
                padding: '6px 9px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'transparent',
                color: '#CBD5E1',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Refuser
            </button>
            <button
              type="button"
              onClick={() => setCookieConsent('accepted')}
              style={{
                padding: '6px 11px',
                borderRadius: 8,
                border: 'none',
                background: '#F97316',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Accepter
            </button>
          </div>
        </div>
      )}
    </>
  );
}
