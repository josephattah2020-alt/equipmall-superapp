#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.11 — Publicités Ultra-HD Studio + Régie Pub Admin Complète (Créer/Modifier/Uploader/Supprimer) ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v911-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR/src/components/v8" "$BACKUP_DIR/src/components/admin" "$BACKUP_DIR/src/styles"
[ -f src/components/v8/CommercialAdSlots.jsx ] && cp -p src/components/v8/CommercialAdSlots.jsx "$BACKUP_DIR/src/components/v8/"
[ -f src/components/admin/AdminEnterpriseControlTower.jsx ] && cp -p src/components/admin/AdminEnterpriseControlTower.jsx "$BACKUP_DIR/src/components/admin/"
[ -f src/styles/v8Flagship.css ] && cp -p src/styles/v8Flagship.css "$BACKUP_DIR/src/styles/"

for f in \
  public/assets/ads/ad_sourcing_containers_hd.jpg \
  public/assets/ads/ad_elivret_financing_hd.jpg \
  public/assets/ads/ad_b2b_seller_pro_hd.jpg \
  public/assets/ads/ad_solar_agro_factory_hd.jpg \
  src/components/v8/CommercialAdSlots.jsx \
  src/components/admin/AdminEnterpriseControlTower.jsx \
  src/styles/v8Flagship.css
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done

npm run build
echo "EQUIPMALL V9.11 prêt ! Lancez : npx serve dist -l 8080"
