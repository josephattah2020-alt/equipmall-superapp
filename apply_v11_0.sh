#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V11.0 — Admin Total + Espace Vendeur + Annuaire Abonnés + POD + Supabase/PSP/PWA ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v110-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/src/components/v8" "$BACKUP_DIR/src/components/admin" "$BACKUP_DIR/src/services"
for f in \
  src/components/AdminSuite.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/components/v8/DirectoryProPanel.jsx \
  src/components/v8/PartnerLogoMarquee.jsx \
  src/services/subscriptionBillingEngine.ts
do
  [ -f "$f" ] && cp -p "$f" "$BACKUP_DIR/$f"
done

# Injection manifest PWA dans index.html si absent
if [ -f index.html ] && ! grep -q "manifest.webmanifest" index.html; then
  sed -i 's|</head>|  <link rel="manifest" href="/manifest.webmanifest" />\n  <meta name="theme-color" content="#5B21B6" />\n</head>|' index.html
  echo "  OK : manifest.webmanifest injecté dans index.html"
fi

# Vérification de présence de tous les fichiers V11.0
for f in \
  public/manifest.webmanifest \
  public/sw.js \
  public/robots.txt \
  public/sitemap.xml \
  supabase/equipmall_v11_schema.sql \
  supabase/functions/psp-webhook/index.ts \
  supabase/functions/escrow-release-mtcn/index.ts \
  supabase/functions/whatsapp-notify/index.ts \
  src/services/platformConfigEngine.ts \
  src/services/equipmallCloudSync.ts \
  src/services/sellerMarketplaceEngine.ts \
  src/services/notificationEngine.ts \
  src/services/subscriptionBillingEngine.ts \
  src/services/seoSocialEngine.ts \
  src/components/AdminSuite.jsx \
  src/components/admin/AdminV11TotalControlTower.jsx \
  src/components/admin/AdminMarketplacePresetsPanel.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/components/v8/DirectoryProPanel.jsx \
  src/components/v8/ELivretAndTontinePanel.jsx \
  src/components/v8/PartnerLogoMarquee.jsx \
  src/components/v8/SellerSpacePanel.jsx \
  src/components/v8/DeliveryPodPanel.jsx \
  src/components/v8/AiSmartSourcingModal.jsx \
  src/components/v8/SubscriptionBillingHub.jsx \
  src/components/v8/SocialSyndicationModal.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done

npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.0 compilé avec succès !"
