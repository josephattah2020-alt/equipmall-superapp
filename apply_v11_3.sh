#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V11.3 — Navigation Retour Mobile Interne dans l'Administration ==="
for f in src/components/AdminSuite.jsx src/components/v8/EquipmallV8Shell.jsx; do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done
npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.3 compilé avec succès !"
