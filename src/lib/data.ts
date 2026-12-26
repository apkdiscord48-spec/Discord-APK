import { getCollection } from 'astro:content';
import { parseArticle } from './article';
import { ALL_PAGES, type Lang } from './pages';

/** All pages with their parsed article, matched to the page list. */
export async function loadPages() {
  const entries = await getCollection('pages');
  return entries.map((entry) => {
    const lang = entry.id.slice(0, 2) as Lang;
    const { url, alt, title, meta } = entry.data;
    const info = ALL_PAGES.find((p) => p[lang] === url);
    if (!info || info[lang === 'tr' ? 'en' : 'tr'] !== alt) throw new Error(`${entry.id}: url or alt does not match src/lib/pages.ts`);
    return { lang, info, url, alt, title, meta, article: parseArticle(entry.body ?? '') };
  });
}
export type SitePage = Awaited<ReturnType<typeof loadPages>>[number];
