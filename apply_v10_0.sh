#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V10.0 — e-Livret Wallet Séquestré + Annuaire Pages Jaunes Abonnés + Liens Produits + IA Photo/Voix ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v100-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/src/components/v8" "$BACKUP_DIR/src/services"
for f in   src/components/v8/EquipmallV8Shell.jsx   src/components/v8/DirectoryProPanel.jsx   src/components/v8/ELivretAndTontinePanel.jsx   src/components/v8/PartnerLogoMarquee.jsx
do
  [ -f "$f" ] && cp -p "$f" "$BACKUP_DIR/$f"
done

for f in   public/robots.txt   public/sitemap.xml   src/services/subscriptionBillingEngine.ts   src/services/seoSocialEngine.ts   src/components/v8/SubscriptionBillingHub.jsx   src/components/v8/SocialSyndicationModal.jsx   src/components/v8/AiSmartSourcingModal.jsx   src/components/v8/DirectoryProPanel.jsx   src/components/v8/ELivretAndTontinePanel.jsx   src/components/v8/PartnerLogoMarquee.jsx   src/components/v8/EquipmallV8Shell.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done

npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V10.0 compilé avec succès !"
