// EQUIPMALL V11.0 — Supabase Edge Function : Webhook PSP UEMOA / Afrique
// Supporte PayGate Global (TMoney/Flooz), FedaPay, CinetPay et Flutterwave.
// Déploiement : supabase functions deploy psp-webhook

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const payload = await req.json();
    const provider = req.headers.get("x-equipmall-psp") || payload.provider || "paygate_global";
    const reference = String(payload.tx_reference || payload.transaction_id || payload.id || "");
    const amountXof = Number(payload.amount || payload.amount_xof || 0);
    const userId = String(payload.metadata?.user_id || payload.user_id || "");
    const goalId = payload.metadata?.goal_id || payload.goal_id || null;
    const status = String(payload.status || "SUCCESS").toUpperCase();

    if (!reference || amountXof <= 0 || !userId) {
      return new Response(JSON.stringify({ error: "Invalid webhook payload" }), { status: 400 });
    }

    if (!["SUCCESS", "APPROVED", "COMPLETED", "0", "PAYÉE"].includes(status)) {
      return new Response(JSON.stringify({ ignored: true, status }), { status: 200 });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // 1. Écriture comptable immuable (idempotente via psp_reference unique)
    const { error: ledgerErr } = await supabase.from("escrow_ledger").insert({
      user_id: userId,
      goal_id: goalId,
      tx_type: goalId ? "ELIVRET_CONTRIBUTION" : "WALLET_TOPUP",
      amount_xof: amountXof,
      psp_provider: provider,
      psp_reference: reference,
      label: `Encaissement confirmé via ${provider} (${reference})`,
    });

    if (ledgerErr) {
      return new Response(JSON.stringify({ duplicate_or_error: ledgerErr.message }), { status: 200 });
    }

    // 2. Mise à jour du solde Wallet séquestré
    const { data: wallet } = await supabase
      .from("escrow_wallets")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    const nextAvailable = (wallet?.available_xof || 0) + (goalId ? 0 : amountXof);
    const nextEscrowed = (wallet?.escrowed_xof || 0) + (goalId ? amountXof : 0);

    await supabase.from("escrow_wallets").upsert({
      user_id: userId,
      available_xof: nextAvailable,
      escrowed_xof: nextEscrowed,
      updated_at: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ ok: true, reference, amountXof, provider }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
