import React, { useEffect, useState } from 'react';
import { ADMIN_CONFIG_EVENT, loadPlatformConfig } from '../../services/platformConfigEngine';
import { canTriggerPwaInstall, initPwaInstallCapture, triggerPwaInstall } from '../../services/superAppRealtimeEngine';

const FAQ_ITEMS = [
  {
    q: 'Comment fonctionne le paiement sécurisé par Séquestre (Escrow) et code MTCN ?',
    a: 'Lorsque vous payez une commande ou cotisez via e-Livret, vos fonds sont bloqués sur un compte séquestre EQUIPMALL et vous recevez un code secret MTCN. Le vendeur n’est payé qu’au moment où vous inspectez la machine livrée et remettez votre code MTCN au livreur (avec preuve photo + signature POD).',
  },
  {
    q: 'Comment acheter une machine progressivement avec l’e-Livret ou la Tontine ?',
    a: 'Choisissez n’importe quel équipement du catalogue local, cliquez sur « e-Livret », fixez votre rythme de versement (TMoney, Flooz, Orange Money, MTN, Wave ou virement). Dès que 100 % du montant est atteint, votre code MTCN de livraison est débloqué automatiquement.',
  },
  {
    q: 'Livrez-vous hors du Togo (Mali, Burkina Faso, Niger, Bénin, Côte d’Ivoire, Sénégal) ?',
    a: 'Oui. EQUIPMALL assure la livraison locale au Togo, dispose d’un Relais Régional à Bamako (Mali : +223 70 07 75 81) et organise le transit sécurisé depuis le Port Autonome de Lomé vers tous les corridors UEMOA et l’Afrique de l’Ouest.',
  },
  {
    q: 'Comment devenir Vendeur Vérifié (KYB) et publier sur les 10 Marketplaces ?',
    a: 'Ouvrez l’onglet Compte → Espace Vendeur, créez votre compte entreprise, renseignez votre RCCM/NIF et activez un forfait. Vos annonces classées selon la nomenclature officielle apparaissent instantanément dans le catalogue, la recherche multilingue et l’Annuaire Pro.',
  },
  {
    q: 'Comment obtenir une Facture Proforma OHADA ou un Dossier de Crédit-Bail PME ?',
    a: 'Ouvrez la Suite Industrielle B2B → Documents OHADA. En 1 clic, vous générez une Facture Proforma, un Bon de Commande ou un Dossier Crédit-Bail PME avec RCCM, NIF et QR code d’authenticité en PDF.',
  },
  {
    q: 'Comment fonctionne le Service Après-Vente (SAV) et la garantie ?',
    a: 'Ouvrez un ticket dans Suite Industrielle → SAV & Maintenance ou contactez le Pôle SAV (+228 98 67 59 20) pour l’installation, la maintenance ou les pièces détachées.',
  },
];

const GUIDE_SECTIONS = [
  {
    step: '1',
    title: 'Acheteur B2B / Particulier',
    points: [
      'Recherchez dans votre langue (12 langues), comparez les paliers MOQ et estimez le coût rendu CIF/DDP.',
      'Payez via Séquestre MTCN ou e-Livret progressif, puis validez la livraison avec votre code MTCN.',
    ],
  },
  {
    step: '2',
    title: 'Vendeur / Distributeur / Usine',
    points: [
      'Créez votre compte dans Espace Vendeur, validez votre KYB (RCCM/NIF) et publiez selon la nomenclature officielle.',
      'Recevez les LOI et messages acheteurs directement dans la messagerie intégrée.',
    ],
  },
  {
    step: '3',
    title: 'Livreur POD & Transit Industriel',
    points: [
      'Capturez photo, GPS, signature tactile et code MTCN dans le Portail Livreur POD pour libérer le paiement.',
      'Suivez vos conteneurs/BL depuis le Port Autonome de Lomé jusqu’à la mise en service.',
    ],
  },
];

const POLICY_DOCS = {
  cgu: {
    title: '⚖️ Conditions Générales d’Utilisation & de Vente (OHADA)',
    body: [
      'Éditeur : EQUIPMALL™ — HORIZONXPERT, Adidogomé Wessomé, Lomé, Togo. RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014 · horizonxpert1@gmail.com.',
      'Objet : écosystème B2B/B2C regroupant 10 Marketplaces industrielles, Annuaire Pro vérifié, e-Livret/Tontine, Séquestre MTCN et Suite Industrielle OHADA.',
      'Droit applicable : médiation amiable prioritaire puis juridictions compétentes de Lomé (espace OHADA).',
    ],
  },
  privacy: {
    title: '🔒 Politique de Confidentialité & Données Personnelles',
    body: [
      'Les données collectées (identité, RCCM/NIF, devis, LOI, POD) servent exclusivement à sécuriser vos transactions, la vérification KYB et le support SAV.',
      'Sécurité Cloud : chiffrement HTTPS et Row Level Security (RLS) sur PostgreSQL (EQUIPMALL-CORE). Demande d’accès ou suppression : horizonxpert1@gmail.com.',
    ],
  },
  escrow: {
    title: '🛡️ Politique Séquestre (Escrow), Remboursement & Litiges MTCN',
    body: [
      'Les fonds payés ou cotisés sur e-Livret restent consignés jusqu’à la réception physique vérifiée de l’équipement.',
      'Ne remettez jamais votre code MTCN avant inspection. En cas de non-conformité, ouvrez un litige sous 48h au +228 92 36 67 89.',
    ],
  },
  shipping: {
    title: '🚚 Livraison, Transit Port de Lomé & Garantie SAV',
    body: [
      'Livraison locale Togo, Relais Régional Mali (Bamako : +223 70 07 75 81) et transit corridors UEMOA depuis le Port Autonome de Lomé.',
      'Pôle Installation, Froid & Maintenance SAV : +228 98 67 59 20.',
    ],
  },
  copyright: {
    title: '© Copyright, Propriété Intellectuelle & Lutte Anti-Contrefaçon',
    body: [
      '© 2025–2026 EQUIPMALL™ — HORIZONXPERT. Tous droits réservés. La marque EQUIPMALL, l’architecture des 10 Marketplaces, les 15 Divisions officielles, les chartes graphiques, textes, bases de données et outils logiciels sont la propriété exclusive d’HorizonXpert.',
      'Toute reproduction, copie, extraction automatisée (scraping) ou utilisation commerciale non autorisée est strictement interdite conformément aux accords OAPI / OHADA et conventions internationales sur le droit d’auteur.',
      'Protection des marques & signalement (DMCA / OAPI) : les logos des constructeurs partenaires appartiennent à leurs détenteurs respectifs. Pour signaler une annonce contrefaite ou un droit d’auteur, écrivez à horizonxpert1@gmail.com (traitement sous 24–48h).',
    ],
  },
};

export default function EquipmallProFooter({ onNavigateTab, onOpenAdmin }) {
  const [cfg, setCfg] = useState(() => loadPlatformConfig());
  const [modal, setModal] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [canInstallPwa, setCanInstallPwa] = useState(() => canTriggerPwaInstall());

  useEffect(() => {
    const sync = () => setCfg(loadPlatformConfig());
    initPwaInstallCapture();
    const onPwa = () => setCanInstallPwa(true);
    window.addEventListener('eqm-pwa-install-ready', onPwa);
    window.addEventListener(ADMIN_CONFIG_EVENT, sync);
    return () => { window.removeEventListener(ADMIN_CONFIG_EVENT, sync); window.removeEventListener('eqm-pwa-install-ready', onPwa); };
  }, []);

  const navTo = (tabName) => {
    if (onNavigateTab) onNavigateTab(tabName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialLinks = [
    { label: 'Facebook', url: cfg?.seoSocial?.facebookUrl || 'https://facebook.com/equipmall', icon: '📘' },
    { label: 'TikTok', url: cfg?.seoSocial?.tiktokUrl || 'https://tiktok.com/@equipmall', icon: '🎵' },
    { label: 'YouTube', url: cfg?.seoSocial?.youtubeUrl || 'https://youtube.com/@equipmall', icon: '▶️' },
    { label: 'LinkedIn', url: cfg?.seoSocial?.linkedinUrl || 'https://linkedin.com/company/equipmall', icon: '💼' },
    { label: 'WhatsApp', url: `https://wa.me/${String(cfg?.seoSocial?.whatsappOfficial || '22892366789').replace(/\D/g, '')}`, icon: '💬' },
  ].filter((s) => s.url);

  const activePolicyKey = modal && modal.startsWith('policy:') ? modal.split(':')[1] : null;
  const activePolicy = activePolicyKey ? POLICY_DOCS[activePolicyKey] : null;

  const linkBtn = {
    background: 'none',
    border: 'none',
    padding: '3.5px 0',
    color: '#cbd5e1',
    fontSize: 12,
    textAlign: 'left',
    cursor: 'pointer',
    display: 'block',
    width: '100%',
    fontWeight: 600,
  };

  const slideCard = {
    flex: '0 0 265px',
    scrollSnapAlign: 'start',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 14,
    padding: 14,
  };

  return (
    <>
      <footer
        style={{
          marginTop: 22,
          background: 'linear-gradient(180deg, #130D2E 0%, #1E1145 100%)',
          color: '#e2e8f0',
          borderTop: '4px solid #EA580C',
          borderRadius: '18px 18px 0 0',
          padding: '18px 14px 92px',
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gap: 14 }}>
          {/* Barre compacte Vidéo / Guide / FAQ + indice Glisser */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setModal('video')} style={{ padding: '7px 11px', borderRadius: 9, border: 'none', background: '#EA580C', color: '#fff', fontWeight: 900, fontSize: 11.5, cursor: 'pointer' }}>
                ▶️ Vidéo
              </button>
              <button type="button" onClick={() => setModal('guide')} style={{ padding: '7px 11px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.24)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                📘 Guide
              </button>
              <button type="button" onClick={() => setModal('faq')} style={{ padding: '7px 11px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.24)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                ❓ FAQ
              </button>
              <button type="button" onClick={() => setModal('contact')} style={{ padding: '7px 11px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.24)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 800, fontSize: 11.5, cursor: 'pointer' }}>
                📞 Contacts
              </button>
              {canInstallPwa && (
                <button type="button" onClick={() => triggerPwaInstall().then(() => setCanInstallPwa(false))} style={{ padding: '7px 11px', borderRadius: 9, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 900, fontSize: 11.5, cursor: 'pointer' }}>
                  📲 Installer l’App
                </button>
              )}
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fdba74', background: 'rgba(234,88,12,0.18)', padding: '3px 9px', borderRadius: 999 }}>
              ↔ Glisser le pied de page
            </span>
          </div>

          {/* CARROUSEL HORIZONTAL COMPACT (4 CARTES GLISSABLES DE GAUCHE À DROITE) */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              WebkitOverflowScrolling: 'touch',
              paddingBottom: 6,
            }}
          >
            {/* Carte 1: Identité & Contacts */}
            <div style={slideCard}>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>
                EQUIPMALL™ <span style={{ color: '#F97316' }}>V12</span>
              </div>
              <div style={{ fontSize: 11.5, color: '#e2e8f0', marginTop: 6, lineHeight: 1.5 }}>
                <div>📍 Adidogomé Wessomé, Lomé</div>
                <div>📞 <a href="tel:+22892366789" style={{ color: '#fdba74', textDecoration: 'none', fontWeight: 700 }}>+228 92 36 67 89</a> · SAV <a href="tel:+22898675920" style={{ color: '#fdba74', textDecoration: 'none' }}>98 67 59 20</a></div>
                <div>🇲🇱 Mali : <a href="tel:+22370077581" style={{ color: '#fdba74', textDecoration: 'none', fontWeight: 700 }}>+223 70 07 75 81</a></div>
                <div>✉️ <a href="mailto:horizonxpert1@gmail.com" style={{ color: '#c4b5fd', textDecoration: 'none' }}>horizonxpert1@gmail.com</a></div>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                {socialLinks.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noreferrer" style={{ padding: '3px 7px', borderRadius: 6, background: 'rgba(255,255,255,0.12)', color: '#fff', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>
                    {s.icon} {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Carte 2: Écosystème */}
            <div style={slideCard}>
              <h4 style={{ margin: '0 0 6px', fontSize: 12.5, fontWeight: 900, color: '#fdba74', textTransform: 'uppercase' }}>
                Écosystème EQUIPMALL
              </h4>
              <button type="button" style={linkBtn} onClick={() => navTo('markets')}>🏪 10 Marketplaces Industrielles</button>
              <button type="button" style={linkBtn} onClick={() => navTo('directory')}>📒 Annuaire Pro Pages Jaunes</button>
              <button type="button" style={linkBtn} onClick={() => navTo('elivret')}>💳 e-Livret, Tontine & MTCN</button>
              <button type="button" style={linkBtn} onClick={() => navTo('industrial')}>🏭 Suite Industrielle (CIF, OHADA)</button>
              <button type="button" style={linkBtn} onClick={() => navTo('rfq')}>📋 Devis & Appels d’Offres (LOI)</button>
            </div>

            {/* Carte 3: Aide, Vidéo & Support */}
            <div style={slideCard}>
              <h4 style={{ margin: '0 0 6px', fontSize: 12.5, fontWeight: 900, color: '#fdba74', textTransform: 'uppercase' }}>
                Aide, Vidéo & Support
              </h4>
              <button type="button" style={linkBtn} onClick={() => setModal('video')}>▶️ Vidéo : Comment ça marche ?</button>
              <button type="button" style={linkBtn} onClick={() => setModal('guide')}>📘 Guide d’Utilisation Complet</button>
              <button type="button" style={linkBtn} onClick={() => setModal('faq')}>❓ Foire Aux Questions (FAQ)</button>
              <button type="button" style={linkBtn} onClick={() => setModal('contact')}>📞 Support Commercial & SAV</button>
              {onOpenAdmin && <button type="button" style={linkBtn} onClick={onOpenAdmin}>🔐 Administration EQUIPMALL</button>}
            </div>

            {/* Carte 4: Politiques & Copyright */}
            <div style={slideCard}>
              <h4 style={{ margin: '0 0 6px', fontSize: 12.5, fontWeight: 900, color: '#fdba74', textTransform: 'uppercase' }}>
                Politiques & Copyright
              </h4>
              <button type="button" style={linkBtn} onClick={() => setModal('policy:cgu')}>⚖️ CGU / CGV OHADA</button>
              <button type="button" style={linkBtn} onClick={() => setModal('policy:privacy')}>🔒 Confidentialité & Données</button>
              <button type="button" style={linkBtn} onClick={() => setModal('policy:escrow')}>🛡️ Séquestre MTCN & Litiges</button>
              <button type="button" style={linkBtn} onClick={() => setModal('policy:shipping')}>🚚 Transit Lomé & Garantie SAV</button>
              <button type="button" style={linkBtn} onClick={() => setModal('policy:copyright')}>© Copyright & Propriété Intellectuelle</button>
            </div>
          </div>

          {/* Barre Copyright officielle */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 11, color: '#94a3b8' }}>
            <div>
              © 2025–{new Date().getFullYear()} <strong>EQUIPMALL™ — HorizonXpert</strong> · Tous droits réservés · RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014.
            </div>
            <button type="button" onClick={() => setModal('policy:copyright')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#e2e8f0', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              © Droits d’auteur & OAPI/DMCA
            </button>
          </div>
        </div>
      </footer>

      {/* MODALE UNIFIÉE */}
      {modal && (
        <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', color: '#0f172a', borderRadius: 18, width: '100%', maxWidth: 700, maxHeight: '85vh', overflowY: 'auto', padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 12 }}>
              <strong style={{ fontSize: 15.5, color: '#130D2E' }}>
                {modal === 'video' && '▶️ Comment fonctionne EQUIPMALL ?'}
                {modal === 'guide' && '📘 Guide d’Utilisation Complet'}
                {modal === 'faq' && '❓ Foire Aux Questions (FAQ)'}
                {modal === 'contact' && '📞 Contacter EQUIPMALL'}
                {activePolicy && activePolicy.title}
              </strong>
              <button type="button" onClick={() => setModal(null)} style={{ border: 'none', background: '#f1f5f9', borderRadius: 8, padding: '6px 10px', fontWeight: 900, cursor: 'pointer' }}>✕</button>
            </div>

            {modal === 'video' && (
              <div style={{ background: 'linear-gradient(135deg,#130D2E,#3B0764,#EA580C)', borderRadius: 14, padding: 18, color: '#fff', display: 'grid', gap: 12 }}>
                <div style={{ fontSize: 16, fontWeight: 900 }}>Acheter, vendre et importer en 4 étapes sécurisées</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(135px,1fr))', gap: 8 }}>
                  {[
                    ['1. Sourcing', '10 Marketplaces, paliers MOQ & devis RFQ.'],
                    ['2. Séquestre', 'Paiement ou e-Livret protégé par code MTCN.'],
                    ['3. Transit', 'Suivi Port de Lomé & corridors UEMOA.'],
                    ['4. POD', 'Inspection + code MTCN = libération vendeur.'],
                  ].map(([t, d]) => (
                    <div key={t} style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 10, padding: 10 }}>
                      <div style={{ fontWeight: 900, fontSize: 12.5 }}>{t}</div>
                      <div style={{ fontSize: 11.5, marginTop: 4 }}>{d}</div>
                    </div>
                  ))}
                </div>
                <a href={cfg?.seoSocial?.youtubeUrl || 'https://youtube.com/@equipmall'} target="_blank" rel="noreferrer" style={{ justifySelf: 'start', padding: '8px 14px', borderRadius: 9, background: '#fff', color: '#130D2E', fontWeight: 900, fontSize: 12.5, textDecoration: 'none' }}>
                  ▶️ Chaîne YouTube EQUIPMALL
                </a>
              </div>
            )}

            {modal === 'guide' && (
              <div style={{ display: 'grid', gap: 10 }}>
                {GUIDE_SECTIONS.map((g) => (
                  <div key={g.step} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, background: '#f8fafc' }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#5B21B6' }}>Étape {g.step} — {g.title}</div>
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5, color: '#334155', lineHeight: 1.5 }}>
                      {g.points.map((pt, i) => <li key={i}>{pt}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {modal === 'faq' && (
              <div style={{ display: 'grid', gap: 8 }}>
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                      <button type="button" onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)} style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: isOpen ? '#f5f3ff' : '#fff', border: 'none', fontWeight: 800, fontSize: 13, color: '#130D2E', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}>
                        <span>{item.q}</span><span>{isOpen ? '−' : '+'}</span>
                      </button>
                      {isOpen && <div style={{ padding: '0 12px 12px', fontSize: 12.5, color: '#334155', background: '#f5f3ff' }}>{item.a}</div>}
                    </div>
                  );
                })}
              </div>
            )}

            {modal === 'contact' && (
              <div style={{ display: 'grid', gap: 10, fontSize: 13 }}>
                <div style={{ padding: 12, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <strong>EQUIPMALL™ — HorizonXpert</strong> · Adidogomé Wessomé, Lomé, Togo · RCCM : TG-LFW-01-2025-A10-00914 · NIF : 1002020014
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 8 }}>
                  <a href="https://wa.me/22892366789" target="_blank" rel="noreferrer" style={{ padding: 10, borderRadius: 10, background: '#16a34a', color: '#fff', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }}>💬 Commercial (+228 92 36 67 89)</a>
                  <a href="https://wa.me/22898675920" target="_blank" rel="noreferrer" style={{ padding: 10, borderRadius: 10, background: '#5B21B6', color: '#fff', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }}>🔧 Pôle SAV (+228 98 67 59 20)</a>
                  <a href="https://wa.me/22370077581" target="_blank" rel="noreferrer" style={{ padding: 10, borderRadius: 10, background: '#EA580C', color: '#fff', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }}>🇲🇱 Relais Mali (+223 70 07 75 81)</a>
                  <a href="mailto:horizonxpert1@gmail.com" style={{ padding: 10, borderRadius: 10, background: '#130D2E', color: '#fff', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }}>✉️ horizonxpert1@gmail.com</a>
                </div>
              </div>
            )}

            {activePolicy && (
              <div style={{ display: 'grid', gap: 10, fontSize: 13, color: '#334155', lineHeight: 1.6 }}>
                {activePolicy.body.map((p, i) => <p key={i} style={{ margin: 0 }}>{p}</p>)}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
