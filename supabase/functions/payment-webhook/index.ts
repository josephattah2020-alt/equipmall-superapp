// Supabase Edge Function: payment-webhook (FedaPay / CinetPay / Stripe)
// Deploy: supabase functions deploy payment-webhook
// Secrets: supabase secrets set PSP_WEBHOOK_SECRET=xxx SUPABASE_SERVICE_ROLE_KEY=xxx
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const secret = Deno.env.get("PSP_WEBHOOK_SECRET");
  const sig = req.headers.get("x-webhook-signature") || "";
  if (!secret || sig !== secret) {
    return new Response(JSON.stringify({ error: "Invalid or missing webhook signature" }), { status: 401 });
  }
  const payload = await req.json();
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await supabase.from("payment_transactions").upsert({
    external_ref: String(payload.reference || payload.id),
    provider: String(payload.provider || "psp"),
    amount_xof: Number(payload.amount || 0),
    status: payload.status === "approved" ? "confirmed" : "failed",
    raw_payload: payload,
  }, { onConflict: "external_ref" });
  return new Response(JSON.stringify({ ok: !error, error }), { headers: { "content-type": "application/json" } });
});
