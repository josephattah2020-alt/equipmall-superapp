// EQUIPMALL V11.0 — Supabase Edge Function : Déblocage Séquestre par Code MTCN + POD
// Déploiement : supabase functions deploy escrow-release-mtcn

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const { goal_id, mtcn_code, driver_name, gps_coords } = await req.json();
    if (!goal_id || !mtcn_code) {
      return new Response(JSON.stringify({ error: "goal_id et mtcn_code requis" }), { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: goal, error } = await supabase
      .from("elivret_goals")
      .select("*")
      .eq("id", goal_id)
      .single();

    if (error || !goal) {
      return new Response(JSON.stringify({ error: "Objectif introuvable" }), { status: 404 });
    }
    if (goal.paid_xof < goal.total_target_xof) {
      return new Response(JSON.stringify({ error: "Paiement incomplet (< 100 %)" }), { status: 400 });
    }
    if (String(goal.mtcn_code).toUpperCase() !== String(mtcn_code).trim().toUpperCase()) {
      return new Response(JSON.stringify({ error: "Code MTCN invalide" }), { status: 403 });
    }

    await supabase
      .from("elivret_goals")
      .update({ status: "DELIVERED_RELEASED", delivered_at: new Date().toISOString() })
      .eq("id", goal_id);

    await supabase.from("escrow_ledger").insert({
      user_id: goal.user_id,
      goal_id: goal.id,
      tx_type: "ESCROW_RELEASE_PAYOUT",
      amount_xof: goal.paid_xof,
      psp_provider: "MTCN_POD",
      psp_reference: `REL-${goal.id}-${Date.now()}`,
      label: `Déblocage séquestre confirmé (Livreur ${driver_name || "EQUIPMALL"}, GPS ${gps_coords || "N/A"})`,
    });

    return new Response(JSON.stringify({ ok: true, released_xof: goal.paid_xof, goal_id }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
