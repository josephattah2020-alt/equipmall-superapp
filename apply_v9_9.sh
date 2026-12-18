#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.9 — Fiche Produit Alibaba (Multi-Photos/Vidéos/Description Étendue) + Messagerie Multi-Fournisseurs + Traduction EULE 100% ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v99-$(date +%Y%m%d-%H%M%S)"
echo "[1/4] Sauvegarde de sécurité dans : $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"
for f in \
  src/eule/euleEngine.js \
  src/components/v8/OfferComparatorCard.jsx \
  src/components/v8/AlibabaTradeMessenger.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/components/admin/AdminMarketplacePresetsPanel.jsx \
  src/services/marketplacePresetsEngine.ts \
  src/services/ecosystemRegistry.ts \
  src/styles/v8Flagship.css
do
  if [ -f "$f" ]; then
    mkdir -p "$BACKUP_DIR/$(dirname "$f")"
    cp -p "$f" "$BACKUP_DIR/$f"
  fi
done

echo "[2/4] Vérification des fichiers V9.9..."
for f in \
  src/eule/euleEngine.js \
  src/components/v8/OfferComparatorCard.jsx \
  src/components/v8/AlibabaTradeMessenger.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/components/admin/AdminMarketplacePresetsPanel.jsx \
  src/services/marketplacePresetsEngine.ts \
  src/services/ecosystemRegistry.ts \
  src/styles/v8Flagship.css
do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.9 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
