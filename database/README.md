# ToolsFlash Local PostgreSQL Database

ToolsFlash uses PostgreSQL locally for Directus CMS (system tables plus `posts`, `categories`, `authors`, and `contact_messages`).

## Database & Role Summary

| Setting | Local Value |
| --- | --- |
| Host | `127.0.0.1` (`localhost`) |
| Port | `5432` |
| Database | `toolsflash_local` |
| App Role | `toolsflash_app` (password stored only in git-ignored `directus/.env`) |
| Encoding | `UTF8` |

## Re-runnable Full Recreation on Any Machine

1. Ensure PostgreSQL `bin` is on your `PATH` for the current session if needed:
   ```powershell
   $env:Path = "C:\Program Files\PostgreSQL\19\bin;$env:Path"
   ```
2. Run the re-runnable init script as `postgres` (use `database/init-production.sql` on the VPS):
   ```powershell
   psql -U postgres -h 127.0.0.1 -p 5432 -v app_password="<STRONG_LOCAL_PASSWORD>" -f database/init-local.sql
   ```
3. Bootstrap Directus and apply the committed schema snapshot:
   ```powershell
   cd directus
   npx directus bootstrap
   npx directus schema apply --dry-run ./snapshot.yaml
   npx directus schema apply --yes ./snapshot.yaml
   ```
4. Apply performance indexes and seed author, categories, and draft guides (start Directus first):
   ```powershell
   psql -U toolsflash_app -h 127.0.0.1 -p 5432 -d toolsflash_local -f ../database/indexes.sql
   node ./scripts/setup-schema-and-roles.mjs
   node ./seed/seed.mjs
   ```
5. Verify connectivity as `toolsflash_app`:
   ```powershell
   npm --prefix directus run dev:db
   ```

> **Moving local posts to production**: Never restore over a live database. Create a fresh empty production database first, then run a manual one-time `pg_dump -Fc` and `pg_restore --no-owner` into that empty database.

## Viewing `toolsflash_local` in pgAdmin 4

1. Open **pgAdmin 4**.
2. Right-click **Servers** → **Register** → **Server…**
3. **General** tab:
   - **Name**: `ToolsFlash Local`
4. **Connection** tab:
   - **Host name/address**: `localhost` (or `127.0.0.1`)
   - **Port**: `5432`
   - **Maintenance database**: `toolsflash_local` (or `postgres`)
   - **Username**: `toolsflash_app` (or `postgres`)
   - **Password**: the password from your local `directus/.env` (`DB_PASSWORD`)
5. Click **Save**, then expand:
   **ToolsFlash Local → Databases → `toolsflash_local` → Schemas → `public` → Tables**.
   After bootstrapping Directus and applying the schema snapshot, you will see all `directus_*` system tables alongside `authors`, `categories`, `posts`, and `contact_messages`.

## Notes

- Never commit real passwords, `.env` files, or `.dump` / backup `.sql` files.
- Keep `database/init-local.sql` free of real secrets—it reads the password at runtime via `-v app_password`.
