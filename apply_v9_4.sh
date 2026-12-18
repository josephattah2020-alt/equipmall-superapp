#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.4 — 32 Offres Pré-Configurées Expertes (10/10 Marketplaces Actives) + CRUD Admin Complet ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v94-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/services" "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/components/admin"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/services/ecosystemRegistry.ts "${BACKUP_DIR}/src/services/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/components/admin/AdminEnterpriseControlTower.jsx "${BACKUP_DIR}/src/components/admin/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.4..."
for f in \
  "src/services/marketplacePresetsEngine.ts" \
  "src/services/ecosystemRegistry.ts" \
  "src/components/admin/AdminMarketplacePresetsPanel.jsx" \
  "src/components/admin/AdminEnterpriseControlTower.jsx" \
  "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.4 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
