#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "=== EQUIPMALL V12.9 TURBO SPEED + AUTO-GEO + LOCAL-FIRST + LOGOS ==="
BACKUP_DIR="$HOME/equipmall_v12_9_backup_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

# 1. Déplacer le fichier backup mort (1.1 MB) hors de public/data/
if [ -f "public/data/v7_catalog.before_price_fix.json" ]; then
  mv "public/data/v7_catalog.before_price_fix.json" "$BACKUP_DIR/"
  echo "[OK] Backup mort v7_catalog.before_price_fix.json déplacé vers $BACKUP_DIR"
fi

# 2. Compresser les images géantes (> 180 KB) sur place avec Pillow (qualité préservée)
if python3 -c "import PIL" 2>/dev/null; then
  python3 scripts/optimize_media.py
else
  echo "[INFO] PIL non détecté — compression images ignorée"
fi

# 3. Nettoyage propre de dist/ et build Vite V12.9 avec code-splitting
rm -rf dist
npm run build
echo "=== TAILLE DES CHUNKS JS APRES V12.9 ==="
ls -lhS dist/assets/*.js | head -n 10
echo "=== PRÊT POUR GIT PUSH -> CLOUDFLARE ==="
