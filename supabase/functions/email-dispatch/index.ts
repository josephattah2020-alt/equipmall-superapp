// Supabase Edge Function: email-dispatch (Resend API)
// Secrets: RESEND_API_KEY, FROM_EMAIL
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("FROM_EMAIL") || "EQUIPMALL <no-reply@equipmall.tg>";
  if (!apiKey) {
    return new Response(JSON.stringify({ configured: false, error: "Set RESEND_API_KEY" }), { status: 503 });
  }
  const { to, subject, html } = await req.json();
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: fromEmail, to, subject, html }),
  });
  return new Response(await resp.text(), { status: resp.status, headers: { "content-type": "application/json" } });
});
