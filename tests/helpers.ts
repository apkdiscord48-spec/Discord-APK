import { readFileSync, readdirSync } from 'node:fs';
import type { Page } from '@playwright/test';

export interface Source { file: string; lang: 'tr' | 'en'; url: string; alt: string; title: string; meta: string; body: string; name: string }

/** Reads the twenty-two .md files on its own, without the site's parser. */
export const sources: Source[] = (['tr', 'en'] as const).flatMap((lang) =>
  readdirSync(`src/content/${lang}`).sort().map((file) => {
    const raw = readFileSync(`src/content/${lang}/${file}`, 'utf8');
    const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
    const field = (k: string) => front!.match(new RegExp(`^${k}: "(.*)"$`, 'm'))![1]!;
    return { file, lang, body: body!, url: field('url'), alt: field('alt'), title: field('title'), meta: field('meta'), name: `${lang}-${file[0]}` };
  }));

/** H1, H2 and H3 of each file, counted by hand. */
export const HEADINGS: Record<string, number> = { 'tr-1': 19, 'en-1': 18, 'tr-2': 22, 'en-2': 22, 'tr-3': 13, 'en-3': 13, 'tr-4': 16, 'en-4': 16, 'tr-5': 13, 'en-5': 13, 'tr-6': 4, 'en-6': 4, 'tr-7': 4, 'en-7': 4, 'tr-8': 3, 'en-8': 3, 'tr-w': 28, 'en-w': 28, 'tr-m': 23, 'en-m': 23, 'tr-l': 22, 'en-l': 22 };
/** About, privacy and disclaimer: text only. */
export const isInfo = (s: Source) => /^[678]/.test(s.file);
/** Ads on a page: none on the info pages, four on the home pages (the first above the download button), two on the other articles. */
export const adCount = (s: Source) => isInfo(s) ? 0 : s.file[0] === '1' ? 4 : 2;
/** Windows, Mac and Linux guides. */
export const isGuide = (s: Source) => /^[wml]/.test(s.file);
export const homes = sources.filter((s) => s.file[0] === '1');
export const abouts = sources.filter((s) => s.file[0] === '3');

export const squash = (s: string) => s.replace(/\s+/g, '');

/** The fact table of a page: [label, value] per row, without its label row. */
export const factRows = (body: string) => body.split(/^## /m)[0]!.split('\n').filter((l) => l.startsWith('|')).slice(2)
  .map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));

/** The plain text of a .md file, without Markdown signs and without the fact table, which is checked on its own. */
export function mdText(body: string) {
  const hero = body.search(/^## /m);
  return body.split('\n').map((line, i, all) => {
    if (/^\|[-| ]+\|$/.test(line) || /^!\[/.test(line)) return '';
    if (line.startsWith('|')) return /^# /m.test(body) && all.slice(0, i).join('\n').length < hero ? '' : line.replace(/\|/g, ' ');
    return line.replace(/^#{1,3} |^> |^- |^\d+\. /, '').replace(/^\[\[BUTTON: (.*)\]\]$/, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '');
  }).join(' ');
}

/** Collects console messages, page errors, failed and foreign requests. */
export function watch(page: Page) {
  const problems: string[] = [];
  // The tests never reach Google or the ad network (see playwright.config.ts), so only these failed requests are expected.
  const expected = (url: string) => url === 'https://www.googletagmanager.com/gtm.js?id=GTM-T9T8DV6T' || url.startsWith('https://bellnewyork.org/22/');
  page.on('console', (m) => !expected(m.location().url) && problems.push(`console ${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => { if (!expected(r.url()) && !/^(http:\/\/localhost:4321|data:|blob:)/.test(r.url())) problems.push(`foreign request ${r.url()}`); });
  return problems;
}
