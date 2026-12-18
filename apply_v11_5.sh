#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V11.5 — Restauration Qualité : Marquee Fluide Sans Doublon + Recherche Multilingue + Branding V11 ==="
for f in   src/components/v8/PartnerLogoMarquee.jsx   src/services/universalDomTranslator.ts   src/components/v8/EquipmallV8Shell.jsx   src/components/AdminSuite.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done
npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.5 compilé avec succès !"
