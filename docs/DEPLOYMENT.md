# ToolsFlash VPS Deployment Guide (AlmaLinux 9, 2 GB RAM)

This guide covers deploying **ToolsFlash** (`toolsflash.org`) and **Directus CMS** (`admin.toolsflash.org`) on a 2 GB RAM / 40 GB disk AlmaLinux 9 VPS behind Nginx and Cloudflare.

> **Important Rule**: Never run `astro build` on the 2 GB VPS. Always build in GitHub Actions (`.github/workflows/deploy.yml`) or locally and sync `dist/`.

---

## 1. Create a 2 GB Swap File

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
sudo sysctl vm.swappiness=10
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-toolsflash-swap.conf
# Or simply run: sudo bash /var/www/toolsflash/deploy/scripts/setup-swap.sh
free -h
```

## 2. Firewall & SSH Hardening

```bash
# Open only SSH, HTTP, HTTPS
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

# Create non-root deploy user with SSH key
sudo useradd -m -G wheel deploy
sudo mkdir -p /home/deploy/.ssh
sudo cp ~/.ssh/authorized_keys /home/deploy/.ssh/
sudo chown -R deploy:deploy /home/deploy/.ssh
sudo chmod 700 /home/deploy/.ssh
sudo chmod 600 /home/deploy/.ssh/authorized_keys
```

Edit `/etc/ssh/sshd_config`:
```text
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```
Then reload SSH: `sudo systemctl reload sshd`.

## 3. Install Nginx, Node.js 22 LTS, PM2 & PostgreSQL 16

```bash
# Nginx
sudo dnf install -y nginx rsync
sudo systemctl enable --now nginx

# Node.js 22 LTS
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install -y nodejs
sudo npm install -g pm2

# PostgreSQL 16
sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
sudo dnf -qy module disable postgresql
sudo dnf install -y postgresql16-server postgresql16-contrib
sudo /usr/pgsql-16/bin/postgresql-16-setup initdb
sudo systemctl enable --now postgresql-16
```

## 4. Tune PostgreSQL Memory & Create Database

Use `deploy/postgres/postgresql.conf.snippet` (conservative settings for a shared 2 GB VPS—verify against real `free -m` measurements):
```conf
listen_addresses = '127.0.0.1'
shared_buffers = 128MB
effective_cache_size = 512MB
work_mem = 4MB
maintenance_work_mem = 64MB
max_connections = 20
```
Restart PostgreSQL and create the Directus database:
```bash
sudo systemctl restart postgresql-16
sudo -u postgres psql -c "CREATE USER toolsflash WITH PASSWORD 'STRONG_DB_PASSWORD';"
sudo -u postgres psql -c "CREATE DATABASE toolsflash_cms OWNER toolsflash;"
```

### Daily Backups (`pg_dump`)
Add a daily cron job (`crontab -e` as `deploy` or `root`):
```cron
0 3 * * * /usr/bin/pg_dump -U toolsflash -h 127.0.0.1 toolsflash_cms | gzip > /var/backups/toolsflash_cms_$(date +\%F).sql.gz && find /var/backups -name "toolsflash_cms_*.sql.gz" -mtime +14 -delete
```
Sync `/var/backups` daily to off-server object storage (Backblaze B2 / Cloudflare R2 via `rclone`).

## 5. Set Up Directus (`admin.toolsflash.org`)

```bash
sudo mkdir -p /var/www/directus
sudo chown deploy:deploy /var/www/directus
cd /var/www/directus
npm init -y
npm install directus pg
```

Copy `/var/www/toolsflash/deploy/directus/.env.example` to `/var/www/directus/.env` (`chmod 600`) and set your own strong secrets + 16+ char `ADMIN_PASSWORD`. Then run:
```bash
npx directus bootstrap
npx directus schema apply /var/www/toolsflash/directus/schema-snapshot.yaml --yes
pm2 start /var/www/toolsflash/deploy/pm2/ecosystem.config.cjs
pm2 save
node /var/www/toolsflash/directus/setup-roles-and-seed.mjs
```
Enable 2FA (TFA) immediately on first admin login. See [RUNBOOK.md](RUNBOOK.md) and [ADMIN.md](ADMIN.md) for complete instructions.

Configure Directus Roles in the admin UI:
- **Admin**: full access.
- **Editor**: CRUD on `posts`, `categories`, `authors`, and file uploads; no system settings access.
- **Public**: read-only on `categories`, `authors`, and `posts` where `status = published`.

## 6. Configure ToolsFlash Web App (`/var/www/toolsflash`)

```bash
sudo mkdir -p /var/www/toolsflash
sudo chown deploy:deploy /var/www/toolsflash
```

Create `/var/www/toolsflash/.env`:
```env
PUBLIC_SITE_URL=https://toolsflash.org
DIRECTUS_URL=http://127.0.0.1:8055
DIRECTUS_TOKEN=
HOST=127.0.0.1
PORT=4321
```

Configure GitHub Repository Secrets & Variables for `.github/workflows/deploy.yml`:
- **Secrets**: `VPS_HOST`, `VPS_USER` (`deploy`), `VPS_SSH_KEY`, optional `VPS_PORT` (`22`)
- **Variables**: `PUBLIC_SITE_URL`, `DIRECTUS_URL`, `PUBLIC_ADSENSE_CLIENT`, `PUBLIC_GA_ID`

Push to `main` to deploy automatically and start `toolsflash-web` under PM2. Run `pm2 startup` once so PM2 restarts on VPS reboot.

## 7. Nginx Reverse Proxy Configuration

Create `/etc/nginx/conf.d/toolsflash.conf`:

```nginx
server {
    listen 80;
    server_name toolsflash.org www.toolsflash.org;

    # Redirect www -> apex
    if ($host = www.toolsflash.org) {
        return 301 https://toolsflash.org$request_uri;
    }

    # Serve Astro immutable static assets directly
    location /_astro/ {
        alias /var/www/toolsflash/dist/client/_astro/;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:4321;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name admin.toolsflash.org;

    client_max_body_size 25M;

    location / {
        proxy_pass http://127.0.0.1:8055;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Install Cloudflare Origin Certificates (or Let's Encrypt Certbot) and test:
```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 8. Cloudflare Configuration

1. Proxy both `toolsflash.org` and `admin.toolsflash.org` through Cloudflare (orange cloud).
2. Set **SSL/TLS** mode to **Full (strict)** using Cloudflare Origin Certificates on Nginx.
3. Add a **Cache Rule** for `toolsflash.org/blog*` to respect Origin `Cache-Control` (`s-maxage=3600`).
4. Optional **Cloudflare Zero Trust Access** policy in front of `admin.toolsflash.org/admin` to restrict Directus dashboard login.
5. In Directus, create a **Flow** triggered on `posts` create/update/delete that sends a POST webhook to:
   `https://api.cloudflare.com/client/v4/zones/{CLOUDFLARE_ZONE_ID}/purge_cache`
   purging `https://toolsflash.org/blog`, `https://toolsflash.org/blog/{{$trigger.payload.slug}}`, and `https://toolsflash.org/rss.xml`.
