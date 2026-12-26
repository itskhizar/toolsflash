# ToolsFlash VPS Operations Runbook (AlmaLinux 9, 2 GB RAM)

This runbook documents deployment, memory verification, restarts, daily PostgreSQL backups, restore drills, and troubleshooting for the 2 GB RAM / 40 GB disk AlmaLinux 9 KVM VPS.

> **Golden Rule**: NEVER run `npm run build` / `astro build` on the 2 GB VPS. Builds run in GitHub Actions (`.github/workflows/deploy.yml`) and sync only `dist/` to the server.

---

## 1. Initial Low-Memory VPS Setup Sequence

1. **Create 2 GB swap & set `vm.swappiness=10`**:
   ```bash
   sudo bash /var/www/toolsflash/deploy/scripts/setup-swap.sh
   ```
2. **Install native PostgreSQL 16 (NO Docker on 2 GB VPS)** and apply `deploy/postgres/postgresql.conf.snippet`:
   ```bash
   sudo mkdir -p /var/lib/pgsql/16/data/conf.d
   sudo cp /var/www/toolsflash/deploy/postgres/postgresql.conf.snippet /var/lib/pgsql/16/data/conf.d/toolsflash.conf
   # Ensure `include_dir = 'conf.d'` is enabled in /var/lib/pgsql/16/data/postgresql.conf
   sudo systemctl restart postgresql-16
   ```
   *Tuning note*: General PostgreSQL guides often recommend `shared_buffers` at ~25% of RAM (~512 MB). On a shared 2 GB VPS running Directus + Astro + Nginx, we start conservatively at **128 MB** (`128MB–192MB` range) and verify against real `free -m` measurements below.
3. **Install & configure Directus 11 natively** (NO Redis on 2 GB RAM; add Redis only after upgrading to 4 GB+):
   ```bash
   sudo mkdir -p /var/www/directus /var/log/pm2
   sudo chown -R deploy:deploy /var/www/directus /var/log/pm2
   cd /var/www/directus
   npm init -y && npm install directus pg
   cp /var/www/toolsflash/deploy/directus/.env.example /var/www/directus/.env
   chmod 600 /var/www/directus/.env
   # Edit /var/www/directus/.env: set SECRET, DB_PASSWORD, ADMIN_EMAIL, and a 16+ char ADMIN_PASSWORD
   npx directus bootstrap
   npx directus schema apply /var/www/toolsflash/directus/schema-snapshot.yaml --yes
   ```
4. **Start Astro & Directus via PM2**:
   ```bash
   pm2 start /var/www/toolsflash/deploy/pm2/ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
5. **Run Directus roles, permissions, TFA & Cloudflare purge Flow setup**:
   ```bash
   set -a && source /var/www/directus/.env && set +a
   DIRECTUS_WEBHOOK_SECRET="<same secret as Astro .env>" \
   node /var/www/toolsflash/directus/setup-roles-and-seed.mjs
   ```
6. **Install Nginx configs & logrotate**:
   ```bash
   sudo mkdir -p /var/cache/nginx/toolsflash /etc/nginx/snippets
   sudo cp /var/www/toolsflash/deploy/nginx/security-headers.snippet /etc/nginx/snippets/toolsflash-security-headers.conf
   sudo cp /var/www/toolsflash/deploy/nginx/toolsflash.conf /etc/nginx/conf.d/
   sudo cp /var/www/toolsflash/deploy/nginx/admin.toolsflash.conf /etc/nginx/conf.d/
   sudo cp /var/www/toolsflash/deploy/logrotate/toolsflash /etc/logrotate.d/toolsflash
   sudo nginx -t && sudo systemctl reload nginx
   ```
7. **Complete Security Hardening**: Follow every checkbox in [deploy/SECURITY-CHECKLIST.md](../deploy/SECURITY-CHECKLIST.md).

---

## 2. Measuring Real RAM Usage (Never Guess!)

General articles occasionally quote ~500 MB total for headless CMS + PostgreSQL, which is only a rough estimate and varies with traffic, image uploads, and Node version. **Always measure real memory after deployment** using:

```bash
bash /var/www/toolsflash/deploy/scripts/healthcheck.sh
# Or inspect directly:
free -m
pm2 status
pm2 monit
ps -eo pid,comm,rss,%mem --sort=-rss | head -n 15
df -h
```

### Measured RAM Table

Fill in the **VPS Production (Measured)** column immediately after first boot on your AlmaLinux 9 VPS and re-check after 1 week of live traffic:

| Service | PM2 / Config Limit | Local Measured (Dev/Prod Node) | VPS Production (Measured via `free -m` / `pm2 status`) |
|---|---|---|---|
| Astro SSR (`toolsflash-web`) | `max_memory_restart: 300M` (`--max-old-space-size=256`) | Measured via `/api/health`: **83.9 MB RSS** (`21.5 MB` heapUsed / `29.8 MB` heapTotal) on local production Node server | _Record real `pm2 status` RSS on VPS_ |
| Directus (`toolsflash-directus`) | `max_memory_restart: 600M`, RSS pressure limiter 512 MB | N/A (not running natively on dev Windows host) | _Record real `pm2 status` RSS on VPS_ |
| PostgreSQL 16 (native) | `shared_buffers=128MB`, `max_connections=20` | N/A (SQLite used locally when `DATABASE_URL` unset) | _Record real RSS on VPS_ |
| Nginx + OS | Static serving + 10m proxy_cache zone | N/A | _Record `free -m` total used & swap used_ |

**Warning thresholds**:
- If swap usage stays continuously above 250 MB during normal browsing, lower `CACHE_TTL` or inspect Directus extensions.
- Before adding server-side document engines (e.g. Gotenberg/LibreOffice) or Redis, upgrade the VPS to **4 GB RAM**.

---

## 3. Common Operations

### Restart Services Safely
```bash
# Reload Astro zero-downtime
pm2 reload toolsflash-web --update-env

# Restart Directus
pm2 restart toolsflash-directus --update-env

# Test & reload Nginx
sudo nginx -t && sudo systemctl reload nginx

# Restart PostgreSQL
sudo systemctl restart postgresql-16
```

### Clear Nginx Blog Cache Manually
```bash
sudo rm -rf /var/cache/nginx/toolsflash/*
sudo systemctl reload nginx
```

### Inspect Logs
```bash
pm2 logs toolsflash-web --lines 100
pm2 logs toolsflash-directus --lines 100
sudo tail -n 100 /var/log/nginx/error.log
```

---

## 4. Daily Backups & Restore Drill

### Automated Daily Backup
Schedule `deploy/scripts/backup.sh` via `crontab -e`:
```cron
15 3 * * * RCLONE_REMOTE="r2:toolsflash-backups" /var/www/toolsflash/deploy/scripts/backup.sh >> /var/log/toolsflash-backup.log 2>&1
```
Backups are gzipped, integrity-verified (`gzip -t`), synced off-server via `rclone`, and pruned after 30 days locally and remotely.

### Test a Backup & Restore Drill
```bash
# 1. Run a manual backup
/var/www/toolsflash/deploy/scripts/backup.sh

# 2. Verify restore into a temporary scratch database
LATEST=$(ls -t /var/backups/toolsflash/toolsflash_cms_*.sql.gz | head -n 1)
sudo -u postgres psql -c "CREATE DATABASE toolsflash_restore_test OWNER toolsflash;"
gunzip -c "$LATEST" | psql -h 127.0.0.1 -U toolsflash -d toolsflash_restore_test
sudo -u postgres psql -c "SELECT COUNT(*) FROM posts;" -d toolsflash_restore_test
sudo -u postgres psql -c "DROP DATABASE toolsflash_restore_test;"
```
