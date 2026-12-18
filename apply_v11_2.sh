#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V11.2 — Photo & Édition Annuaire Admin + Suite SEO/Open Graph/Keywords/Sitemap ==="
for f in src/services/platformConfigEngine.ts src/components/admin/AdminV11TotalControlTower.jsx; do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done
npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.2 compilé avec succès !"
