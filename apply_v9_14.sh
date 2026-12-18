#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.14 — 8 Marketplaces Spécialisées (Visuels Ultra-HD Métier + Outils Interactifs + Formulaires Admin Adaptatifs) ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v914-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/src/services" "$BACKUP_DIR/src/components/v8" "$BACKUP_DIR/src/components/admin"
[ -f src/services/marketplacePresetsEngine.ts ] && cp -p src/services/marketplacePresetsEngine.ts "$BACKUP_DIR/src/services/"
[ -f src/components/v8/EquipmallV8Shell.jsx ] && cp -p src/components/v8/EquipmallV8Shell.jsx "$BACKUP_DIR/src/components/v8/"
[ -f src/components/admin/AdminMarketplacePresetsPanel.jsx ] && cp -p src/components/admin/AdminMarketplacePresetsPanel.jsx "$BACKUP_DIR/src/components/admin/"

for f in \
  public/assets/marketplaces/mkt_services_hd.jpg \
  public/assets/marketplaces/mkt_rental_hd.jpg \
  public/assets/marketplaces/mkt_parts_hd.jpg \
  public/assets/marketplaces/mkt_materials_hd.jpg \
  public/assets/marketplaces/mkt_logistics_hd.jpg \
  public/assets/marketplaces/mkt_projects_hd.jpg \
  public/assets/marketplaces/mkt_jobs_hd.jpg \
  public/assets/marketplaces/mkt_digital_hd.jpg \
  src/services/marketplacePresetsEngine.ts \
  src/components/v8/MarketplaceVerticalToolkit.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/components/admin/AdminMarketplacePresetsPanel.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done

npm run build
echo "EQUIPMALL V9.14 prêt ! Lancez : pkill -f serve 2>/dev/null || true; npx serve dist -l 8080"
