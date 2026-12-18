/**
 * EQUIPMALL V11.0 — Moteur de Notifications Automatiques WhatsApp Business / SMS
 * Journalise chaque notification (reçu e-Livret, rappel tontine, code MTCN, alerte RFQ, abonnement),
 * appelle l'Edge Function Supabase en production et génère un lien WhatsApp direct 1-clic en local.
 */

import { loadPlatformConfig } from './platformConfigEngine';

export const NOTIF_LOG_KEY = 'eqm_v11_notifications_log';

export interface NotificationEntry {
  id: string;
  channel: 'whatsapp' | 'sms' | 'email';
  category: 'elivret_receipt' | 'tontine_reminder' | 'mtcn_code' | 'rfq_alert' | 'subscription' | 'pod_delivery';
  recipientPhone: string;
  recipientName: string;
  message: string;
  status: 'SENT_CLOUD' | 'READY_WHATSAPP' | 'QUEUED';
  whatsappLink: string;
  createdAt: string;
}

export function loadNotificationsLog(): NotificationEntry[] {
  try {
    const raw = localStorage.getItem(NOTIF_LOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = String(phone || '').replace(/\D/g, '') || '22892366789';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export async function dispatchNotification(params: {
  category: NotificationEntry['category'];
  recipientPhone: string;
  recipientName: string;
  message: string;
  channel?: 'whatsapp' | 'sms' | 'email';
}): Promise<NotificationEntry> {
  const cfg = loadPlatformConfig();
  const channel = params.channel || 'whatsapp';
  const waLink = buildWhatsAppUrl(params.recipientPhone || cfg.seoSocial.whatsappOfficial, params.message);

  let status: NotificationEntry['status'] = 'READY_WHATSAPP';

  // Tentative d'appel Edge Function Supabase si configuré en environnement
  try {
    const sbUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const sbKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    if (sbUrl && sbKey && cfg.cloud.whatsappApiEnabled) {
      const res = await fetch(`${sbUrl}/functions/v1/whatsapp-notify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sbKey}`,
        },
        body: JSON.stringify({
          channel,
          category: params.category,
          to: params.recipientPhone,
          name: params.recipientName,
          message: params.message,
        }),
      });
      if (res.ok) status = 'SENT_CLOUD';
    }
  } catch {
    // Fallback local silencieux
  }

  const entry: NotificationEntry = {
    id: `NTF-${Date.now().toString(36).toUpperCase()}`,
    channel,
    category: params.category,
    recipientPhone: params.recipientPhone || cfg.seoSocial.whatsappOfficial,
    recipientName: params.recipientName || 'Client EQUIPMALL',
    message: params.message,
    status,
    whatsappLink: waLink,
    createdAt: new Date().toISOString(),
  };

  try {
    const list = loadNotificationsLog();
    localStorage.setItem(NOTIF_LOG_KEY, JSON.stringify([entry, ...list].slice(0, 120)));
  } catch {}

  return entry;
}

export function clearNotificationsLog(): void {
  try {
    localStorage.setItem(NOTIF_LOG_KEY, JSON.stringify([]));
  } catch {}
}
