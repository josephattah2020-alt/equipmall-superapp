// Supabase Edge Function: whatsapp-dispatch (Meta WhatsApp Cloud API)
// Secrets: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const token = Deno.env.get("WHATSAPP_TOKEN");
  const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
  if (!token || !phoneId) {
    return new Response(JSON.stringify({ configured: false, error: "Set WHATSAPP_TOKEN & WHATSAPP_PHONE_NUMBER_ID" }), { status: 503 });
  }
  const { to, message } = await req.json();
  const resp = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: message } }),
  });
  return new Response(await resp.text(), { status: resp.status, headers: { "content-type": "application/json" } });
});
