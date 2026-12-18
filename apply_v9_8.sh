#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V9.8 — 50 Modules Natifs V5/V6/V8 + Fix Contraste Marketplaces + Header Admin Unique + Zoom Écran ==="

BACKUP_DIR="../equipmall-v7-backup-pre-v98-$(date +%Y%m%d-%H%M%S)"
echo "[1/4] Sauvegarde de sécurité dans : $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"
for f in \
  index.html \
  public/data/ecosystem.json \
  src/components/AdminSuite.jsx \
  src/components/admin/AdminEnterpriseControlTower.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/styles/v8Flagship.css
do
  if [ -f "$f" ]; then
    mkdir -p "$BACKUP_DIR/$(dirname "$f")"
    cp -p "$f" "$BACKUP_DIR/$f"
  fi
done

echo "[2/4] Vérification des fichiers V9.8 & viewport mobile..."
for f in \
  public/data/ecosystem.json \
  src/components/admin/AdminEcosystem50Modules.jsx \
  src/components/AdminSuite.jsx \
  src/components/admin/AdminEnterpriseControlTower.jsx \
  src/components/v8/EquipmallV8Shell.jsx \
  src/styles/v8Flagship.css
do
  if [ ! -f "$f" ]; then
    echo "ERREUR : fichier manquant $f"
    exit 1
  fi
  echo "  OK : $f"
done

# Garantir un viewport propre autorisant le pincement/zoom mobile sur index.html
if [ -f "index.html" ]; then
  if command -v python3 >/dev/null 2>&1; then
    python3 - << 'PYEOF'
import re
p = "index.html"
html = open(p, "r", encoding="utf-8").read()
new_meta = '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes" />'
if re.search(r'<meta\s+name=["\']viewport["\'][^>]*>', html, flags=re.I):
    html = re.sub(r'<meta\s+name=["\']viewport["\'][^>]*>', new_meta, html, count=1, flags=re.I)
else:
    html = html.replace("<head>", "<head>\n  " + new_meta, 1)
open(p, "w", encoding="utf-8").write(html)
print("  OK : index.html viewport (pincement/zoom mobile actif)")
PYEOF
  fi
fi

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] EQUIPMALL V9.8 prêt ! Lancez localement :"
echo "  npx serve dist -l 8080"
