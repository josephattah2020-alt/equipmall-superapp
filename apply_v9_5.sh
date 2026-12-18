#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.5 — Fix Mobile Zéro-Débordement + Glissement 2D Natif + Vidéo Compacte + 4 Profils (Particulier · Pro · Entreprise · Institution) ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v95-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/styles"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/components/v8/AlibabaShelfBlock.jsx src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.5..."
for f in \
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

echo "[4/4] EQUIPMALL V9.5 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
