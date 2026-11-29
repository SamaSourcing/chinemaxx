#!/bin/sh
# Sauvegarde quotidienne de la base SQLite (à placer dans cron : 0 3 * * *).
set -eu
STAMP=$(date +%Y%m%d)
docker compose -f "$(dirname "$0")/../docker-compose.prod.yml" exec -T api \
  sh -c "cp /app/data/db/chinemaxx.db /app/data/db/backup-$STAMP.db"
echo "Sauvegarde : backup-$STAMP.db"
