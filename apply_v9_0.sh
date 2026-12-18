#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.0 ENTERPRISE — Logo Vif r15 + Natifs/Transversaux + Tour de Contrôle Admin (DevOps · CISO · CORE · IA) ==="

if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis la racine de ~/equipmall-v7"
  exit 1
fi

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="../equipmall-v7-backup-pre-v90-${STAMP}"
mkdir -p "${BACKUP_DIR}/src/components/v8" "${BACKUP_DIR}/src/components/admin" "${BACKUP_DIR}/src/styles" "${BACKUP_DIR}/public/assets"

echo "[1/4] Sauvegarde de sécurité dans : ${BACKUP_DIR}"
cp -f src/components/AdminSuite.jsx "${BACKUP_DIR}/src/components/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "${BACKUP_DIR}/src/components/v8/" 2>/dev/null || true
cp -f src/styles/v8Flagship.css "${BACKUP_DIR}/src/styles/" 2>/dev/null || true
cp -f public/assets/logo*.svg "${BACKUP_DIR}/public/assets/" 2>/dev/null || true

echo "[2/4] Vérification des fichiers V9.0 extraits..."
for f in   "public/assets/logo-light.svg"   "public/assets/logo.svg"   "src/services/transversalEngine.ts"   "src/components/v8/TransversalHubPanel.jsx"   "src/components/admin/AdminEnterpriseControlTower.jsx"   "src/components/AdminSuite.jsx"   "src/styles/v8Flagship.css"   "src/components/v8/EquipmallV8Shell.jsx"; do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant : $f"
    exit 1
  fi
  echo "  OK : $f"
done

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.0 ENTERPRISE prêt ! Testez localement sans redéployer Netlify :"
echo "  npx serve dist -l 8080"
echo "  Accès direct Tour de Contrôle Admin (PIN par défaut : 2025) : bouton ⚙️ en haut ou http://localhost:8080/#admin"
