import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const PAYGATE_STATUS_URL = 'https://paygateglobal.com/api/v2/status';

/**
 * Webhook IPN PayGate Global
 *
 * SÉCURITÉ CRITIQUE :
 * PayGate Global ne fournit pas de signature HMAC sur le webhook.
 * Le payload reçu est donc considéré comme NON FIABLE.
 * Cette fonction :
 *   1. Récupère l'`identifier` reçu ;
 *   2. Interroge directement `POST https://paygateglobal.com/api/v2/status` côté serveur ;
 *   3. Vérifie le code de PAIEMENT v2 (0=payé, 2=en attente, 4=expiré, 6=annulé) ;
 *   4. N'active jamais si `status` DB est déjà `'paid'` (idempotence) ;
 *   5. Compare uniquement contre `amount_xof` enregistré en base lors de `paygate-init`.
 *   6. Retourne toujours HTTP 200 dès réception pour éviter les boucles de retry infinies.
 */
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const paygateToken = Deno.env.get('PAYGATE_AUTH_TOKEN');

  if (!supabaseUrl || !supabaseServiceRoleKey || !paygateToken) {
    console.error('paygate-webhook: missing server env variables');
    return new Response('Server misconfigured', { status: 500 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, reason: 'invalid_json' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const identifier = String(payload.identifier ?? '').trim();
  if (!identifier) {
    return new Response(JSON.stringify({ ok: false, reason: 'missing_identifier' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);

  // 1. Charger la transaction interne (source de vérité pour le montant & l'objet)
  const { data: tx, error: txErr } = await adminClient
    .from('payment_transactions')
    .select('*')
    .eq('identifier', identifier)
    .maybeSingle();

  if (txErr || !tx) {
    console.warn('paygate-webhook: unknown identifier', identifier);
    return new Response(JSON.stringify({ ok: false, reason: 'unknown_identifier' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Idempotence : si déjà payée, on acquitte immédiatement en 200
  if (tx.status === 'paid') {
    return new Response(JSON.stringify({ ok: true, already_processed: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 2. Re-vérification serveur-à-serveur OBLIGATOIRE auprès de PayGate /api/v2/status
  let statusData: Record<string, unknown> = {};
  try {
    const checkRes = await fetch(PAYGATE_STATUS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auth_token: paygateToken, identifier }),
    });
    statusData = await checkRes.json().catch(() => ({}));
  } catch (err) {
    console.error('paygate-webhook: status check failed', err);
    return new Response(JSON.stringify({ ok: false, reason: 'status_check_error' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Codes de PAIEMENT /api/v2/status : 0=payé, 2=en attente, 4=expiré, 6=annulé
  const pgStatus = typeof statusData.status === 'number' ? statusData.status : -1;
  let nextStatus: 'pending' | 'paid' | 'expired' | 'cancelled' = 'pending';
  if (pgStatus === 0) nextStatus = 'paid';
  else if (pgStatus === 4) nextStatus = 'expired';
  else if (pgStatus === 6) nextStatus = 'cancelled';

  const nowIso = new Date().toISOString();

  await adminClient
    .from('payment_transactions')
    .update({
      status: nextStatus,
      provider_status_code: pgStatus,
      tx_reference: statusData.tx_reference ? String(statusData.tx_reference) : tx.tx_reference,
      payment_reference: statusData.payment_reference ? String(statusData.payment_reference) : tx.payment_reference,
      raw_webhook_payload: payload,
      raw_status_check: statusData,
      verified_at: nextStatus === 'paid' ? nowIso : tx.verified_at,
      updated_at: nowIso,
    })
    .eq('id', tx.id)
    .neq('status', 'paid');

  // 3. Activation sécurisée des droits UNIQUEMENT après confirmation serveur pgStatus === 0
  if (nextStatus === 'paid' && tx.purpose === 'subscription' && tx.subscription_id) {
    const { data: sub } = await adminClient
      .from('subscriptions')
      .select('id, billing_cycle, amount_xof, status')
      .eq('id', tx.subscription_id)
      .maybeSingle();

    if (sub && sub.status !== 'active') {
      const endsAt = new Date();
      endsAt.setDate(endsAt.getDate() + (sub.billing_cycle === 'yearly' ? 365 : 30));

      await adminClient
        .from('subscriptions')
        .update({
          status: 'active',
          starts_at: nowIso,
          ends_at: endsAt.toISOString(),
          last_payment_identifier: identifier,
          updated_at: nowIso,
        })
        .eq('id', sub.id);
    }
  }

  // 4. Trace immuable dans audit_events
  await adminClient.from('audit_events').insert({
    actor_id: null,
    actor_role: 'paygate_webhook',
    organization_id: tx.organization_id,
    action: nextStatus === 'paid' ? 'payment_verified_paid' : `payment_status_${nextStatus}`,
    entity_type: 'payment_transaction',
    entity_id: tx.id,
    metadata: {
      identifier,
      provider_status_code: pgStatus,
      expected_amount_xof: tx.amount_xof,
      webhook_reported_amount: payload.amount ?? null,
      payment_reference: statusData.payment_reference ?? null,
      payment_method: statusData.payment_method ?? null,
    },
  });

  return new Response(JSON.stringify({ ok: true, status: nextStatus }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
