# ToolsFlash VPS Security & Hardening Checklist (AlmaLinux 9)

Verify every item below before pointing production DNS to the VPS.

## 1. Firewall (`firewalld`)
- [ ] Only SSH (`22`), HTTP (`80`), and HTTPS (`443`) are open publicly:
  ```bash
  sudo firewall-cmd --permanent --add-service=ssh
  sudo firewall-cmd --permanent --add-service=http
  sudo firewall-cmd --permanent --add-service=https
  sudo firewall-cmd --reload
  sudo firewall-cmd --list-all
  ```
- [ ] PostgreSQL (`5432`), Directus (`8055`), and Astro Node (`4321`) are **never** opened in `firewalld`.

## 2. Localhost-Only Internal Services
- [ ] Confirm PostgreSQL listens only on `127.0.0.1:5432`, Astro on `127.0.0.1:4321`, and Directus on `127.0.0.1:8055`:
  ```bash
  sudo ss -tulpn | grep -E '5432|8055|4321'
  ```
  Every line MUST show `127.0.0.1:<port>`, never `0.0.0.0` or `::`.

## 3. SSH Hardening
- [ ] Dedicated non-root `deploy` user created with Ed25519 SSH key.
- [ ] `/etc/ssh/sshd_config` sets:
  ```text
  PermitRootLogin no
  PasswordAuthentication no
  PubkeyAuthentication yes
  MaxAuthTries 3
  ```
- [ ] Reloaded SSH (`sudo systemctl reload sshd`) and tested key login in a second terminal before closing root session.
- [ ] Optional: Install `fail2ban` for SSH brute-force protection.

## 4. Secrets & Two-Factor Authentication (2FA)
- [ ] Unique 64-character hex secrets generated via `openssl rand -hex 32` for Directus `SECRET`, Astro `ADMIN_SECRET`, and `DIRECTUS_WEBHOOK_SECRET`.
- [ ] Strong unique 16+ character passwords set in `.env` files (`chmod 600 .env`) — never committed to git.
- [ ] Two-Factor Authentication (TOTP 2FA) enabled immediately for the Admin account in Directus (`admin.toolsflash.org`) and/or `/admin`.

## 5. Cloudflare Edge Protection
- [ ] Both `toolsflash.org` and `admin.toolsflash.org` proxied through Cloudflare (orange cloud).
- [ ] SSL/TLS set to **Full (strict)** using Cloudflare Origin Certificates on Nginx.
- [ ] Cache Rule: cache static assets + `/blog*` respecting Origin `Cache-Control`; **Bypass Cache** on `admin.toolsflash.org/*` and `toolsflash.org/admin*` and `toolsflash.org/api/*`.
- [ ] Recommended: Put Cloudflare Zero Trust Access (email OTP) in front of `admin.toolsflash.org` for an extra layer of protection.
