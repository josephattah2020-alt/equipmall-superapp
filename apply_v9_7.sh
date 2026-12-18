#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.7 — Activation Complète du Moteur EULE (Traduction 100% Site + Catalogue + Bascule Auto Pays → Langue Officielle) ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v97-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/eule" "${BACKUP_DIR}/src/components/v8"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/eule/euleEngine.js "${BACKUP_DIR}/src/eule/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.7..."
for f in \
  "src/eule/euleEngine.js" \
  "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.7 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
