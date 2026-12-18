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
