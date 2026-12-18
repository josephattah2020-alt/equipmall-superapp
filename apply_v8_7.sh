#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V8.7 — Reclassification 893 produits + Restauration UI/Filtres/Chat ==="
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis ~/equipmall-v7" >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="$HOME/equipmall-v7-backup-pre-v87-$STAMP"
mkdir -p "$BACKUP_DIR"
cp -f public/data/v7_catalog.json "$BACKUP_DIR/" 2>/dev/null || true
cp -f src/services/ecosystemRegistry.ts "$BACKUP_DIR/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "$BACKUP_DIR/" 2>/dev/null || true
echo "[1/4] Sauvegarde créée dans : $BACKUP_DIR"

echo "[2/4] Vérification des fichiers V8.7 extraits..."
for f in public/data/v7_catalog.json src/services/ecosystemRegistry.ts src/components/v8/EquipmallV8Shell.jsx; do
  if [ ! -s "$f" ]; then
    echo "ERREUR : Fichier manquant ou vide : $f" >&2
    exit 1
  fi
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] Vérification du build dist/..."
if [ ! -s "dist/index.html" ] || [ ! -s "dist/data/v7_catalog.json" ]; then
  echo "ERREUR : dist/index.html ou dist/data/v7_catalog.json manquant après build." >&2
  exit 1
fi

echo ""
echo "OK — EQUIPMALL V8.7 compilé avec succès dans dist/."
echo "Testez maintenant en local (sans -s) :"
echo "  npx serve dist -l 8080"
