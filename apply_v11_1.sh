#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V11.1 — Traduction Universelle Intégrale (100 % pages, modules & annonces) ==="
for f in src/services/universalDomTranslator.ts src/components/v8/EquipmallV8Shell.jsx; do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done
npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.1 compilé avec succès !"
