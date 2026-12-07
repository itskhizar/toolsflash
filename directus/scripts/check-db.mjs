#!/usr/bin/env node
/**
 * Verifies connectivity to the PostgreSQL database configured in directus/.env
 * using the non-superuser `toolsflash_app` role.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const fileEnv = loadEnvFile(envPath);
const host = process.env.DB_HOST || fileEnv.DB_HOST || '127.0.0.1';
const port = Number(process.env.DB_PORT || fileEnv.DB_PORT || 5432);
const database = process.env.DB_DATABASE || fileEnv.DB_DATABASE || 'toolsflash_local';
const user = process.env.DB_USER || fileEnv.DB_USER || 'toolsflash_app';
const password = process.env.DB_PASSWORD || fileEnv.DB_PASSWORD || '';

const client = new pg.Client({ host, port, database, user, password });

try {
  await client.connect();
  const { rows } = await client.query(
    'SELECT current_database() AS db, current_user AS usr, version() AS ver'
  );
  const { rows: tables } = await client.query(
    "SELECT COUNT(*)::int AS count FROM information_schema.tables WHERE table_schema = 'public'"
  );
  console.log(
    `PASS: Connected to PostgreSQL database "${rows[0].db}" as "${rows[0].usr}" (${tables[0].count} public tables).`
  );
} catch (err) {
  console.error(`FAIL: PostgreSQL connection failed: ${err.message}`);
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
