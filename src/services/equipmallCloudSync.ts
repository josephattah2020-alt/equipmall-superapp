/**
 * EQUIPMALL V11.0 — Couche Cloud Hybride Supabase Auth (Email / Téléphone OTP) + Sync PostgreSQL
 * Utilise l'API REST native de Supabase (/auth/v1 et /rest/v1) sans dépendance npm additionnelle.
 * Fonctionne 100 % en local (fallback localStorage) et synchronise automatiquement vers EQUIPMALL-CORE
 * dès que VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY sont définis.
 */

export const AUTH_USER_KEY = 'eqm_v11_auth_user';
export const AUTH_EVENT = 'eqm-auth-user-updated';

export interface EquipmallUserProfile {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  role: 'client' | 'seller' | 'driver' | 'admin';
  kybStatus: 'pending' | 'verified' | 'unverified';
  nif?: string;
  rccm?: string;
  accessToken?: string;
  cloudSynced: boolean;
  createdAt: string;
}

export function getSupabaseEnv(): { url: string; anonKey: string; configured: boolean } {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return { url, anonKey, configured: Boolean(url && anonKey) };
}

export function loadAuthUser(): EquipmallUserProfile | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export function saveAuthUser(user: EquipmallUserProfile | null): void {
  try {
    if (!user) localStorage.removeItem(AUTH_USER_KEY);
    else localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: user }));
  } catch {}
}

export async function registerOrSignInUser(payload: {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  role: 'client' | 'seller' | 'driver';
  password?: string;
  nif?: string;
}): Promise<{ user: EquipmallUserProfile; mode: 'cloud' | 'local'; note: string }> {
  const env = getSupabaseEnv();
  let accessToken = '';
  let cloudSynced = false;
  let userId = `USR-${Date.now().toString(36).toUpperCase()}`;
  let note = 'Compte enregistré localement (prêt pour synchronisation Cloud Supabase).';

  if (env.configured && payload.email && payload.password && payload.password.length >= 6) {
    try {
      const signUpRes = await fetch(`${env.url}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: env.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: payload.email.trim(),
          password: payload.password,
          data: {
            full_name: payload.fullName,
            company_name: payload.companyName,
            phone: payload.phone,
            country: payload.country,
            role: payload.role,
          },
        }),
      });
      if (signUpRes.ok) {
        const data = await signUpRes.json();
        if (data?.user?.id) userId = data.user.id;
        if (data?.access_token) accessToken = data.access_token;
        cloudSynced = true;
        note = 'Compte authentifié et synchronisé sur Supabase Cloud (EQUIPMALL-CORE).';
      }
    } catch {
      note = 'Mode hors-ligne actif : compte sauvegardé localement.';
    }
  }

  const profile: EquipmallUserProfile = {
    id: userId,
    fullName: payload.fullName.trim(),
    companyName: payload.companyName.trim() || payload.fullName.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    country: payload.country || 'TG',
    city: payload.city.trim() || 'Lomé',
    role: payload.role || 'seller',
    kybStatus: payload.nif ? 'verified' : 'pending',
    nif: payload.nif?.trim() || '',
    accessToken,
    cloudSynced,
    createdAt: new Date().toISOString(),
  };

  saveAuthUser(profile);

  // Sync profil dans table Supabase `profiles` si disponible
  if (env.configured && accessToken) {
    try {
      await fetch(`${env.url}/rest/v1/profiles`, {
        method: 'POST',
        headers: {
          apikey: env.anonKey,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: profile.id,
          full_name: profile.fullName,
          company_name: profile.companyName,
          email: profile.email,
          phone: profile.phone,
          country: profile.country,
          city: profile.city,
          role: profile.role,
          kyb_status: profile.kybStatus,
          nif: profile.nif,
        }),
      });
    } catch {}
  }

  return { user: profile, mode: cloudSynced ? 'cloud' : 'local', note };
}

export async function pushTableRowToCloud(table: string, row: Record<string, any>): Promise<boolean> {
  const env = getSupabaseEnv();
  if (!env.configured) return false;
  const user = loadAuthUser();
  try {
    const res = await fetch(`${env.url}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: env.anonKey,
        ...(user?.accessToken
          ? { Authorization: `Bearer ${user.accessToken}` }
          : env.anonKey.startsWith("eyJ")
            ? { Authorization: `Bearer ${env.anonKey}` }
            : {}),
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(row),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function signOutUser(): void {
  saveAuthUser(null);
}


/* ============================================================================
 * V12.10 — Connexion Email/Mot de passe + OAuth (Google, Apple, Facebook) Supabase
 * ============================================================================ */

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: EquipmallUserProfile; accessToken?: string; error?: string }> {
  const env = getSupabaseEnv();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail.includes('@') || !password || password.length < 6) {
    return { ok: false, error: 'Adresse email valide et mot de passe (6+ caractères) requis.' };
  }
  if (!env.configured) {
    return { ok: false, error: 'Connexion Cloud Supabase non configurée sur cet environnement.' };
  }
  try {
    const res = await fetch(`${env.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: env.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.access_token) {
      return {
        ok: false,
        error: data?.error_description || data?.msg || 'Identifiants email ou mot de passe invalides.',
      };
    }
    const meta = data?.user?.user_metadata || {};
    const existing = loadAuthUser();
    const profile: EquipmallUserProfile = {
      id: data?.user?.id || existing?.id || `USR-${Date.now().toString(36).toUpperCase()}`,
      fullName: String(meta.full_name || existing?.fullName || cleanEmail.split('@')[0]),
      companyName: String(meta.company_name || existing?.companyName || ''),
      email: cleanEmail,
      phone: String(meta.phone || existing?.phone || ''),
      country: String(meta.country || existing?.country || 'TG'),
      city: String(meta.city || existing?.city || ''),
      role: (meta.role || existing?.role || 'client') as EquipmallUserProfile['role'],
      kybStatus: existing?.kybStatus || 'pending',
      nif: existing?.nif || '',
      accessToken: data.access_token,
      cloudSynced: true,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    saveAuthUser(profile);
    return { ok: true, user: profile, accessToken: data.access_token };
  } catch {
    return { ok: false, error: 'Erreur réseau lors de la connexion. Vérifiez votre connexion internet.' };
  }
}

export function startOAuthLogin(
  provider: 'google' | 'facebook' | 'apple',
  desiredRole: string = 'client'
): { started: boolean; message: string } {
  const env = getSupabaseEnv();
  try {
    sessionStorage.setItem('eqm_v1210_pending_role', desiredRole);
  } catch {}
  if (!env.configured) {
    return {
      started: false,
      message: `Connexion ${provider.toUpperCase()} prête : configurez VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY et activez le fournisseur ${provider} dans Supabase Auth.`,
    };
  }
  const redirectTo = `${window.location.origin}/?tab=account&oauth=${provider}`;
  const authUrl = `${env.url}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.location.href = authUrl;
  return { started: true, message: `Redirection vers ${provider}...` };
}

export async function consumeOAuthCallbackIfPresent(): Promise<EquipmallUserProfile | null> {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  if (!hash.includes('access_token=')) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const accessToken = params.get('access_token');
  if (!accessToken) return null;
  const env = getSupabaseEnv();
  if (!env.configured) return null;
  try {
    const res = await fetch(`${env.url}/auth/v1/user`, {
      headers: {
        apikey: env.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    const u = await res.json();
    const meta = u?.user_metadata || {};
    let pendingRole = 'client';
    try { pendingRole = sessionStorage.getItem('eqm_v1210_pending_role') || 'client'; } catch {}
    const mappedRole = (['client', 'seller', 'driver', 'admin'].includes(pendingRole) ? pendingRole : 'client') as EquipmallUserProfile['role'];
    const profile: EquipmallUserProfile = {
      id: u.id || `OAUTH-${Date.now().toString(36).toUpperCase()}`,
      fullName: String(meta.full_name || meta.name || u.email?.split('@')[0] || 'Utilisateur EQUIPMALL'),
      companyName: String(meta.company_name || ''),
      email: String(u.email || ''),
      phone: String(u.phone || meta.phone || ''),
      country: String(meta.country || 'TG'),
      city: String(meta.city || ''),
      role: mappedRole,
      kybStatus: 'pending',
      accessToken,
      cloudSynced: true,
      createdAt: new Date().toISOString(),
    };
    saveAuthUser(profile);
    // Nettoyer le token de l'URL
    window.history.replaceState({}, document.title, window.location.pathname + '?tab=account');
    return profile;
  } catch {
    return null;
  }
}
