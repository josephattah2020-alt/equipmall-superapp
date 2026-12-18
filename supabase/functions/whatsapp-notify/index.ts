// EQUIPMALL V11.0 — Supabase Edge Function : Notifications WhatsApp Business Cloud API
// Déploiement : supabase functions deploy whatsapp-notify
// Secrets requis : WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const { to, message, category } = await req.json();
    const token = Deno.env.get("WHATSAPP_TOKEN") || "";
    const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID") || "";

    if (!token || !phoneId) {
      return new Response(JSON.stringify({ ok: false, note: "WHATSAPP_TOKEN ou WHATSAPP_PHONE_NUMBER_ID non configuré" }), {
        headers: { "Content-Type": "application/json" },
        status: 200,
      });
    }

    const cleanPhone = String(to || "").replace(/\D/g, "");
    const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "text",
        text: { body: String(message || "") },
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify({ ok: res.ok, category, provider_response: data }), {
      headers: { "Content-Type": "application/json" },
      status: res.ok ? 200 : 502,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
