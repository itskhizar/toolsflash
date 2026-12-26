# ToolsFlash VPS Deployment Runbook (AlmaLinux 9, 2 GB RAM, IP `162.0.216.239`)

> **Security Rule**: NEVER share the VPS `root` password in chat or store it in Git. Run the one-time server bootstrap below yourself over SSH as `root` to create the limited `deploy` user with SSH key authentication, verify `deploy` login, and disable root SSH + password auth. After that, all deployments run over SSH as `deploy`.

---

## Step 0: Verify DNS Before Requesting Certificates

Before running Certbot, verify that your domains resolve to `162.0.216.239` (or your Cloudflare proxy IPs):

```bash
dig +short toolsflash.org
dig +short www.toolsflash.org
dig +short admin.toolsflash.org
```

If using Cloudflare proxy (orange cloud), set **SSL/TLS encryption mode** to **Full (strict)** and install either Let's Encrypt certs (temporarily DNS-only during issuance or via DNS-01) or Cloudflare Origin Certificates.

---

## Step 1: One-Time Root Server Setup (Run Once on the VPS as `root`)

SSH into your server (`ssh root@162.0.216.239`) and run `deploy/scripts/setup-vps.sh` (or execute the steps below in order):

1. **Create 2 GB swap (`vm.swappiness=10`)**:
   ```bash
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   sudo sysctl -w vm.swappiness=10
   echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-toolsflash-swap.conf
   ```
2. **Create `deploy` user with SSH key & sudo**:
   ```bash
   sudo useradd -m -G wheel deploy
   sudo mkdir -p /home/deploy/.ssh
   # Paste your public SSH key (e.g. ~/.ssh/id_ed25519.pub) into /home/deploy/.ssh/authorized_keys
   sudo chmod 700 /home/deploy/.ssh
   sudo chmod 600 /home/deploy/.ssh/authorized_keys
   sudo chown -R deploy:deploy /home/deploy/.ssh
   ```
   **Test in a second terminal BEFORE locking down SSH**:
   ```bash
   ssh deploy@162.0.216.239 "whoami && sudo -l"
   ```
   Once `deploy` key login works, disable root SSH and password auth in `/etc/ssh/sshd_config`:
   ```text
   PermitRootLogin no
   PasswordAuthentication no
   PubkeyAuthentication yes
   ```
   Reload SSH: `sudo systemctl reload sshd`.
3. **Firewalld (ports 22, 80, 443 ONLY — PostgreSQL 5432 stays closed)**:
   ```bash
   sudo firewall-cmd --permanent --add-service=ssh
   sudo firewall-cmd --permanent --add-service=http
   sudo firewall-cmd --permanent --add-service=https
   sudo firewall-cmd --reload
   sudo firewall-cmd --list-all
   ```
4. **Install Nginx, Node.js 22 LTS, PM2, PostgreSQL 16, Certbot**:
   ```bash
   sudo dnf install -y epel-release nginx rsync certbot python3-certbot-nginx
   sudo systemctl enable --now nginx
   curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
   sudo dnf install -y nodejs
   sudo npm install -g pm2
   sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
   sudo dnf -qy module disable postgresql
   sudo dnf install -y postgresql16-server postgresql16-contrib
   sudo /usr/pgsql-16/bin/postgresql-16-setup initdb
   sudo systemctl enable --now postgresql-16
   ```
5. **SELinux & Directories**:
   ```bash
   sudo mkdir -p /var/www/toolsflash/releases /opt/toolsflash/directus /var/backups/toolsflash /var/cache/nginx/toolsflash
   sudo chown -R deploy:deploy /var/www/toolsflash /opt/toolsflash /var/backups/toolsflash
   sudo chcon -R -t httpd_sys_content_t /var/www/toolsflash
   sudo setsebool -P httpd_can_network_connect 1
   ```

---

## Step 2: Configure PostgreSQL (`scram-sha-256` & 2 GB Memory Tuning)

AlmaLinux's default `pg_hba.conf` uses `ident` for `127.0.0.1` and `::1`, which breaks Directus password logins.

1. Edit `/var/lib/pgsql/16/data/pg_hba.conf`: change `ident` to `scram-sha-256` on the `127.0.0.1/32` and `::1/128` lines.
2. Append `deploy/postgres/postgresql.conf.snippet` (`listen_addresses = '127.0.0.1'`, `shared_buffers = 128MB`, `max_connections = 20`) to `/var/lib/pgsql/16/data/postgresql.conf`.
3. Restart PostgreSQL:
   ```bash
   sudo systemctl restart postgresql-16
   ```
4. Create the production database and app role using the parameterized script (never hardcode passwords):
   ```bash
   sudo -u postgres psql -v app_password="YOUR_STRONG_PROD_DB_PASSWORD" -f /var/www/toolsflash/current/database/init-production.sql
   ```
5. Verify password login on `127.0.0.1`:
   ```bash
   PGPASSWORD="YOUR_STRONG_PROD_DB_PASSWORD" psql -h 127.0.0.1 -U toolsflash_prod_app -d toolsflash_prod -c "select 1;"
   ```

---

## Step 3: Bootstrap Directus (`https://admin.toolsflash.org`)

```bash
cd /opt/toolsflash/directus
cp /var/www/toolsflash/current/directus/package.json ./
npm install --omit=dev
cp /var/www/toolsflash/current/deploy/directus/.env.example ./.env
chmod 600 ./.env
# Edit .env: set HOST=127.0.0.1, PORT=8055, PUBLIC_URL=https://admin.toolsflash.org,
# IP_TRUST_PROXY=true, DB_* prod credentials, 64-char random SECRET, SESSION_COOKIE_SECURE=true,
# SESSION_COOKIE_SAME_SITE=lax, CORS_ORIGIN=https://toolsflash.org, RATE_LIMITER_ENABLED=true,
# LOGIN_STALL_TIME=750, DB_POOL__MAX=5, and temporary ADMIN_EMAIL / ADMIN_PASSWORD for bootstrap.

npx directus bootstrap
npx directus schema apply --dry-run /var/www/toolsflash/current/directus/snapshot.yaml
npx directus schema apply --yes /var/www/toolsflash/current/directus/snapshot.yaml
pm2 start /var/www/toolsflash/current/deploy/pm2/ecosystem.config.cjs
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u deploy --hp /home/deploy
```

Run `node /var/www/toolsflash/current/directus/scripts/setup-schema-and-roles.mjs` once while Directus is running, then **remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `/opt/toolsflash/directus/.env`** and restart Directus (`pm2 restart toolsflash-directus`).

---

## Step 4: Nginx, HTTPS, Backups & Log Rotation

1. Copy Nginx configs and security headers:
   ```bash
   sudo mkdir -p /etc/nginx/snippets
   sudo cp /var/www/toolsflash/current/deploy/nginx/security-headers.snippet /etc/nginx/snippets/toolsflash-security-headers.conf
   sudo cp /var/www/toolsflash/current/deploy/nginx/toolsflash.conf /etc/nginx/conf.d/toolsflash.conf
   sudo cp /var/www/toolsflash/current/deploy/nginx/admin.toolsflash.conf /etc/nginx/conf.d/admin.toolsflash.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```
2. Issue HTTPS certificates (or install Cloudflare Origin certs):
   ```bash
   sudo certbot --nginx -d toolsflash.org -d www.toolsflash.org -d admin.toolsflash.org
   ```
3. Enable log rotation:
   ```bash
   sudo cp /var/www/toolsflash/current/deploy/logrotate/toolsflash /etc/logrotate.d/toolsflash
   ```
4. Schedule daily PostgreSQL backups (`pg_dump -Fc`, 30-day retention + off-server sync via `rclone` to Cloudflare R2):
   ```cron
   0 3 * * * /var/www/toolsflash/current/deploy/scripts/backup.sh >> /var/log/toolsflash-backup.log 2>&1
   ```
   Test restore on a throwaway `toolsflash_test` database:
   ```bash
   sudo -u postgres createdb toolsflash_test
   pg_restore -h 127.0.0.1 -U toolsflash_prod_app -d toolsflash_test --no-owner /var/backups/toolsflash/latest.dump
   sudo -u postgres dropdb toolsflash_test
   ```

---

## Step 5: GitHub Actions Automated Deployments

Add these Repository Secrets in GitHub (**Settings → Secrets and variables → Actions**):
- `VPS_HOST`: `162.0.216.239`
- `VPS_USER`: `deploy`
- `VPS_PORT`: `22`
- `VPS_SSH_KEY`: Private SSH key matching `/home/deploy/.ssh/authorized_keys`

Every push to `main` builds Astro on the GitHub runner (never on the VPS), uploads to `/var/www/toolsflash/releases/<sha>`, flips `/var/www/toolsflash/current` atomically (keeping the previous release for instant rollback), reloads PM2 + Nginx, and runs a health check.

---

## Step 6: Post-Launch Live Verification

Run on the VPS:

```bash
bash /var/www/toolsflash/current/deploy/scripts/check-live.sh
```

Verify every check prints **PASS**, then confirm `sudo reboot` brings PostgreSQL, Nginx, Directus, and Astro back cleanly.
