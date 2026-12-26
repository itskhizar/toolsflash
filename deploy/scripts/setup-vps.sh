#!/usr/bin/env bash
# One-Time AlmaLinux 9 VPS Bootstrap Script for ToolsFlash (2 GB RAM)
# Run ONCE as root on the VPS:
#   DEPLOY_SSH_PUBKEY="ssh-ed25519 AAAA..." sudo -E bash deploy/scripts/setup-vps.sh
#
# Never pass or store the root password in scripts or chat.

set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this script once as root (sudo bash setup-vps.sh)."
  exit 1
fi

echo "=== 1. Creating 2 GB Swap (vm.swappiness=10) ==="
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
sysctl -w vm.swappiness=10
echo 'vm.swappiness=10' > /etc/sysctl.d/99-toolsflash-swap.conf

echo "=== 2. Creating deploy user with SSH key ==="
if ! id deploy >/dev/null 2>&1; then
  useradd -m -G wheel deploy
fi
mkdir -p /home/deploy/.ssh
if [ -n "${DEPLOY_SSH_PUBKEY:-}" ]; then
  grep -qxF "$DEPLOY_SSH_PUBKEY" /home/deploy/.ssh/authorized_keys 2>/dev/null || echo "$DEPLOY_SSH_PUBKEY" >> /home/deploy/.ssh/authorized_keys
elif [ -f /root/.ssh/authorized_keys ]; then
  cp /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
fi
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys 2>/dev/null || true
chown -R deploy:deploy /home/deploy/.ssh

echo "=== 3. Configuring firewalld (SSH, HTTP, HTTPS only) ==="
systemctl enable --now firewalld
firewall-cmd --permanent --add-service=ssh
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload

echo "=== 4. Installing Nginx, Node.js 22 LTS, PM2, PostgreSQL 16, Certbot ==="
dnf install -y epel-release nginx rsync certbot python3-certbot-nginx
systemctl enable --now nginx

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
  dnf install -y nodejs
fi
command -v pm2 >/dev/null 2>&1 || npm install -g pm2

if ! rpm -q postgresql16-server >/dev/null 2>&1; then
  dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-9-x86_64/pgdg-redhat-repo-latest.noarch.rpm
  dnf -qy module disable postgresql
  dnf install -y postgresql16-server postgresql16-contrib
  /usr/pgsql-16/bin/postgresql-16-setup initdb
fi
systemctl enable --now postgresql-16

echo "=== 5. Preparing directories & SELinux contexts ==="
mkdir -p /var/www/toolsflash/releases /opt/toolsflash/directus /var/backups/toolsflash /var/cache/nginx/toolsflash /etc/nginx/snippets
chown -R deploy:deploy /var/www/toolsflash /opt/toolsflash /var/backups/toolsflash
if command -v chcon >/dev/null 2>&1; then
  chcon -R -t httpd_sys_content_t /var/www/toolsflash || true
fi
if command -v setsebool >/dev/null 2>&1; then
  setsebool -P httpd_can_network_connect 1 || true
fi

echo "=== Done! Next manual verification BEFORE disabling root SSH ==="
echo "1. Test in a NEW terminal: ssh deploy@162.0.216.239 'whoami && sudo -v'"
echo "2. Once verified, edit /etc/ssh/sshd_config: PermitRootLogin no, PasswordAuthentication no"
echo "3. Reload sshd: sudo systemctl reload sshd"
echo "4. Follow docs/DEPLOY-TO-VPS.md Steps 2-6."
