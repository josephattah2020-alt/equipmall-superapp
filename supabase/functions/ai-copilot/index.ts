// Supabase Edge Function: ai-copilot (Google Gemini API — server-side only)
// Secrets: GEMINI_API_KEY
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ configured: false, error: "Set GEMINI_API_KEY" }), { status: 503 });
  }
  const { prompt, model = "gemini-2.5-flash" } = await req.json();
  const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: String(prompt || "") }] }] }),
  });
  return new Response(await resp.text(), { status: resp.status, headers: { "content-type": "application/json" } });
});
