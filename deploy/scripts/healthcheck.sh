#!/usr/bin/env bash
# ToolsFlash VPS Health & Memory Report Script
# Run manually or via cron / uptime checks: bash deploy/scripts/healthcheck.sh
set -euo pipefail

echo "=== ToolsFlash Health Check ($(date -u +%FT%TZ)) ==="

check_http() {
  local name="$1"
  local url="$2"
  if curl -fsS --max-time 5 "${url}" >/dev/null; then
    echo "[OK]   ${name} (${url})"
  else
    echo "[FAIL] ${name} (${url})"
    return 1
  fi
}

STATUS=0
check_http "Astro Web Health" "http://127.0.0.1:4321/api/health" || STATUS=1
check_http "Directus Health" "http://127.0.0.1:8055/server/health" || STATUS=1

if systemctl is-active --quiet nginx; then
  echo "[OK]   Nginx service active"
else
  echo "[FAIL] Nginx service NOT active"
  STATUS=1
fi

if systemctl is-active --quiet postgresql-16 || systemctl is-active --quiet postgresql; then
  echo "[OK]   PostgreSQL service active"
else
  echo "[FAIL] PostgreSQL service NOT active"
  STATUS=1
fi

echo ""
echo "--- Memory (free -m) ---"
free -m

echo ""
echo "--- Disk (df -h /) ---"
df -h /

echo ""
echo "--- PM2 Status ---"
pm2 list || true

exit "${STATUS}"
