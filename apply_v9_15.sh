#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.15 — Architecture 10 Marketplaces Spécialisées & 32 Visuels HD Exact-Match ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v915-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/src/services" "$BACKUP_DIR/src/components/v8" "$BACKUP_DIR/src/components/admin"
[ -f src/services/marketplacePresetsEngine.ts ] && cp -p src/services/marketplacePresetsEngine.ts "$BACKUP_DIR/src/services/"
[ -f src/components/v8/EquipmallV8Shell.jsx ] && cp -p src/components/v8/EquipmallV8Shell.jsx "$BACKUP_DIR/src/components/v8/"
[ -f src/components/admin/AdminMarketplacePresetsPanel.jsx ] && cp -p src/components/admin/AdminMarketplacePresetsPanel.jsx "$BACKUP_DIR/src/components/admin/"

# Vérification des 32 visuels HD exacts + fichiers cœur
COUNT_ITEMS=$(ls -1 public/assets/marketplaces/items/preset-*.jpg 2>/dev/null | wc -l)
if [ "$COUNT_ITEMS" -lt 32 ]; then
  echo "ERREUR : seulement $COUNT_ITEMS/32 visuels trouvés dans public/assets/marketplaces/items/"
  exit 1
fi
echo "  OK : $COUNT_ITEMS/32 visuels HD dédiés par publication vérifiés"

for f in   src/services/marketplacePresetsEngine.ts   src/components/v8/MarketplaceVerticalToolkit.jsx   src/components/v8/EquipmallV8Shell.jsx   src/components/admin/AdminMarketplacePresetsPanel.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done

npm run build
echo ""
echo "EQUIPMALL V9.15 compilé avec succès !"
echo "Lancez : pkill -f serve 2>/dev/null || true; npx serve dist -l 8080"
