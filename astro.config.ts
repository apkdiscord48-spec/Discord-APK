import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config';
import { ALL_PAGES, TEXTS_UPDATED } from './src/lib/pages';

const abs = (path: string) => new URL(path, SITE_URL).href;

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  devToolbar: { enabled: false },
  build: { format: 'directory', inlineStylesheets: 'always' },
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] } },
  integrations: [
    sitemap({
      namespaces: { news: false, image: false, video: false },
      filter: (url) => !url.includes('/404'),
      // The two languages use different slugs, so the pairs come from our own page list.
      serialize(item) {
        const page = ALL_PAGES.find((p) => abs(p.tr) === item.url || abs(p.en) === item.url);
        if (page) {
          item.links = [
            { lang: 'tr', url: abs(page.tr) },
            { lang: 'en', url: abs(page.en) },
            { lang: 'x-default', url: abs(page.tr) },
          ];
        }
        item.lastmod = page?.updated ?? TEXTS_UPDATED;
        return item;
      },
    }),
  ],
});
