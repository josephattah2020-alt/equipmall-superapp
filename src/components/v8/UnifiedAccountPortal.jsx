import React, { useEffect, useState } from 'react';
import {
  AUTH_EVENT,
  consumeOAuthCallbackIfPresent,
  getSupabaseEnv,
  loadAuthUser,
  registerOrSignInUser,
  saveAuthUser,
  signInWithEmailPassword,
  startOAuthLogin,
} from '../../services/equipmallCloudSync';
import { getPlanSpec, loadActiveSubscription } from '../../services/subscriptionBillingEngine.ts';

const ACTOR_PROFILES = [
  {
    id: 'buyer',
    role: 'client',
    label: 'Acheteur / Particulier',
    icon: '🛍️',
    desc: 'Commandes, e-Livret séquestre, devis & suivi',
    defaultView: 'plans',
    recommendedPlan: 'Particulier / Standard',
  },
  {
    id: 'seller',
    role: 'seller',
    label: 'Vendeur / Boutique / Usine',
    icon: '🏪',
    desc: 'Publier sur les 10 Marketplaces & gérer ses ventes',
    defaultView: 'seller',
    recommendedPlan: 'Pro / Business',
  },
  {
    id: 'provider',
    role: 'seller',
    label: 'Prestataire / Artisan Pro',
    icon: '🛠️',
    desc: 'Services techniques, SAV, installation & missions',
    defaultView: 'seller',
    recommendedPlan: 'Pro Services',
  },
  {
    id: 'driver',
    role: 'driver',
    label: 'Logistique / Livreur POD',
    icon: '🚚',
    desc: 'Courses, preuves de livraison POD & fret',
    defaultView: 'pod',
    recommendedPlan: 'Partenaire Logistique',
  },
  {
    id: 'enterprise',
    role: 'seller',
    label: 'Entreprise / Institution B2G',
    icon: '🏛️',
    desc: 'Appels d’offres, LOI, leasing & multi-comptes',
    defaultView: 'plans',
    recommendedPlan: 'Enterprise / B2G',
  },
  {
    id: 'admin',
    role: 'admin',
    label: 'Administrateur',
    icon: '🔐',
    desc: 'Tour de Contrôle sécurisée (Email + MDP + PIN + Captcha)',
    defaultView: 'admin',
    recommendedPlan: 'Direction EQUIPMALL',
  },
];

const GoogleSvg = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.28 14.29A7.18 7.18 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z" />
    <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z" />
  </svg>
);

const FacebookSvg = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
    <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07z" />
  </svg>
);

const AppleSvg = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="#0F172A" aria-hidden="true">
    <path d="M16.37 1.64c0 1.14-.42 2.21-1.15 3.01-.78.84-2.06 1.5-3.18 1.41-.14-1.09.38-2.25 1.13-3.03.78-.82 2.13-1.43 3.2-1.39zM20.6 17.24c-.47 1.07-.69 1.55-1.3 2.5-.85 1.31-2.05 2.94-3.54 2.95-1.32.02-1.66-.86-3.45-.85-1.79.01-2.17.87-3.49.85-1.49-.01-2.63-1.48-3.48-2.79-2.38-3.65-2.63-7.93-1.16-10.2 1.04-1.61 2.69-2.55 4.24-2.55 1.58 0 2.57.87 3.88.87 1.27 0 2.04-.87 3.86-.87 1.38 0 2.84.75 3.88 2.05-3.41 1.87-2.86 6.74.56 8.04z" />
  </svg>
);

function genCaptcha() {
  const a = 3 + Math.floor(Math.random() * 8);
  const b = 2 + Math.floor(Math.random() * 9);
  return { a, b, sum: a + b };
}

export default function UnifiedAccountPortal({
  defaultCountry = 'TG',
  onSelectSubView,
  onOpenAdmin,
  onOpenBilling,
  onNotify,
}) {
  const [user, setUser] = useState(() => loadAuthUser());
  const [mode, setMode] = useState('signup'); // signup | login
  const [actorId, setActorId] = useState('buyer');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState(defaultCountry || 'TG');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState(() => genCaptcha());
  const [captchaAns, setCaptchaAns] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const sbEnv = getSupabaseEnv();
  const activeSub = loadActiveSubscription();
  const activePlan = getPlanSpec(activeSub?.planId || 'free');
  const selectedActor = ACTOR_PROFILES.find((a) => a.id === actorId) || ACTOR_PROFILES[0];

  useEffect(() => {
    const sync = () => setUser(loadAuthUser());
    window.addEventListener(AUTH_EVENT, sync);
    consumeOAuthCallbackIfPresent().then((u) => {
      if (u) {
        setUser(u);
        onNotify?.(`Bienvenue ${u.fullName} — session connectée.`);
      }
    });
    return () => window.removeEventListener(AUTH_EVENT, sync);
  }, []);

  const handleActorPick = (a) => {
    setActorId(a.id);
    setErr('');
    setMsg('');
    if (a.id === 'admin') {
      onOpenAdmin?.();
    }
  };

  const handleOAuth = (provider) => {
    setErr('');
    setMsg('');
    const res = startOAuthLogin(provider, selectedActor.role);
    if (!res.started) {
      setMsg(res.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');

    if (Number(captchaAns.trim()) !== captcha.sum) {
      setErr('Vérification CAPTCHA incorrecte. Veuillez recalculer.');
      setCaptcha(genCaptcha());
      setCaptchaAns('');
      return;
    }

    if (mode === 'login') {
      setBusy(true);
      const res = await signInWithEmailPassword(email, password);
      setBusy(false);
      if (res.ok && res.user) {
        setUser(res.user);
        setMsg('Connexion réussie ! Redirection vers votre espace...');
        onNotify?.(`Connecté : ${res.user.fullName}`);
        const target = ACTOR_PROFILES.find((a) => a.role === res.user.role)?.defaultView || 'seller';
        if (target !== 'admin') onSelectSubView?.(target);
      } else {
        setErr(res.error || 'Connexion impossible.');
        setCaptcha(genCaptcha());
        setCaptchaAns('');
      }
      return;
    }

    if (!fullName.trim() || !email.trim().includes('@') || !phone.trim() || password.length < 6) {
      setErr('Nom complet, email valide, WhatsApp et mot de passe (6+ car.) sont requis.');
      return;
    }

    setBusy(true);
    try {
      const res = await registerOrSignInUser({
        fullName,
        companyName: companyName || fullName,
        email,
        phone,
        country,
        city,
        role: selectedActor.role === 'admin' ? 'client' : selectedActor.role,
        password,
      });
      setUser(res.user);
      setMsg(res.note);
      onNotify?.(`Compte ${selectedActor.label} créé avec succès.`);
      if (selectedActor.defaultView && selectedActor.defaultView !== 'admin') {
        onSelectSubView?.(selectedActor.defaultView);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    saveAuthUser(null);
    try {
      sessionStorage.removeItem('eqm_v9_admin_unlocked');
      sessionStorage.removeItem('eqm_adm_ok');
    } catch {}
    setUser(null);
    onNotify?.('Vous avez été déconnecté.');
  };

  const inp = {
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    fontSize: 13,
    background: '#fff',
    color: '#0f172a',
    width: '100%',
    boxSizing: 'border-box',
  };

  if (user) {
    const roleBadge =
      user.role === 'driver'
        ? '🚚 Logistique / POD'
        : user.role === 'seller'
        ? '🏪 Espace Pro / Vendeur'
        : user.role === 'admin'
        ? '🔐 Administrateur'
        : '🛍️ Acheteur / Client';

    return (
      <div
        style={{
          background: 'linear-gradient(135deg,#130d2e 0%,#312e81 60%,#4f46e5 100%)',
          color: '#fff',
          borderRadius: 18,
          padding: 16,
          display: 'grid',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fde68a', letterSpacing: 0.4 }}>
              {roleBadge} · FORFAIT {String(activePlan?.name || 'Gratuit').toUpperCase()}
            </div>
            <div style={{ fontSize: 17, fontWeight: 900, marginTop: 2 }}>
              {user.fullName} {user.companyName && user.companyName !== user.fullName ? `· ${user.companyName}` : ''}
            </div>
            <div style={{ fontSize: 12, color: '#cbd5e1' }}>
              {user.email} {user.phone ? `· ${user.phone}` : ''} · {user.country || defaultCountry}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onOpenBilling?.()}
              style={{ padding: '8px 12px', borderRadius: 10, border: 'none', background: '#f97316', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
            >
              💳 Gérer mon abonnement
            </button>
            <button
              type="button"
              onClick={() => onOpenAdmin?.()}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(15,23,42,0.45)', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              🔐 Accès Admin
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(248,113,113,0.5)', background: 'rgba(127,29,29,0.45)', color: '#fecaca', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18, padding: 16, display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#4f46e5', letterSpacing: 0.5 }}>
            PORTAIL COMPTE UNIQUE · TOUS ACTEURS & ADMINISTRATEURS
          </div>
          <h2 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 900, color: '#0f172a' }}>
            {mode === 'signup' ? 'Créer votre espace personnel EQUIPMALL' : 'Connexion à votre espace EQUIPMALL'}
          </h2>
        </div>
        <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: 10, padding: 3, gap: 4 }}>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErr(''); setMsg(''); }}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: 'none',
              background: mode === 'signup' ? '#4f46e5' : 'transparent',
              color: mode === 'signup' ? '#fff' : '#334155',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            S’inscrire
          </button>
          <button
            type="button"
            onClick={() => { setMode('login'); setErr(''); setMsg(''); }}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: 'none',
              background: mode === 'login' ? '#4f46e5' : 'transparent',
              color: mode === 'login' ? '#fff' : '#334155',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Se connecter
          </button>
        </div>
      </div>

      {/* Choix du type d'acteur / profil */}
      <div>
        <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 8 }}>
          1. Choisissez votre profil (accès direct à l’espace & abonnement adapté) :
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          {ACTOR_PROFILES.map((a) => {
            const active = actorId === a.id;
            const isAdmin = a.id === 'admin';
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => handleActorPick(a)}
                style={{
                  textAlign: 'left',
                  padding: '10px 11px',
                  borderRadius: 12,
                  border: active ? '2px solid #4f46e5' : isAdmin ? '1px solid #334155' : '1px solid #e2e8f0',
                  background: isAdmin ? '#0f172a' : active ? '#eef2ff' : '#f8fafc',
                  color: isAdmin ? '#fff' : '#0f172a',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: 3,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800 }}>
                  {a.icon} {a.label}
                </div>
                <div style={{ fontSize: 10.5, color: isAdmin ? '#cbd5e1' : '#64748b', lineHeight: 1.3 }}>
                  {a.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Boutons rapides OAuth (Google, Facebook, Apple) */}
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569' }}>
          2. Connexion / Inscription rapide :
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 }}>
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#0f172a',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <GoogleSvg /> Continuer avec Google
          </button>
          <button
            type="button"
            onClick={() => handleOAuth('facebook')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#0f172a',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <FacebookSvg /> Facebook
          </button>
          <button
            type="button"
            onClick={() => handleOAuth('apple')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#0f172a',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <AppleSvg /> Apple
          </button>
        </div>
      </div>

      {/* Formulaire Email & Mot de passe + CAPTCHA */}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10 }}>
        <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569' }}>
          Ou avec votre adresse email ({selectedActor.label} · Forfait conseillé : {selectedActor.recommendedPlan}) :
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8 }}>
          {mode === 'signup' && (
            <>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom & Prénom *" style={inp} required />
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Entreprise / Boutique (optionnel)" style={inp} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp (+228...) *" style={inp} required />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ville" style={inp} />
            </>
          )}
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Adresse email *" style={inp} required />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Mot de passe (6+ car.) *" style={inp} required />
        </div>

        {/* CAPTCHA anti-bot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', background: '#f8fafc', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#334155' }}>🛡️ Sécurité CAPTCHA :</span>
          <span style={{ background: '#eef2ff', color: '#312e81', padding: '5px 10px', borderRadius: 8, fontWeight: 900, fontSize: 13 }}>
            {captcha.a} + {captcha.b} = ?
          </span>
          <input
            type="number"
            inputMode="numeric"
            value={captchaAns}
            onChange={(e) => setCaptchaAns(e.target.value)}
            placeholder="Résultat"
            style={{ width: 92, padding: '6px 9px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, fontWeight: 800 }}
            required
          />
          <button
            type="button"
            onClick={() => { setCaptcha(genCaptcha()); setCaptchaAns(''); }}
            title="Nouveau captcha"
            style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 800 }}
          >
            ↻
          </button>
        </div>

        {err && <div style={{ color: '#b91c1c', background: '#fef2f2', border: '1px solid #fecaca', padding: '8px 10px', borderRadius: 10, fontSize: 12, fontWeight: 700 }}>{err}</div>}
        {msg && <div style={{ color: '#1e3a8a', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '8px 10px', borderRadius: 10, fontSize: 12, fontWeight: 700 }}>{msg}</div>}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="submit"
            disabled={busy}
            style={{
              flex: 1,
              minWidth: 200,
              padding: '11px 16px',
              borderRadius: 11,
              border: 'none',
              background: 'linear-gradient(135deg,#ea580c,#f97316)',
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 900,
              cursor: 'pointer',
            }}
          >
            {busy ? 'Traitement...' : mode === 'signup' ? `🚀 Créer mon compte ${selectedActor.label}` : '🔐 Se connecter à mon espace'}
          </button>
          <button
            type="button"
            onClick={() => onOpenBilling?.()}
            style={{
              padding: '11px 14px',
              borderRadius: 11,
              border: '1px solid #c7d2fe',
              background: '#eef2ff',
              color: '#3730a3',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            💳 Voir les abonnements
          </button>
        </div>

        <div style={{ fontSize: 11, color: '#64748b' }}>
          {sbEnv.configured ? '☁️ Authentification Cloud EQUIPMALL-CORE active' : '🔒 Session chiffrée locale active (synchronisation Supabase prête)'}
        </div>
      </form>
    </div>
  );
}
