#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.2 — Logo Officiel Exact (Violet/Orange) + 893/893 Photos + UI/UX Hyper-Commercial + Studio IA Images ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v92-${STAMP}"
mkdir -p "${BACKUP_DIR}/public/assets" "${BACKUP_DIR}/public/data" "${BACKUP_DIR}/src/styles"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f public/assets/logo*.svg public/assets/favicon* "${BACKUP_DIR}/public/assets/" 2>/dev/null || true
cp -f public/data/v7_catalog.json "${BACKUP_DIR}/public/data/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.2 (Logo + 60 photos Togo + Catalogue 893/893 + Studio IA)..."
for f in   "public/assets/logo-light.svg"   "public/assets/logo.svg"   "public/assets/favicon.svg"   "public/assets/favicon-32.png"   "public/assets/pwa-192.png"   "public/assets/pwa-512.png"   "public/data/v7_catalog.json"   "src/services/transversalEngine.ts"   "src/styles/v8Flagship.css"   "src/components/admin/AdminImageAiStudio.jsx"   "src/components/admin/AdminEnterpriseControlTower.jsx"   "src/components/AdminSuite.jsx"   "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
done
echo "  OK : Tous les fichiers V9.2 + $(ls public/assets/togo_catalog/*.jpg 2>/dev/null | wc -l) photos togo_catalog présents."

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.2 prêt ! Testez localement (faites Ctrl+F5 / vider cache navigateur pour voir le nouveau logo) :"
echo "  npx serve dist -l 8080"
