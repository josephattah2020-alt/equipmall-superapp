# Déploiement EQUIPMALL P0 Serveur (Supabase RLS + PayGate Global)

## 1. Appliquer la migration SQL (Supabase Dashboard)
1. Ouvrir **Supabase → EQUIPMALL-CORE → SQL Editor**.
2. Coller et exécuter le contenu de :
   `supabase/migrations/20261222_equipmall_p0_server_foundation.sql`
3. Vérifier que les tables `organizations`, `organization_memberships`, `platform_admins`, `audit_events`, `subscriptions` et `payment_transactions` sont bien créées avec RLS activée.
4. S'ajouter comme administrateur plateforme (remplacer `<TON_USER_UUID>`) :
   ```sql
   insert into public.platform_admins (user_id, role)
   values ('<TON_USER_UUID>', 'super_admin')
   on conflict (user_id) do nothing;
   ```

## 2. Configurer le secret PayGate (zéro clé dans le frontend)
Une fois ton nouveau compte PayGate Global validé :
```bash
supabase secrets set PAYGATE_AUTH_TOKEN="TA_NOUVELLE_CLE_API_PAYGATE" --project-ref yutawfvcbolsgnhjimsr
```

## 3. Déployer les Edge Functions
```bash
cd ~/equipmall-v7
unzip -o ~/storage/downloads/EQUIPMALL_V12_17_P0_SERVER_PAYGATE.zip -d .

supabase functions deploy paygate-init --project-ref yutawfvcbolsgnhjimsr
supabase functions deploy paygate-webhook --no-verify-jwt --project-ref yutawfvcbolsgnhjimsr
```
> `--no-verify-jwt` est indispensable sur `paygate-webhook` car PayGate Global appelle l'URL sans JWT Supabase. La sécurité repose sur la re-vérification serveur-à-serveur auprès de `https://paygateglobal.com/api/v2/status`.

## 4. Renseigner l'URL de callback dans PayGate Global
Dans le tableau de bord marchand PayGate Global, coller :
`https://yutawfvcbolsgnhjimsr.supabase.co/functions/v1/paygate-webhook`

## 5. Règles de test en production (PayGate n'a pas de sandbox)
- Tester d'abord avec un petit montant réel (ex. `100` ou `500` FCFA) sur T-Money ou Flooz.
- Vérifier que `payment_transactions` passe de `pending` → `paid` et qu'une entrée `payment_verified_paid` apparaît dans `audit_events`.
- Prévoir ensuite une tâche planifiée (cron Supabase) pour réinterroger `/api/v2/status` sur les transactions `pending` de plus de 5 minutes (en cas de webhook perdu).
