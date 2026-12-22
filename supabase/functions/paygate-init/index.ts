import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const PAYGATE_INIT_URL = 'https://paygateglobal.com/api/v1/pay';

interface InitRequestBody {
  phone_number: string;
  amount_xof: number;
  network: 'FLOOZ' | 'TMONEY';
  purpose: 'subscription' | 'order' | 'ad_campaign' | 'sourcing_deposit';
  organization_id?: string | null;
  subscription_id?: string | null;
  order_ref?: string | null;
  description?: string;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Méthode non autorisée' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const paygateToken = Deno.env.get('PAYGATE_AUTH_TOKEN');

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      return jsonResponse({ error: 'Configuration Supabase serveur manquante' }, 500);
    }
    if (!paygateToken) {
      return jsonResponse({ error: 'Secret PAYGATE_AUTH_TOKEN non configuré côté serveur' }, 503);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Authentification requise' }, 401);
    }

    // Vérifier l'utilisateur authentifié via le JWT reçu
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData?.user) {
      return jsonResponse({ error: 'Session invalide ou expirée' }, 401);
    }

    const body = (await req.json()) as InitRequestBody;
    const cleanPhone = String(body.phone_number ?? '').replace(/\D+/g, '');
    const amount = Math.round(Number(body.amount_xof));
    const network = body.network;

    if (!cleanPhone || cleanPhone.length < 8) {
      return jsonResponse({ error: 'Numéro de téléphone invalide' }, 400);
    }
    if (!Number.isFinite(amount) || amount < 100 || amount > 1_000_000) {
      return jsonResponse({ error: 'Montant invalide (100 à 1 000 000 FCFA)' }, 400);
    }
    if (network !== 'FLOOZ' && network !== 'TMONEY') {
      return jsonResponse({ error: "Réseau invalide : 'FLOOZ' ou 'TMONEY' requis" }, 400);
    }
    const allowedPurposes = new Set(['subscription', 'order', 'ad_campaign', 'sourcing_deposit']);
    if (!allowedPurposes.has(body.purpose)) {
      return jsonResponse({ error: 'Objet de paiement invalide' }, 400);
    }

    // Identifiant strictement unique (PayGate rejette les doublons avec status = 6)
    const identifier = `EQM-${crypto.randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;

    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);

    // 1. Enregistrer la transaction en statut 'pending' AVANT d'appeler PayGate
    const { data: insertedTx, error: insertError } = await adminClient
      .from('payment_transactions')
      .insert({
        identifier,
        provider: 'paygate_global',
        network,
        phone_number: cleanPhone,
        amount_xof: amount,
        purpose: body.purpose,
        organization_id: body.organization_id ?? null,
        subscription_id: body.subscription_id ?? null,
        order_ref: body.order_ref ?? null,
        user_id: userData.user.id,
        status: 'pending',
      })
      .select('id, identifier')
      .single();

    if (insertError || !insertedTx) {
      console.error('payment_transactions insert error:', insertError);
      return jsonResponse({ error: 'Impossible de créer la transaction en base' }, 500);
    }

    // 2. Appel serveur → PayGate Global /api/v1/pay
    const pgRes = await fetch(PAYGATE_INIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_token: paygateToken,
        phone_number: cleanPhone,
        amount,
        identifier,
        network,
        description: body.description ?? `EQUIPMALL ${body.purpose}`,
      }),
    });

    const pgData = await pgRes.json().catch(() => ({}));
    const regStatus = typeof pgData?.status === 'number' ? pgData.status : -1;

    // Codes D'ENREGISTREMENT /api/v1/pay : 0=enregistré, 2=token invalide, 4=params invalides, 6=doublon
    const isRegistered = pgRes.ok && regStatus === 0;

    await adminClient
      .from('payment_transactions')
      .update({
        tx_reference: pgData?.tx_reference ? String(pgData.tx_reference) : null,
        provider_status_code: regStatus,
        raw_init_response: pgData,
        status: isRegistered ? 'pending' : 'failed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', insertedTx.id);

    await adminClient.from('audit_events').insert({
      actor_id: userData.user.id,
      actor_role: 'user',
      organization_id: body.organization_id ?? null,
      action: isRegistered ? 'payment_initiated' : 'payment_init_failed',
      entity_type: 'payment_transaction',
      entity_id: insertedTx.id,
      metadata: { identifier, network, amount_xof: amount, purpose: body.purpose, provider_status_code: regStatus },
    });

    if (!isRegistered) {
      return jsonResponse(
        {
          error: 'PayGate n’a pas enregistré la transaction',
          provider_status_code: regStatus,
          identifier,
        },
        400,
      );
    }

    return jsonResponse({
      ok: true,
      identifier,
      tx_reference: pgData.tx_reference ?? null,
      status: 'pending',
      message: 'Demande de paiement envoyée. Validez le code USSD sur votre téléphone.',
    });
  } catch (err) {
    console.error('paygate-init error:', err);
    return jsonResponse({ error: 'Erreur interne lors de l’initialisation du paiement' }, 500);
  }
});
