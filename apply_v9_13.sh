#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V9.13 — Ouverture Instantanée du Contenu des 10 Marketplaces au Clic ==="
npm run build
echo "OK ! Lancez : pkill -f serve 2>/dev/null || true; npx serve dist -l 8080"
