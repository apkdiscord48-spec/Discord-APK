/** Text, headings, images, links and metadata of every page. */
import { expect, test } from '@playwright/test';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { adCount, factRows, HEADINGS, isGuide, isInfo, mdText, sources, squash, watch } from './helpers';
import { UI } from '../src/i18n/ui';
import { ALL_PAGES, INFO_PAGES, PLATFORM_PAGES } from '../src/lib/pages';

const SITE = 'https://discordapk.app';
const BUTTONS: Record<string, string | undefined> = {
  1: 'https://github.com/apkdiscord48-spec/Discord-APK/releases/download/359.24/discord-359.24.xapk', 2: 'https://discord.com/login', 5: 'https://discord.com/download',
  w: 'https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=win&arch=x64',
  m: 'https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=osx&arch=arm64',
  l: 'https://discord.com/api/download?platform=linux&format=deb',
};

/** The official installers, in page order. They always lead to the newest version. */
const LATEST = 'https://discord.com/api/downloads/distributions/app/installers/latest';
const installers = (channel: string, packages: string[]) => [
  `${LATEST}?channel=${channel}&platform=win&arch=x64`, `${LATEST}?channel=${channel}&platform=win&arch=arm64`,
  `${LATEST}?channel=${channel}&platform=osx&arch=arm64`, `${LATEST}?channel=${channel}&platform=osx&arch=x64`, ...packages,
];
const four = (channel: string) => ['deb', 'rpm', 'tar.gz', 'pkg.tar.zst'].map((f) => `https://discord.com/api/download/${channel}?platform=linux&format=${f}`);
const INSTALLERS: Record<string, string[]> = {
  1: installers('stable', [
    'https://discord.com/api/download?platform=linux&format=deb',
    'https://discord.com/api/download/stable?platform=linux&format=rpm',
    'https://discord.com/api/download?platform=linux&format=tar.gz',
    'https://discord.com/api/download/stable?platform=linux&format=pkg.tar.zst',
  ]),
  5: [...installers('canary', four('canary')), ...installers('ptb', four('ptb'))],
};
// Each guide shows only the files of its own system.
Object.assign(INSTALLERS, { w: INSTALLERS[1]!.slice(0, 2), m: INSTALLERS[1]!.slice(2, 4), l: INSTALLERS[1]!.slice(4) });
const CARD_SECTIONS = { tr: ['Discord Canary Nasıl İndirilir?', 'Discord PTB İndir'], en: ['How to Download Discord Canary', 'Discord PTB Download'] };
const CARDS = { tr: ['Windows için Discord', 'Mac için Discord', 'Linux için Discord'], en: ['Discord for Windows', 'Discord for Mac', 'Discord for Linux'] };

for (const s of sources) {
  const no = s.file[0]!;
  test.describe(`${s.url}`, () => {
    test('text, headings and console', async ({ page }) => {
      const problems = watch(page);
      await page.goto(s.url);
      await expect(page).toHaveTitle(s.title);
      const levels = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll((n) => n.filter((h) => !h.closest('.dd')).map((h) => h.tagName));
      const expected = [...s.body.matchAll(/^(#{1,3}) (.+)$/gm)];
      expect(levels).toEqual(expected.map((m) => `H${m[1]!.length}`));
      expect(levels.length).toBe(HEADINGS[s.name]);
      expect(await page.locator('h1,h2,h3').evaluateAll((n) => n.filter((h) => !h.closest('.dd')).map((h) => h.textContent))).toEqual(expected.map((m) => m[2]));
      expect(await page.locator('.dd h3').allTextContents()).toEqual(no === '1' ? CARDS[s.lang] : []);
      // No level is skipped.
      const ranks = await page.locator('h1,h2,h3,h4,h5,h6').evaluateAll((n) => n.map((h) => Number(h.tagName[1])));
      ranks.forEach((r, i) => expect(r).toBeLessThanOrEqual((ranks[i - 1] ?? 0) + 1));
      // The logo inside the heading is silent for screen readers.
      await expect(page.getByRole('heading', { level: 1, name: expected[0]![2], exact: true })).toHaveCount(1);

      const text = await page.evaluate(() => {
        const main = document.querySelector('main')!.cloneNode(true) as HTMLElement;
        main.querySelectorAll('[data-widget], .again, .hf, .hero-devices, .dd').forEach((n) => n.remove());
        return main.textContent!;
      });
      expect(squash(text)).toBe(squash(mdText(s.body)));

      // Every fact word for word. Only the order is different.
      const facts = await page.locator('.hf dt').evaluateAll((n) => n.map((dt) => [dt.textContent!.trim(), dt.parentElement!.querySelector('dd')!.textContent!.trim()]));
      expect(facts.toSorted()).toEqual(factRows(s.body).toSorted());
      expect(await page.locator('.hf-stat').count()).toBe(isInfo(s) ? 0 : 3);

      const bold = s.body.split(/^## /m)[0]!.match(/\*\*(.+?)\*\*/g) ?? [];
      expect(await page.locator('.hero-intro strong').allTextContents()).toEqual(bold.map((b) => b.replace(/\*\*/g, '')));

      // One paragraph in the file is one paragraph on the page.
      const paragraphs = s.body.split(/\n{2,}/).map((c) => c.trim()).filter((c) => c && !/^(#|\||!|\[\[|\d+\. |- )/.test(c)).length;
      expect(await page.locator('main p').evaluateAll((n) => n.filter((p) => !p.closest('[data-widget], .dd')).length)).toBe(paragraphs);

      const all = await page.locator('body').innerText();
      expect(all).not.toMatch(/\[\[|BUTTON|^>|^---|^(title|meta|url|alt):|APK Rehberi/m);
      await page.waitForTimeout(800);
      expect(problems).toEqual([]);
    });

    test('images', async ({ page }) => {
      await page.goto(s.url);
      const wanted = [...s.body.matchAll(/^!\[(.*)\]\((.*)\)$/gm)].map((m) => [m[1], m[2]]);
      const imgs = await page.locator('main img:not(.hero-title img)').evaluateAll(async (list) => Promise.all((list as HTMLImageElement[]).map(async (i) => {
        i.loading = 'eager';
        await i.decode();
        return { alt: i.alt, src: i.getAttribute('src'), w: i.width, attr: [i.getAttribute('width'), i.getAttribute('height')], real: [String(i.naturalWidth), String(i.naturalHeight)], link: !!i.closest('a') };
      })));
      expect(imgs.map((i) => [i.alt, i.src])).toEqual(wanted);
      for (const i of imgs) {
        expect(i.attr, i.src!).toEqual(i.real);
        expect(i.w, i.src!).toBeLessThanOrEqual(Number(i.real[0]));
        expect(i.link).toBe(false);
      }
      // One logo file for header, hero title and footer, sharp enough for any screen.
      const logos = await page.locator('.logo img, .hero-title img, .footer-logo img').evaluateAll((n) => (n as HTMLImageElement[]).map((i) => [i.getAttribute('src'), i.naturalWidth, i.naturalHeight]));
      expect(logos).toEqual(Array(3).fill(['/logo-192.webp', 192, 192]));
      const html = await (await page.request.get(s.url)).text();
      expect((html.match(/loading="lazy"/g) ?? []).length).toBe(wanted.length - (no === '1' ? 1 : 0));
      expect((html.match(/fetchpriority="high"/g) ?? []).length).toBe(no === '1' ? 1 : 0);
    });

    test('links, buttons and language switch', async ({ page, request }) => {
      await page.goto(s.url);
      const links = await page.locator('a[href]').evaluateAll((n) => (n as HTMLAnchorElement[]).map((a) => ({ href: a.getAttribute('href')!, rel: a.rel, target: a.target })));
      for (const href of new Set(links.map((l) => l.href).filter((h) => h.startsWith('/')))) {
        const res = await request.get(href, { maxRedirects: 0 });
        expect(res.status(), href).toBe(200);
        // A link to one part of a page needs that part to exist.
        const id = href.split('#')[1];
        if (id) expect((await res.text()).split(` id="${id}"`).length, href).toBe(2);
      }
      for (const href of links.map((l) => l.href).filter((h) => h.startsWith('#'))) {
        expect(await page.locator(`[id="${href.slice(1)}"]`).count(), href).toBe(1);
      }
      for (const l of links.filter((x) => /^https?:/.test(x.href))) {
        const file = l.href === BUTTONS[1];
        expect(l.target).toBe(file ? '' : '_blank');
        expect(l.rel).toBe(file ? 'nofollow' : 'nofollow noopener noreferrer');
      }
      // Hero, after the install steps, and the phone bar.
      expect(links.filter((l) => l.href === BUTTONS[1]).length).toBe(no === '1' ? 3 : 0);
      const inText = [...s.body.matchAll(/(?<!!)\[[^\]]+\]\((\/[^)]*)\)/g)].map((m) => m[1]);
      expect(await page.locator('.block a:not(.btn)').evaluateAll((n) => n.filter((a) => !a.closest('.dd')).map((a) => a.getAttribute('href')))).toEqual(inText);

      expect(await page.locator('.dd-links a').evaluateAll((n) => n.map((a) => a.getAttribute('href')))).toEqual(INSTALLERS[no] ?? []);
      expect(await page.locator('.hero-devices a').count()).toBe(no === '1' ? 4 : 0);
      expect(await page.locator('.dd-guide').evaluateAll((n) => n.map((a) => a.getAttribute('href')))).toEqual(no === '1' ? PLATFORM_PAGES.map((p) => p[s.lang]) : []);
      if (no === '1') {
        const order = await page.locator('.dd').evaluate((n) => [n.previousElementSibling!.tagName, n.nextElementSibling!.querySelector('img')!.getAttribute('src'), n.nextElementSibling!.nextElementSibling!.className]);
        expect(order).toEqual(['P', '/images/discord-pc-indir.webp', 'table-wrap']);
      }

      if (no === '5') {
        const places = await page.locator('.dd').evaluateAll((n) => n.map((d) => {
          const block = d.closest('.block')!;
          return [block.querySelector('h2')!.textContent, d.previousElementSibling === block.querySelector('p')];
        }));
        expect(places).toEqual(CARD_SECTIONS[s.lang].map((h) => [h, true]));
      }

      if (isGuide(s)) {
        expect(await page.locator('.dd').evaluate((d) => [d.closest('.block')!.getAttribute('data-section'), d.previousElementSibling === d.closest('.block')!.querySelector('p')])).toEqual(['0', true]);
        await expect(page.locator('.dd-card')).toHaveCount(1);
      }
      // The guides are not in the menus.
      const guides = PLATFORM_PAGES.map((p) => p[s.lang]);
      expect(await page.locator('.header .topnav a, .rail a, .bottombar a, .sheet a, .footer a').evaluateAll((n, g) => n.filter((a) => g.includes(a.getAttribute('href')!)).length, guides)).toBe(0);

      // The three text pages are in the footer and nowhere else.
      const info = INFO_PAGES.map((p) => p[s.lang]);
      expect(await page.locator('.footer .footer-info a').evaluateAll((n) => n.map((a) => [a.getAttribute('href'), a.textContent]))).toEqual(INFO_PAGES.map((p) => [p[s.lang], p.label[s.lang]]));
      expect(await page.locator('.header .topnav a, .rail a, .bottombar a, .sheet a').evaluateAll((n, i) => n.filter((a) => i.includes(a.getAttribute('href')!)).length, info)).toBe(0);
      expect(await page.locator('[href^="mailto:"], .contact').count()).toBe(0);
      if (isInfo(s)) expect(await page.locator('main [data-widget], main .btn, main .hf, main .reactions').count()).toBe(0);

      const main = page.locator('[data-main-button]');
      expect(await main.count()).toBe(no === '1' ? 2 : BUTTONS[no] ? 1 : 0);
      for (const b of await main.all()) {
        await expect(b).toHaveAttribute('href', BUTTONS[no]!);
        await expect(b).toHaveText(s.body.match(/\[\[BUTTON: (.*)\]\]/)![1]!);
      }
      expect(await page.locator('form, input').count()).toBe(0);

      await page.locator('.header [data-lang-switch]').click();
      await expect(page).toHaveURL(`http://localhost:4321${s.alt}`);
      await page.locator('.header [data-lang-switch]').click();
      await expect(page).toHaveURL(`http://localhost:4321${s.url}`);
    });

    test('metadata', async ({ page }) => {
      await page.goto(s.url);
      const attr = (sel: string, name: string) => page.locator(sel).getAttribute(name);
      const tr = SITE + (s.lang === 'tr' ? s.url : s.alt);
      const en = SITE + (s.lang === 'tr' ? s.alt : s.url);
      expect(await attr('html', 'lang')).toBe(s.lang);
      expect(await attr('meta[name=description]', 'content')).toBe(s.meta);
      expect(await attr('meta[name=robots]', 'content')).toBe('index, follow, max-image-preview:large');
      expect(await attr('link[rel=canonical]', 'href')).toBe(SITE + s.url);
      expect(await attr('link[hreflang=tr]', 'href')).toBe(tr);
      expect(await attr('link[hreflang=en]', 'href')).toBe(en);
      expect(await attr('link[hreflang=x-default]', 'href')).toBe(tr);
      expect(await attr('meta[property="og:site_name"]', 'content')).toBe('Discord APK');
      expect(await attr('meta[property="og:image"]', 'content')).toBe(`${SITE}/og-${s.lang}.png`);
      const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'] as Record<string, any>[];
      const types = graph.map((g) => g['@type']);
      expect(types).toEqual(no === '1'
        ? ['WebPage', 'BreadcrumbList', 'Organization', 'WebSite', 'SoftwareApplication', 'FAQPage']
        : isInfo(s) ? ['WebPage', 'BreadcrumbList'] : isGuide(s) ? ['WebPage', 'BreadcrumbList', 'SoftwareApplication', 'FAQPage'] : ['WebPage', 'BreadcrumbList', 'FAQPage']);
      expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|"review"/i);
      if (isInfo(s)) return;
      const faqMd = s.body.split(/^## (?:Sıkça Sorulan Sorular|FAQs)$/m)[1]!;
      const faq = graph.at(-1)!.mainEntity as any[];
      expect(squash(faq.map((q) => q.name + q.acceptedAnswer.text).join(''))).toBe(squash(mdText(faqMd)));
    });

    test('no interface text of the other language', async ({ page }) => {
      await page.goto(s.url);
      const flat = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : flat(v)));
      const own = new Set([...flat(UI[s.lang]), ...ALL_PAGES.map((p) => p.label[s.lang])]);
      const other = s.lang === 'tr' ? 'en' : 'tr';
      const foreign = [...flat(UI[other]), ...ALL_PAGES.map((p) => p.label[other])].filter((x) => !own.has(x));
      const texts = await page.evaluate(() => {
        const out: string[] = [];
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) if (!walk.currentNode.parentElement!.closest('script, article p, article td, article th')) out.push(walk.currentNode.textContent!.trim());
        document.querySelectorAll('[aria-label]').forEach((n) => out.push(n.getAttribute('aria-label')!));
        return out;
      });
      expect(texts.filter((x) => foreign.includes(x))).toEqual([]);
    });
  });
}

test('build output: pages, sitemap, robots, 404 and forbidden names', async ({ page }) => {
  const files = execSync('find dist -name "*.html"').toString().trim().split('\n').sort();
  expect(files).toEqual([...sources.map((s) => `dist${s.url}index.html`), 'dist/404.html'].sort());
  // The owner's title of the Turkish about page uses these words as "guide to Discord APK". They are nowhere else.
  expect(execSync('grep -rlia "APK Rehberi" dist || true').toString().trim()).toBe('dist/hakkimizda/index.html');
  expect(readFileSync('dist/hakkimizda/index.html', 'utf8').replaceAll('Hakkımızda: Discord APK Rehberi Nasıl Hazırlanıyor?', '')).not.toMatch(/APK Rehberi/i);
  expect(execSync('grep -rliaE "lorem ipsum|localhost|127\\.0\\.0\\.1|TODO|FIXME" dist --include="*.html" --include="*.json" --include="*.xml" --include="*.txt" || true').toString()).toBe('');
  expect(execSync('find dist -name "*.xapk" -o -name "*.exe" -o -name "*.dmg" -o -name "*.deb" -o -name "*.rpm"').toString()).toBe('');
  expect(new Set(sources.map((s) => s.title)).size).toBe(22);
  expect(new Set(sources.map((s) => s.meta)).size).toBe(22);
  // Every target of the quick switcher exists.
  for (const lang of ['tr', 'en']) for (const { u } of JSON.parse(readFileSync(`dist/data/${lang}.json`, 'utf8')) as { u: string }[]) {
    const [path, id] = u.split('#');
    const html = readFileSync(`dist${path}index.html`, 'utf8');
    if (id) expect(html.split(` id="${id}"`).length, u).toBe(2);
  }
  expect(execSync('find dist -name "*.zip" -o -name "*.md"').toString()).toBe('');
  expect(readdirSync('dist/images').length).toBe(19);
  for (const f of ['logo-192.webp', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-tr.png', 'og-en.png']) expect(existsSync(`dist/${f}`), f).toBe(true);
  expect(readFileSync('dist/robots.txt', 'utf8')).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  const map = readFileSync('dist/sitemap-0.xml', 'utf8');
  expect([...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort()).toEqual(sources.map((s) => SITE + s.url).sort());
  expect((map.match(/hreflang="tr"/g) ?? []).length).toBe(22);
  expect((map.match(/hreflang="en"/g) ?? []).length).toBe(22);
  expect((map.match(/hreflang="x-default"/g) ?? []).length).toBe(22);
  // Unchanged pages keep their date. The six guides are newer, the two privacy pages are the newest.
  expect((map.match(/<lastmod>2026-12-26/g) ?? []).length).toBe(14);
  expect((map.match(/<lastmod>2026-12-27/g) ?? []).length).toBe(6);
  expect((map.match(/<lastmod>2027-01-01/g) ?? []).length).toBe(2);
  // Four labelled ads on the home pages and one in their download panel, two on the other articles, none on the info pages and the 404 page.
  for (const f of files) {
    const s = sources.find((x) => f === `dist${x.url}index.html`);
    expect(readFileSync(f, 'utf8').split('data-ad=').length - 1, f).toBe(s ? adCount(s) + (s.file[0] === '1' ? 1 : 0) : 0);
  }
  // Google Tag Manager is on every page once, the 404 page included.
  for (const f of files) expect(readFileSync(f, 'utf8').split('googletagmanager.com/gtm.js?id=GTM-T9T8DV6T').length, f).toBe(2);
  expect(readFileSync('dist/_redirects', 'utf8')).toContain('/sitemap.xml /sitemap-index.xml 301');
  // Every page is in llms.txt with its description, and every article gets links from at least two others.
  const llms = readFileSync('dist/llms.txt', 'utf8');
  for (const s of sources) expect(llms).toContain(`(${SITE}${s.url}): ${s.meta}`);
  for (const s of sources.filter((x) => !isInfo(x))) {
    expect(sources.filter((x) => x.url !== s.url && new RegExp(`\\]\\(${s.url}[#)]`).test(x.body)).length, s.url).toBeGreaterThanOrEqual(2);
  }
  const manifest = JSON.parse(readFileSync('dist/site.webmanifest', 'utf8'));
  expect(manifest.name).toBe('Discord APK');

  const res = await page.goto('/does-not-exist/');
  expect(res!.status()).toBe(404);
  expect(await page.locator('h1').count()).toBe(1);
  await expect(page.locator('h1')).toContainText(UI.tr.notFoundTitle);
  await expect(page.locator('h1')).toContainText(UI.en.notFoundTitle);
  await expect(page.getByRole('link', { name: UI.tr.notFoundButton })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: UI.en.notFoundButton })).toHaveAttribute('href', '/en/');
});
