#!/usr/bin/env bash
# ToolsFlash Live Production Health Check (AlmaLinux 9 VPS)
# Prints PASS/FAIL for PostgreSQL, Nginx, Directus PM2, Directus health,
# public URLs, retired 410 route, admin reachability, DB port exposure, and RAM.

set -u

SITE_URL="${SITE_URL:-https://toolsflash.org}"
ADMIN_URL="${ADMIN_URL:-https://admin.toolsflash.org}"
DIRECTUS_LOCAL="${DIRECTUS_LOCAL:-http://127.0.0.1:8055}"
FAILED=0

report() {
  local ok="$1"
  local label="$2"
  local detail="${3:-}"
  if [ "$ok" -eq 0 ]; then
    echo "PASS | ${label}${detail:+ — $detail}"
  else
    echo "FAIL | ${label}${detail:+ — $detail}"
    FAILED=$((FAILED + 1))
  fi
}

echo "ToolsFlash Live Verification (${SITE_URL} | ${ADMIN_URL})"
echo "------------------------------------------------------------"

# 1. PostgreSQL service
if systemctl is-active --quiet postgresql-16 || systemctl is-active --quiet postgresql; then
  report 0 "PostgreSQL running"
else
  report 1 "PostgreSQL running" "service not active"
fi

# 2. Nginx service
if systemctl is-active --quiet nginx; then
  report 0 "Nginx running"
else
  report 1 "Nginx running" "service not active"
fi

# 3. Directus in PM2
if command -v pm2 >/dev/null 2>&1 && pm2 jlist 2>/dev/null | grep -q '"status":"online"'; then
  report 0 "PM2 processes online"
else
  report 1 "PM2 processes online" "check pm2 list"
fi

# 4. Directus /server/health
HEALTH_CODE=$(curl -sS -o /dev/null -w "%{http_code}" "${DIRECTUS_LOCAL}/server/health" 2>/dev/null || echo "000")
[ "$HEALTH_CODE" = "200" ] && report 0 "Directus /server/health" "HTTP $HEALTH_CODE" || report 1 "Directus /server/health" "HTTP $HEALTH_CODE"

# 5. Key public URLs return 200
for path in "/" "/about" "/merge-pdf" "/compress-image" "/blog" "/robots.txt" "/sitemap-index.xml"; do
  CODE=$(curl -sS -o /dev/null -w "%{http_code}" "${SITE_URL}${path}" 2>/dev/null || echo "000")
  [ "$CODE" = "200" ] && report 0 "Public URL ${path}" "HTTP $CODE" || report 1 "Public URL ${path}" "HTTP $CODE"
done

# 6. Retired video-downloader returns 410 Gone
GONE_CODE=$(curl -sS -o /dev/null -w "%{http_code}" "${SITE_URL}/video-downloader" 2>/dev/null || echo "000")
[ "$GONE_CODE" = "410" ] && report 0 "Retired /video-downloader returns 410" "HTTP $GONE_CODE" || report 1 "Retired /video-downloader returns 410" "HTTP $GONE_CODE"

# 7. Admin subdomain reachable
ADMIN_CODE=$(curl -sS -o /dev/null -w "%{http_code}" "${ADMIN_URL}/server/health" 2>/dev/null || echo "000")
[ "$ADMIN_CODE" = "200" ] && report 0 "Admin reachable (${ADMIN_URL})" "HTTP $ADMIN_CODE" || report 1 "Admin reachable (${ADMIN_URL})" "HTTP $ADMIN_CODE"

# 8. PostgreSQL NOT listening publicly (5432 bound to 127.0.0.1 / ::1 only)
if ss -tlnp 2>/dev/null | grep -E ':5432\s' | grep -vqE '127\.0\.0\.1:|\[::1\]:'; then
  report 1 "PostgreSQL not listening publicly" "5432 appears bound to public interface!"
else
  report 0 "PostgreSQL not listening publicly" "localhost only"
fi

# 9. RAM usage summary
RAM_SUMMARY=$(free -m | awk '/^Mem:/ {printf "%dMB used / %dMB total (%dMB available)", $3, $2, $7}')
echo "INFO | RAM: ${RAM_SUMMARY}"
echo "------------------------------------------------------------"

if [ "$FAILED" -gt 0 ]; then
  echo "Verification finished with ${FAILED} failure(s)."
  exit 1
fi
echo "All live checks PASSED."
