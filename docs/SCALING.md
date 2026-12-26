# ToolsFlash Scaling & Capacity Plan

ToolsFlash is engineered to stay fast and inexpensive by running everyday file utilities inside the visitor's browser rather than on your server.

## Stage 1 — Current Footprint (2 GB RAM AlmaLinux 9 VPS)
- **Workload split**:
  - **Cloudflare Edge + Nginx**: Serves all static tool pages, category pages, legal pages, and immutable `/_astro/*` bundles with zero Node.js CPU/RAM cost.
  - **Astro Node SSR (`127.0.0.1:4321`, PM2)**: Handles `/`, `/blog*`, `/rss.xml`, `/sitemap-*.xml`, `/api/contact`, `/api/health`, and cache-purge webhooks, shielded by Nginx `proxy_cache` and Cloudflare CDN caching (`s-maxage=3600, stale-while-revalidate=86400`).
  - **Directus 11 (`127.0.0.1:8055`, PM2 fork mode, 1 instance)**: Runs with in-memory cache (`CACHE_STORE=memory`, no Redis) and `DB_POOL__MAX=5`.
  - **PostgreSQL (`127.0.0.1:5432`)**: Conservative settings (`shared_buffers=128MB`, `max_connections=20`, `effective_cache_size=512MB`).
  - **2 GB Swap (`vm.swappiness=10`)**: Prevents sudden OOM kills during bursts.
- **Hard Rule**: Never run `astro build` on the 2 GB VPS. Always build on GitHub Actions runners and sync `dist/`.
- **Query Hygiene**: Select only needed fields in Directus API queries, enforce page size caps (`limit <= 100`), and rely on the PostgreSQL indexes in `database/indexes.sql`.

## Stage 2 — 4 GB RAM Upgrade (High-Fidelity Office Conversions & Growth)
Upgrade when RAM consistently exceeds 75% or when you are ready to launch full-layout Office document conversions:
- **Gotenberg Worker (Docker/systemd on localhost only)**:
  - Powers pixel-accurate Word/Excel/PowerPoint ↔ PDF conversion (replacing simplified browser-side text extraction).
  - Put behind an authenticated internal job queue with strict file size caps (e.g. 25 MB), per-IP rate limiting, concurrency limit (`max 2` simultaneous jobs), and automatic temporary file deletion immediately after response (plus a 15-minute sweep cron).
  - Clearly label server-assisted Office tools on-page and update the Privacy Policy before enabling.
- **Cloudflare R2 for Media & Backups**:
  - Move Directus uploads (`STORAGE_LOCATIONS=s3` targeting R2) off the VPS disk when uploads exceed 5 GB or blog traffic scales.
  - Sync daily `pg_dump -Fc` database dumps to a private R2 bucket with 30-day retention.
- **Redis Cache (Optional at 4 GB+)**:
  - Add local Redis for Directus caching and rate-limit state only after upgrading beyond 2 GB RAM.

## Stage 3 — Separated Web & Database Tiers
Because both Astro SSR and Directus are stateless (with media in R2 and sessions/data in PostgreSQL), you can split cleanly without rewriting application code:
1. Dedicated managed or private PostgreSQL server (accessible only over private VPC/WireGuard).
2. Stateless Astro + Nginx app node(s) behind Cloudflare Load Balancing.
3. Dedicated Directus editorial node + separate Gotenberg conversion worker node.

## Monitoring & Alerts
- **Uptime**: Check `https://toolsflash.org/api/health` and `https://admin.toolsflash.org/server/health` every 5 minutes (UptimeRobot / Better Stack / Cloudflare Health Checks).
- **Memory & Disk**: Alert when RAM > 85% sustained, swap usage > 50%, or root disk > 80% (`free -m`, `df -h`, `pm2 monit`).
- **Backup Verification**: Log exit codes of `deploy/scripts/backup.sh` and perform a quarterly test restore into a throwaway `toolsflash_test` database.
