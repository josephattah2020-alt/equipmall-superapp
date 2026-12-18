#!/usr/bin/env bash
set -euo pipefail
echo "=== EQUIPMALL V11.4 — Unification Non-Destructive Pont Live V6 + V11 ==="
for f in   src/services/v6ToV11LiveBridge.ts   src/services/sellerMarketplaceEngine.ts   src/components/admin/AdminV6BridgePanel.jsx   src/components/admin/AdminV11TotalControlTower.jsx   src/components/AdminSuite.jsx   src/components/v8/EquipmallV8Shell.jsx
do
  [ -f "$f" ] || { echo "ERREUR : fichier manquant $f"; exit 1; }
  echo "  OK : $f"
done
npm run build
ls -la dist/index.html
echo ""
echo "EQUIPMALL V11.4 compilé avec succès !"
