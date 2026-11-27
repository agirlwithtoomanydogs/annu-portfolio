// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// Keep these four lines exactly as-is: the finished site replaces the current one at
// https://agirlwithtoomanydogs.github.io/annu-portfolio/ (see CLAUDE.md §13).
export default defineConfig({
  site: 'https://agirlwithtoomanydogs.github.io',
  base: '/annu-portfolio',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: { enabled: false },
  // Inline all CSS: no render-blocking stylesheet requests on first load (§11 performance).
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap()],
});