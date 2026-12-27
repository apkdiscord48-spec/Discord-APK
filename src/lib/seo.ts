import { SITE_NAME, SITE_URL } from '../config';
import { plain } from './article';
import { PAGES, platformOf, TEXTS_UPDATED, type PlatformKey } from './pages';
import type { SitePage } from './data';

export const abs = (path: string) => new URL(path, SITE_URL).href;

const SYSTEMS: Record<PlatformKey, string> = { windows: 'Windows 10, Windows 11', mac: 'macOS 13', linux: 'Linux' };

/** Structured data for one page, as a single JSON-LD graph. */
export function jsonLd(page: SitePage) {
  const { lang, info, url, title, meta, article } = page;
  const home = PAGES[0]!;
  const orgId = abs('/') + '#organization';
  const siteId = abs(home[lang]) + '#website';
  const pageId = abs(url) + '#webpage';
  const isHome = info.key === 'home';
  const crumbs = isHome ? [home] : [home, info];

  const graph: object[] = [
    {
      '@type': 'WebPage', '@id': pageId, url: abs(url), name: title, description: meta, inLanguage: lang, dateModified: info.updated ?? TEXTS_UPDATED,
      ...(isHome ? { isPartOf: { '@id': siteId } } : {}),
      breadcrumb: { '@id': abs(url) + '#breadcrumb' },
    },
    {
      '@type': 'BreadcrumbList', '@id': abs(url) + '#breadcrumb',
      itemListElement: crumbs.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.label[lang], item: abs(p[lang]) })),
    },
  ];

  if (isHome) {
    graph.push(
      { '@type': 'Organization', '@id': orgId, name: SITE_NAME, url: abs('/'), logo: abs('/icon-512.png') },
      { '@type': 'WebSite', '@id': siteId, name: SITE_NAME, url: abs(url), inLanguage: lang, publisher: { '@id': orgId } },
      {
        '@type': 'SoftwareApplication', name: 'Discord', softwareVersion: '359.24',
        operatingSystem: lang === 'tr' ? 'Android 7.0 ve üzeri' : 'Android 7.0 and up',
        applicationCategory: 'CommunicationApplication',
        author: { '@type': 'Organization', name: 'Discord Inc.' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    );
  }

  const platform = platformOf(info.key);
  if (platform) {
    graph.push({
      '@type': 'SoftwareApplication', name: 'Discord', operatingSystem: SYSTEMS[platform], downloadUrl: info.button,
      applicationCategory: 'CommunicationApplication',
      author: { '@type': 'Organization', name: 'Discord Inc.' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    });
  }

  const faq = article.sections.find((s) => s.isFaq);
  if (faq) {
    graph.push({
      '@type': 'FAQPage', '@id': abs(url) + '#faq', inLanguage: lang,
      mainEntity: faq.groups.filter((g) => g.h3).map((g) => ({
        '@type': 'Question', name: g.h3!.text,
        acceptedAnswer: { '@type': 'Answer', text: g.blocks.map((b) => (b.type === 'p' ? plain(b.text) : '')).join(' ').trim() },
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
