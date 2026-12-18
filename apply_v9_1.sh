#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.1 — Messagerie Chat Alibaba Realtime (Supabase eqm_connect_messages) ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v91-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/components/v8"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/components/v8/TransversalHubPanel.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.1 extraits..."
for f in   "src/components/v8/AlibabaTradeMessenger.jsx"   "src/components/v8/TransversalHubPanel.jsx"   "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.1 prêt ! Testez localement :"
echo "  npx serve dist -l 8080"
echo "  Bouton flottant '💬 Chat Live' en bas à droite + bouton Chat sur chaque fiche produit."
