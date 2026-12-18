#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

STAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$HOME/equipmall-v7-backup-pre-v8-$STAMP.tar.gz"

echo "Création de la sauvegarde de ~/equipmall-v7 vers $BACKUP_FILE ..."
tar --exclude='node_modules' --exclude='dist' -czf "$BACKUP_FILE" -C "$HOME" equipmall-v7
ls -lh "$BACKUP_FILE"
echo "SAUVEGARDE_OK | Pour restaurer plus tard : tar -xzf $BACKUP_FILE -C ~"
