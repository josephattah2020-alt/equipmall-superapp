// EQUIPMALL V15.7 — Edge Function serveur sécurisée pour synchronisation WooCommerce / WordPress
// Secrets requis côté Supabase :
//   supabase secrets set WOOCOMMERCE_SITE_URL="https://votre-boutique.com"
//   supabase secrets set WOOCOMMERCE_CONSUMER_KEY="ck_..."
//   supabase secrets set WOOCOMMERCE_CONSUMER_SECRET="cs_..."

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const siteUrl = (Deno.env.get('WOOCOMMERCE_SITE_URL') || body.site_url || '').replace(/\/+$/, '');
    const ck = Deno.env.get('WOOCOMMERCE_CONSUMER_KEY') || '';
    const cs = Deno.env.get('WOOCOMMERCE_CONSUMER_SECRET') || '';

    if (body.ping || body.dry_run) {
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'woocommerce-sync',
          configured: Boolean(siteUrl && ck && cs),
          note: siteUrl && ck && cs
            ? 'Prêt à synchroniser /wp-json/wc/v3/products'
            : 'Edge Function opérationnelle — posez WOOCOMMERCE_SITE_URL, WOOCOMMERCE_CONSUMER_KEY et WOOCOMMERCE_CONSUMER_SECRET via supabase secrets set.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!siteUrl || !ck || !cs) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Secrets WooCommerce non configurés côté serveur Supabase.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const perPage = Math.min(Number(body.per_page || 20), 100);
    const auth = btoa(`${ck}:${cs}`);
    const wcRes = await fetch(`${siteUrl}/wp-json/wc/v3/products?per_page=${perPage}&status=publish`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!wcRes.ok) {
      return new Response(
        JSON.stringify({ ok: false, status: wcRes.status, error: 'Erreur API WooCommerce' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const items = await wcRes.json();
    const mapped = (Array.isArray(items) ? items : []).map((it: Record<string, unknown>) => ({
      external_id: String(it.id || ''),
      title: String(it.name || ''),
      price: Number(it.price || 0) || null,
      stock_status: String(it.stock_status || 'outofstock'),
      provenance_type: body.provenance_type === 'direct_owned' ? 'direct_owned' : 'third_party',
    }));

    return new Response(
      JSON.stringify({ ok: true, count: mapped.length, items: mapped }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ ok: false, error: e instanceof Error ? e.message : 'Erreur interne' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
