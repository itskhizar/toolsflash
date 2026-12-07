-- ToolsFlash Production PostgreSQL Initialization Script (Re-runnable, no real passwords)
--
-- Run on the AlmaLinux 9 VPS as the PostgreSQL superuser (`postgres`):
--   sudo -u postgres psql -v app_password="YOUR_STRONG_PROD_PASSWORD" -f database/init-production.sql
--
-- Optional overrides:
--   -v db_name="toolsflash_prod" -v app_user="toolsflash_prod_app"

\if :{?db_name}
\else
  \set db_name 'toolsflash_prod'
\endif

\if :{?app_user}
\else
  \set app_user 'toolsflash_prod_app'
\endif

\if :{?app_password}
\else
  \echo 'ERROR: Pass -v app_password="YOUR_STRONG_PROD_PASSWORD" when running this script.'
  \quit 1
\endif

SELECT format(
  'CREATE USER %I WITH PASSWORD %L',
  :'app_user',
  :'app_password'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'app_user')
\gexec

SELECT format(
  'ALTER USER %I WITH PASSWORD %L',
  :'app_user',
  :'app_password'
)
WHERE EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'app_user')
\gexec

SELECT format(
  'CREATE DATABASE %I OWNER %I ENCODING ''UTF8''',
  :'db_name',
  :'app_user'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'db_name')
\gexec

SELECT format('GRANT ALL PRIVILEGES ON DATABASE %I TO %I', :'db_name', :'app_user')
\gexec

\connect :db_name

SELECT format('GRANT ALL ON SCHEMA public TO %I', :'app_user') \gexec
SELECT format('ALTER SCHEMA public OWNER TO %I', :'app_user') \gexec
SELECT format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO %I', :'app_user') \gexec
SELECT format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO %I', :'app_user') \gexec
