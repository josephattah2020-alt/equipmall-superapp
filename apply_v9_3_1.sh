#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.3.1 — Fix Clics Produits Phares & Boutons dans Blocs 2D ==="
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez depuis ~/equipmall-v7"
  exit 1
fi
npm run build
echo "OK ! Lancez : npx serve dist -l 8080"
