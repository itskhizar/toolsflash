import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://toolsflash.org';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'never',
  i18n: {
    defaultLocale: 'en',
    locales: [
      'en',
      'es',
      'zh',
      'hi',
      'ar',
      'pt',
      'ur',
      'tr',
      'tl',
      'id',
      'fr',
      'de',
      'ja',
      'ko',
      'ru',
      'vi',
      'th',
      'it',
      'bn',
      'pl',
      'ms',
    ],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  devToolbar: {
    enabled: false,
  },
  adapter: node({
    mode: 'standalone',
  }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      sourcemap: false,
    },
  },
  compressHTML: true,
});
