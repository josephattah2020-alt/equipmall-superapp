import * as sbM from '../utils/supabaseClient.js';
import type { ConnectMessage, EntityTranslation, RealtimeStatus } from '../types/equipmall.ts';

// Résolution sûre du client Supabase existant sans dupliquer l'instance GoTrue
const sb: any = Object.values(sbM).find((v: any) => v && typeof v.from === 'function') || null;

export function getSupabaseClient(): any {
  return sb;
}

export function subscribeConnectMessages(
  onInsert: (msg: ConnectMessage) => void,
  onStatus?: (status: RealtimeStatus) => void
): () => void {
  if (!sb || typeof sb.channel !== 'function') {
    onStatus?.('OFFLINE');
    return () => {};
  }

  onStatus?.('CONNECTING');
  const channel = sb
    .channel('eqm-connect-realtime')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'eqm_connect_messages' },
      (payload: { new?: ConnectMessage }) => {
        if (payload?.new) onInsert(payload.new);
      }
    )
    .subscribe((status: string) => {
      if (status === 'SUBSCRIBED') onStatus?.('SUBSCRIBED');
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatus?.('ERROR');
      else onStatus?.('OFFLINE');
    });

  return () => {
    try {
      sb.removeChannel?.(channel);
    } catch {}
  };
}

export async function sendConnectReply(payload: {
  sender: string;
  recipient: string;
  subject: string;
  body: string;
}): Promise<{ ok: boolean; record: ConnectMessage; persisted: boolean }> {
  const localRecord: ConnectMessage = {
    id: `msg-${Date.now()}`,
    sender: payload.sender,
    recipient: payload.recipient,
    subject: payload.subject,
    body: payload.body,
    status: 'Envoyé',
    created_at: new Date().toISOString(),
  };

  if (!sb) return { ok: true, record: localRecord, persisted: false };

  try {
    const { data, error } = await sb
      .from('eqm_connect_messages')
      .insert({
        sender: payload.sender,
        recipient: payload.recipient,
        subject: payload.subject,
        body: payload.body,
        status: 'Envoyé',
      })
      .select()
      .single();

    if (!error && data) {
      return { ok: true, record: data as ConnectMessage, persisted: true };
    }
  } catch {}

  return { ok: true, record: localRecord, persisted: false };
}

export function subscribeEntityTranslations(
  onChange: (row: EntityTranslation) => void
): () => void {
  if (!sb || typeof sb.channel !== 'function') return () => {};

  const channel = sb
    .channel('eqm-eule-translations-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'entity_translations' },
      (payload: { new?: EntityTranslation }) => {
        if (payload?.new) onChange(payload.new);
      }
    )
    .subscribe();

  return () => {
    try {
      sb.removeChannel?.(channel);
    } catch {}
  };
}
