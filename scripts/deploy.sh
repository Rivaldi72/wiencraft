#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/ali/projects/wiencraft"
HEALTH_URL="http://127.0.0.1:3003/api/health"
MIN_AVAIL_MB=250

cd "$PROJECT_DIR"

AVAIL_MB="$(free -m | awk '/^Mem:/ {print $7}')"
if [ -z "$AVAIL_MB" ] || [ "$AVAIL_MB" -lt "$MIN_AVAIL_MB" ]; then
  echo "ERROR: Available RAM is ${AVAIL_MB:-unknown} MiB (< ${MIN_AVAIL_MB} MiB). Aborting deploy." >&2
  exit 1
fi
echo "Available RAM check passed: ${AVAIL_MB} MiB"

"${PROJECT_DIR}/scripts/backup.sh"

PREV_IMAGE="$(docker inspect -f '{{.Image}}' wiencraft 2>/dev/null || true)"
if [ -n "$PREV_IMAGE" ]; then
  docker tag "$PREV_IMAGE" wiencraft:rollback
  echo "Tagged previous image for rollback: $PREV_IMAGE"
fi

echo "Building new WienCraft image while current container remains online..."
docker compose --env-file .env.production build

echo "Applying additive Drizzle PostgreSQL migrations..."
npm run db:migrate

echo "Swapping wiencraft container..."
docker compose --env-file .env.production up -d --no-deps wiencraft

echo "Polling health endpoint (${HEALTH_URL}) up to 45s..."
DEADLINE=$((SECONDS + 45))
HEALTHY=0
while [ "$SECONDS" -lt "$DEADLINE" ]; do
  BODY="$(curl -fsS --max-time 3 "$HEALTH_URL" 2>/dev/null || true)"
  if echo "$BODY" | grep -q '"status":"ok"'; then
    HEALTHY=1
    echo "Health check passed: $BODY"
    break
  fi
  sleep 2
done

if [ "$HEALTHY" -ne 1 ]; then
  echo "ERROR: New container failed health check within 45s." >&2
  if [ -n "$PREV_IMAGE" ]; then
    echo "Rolling back to previous image (${PREV_IMAGE})..." >&2
    IMAGE_TAG=rollback docker compose --env-file .env.production up -d --no-deps --no-build wiencraft
  fi
  exit 1
fi

echo "Deploy completed successfully."
