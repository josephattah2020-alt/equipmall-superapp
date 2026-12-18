#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V8.9 — Entête Mobile Zéro-Chevauchement + 249 Pays + Devises + 12 Langues & EULE ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v89-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/styles" "${BACKUP_DIR}/src/services" "${BACKUP_DIR}/src/utils"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true
cp -f src/services/v8I18n.ts "${BACKUP_DIR}/src/services/" 2>/dev/null || true
cp -f src/utils/pricingEngine.ts "${BACKUP_DIR}/src/utils/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V8.9 extraits..."
for f in   "src/data/worldCountriesV8.ts"   "src/services/v8I18n.ts"   "src/utils/pricingEngine.ts"   "src/styles/v8Flagship.css"   "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V8.9 prêt ! Testez localement sans redéployer Netlify :"
echo "  npx serve dist -l 8080"
