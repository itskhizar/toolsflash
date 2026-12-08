import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4399',
    headless: true,
  },
  webServer: {
    command: 'node ./dist/server/entry.mjs',
    url: 'http://127.0.0.1:4399/api/health',
    reuseExistingServer: false,
    timeout: 20_000,
    env: {
      HOST: '127.0.0.1',
      PORT: '4399',
    },
  },
});
