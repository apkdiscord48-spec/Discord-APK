/** Search list for the quick switcher: every page and section of one language. */
import { loadPages } from '../../lib/data';
import { PAGES, PLATFORM_PAGES } from '../../lib/pages';

export const getStaticPaths = () => [{ params: { lang: 'tr' } }, { params: { lang: 'en' } }];

export async function GET({ params }: { params: { lang: 'tr' | 'en' } }) {
  const pages = (await loadPages()).filter((p) => p.lang === params.lang);
  const items = [...PAGES, ...PLATFORM_PAGES].flatMap((info) => {
    const page = pages.find((p) => p.info.key === info.key)!;
    const label = info.label[params.lang];
    return [
      { t: label, u: page.url },
      ...page.article.sections.flatMap((s) => [
        { t: s.title, u: `${page.url}#${s.id}`, p: label },
        ...s.groups.filter((g) => g.h3).map((g) => ({ t: g.h3!.text, u: `${page.url}#${g.h3!.id}`, p: label })),
      ]),
    ];
  });
  return new Response(JSON.stringify(items));
}
