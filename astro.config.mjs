// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

const isDev = process.argv.includes('dev');

// Keystatic admin at /keystatic: local mode in dev, Keystatic Cloud in production
// (see keystatic.config.ts). Its admin page is swapped for src/keystatic/admin.astro,
// which strips the trailing slash that trailingSlash: 'always' adds in production.
const keystaticIntegration = () => {
  const integration = keystatic();
  const setup = integration.hooks['astro:config:setup'];
  integration.hooks['astro:config:setup'] = (options) =>
    setup({
      ...options,
      injectRoute: (route) =>
        options.injectRoute(
          route.pattern === '/keystatic/[...params]'
            ? { ...route, entrypoint: './src/keystatic/admin.astro' }
            : route
        ),
    });
  return integration;
};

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
    react(),
    keystaticIntegration(),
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