/** First screen, overflow, no JavaScript, reduced motion and layout shift. */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { factRows, isInfo, sources } from './helpers';

/** Fact texts that leave their card, are cut off, or touch each other. */
const cutOff = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.hf-stat, .hf-row')].flatMap((card) => {
  const box = card.getBoundingClientRect();
  const parts = [...card.querySelectorAll('dt, dd')].map((n) => {
    const range = document.createRange();
    range.selectNodeContents(n);
    return { name: n.textContent!, cut: n.scrollWidth > n.clientWidth + 1, r: range.getBoundingClientRect() };
  });
  const button = card.querySelector('.hf-copy')?.getBoundingClientRect();
  return parts.filter((p, i) => p.cut || p.r.left < box.left || p.r.right > box.right + 0.5 || p.r.top < box.top - 0.5 || p.r.bottom > box.bottom + 0.5
    || (button?.width && p.r.right > button.left + 0.5) || (i > 0 && p.r.top < parts[i - 1]!.r.bottom - 3)).map((p) => p.name);
}));

const SIZES = [[1366, 768], [1440, 900], [1280, 720], [390, 844], [360, 800]] as const;

/** Fonts are loaded and the entrance is over, so positions are final. */
const settled = (page: Page) => page.evaluate(() => document.fonts.ready.then(() => Promise.all(document.getAnimations().filter((a) => a.effect!.getTiming().iterations !== Infinity).map((a) => a.finished))).then(() => {}));

/** Texts of the device links and download cards that leave their box or touch their neighbour. */
const tooWide = (page: Page) => page.evaluate(() => {
  const box = (n: Node) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); };
  const bad: string[] = [];
  for (const a of document.querySelectorAll('.hero-devices a, .dd-links a')) {
    const [o, i] = [a.getBoundingClientRect(), box(a)];
    if (i.left < o.left || i.right > o.right || i.top < o.top - 0.5 || i.bottom > o.bottom + 0.5) bad.push(a.textContent!);
  }
  for (const n of document.querySelectorAll('.dd-links a')) if (box(n.firstElementChild!).right > n.lastElementChild!.getBoundingClientRect().left) bad.push(n.textContent!);
  for (const n of document.querySelectorAll('.dd-head')) {
    const badge = n.querySelector('.dd-you')!.getBoundingClientRect();
    if (box(n.children[1]!).right > (badge.width ? badge.left : n.getBoundingClientRect().right) + 0.5) bad.push(n.textContent!);
  }
  return bad;
});

for (const [width, height] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768]] as const) {
  test(`hero order at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const s of sources) {
      await page.goto(s.url);
      await settled(page);
      const parts = await page.evaluate(() => ['.hero-title', '.hero-intro', '.hf-stats', '.hf-list', '.hero .btn', '.hero-devices', '.hero-note', '.hero-phone'].flatMap((q) => {
        const r = document.querySelector(q)?.getBoundingClientRect();
        return r ? [{ q, top: r.top, bottom: r.bottom }] : [];
      }));
      expect(parts.length, s.url).toBe({ 1: 8, 2: 6, 3: 4, 4: 5, 5: 6, w: 6, m: 6, l: 6 }[s.file[0]!] ?? 2);
      // Between 700 and 1099 px the device links may stand beside the button.
      parts.forEach((p, i) => i && expect.soft(p.top, `${s.url} ${parts[i - 1]!.q} before ${p.q}`).toBeGreaterThanOrEqual(p.q === '.hero-devices' && width >= 700 ? parts[i - 1]!.top : parts[i - 1]!.bottom));
      // Same order in the HTML, for keyboards and screen readers.
      expect(await page.locator('.hero').evaluate((h) => [...h.children].map((c) => c.classList[0]))).toEqual(['hero-title', 'hero-intro', 'hf', 'hero-action', 'hero-note', 'hero-phone'].filter((c) => parts.some((p) => p.q.startsWith(`.${c}`) || (c === 'hero-action' && p.q === '.hero .btn'))));
    }
  });
}

test('logo stands left of the heading, centred', async ({ page }) => {
  test.setTimeout(90_000); // Opens every page.
  for (const width of [320, 360, 390, 768, 1366, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const s of sources) {
      await page.goto(s.url);
      const m = await page.evaluate(() => {
        const img = document.querySelector('.hero-title img')!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('.hero-title span')!);
        const lines = [...range.getClientRects()];
        return { gap: Math.min(...lines.map((l) => l.left)) - img.right, off: (img.top + img.bottom) / 2 - (Math.min(...lines.map((l) => l.top)) + Math.max(...lines.map((l) => l.bottom))) / 2, size: [img.width, img.height] };
      });
      expect.soft(m.gap, `${s.url} at ${width}`).toBeGreaterThan(6);
      expect.soft(m.gap, `${s.url} at ${width}`).toBeLessThan(20);
      expect.soft(Math.abs(m.off), `${s.url} at ${width}`).toBeLessThanOrEqual(2);
      expect.soft(m.size[0]).toBe(m.size[1]);
    }
  }
});

for (const [width, height] of SIZES) {
  test(`first screen shows every fact at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const report: string[] = [];
    for (const s of sources) {
      await page.goto(s.url);
      await settled(page);
      const m = await page.evaluate(() => {
        const bar = document.querySelector('.bottombar')!.getBoundingClientRect();
        const limit = bar.height ? bar.top : innerHeight;
        const head = document.querySelector('.header')!.getBoundingClientRect().bottom;
        // On the smallest phones the ad moves the home button below the phone bar. The download button in that bar is always in sight.
        const small = innerWidth <= 360 && !!document.querySelector('.ad-small');
        const parts = [...document.querySelectorAll(`.hero h1, .hero-title img, .hero-intro, .hero dt, .hero dd, .hf-stat, .hf-list${small ? '' : ', .hero .btn'}`)];
        if (small && document.querySelector('.bottombar .is-download')!.getBoundingClientRect().bottom > innerHeight) throw new Error('no download button in sight');
        const boxes = parts.map((n) => n.getBoundingClientRect());
        const size = (q: string) => Math.min(...[...document.querySelectorAll(q)].map((n) => parseFloat(getComputedStyle(n).fontSize)));
        const phone = document.querySelector('.phone')?.getBoundingClientRect();
        return { limit, head, top: Math.min(...boxes.map((b) => b.top)), bottom: Math.max(...boxes.map((b) => b.bottom)), dt: size('.hf dt'), dd: size('.hf-row dd'), small: size('.hf-stat dd'), phone: innerWidth >= 1100 && phone ? phone.bottom : 0, facts: document.querySelectorAll('.hf dt').length };
      });
      expect(m.facts).toBe(factRows(s.body).length);
      expect.soft(await cutOff(page), s.url).toEqual([]);
      expect(m.small).toBeGreaterThanOrEqual(12);
      expect(m.dt).toBeGreaterThanOrEqual(12);
      expect(m.dd).toBeGreaterThanOrEqual(13);
      report.push(`${s.name} ${Math.round(m.bottom)}/${Math.round(m.limit)}`);
      expect.soft(m.top, `${s.url} top`).toBeGreaterThanOrEqual(m.head);
      expect.soft(m.bottom, `${s.url} bottom`).toBeLessThanOrEqual(m.limit);
      expect.soft(m.phone, `${s.url} phone`).toBeLessThanOrEqual(m.limit);
    }
    console.log(`${width}x${height}: ${report.join(', ')}`);
  });
}

/** Text outside the screen, and texts that lie on top of each other. */
const collisions = (page: Page) => page.evaluate(() => {
  const nodes = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main dt, main dd, main th, main td, main .btn, .footer a, .footer p')]
    .filter((n) => (n as HTMLElement).checkVisibility({ visibilityProperty: true }) && !n.closest('.dd-links, .hf-copy, .lang') && !n.querySelector('h1,h2,h3,p,li,dt,dd,td'));
  const items = nodes.map((n) => { const r = document.createRange(); r.selectNodeContents(n); return { n, r: r.getBoundingClientRect() }; }).filter((i) => i.r.width);
  const bad = items.filter(({ n, r }) => !n.closest('.table-wrap') && (r.left < -0.5 || r.right > document.documentElement.clientWidth + 0.5)).map(({ n }) => `outside: ${n.textContent!.slice(0, 40)}`);
  items.sort((a, b) => a.r.top - b.r.top);
  items.forEach((a, i) => { for (let j = i + 1; j < items.length && items[j]!.r.top < a.r.bottom - 5; j++) {
    const b = items[j]!;
    if (!a.n.contains(b.n) && !b.n.contains(a.n) && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2) bad.push(`overlap: ${a.n.textContent!.slice(0, 30)} | ${b.n.textContent!.slice(0, 30)}`);
  } });
  return bad;
});

for (const width of [320, 350, 360, 390, 430, 768, 1024, 1100, 1366, 1440, 1920]) {
  test(`no sideways scrolling, text column, touch targets at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const s of sources) {
      await page.goto(s.url);
      const r = await page.evaluate(() => {
        const small = [...document.querySelectorAll<HTMLElement>('.bottombar a, .bottombar button, .header a, .header button, .reactions button, .pad, .btn, .footer a, .hero-devices a, .dd-links a')]
          .filter((n) => n.offsetParent || n.closest('.bottombar')).filter((n) => n.getBoundingClientRect().height && n.getBoundingClientRect().height < 43.5).map((n) => n.className || n.textContent);
        const col = Math.max(...[...document.querySelectorAll('.block p')].map((p) => p.getBoundingClientRect().width));
        const last = document.querySelector('.footer-legal')!;
        scrollTo(0, document.documentElement.scrollHeight);
        const bar = document.querySelector('.bottombar')!.getBoundingClientRect();
        const tables = innerWidth < 375 ? 0 : [...document.querySelectorAll('.table-wrap')].filter((n) => n.scrollWidth > n.clientWidth).length;
        return { tables, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, small, col, covered: bar.height > 0 && last.getBoundingClientRect().bottom > bar.top, size: parseFloat(getComputedStyle(document.querySelector('.block p')!).fontSize) };
      });
      expect.soft(r.over, `${s.url} at ${width}`).toBeLessThanOrEqual(0);
      expect.soft(await cutOff(page), `facts on ${s.url} at ${width}`).toEqual([]);
      expect.soft(await tooWide(page), `buttons on ${s.url} at ${width}`).toEqual([]);
      expect.soft(await collisions(page), `texts on ${s.url} at ${width}`).toEqual([]);
      if (width < 1100) expect.soft(r.small, `${s.url} at ${width}`).toEqual([]);
      expect.soft(r.tables, `table cut off on ${s.url} at ${width}`).toBe(0);
      expect.soft(r.col).toBeLessThanOrEqual(760.5);
      expect.soft(r.covered).toBe(false);
      expect.soft(r.size).toBeGreaterThanOrEqual(17);
    }
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const width of [1440, 390]) {
    test(`everything shows and works at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const s of sources) {
        await page.goto(s.url);
        const r = await page.evaluate(() => {
          const seen = (n: Element) => (n as HTMLElement).checkVisibility({ opacityProperty: true, visibilityProperty: true }) && n.getBoundingClientRect().height > 0;
          const parts = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main dt, main dd, main td, main img, main .btn')].filter((n) => !n.closest('[data-widget]'));
          return { count: parts.length, hidden: parts.filter((n) => !seen(n)).length, widgets: [...document.querySelectorAll('.needs-js')].filter(seen).length };
        });
        expect(r.count, s.url).toBeGreaterThan(isInfo(s) ? 5 : 40);
        expect(r.hidden, s.url).toBe(0);
        expect(r.widgets, s.url).toBe(0);
      }
      if (width === 390) {
        await page.locator('.bottombar a').first().click();
        await page.locator('#sheet-pages .sheet-pages a').nth(1).click();
        await expect(page).toHaveURL(/discord-login\/$/);
      }
    });
  }
});

test('reduced motion stops the moving effects', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:4321', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('/');
  await page.waitForSelector('#bg[data-running="false"]', { state: 'attached' });
  const shot = () => page.evaluate(() => (document.getElementById('bg') as HTMLCanvasElement).toDataURL());
  const before = await shot();
  await page.mouse.move(1200, 300, { steps: 4 });
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForTimeout(500);
  expect(await shot()).toBe(before);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  expect(await page.locator('.phone').evaluate((n) => (n as HTMLElement).style.cssText)).toBe('');
  await page.keyboard.type('discord');
  await expect(page.locator('.toast')).toContainText(['Gizli partiyi buldunuz!']);
  expect(await page.locator('.confetto').count()).toBe(0);
  await context.close();
});

test('text beside a phone screenshot starts at the top of the picture', async ({ page }) => {
  let checked = 0;
  for (const s of sources) {
    await page.goto(s.url);
    const gaps = await page.locator('.split').evaluateAll((n) => n.map((d) => d.querySelector('.split-text')!.getBoundingClientRect().top - d.querySelector('.shot')!.getBoundingClientRect().top));
    for (const g of gaps) expect.soft(Math.abs(g), s.url).toBeLessThan(1);
    checked += gaps.length;
  }
  expect(checked).toBeGreaterThan(5);
});

for (const width of [768, 1024, 1366, 1440, 1920]) {
  test(`text travels with its screenshot at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 900 });
    let checked = 0;
    let moved = 0;
    for (const s of sources) {
      await page.goto(s.url);
      const r = await page.evaluate(() => {
        const splits = [...document.querySelectorAll('.split')];
        const bad: string[] = [];
        let moved = 0;
        if (!splits.length) return { count: 0, moved, bad };
        const head = document.querySelector('.header')!.getBoundingClientRect().bottom;
        const bar = document.querySelector('.bottombar')!.getBoundingClientRect();
        const floor = bar.height ? bar.top : innerHeight;
        const seen = (b: DOMRect) => Math.min(b.bottom, floor) - Math.max(b.top, head);
        document.documentElement.style.scrollBehavior = 'auto';
        for (let y = 0; y <= document.documentElement.scrollHeight; y += 100) {
          scrollTo(0, y);
          splits.forEach((d, i) => {
            const [row, text, shot] = [d, d.querySelector('.split-text')!, d.querySelector('.shot')!].map((n) => n.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
            if (seen(shot) > 200 && seen(text) < Math.min(100, text.height)) bad.push(`row ${i} at ${y}: ${Math.round(seen(shot))} px of the picture, ${Math.round(seen(text))} px of the text`);
            if (text.top < row.top - 1 || text.bottom > row.bottom + 1 || shot.top < row.top - 1 || shot.bottom > row.bottom + 1) bad.push(`row ${i} at ${y}: left its row`);
            if (Math.min(text.right, shot.right) > Math.max(text.left, shot.left) + 1) bad.push(`row ${i} at ${y}: overlap`);
            if (text.top > row.top + 50) moved++;
          });
        }
        return { count: splits.length, moved, bad };
      });
      expect.soft(r.bad, s.url).toEqual([]);
      checked += r.count;
      moved += r.moved;
    }
    expect(checked).toBeGreaterThan(5);
    expect(moved).toBeGreaterThan(5);
  });
}

for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]] as const) {
  test(`header never covers a heading at ${width}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    for (const s of sources) {
      await page.goto(s.url);
      const bad = await page.evaluate(async () => {
        const out: string[] = [];
        const wide = innerWidth >= 1100;
        // Every link of the table of contents, and every heading the quick switcher can open.
        const links = [...document.querySelectorAll<HTMLAnchorElement>(wide ? '.panel-nav a' : '#sheet-contents .sheet-body a:not([data-close])')];
        const ids = [...new Set([...links.map((a) => a.hash.slice(1)), ...[...document.querySelectorAll('.group[id]')].map((g) => g.id)])];
        if (!links.length) out.push('no links');
        for (const id of ids) {
          scrollTo(0, 0);
          const link = wide && links.find((a) => a.hash.slice(1) === id);
          if (link) link.click(); else { location.hash = ''; location.hash = id; }
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const target = document.getElementById(id)!;
          const h = (target.querySelector('h2, h3') ?? target).getBoundingClientRect();
          if (h.top < document.querySelector('.header')!.getBoundingClientRect().bottom || h.bottom > innerHeight) out.push(`${id}: ${Math.round(h.top)}`);
        }
        return out;
      });
      expect.soft(bad, s.url).toEqual([]);
    }
  });
}

test('nothing jumps while loading and scrolling', async ({ page }) => {
  for (const [w, h] of [[1440, 900], [390, 844]] as const) for (const s of sources.filter((x) => /^[1357]/.test(x.file))) {
    await page.setViewportSize({ width: w, height: h });
    await page.addInitScript(() => {
      (window as any).cls = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(s.url);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
    expect.soft(await page.evaluate(() => (window as any).cls), `${s.url} ${w}`).toBeLessThan(0.05);
  }
});
