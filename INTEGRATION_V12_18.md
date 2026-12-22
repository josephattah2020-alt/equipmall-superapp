# EQUIPMALL V12.18 — Connecteur Supabase P1/P2

## Contenu
- `src/services/p1CommercialSync.ts` : service TypeScript autonome (REST Supabase via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, aucune dépendance interne fragile) couvrant `crm_leads`, `rfq_requests`, `quotes`, `b2b_messages`, `delivery_pods`, `equipment_passports`, `marketplace_verticals` et `catalog_search_items`.
- `supabase/CHECK_EQUIPMALL_SCHEMA.sql` : requête de contrôle rapide à exécuter dans Supabase SQL Editor pour vérifier que les 17 tables P0–P3 existent avec `rls_enabled = true`.

## Déploiement depuis Termux
```bash
cd ~/equipmall-v7
unzip -o ~/storage/downloads/EQUIPMALL_V12_18_P1_P2_CONNECTOR.zip -d .
npm run build && git add -A && git commit -m "feat(v12.18): connecteur supabase P1/P2 p1CommercialSync + check schema" && git push origin main
```

## Prochain branchement progressif
Appeler `submitCrmLead`, `submitRfqRequest`, `sendB2bMessage`, `listMyDeliveryPods` et `searchCatalogServer` depuis les composants UI en remplaçant progressivement les `localStorage` et en affichant un état réel si l'utilisateur n'est pas connecté.
