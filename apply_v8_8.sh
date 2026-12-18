#!/usr/bin/env bash
set -euo pipefail

echo "=== EQUIPMALL V8.8 — Logo Officiel V6 + Espace Super Admin V6 Complet ==="
if [ ! -f "package.json" ] || [ ! -d "src" ]; then
  echo "ERREUR : Exécutez ce script depuis ~/equipmall-v7" >&2
  exit 1
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="$HOME/equipmall-v7-backup-pre-v88-$STAMP"
mkdir -p "$BACKUP_DIR"
cp -f index.html "$BACKUP_DIR/" 2>/dev/null || true
cp -f src/components/AdminSuite.jsx "$BACKUP_DIR/" 2>/dev/null || true
cp -f src/components/v8/EquipmallV8Shell.jsx "$BACKUP_DIR/" 2>/dev/null || true
echo "[1/4] Sauvegarde créée dans : $BACKUP_DIR"

echo "[2/4] Mise à jour du favicon officiel V6 dans index.html..."
python3 - << 'PY_FAV'
import os, re
p = "index.html"
if os.path.isfile(p):
    html = open(p, "r", encoding="utf-8").read()
    if "/assets/favicon.svg" not in html:
        fav_tags = '  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />\n  <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png" />\n  <link rel="apple-touch-icon" href="/assets/pwa-192.png" />\n'
        html = re.sub(r'<link[^>]+rel="(?:shortcut )?icon"[^>]*>\s*', '', html, flags=re.I)
        html = html.replace("</head>", fav_tags + "</head>", 1)
        open(p, "w", encoding="utf-8").write(html)
        print("  index.html mis à jour avec le favicon officiel V6.")
    else:
        print("  index.html contient déjà le favicon officiel V6.")
PY_FAV

echo "[3/4] Build de production Vite (npm run build)..."
npm run build

echo "[4/4] Vérification du build dist/..."
for f in dist/index.html dist/assets/logo.svg dist/assets/logo-light.svg dist/assets/favicon.svg; do
  if [ ! -s "$f" ]; then
    echo "ERREUR : Fichier manquant dans dist/ : $f" >&2
    exit 1
  fi
done

echo ""
echo "OK — EQUIPMALL V8.8 (Logo V6 officiel + Super Admin V6 complet) compilé dans dist/."
echo "Testez en local (sans -s) :"
echo "  npx serve dist -l 8080"
