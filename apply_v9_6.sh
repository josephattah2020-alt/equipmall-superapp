#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.6 — Fix Traduction 12 Langues + Titres Horizontaux Propres + Vrais Logos Officiels Grand Format (Marques · Institutions · Investisseurs · Paiements) ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v96-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/services" "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/styles"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/services/v8I18n.ts "${BACKUP_DIR}/src/services/" 2>/dev/null || true
cp -f src/components/v8/PartnerLogoMarquee.jsx src/components/v8/AlibabaShelfBlock.jsx src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.6..."
for f in \
  "src/services/v8I18n.ts" \
  "src/components/v8/PartnerLogoMarquee.jsx" \
  "src/components/v8/AlibabaShelfBlock.jsx" \
  "src/components/v8/EquipmallV8Shell.jsx" \
  "src/styles/v8Flagship.css"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.6 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
