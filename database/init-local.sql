-- ToolsFlash Local PostgreSQL Initialization Script (Re-runnable, no real passwords)
--
-- Run as the PostgreSQL superuser (`postgres`), passing a strong password via psql variable:
--   psql -U postgres -h 127.0.0.1 -p 5432 -v app_password="YOUR_STRONG_PASSWORD" -f database/init-local.sql
--
-- For a throwaway test database (e.g. toolsflash_test), you can also override db_name:
--   psql -U postgres -h 127.0.0.1 -p 5432 -v app_password="YOUR_STRONG_PASSWORD" -v db_name="toolsflash_test" -f database/init-local.sql

\if :{?db_name}
\else
  \set db_name 'toolsflash_local'
\endif

\if :{?app_password}
\else
  \echo 'ERROR: Pass -v app_password="YOUR_STRONG_PASSWORD" when running this script.'
  \quit 1
\endif

SELECT format(
  'CREATE USER toolsflash_app WITH PASSWORD %L',
  :'app_password'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'toolsflash_app')
\gexec

SELECT format(
  'ALTER USER toolsflash_app WITH PASSWORD %L',
  :'app_password'
)
WHERE EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'toolsflash_app')
\gexec

SELECT format(
  'CREATE DATABASE %I OWNER toolsflash_app ENCODING ''UTF8''',
  :'db_name'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = :'db_name')
\gexec

SELECT format('GRANT ALL PRIVILEGES ON DATABASE %I TO toolsflash_app', :'db_name')
\gexec

\connect :db_name

GRANT ALL ON SCHEMA public TO toolsflash_app;
ALTER SCHEMA public OWNER TO toolsflash_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO toolsflash_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO toolsflash_app;
