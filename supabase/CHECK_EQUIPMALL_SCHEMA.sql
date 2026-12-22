-- Vérification rapide post-migration EQUIPMALL (P0 + P1 + P2/P3)
select
  t.table_name,
  coalesce(c.relrowsecurity, false) as rls_enabled
from information_schema.tables t
left join pg_class c
  on c.relname = t.table_name
 and c.relnamespace = 'public'::regnamespace
where t.table_schema = 'public'
  and t.table_name in (
    'platform_admins',
    'organizations',
    'organization_memberships',
    'audit_events',
    'subscriptions',
    'payment_transactions',
    'crm_leads',
    'rfq_requests',
    'quotes',
    'b2b_messages',
    'delivery_pods',
    'equipment_passports',
    'marketplace_verticals',
    'marketplace_presets',
    'catalog_search_items',
    'growth_events',
    'affiliate_commissions'
  )
order by t.table_name;
