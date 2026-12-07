// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// Keystatic admin (/keystatic) runs in local mode, so only enable it during `astro dev`.
const isDev = process.argv.includes('dev');

// https://astro.build/config
export default defineConfig({
  output: 'static',
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()]
  },
  // Keystatic's admin calls its API without a trailing slash, so relax this in dev only.
  trailingSlash: isDev ? 'ignore' : 'always',
  site: 'https://oriental-express-travel.com',
  integrations: [
    ...(isDev ? [react(), keystatic()] : []),
    sitemap({
      i18n: {
        defaultLocale: 'zh-tw',
        locales: {
          'zh-tw': 'zh-TW',
          'en': 'en-US',
        },
      },
      filter: (page) => {
        return page !== 'https://oriental-express-travel.com/';
      },
    }),
  ],
});