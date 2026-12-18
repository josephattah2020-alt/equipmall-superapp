#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.12 — Lisibilité Fiche Produit (Zéro texte coupé, Zéro bouton caché) + EULE V10 ==="
npm run build
echo "OK ! Lancez : pkill -f serve 2>/dev/null || true; npx serve dist -l 8080"
