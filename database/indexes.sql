-- ToolsFlash Performance & Integrity Indexes (Idempotent)
-- Apply after Directus schema snapshot is installed:
--   psql -h 127.0.0.1 -U toolsflash_app -d toolsflash_local -f database/indexes.sql

CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug_unique ON posts (slug);
CREATE INDEX IF NOT EXISTS idx_posts_status_publish_date ON posts (status, publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts (category);
CREATE UNIQUE INDEX IF NOT EXISTS idx_redirects_source_path ON redirects (source_path);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages (date_created DESC);
