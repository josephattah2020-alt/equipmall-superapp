#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.3 — Fix Catalogue (893/893) + Nomenclature 15 Divisions + Espaces Pub & Vidéo + Logos Défilants + Blocs 2D Alibaba ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v93-${STAMP}"
mkdir -p "${BACKUP_DIR}/public/data" "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/components/admin" "${BACKUP_DIR}/src/styles"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f public/data/v7_catalog.json "${BACKUP_DIR}/public/data/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/components/admin/AdminEnterpriseControlTower.jsx "${BACKUP_DIR}/src/components/admin/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.3..."
for f in \
  "public/data/v7_catalog.json" \
  "src/components/v8/PartnerLogoMarquee.jsx" \
  "src/components/v8/CommercialAdSlots.jsx" \
  "src/components/v8/AlibabaShelfBlock.jsx" \
  "src/components/v8/EquipmallV8Shell.jsx" \
  "src/components/admin/AdminEnterpriseControlTower.jsx" \
  "src/styles/v8Flagship.css"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.3 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
