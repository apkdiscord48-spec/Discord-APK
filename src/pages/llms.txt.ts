import { SITE_NAME } from '../config';
import { loadPages } from '../lib/data';
import { INFO_PAGES, PAGES, PLATFORM_PAGES, type Lang, type PageInfo } from '../lib/pages';
import { abs } from '../lib/seo';

/** A short map of the site for AI assistants (llmstxt.org), built from the page descriptions. */
export async function GET() {
  const pages = await loadPages();
  const list = (lang: Lang, infos: PageInfo[]) =>
    infos.map((i) => pages.find((p) => p.lang === lang && p.info.key === i.key)!)
      .map((p) => `- [${p.article.hero.h1}](${abs(p.url)}): ${p.meta}`).join('\n');
  const about = pages.find((p) => p.lang === 'en' && p.info.key === 'about-us')!.article.hero.intro;
  return new Response(`# ${SITE_NAME}

> ${about}

The site is in Turkish (default) and English. Both languages cover the same topics.

## English

${list('en', [...PAGES, ...PLATFORM_PAGES])}

## Türkçe

${list('tr', [...PAGES, ...PLATFORM_PAGES])}

## Optional

${list('en', INFO_PAGES)}
${list('tr', INFO_PAGES)}
`);
}
