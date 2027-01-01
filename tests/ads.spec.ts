import { expect, test } from '@playwright/test';
import { DOWNLOAD_URL } from '../src/config';
import { UI } from '../src/i18n/ui';
import { adCount, homes, isInfo, sources } from './helpers';

/** Stands in for the ad network: a frame of the ordered size, like the real code makes. */
const fakeAd = `(() => { const o = window.atOptions, f = document.createElement('iframe'); f.width = o.width; f.height = o.height; f.style.border = 0; f.dataset.key = o.key; document.currentScript.after(f); })()`;
const SIZES = [{ width: 1440, height: 900, ad: '728x90' }, { width: 390, height: 844, ad: '300x250' }, { width: 360, height: 800, ad: '300x250' }];

for (const { width, height, ad } of SIZES) {
  test(`ads at ${width}: right size, no jump, apart from the download buttons`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    const asked: string[] = [];
    await page.route('https://bellnewyork.org/**', (r) => { asked.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: fakeAd }); });
    for (const s of sources.filter((x) => !isInfo(x))) {
      asked.length = 0;
      await page.goto(s.url);
      // At the top only the small ad below the download button is asked for, and only on the home pages.
      const home = s.file[0] === '1';
      if (home) await expect(page.locator('.ad-small iframe')).toHaveCount(1);
      await page.waitForTimeout(150);
      expect(asked.length, s.url).toBe(home ? 1 : 0);
      if (home) {
        const m = await page.evaluate(() => {
          const [ad, button, facts, links] = ['.ad-small .ad-box', '.hero .btn-dl', '.hero .hf', '.hero-devices'].map((q) => document.querySelector(q)!.getBoundingClientRect());
          return { above: button!.top - facts!.bottom, gap: ad!.top - Math.max(button!.bottom, links!.bottom), sameLink: document.querySelector('.hero .btn-dl')!.getAttribute('href') };
        });
        // Nothing between the facts and the button, the ad clear of every link, and the button still starts the file itself.
        expect(m.above, s.url).toBeLessThanOrEqual(20);
        expect(m.gap, s.url).toBeGreaterThanOrEqual(20);
        expect(m.sameLink).toMatch(/\.xapk$/);
      }
      const before = await page.locator('.article').evaluate((n: HTMLElement) => n.offsetHeight);
      for (let n = 0; n < adCount(s); n++) {
        const slot = page.locator('main [data-ad]').nth(n);
        await slot.scrollIntoViewIfNeeded();
        await expect(slot.locator('iframe')).toHaveCount(1);
        expect(await slot.locator('iframe').evaluate((f: HTMLIFrameElement) => `${f.offsetWidth}x${f.offsetHeight}`)).toBe(home && n === 0 ? '320x50' : ad);
        await expect(slot.locator('.ad-label')).toHaveText(s.lang === 'tr' ? 'Reklam' : 'Advertisement');
      }
      expect(await page.locator('.article').evaluate((n: HTMLElement) => n.offsetHeight), s.url).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s.url).toBe(0);
      // The bigger ads stay far away from every download button.
      const gap = await page.evaluate(() => {
        const ads = [...document.querySelectorAll('main [data-ad]:not([data-small])')].map((n) => n.getBoundingClientRect());
        const buttons = [...document.querySelectorAll('main .btn-dl, main .dd a, main [download]')].map((n) => n.getBoundingClientRect());
        return Math.min(9999, ...ads.flatMap((a) => buttons.map((b) => Math.max(b.top - a.bottom, a.top - b.bottom))));
      });
      expect(gap, s.url).toBeGreaterThan(200);
    }
  });
}

for (const { width, height } of SIZES) {
  test(`download panel at ${width}: the file starts, then a closable ad`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: 'http://localhost:4321', viewport: { width, height }, hasTouch: width < 700, isMobile: width < 700 });
    const page = await context.newPage();
    await page.route('https://bellnewyork.org/**', (r) => r.fulfill({ contentType: 'text/javascript', body: fakeAd }));
    await context.route(DOWNLOAD_URL, (r) => r.fulfill({ status: 200, contentType: 'application/octet-stream', headers: { 'content-disposition': 'attachment; filename=discord-359.24.xapk' }, body: 'PK' }));
    for (const s of homes) {
      await page.goto(s.url);
      const panel = page.locator('#download-panel');
      await expect(panel).toBeHidden();
      const button = page.locator('.hero .btn-dl');
      const file = page.waitForEvent('download');
      await button.click();
      expect((await file).suggestedFilename()).toBe('discord-359.24.xapk');
      await expect(panel).toBeVisible();
      await expect(panel.locator('.modal-head p')).toHaveText(UI[s.lang].downloadStarted);
      await expect(panel.locator('iframe')).toHaveCount(1);
      await page.waitForTimeout(300);
      const m = await panel.evaluate((d) => {
        const [f, c, p] = ['iframe', '[data-close]', null].map((q) => (q ? d.querySelector(q)! : d).getBoundingClientRect());
        return { size: `${f!.width}x${f!.height}`, gap: f!.top - c!.bottom, inside: f!.left >= p!.left && f!.right <= p!.right && p!.top >= 0 && p!.bottom <= innerHeight, scroll: d.scrollHeight - d.clientHeight };
      });
      expect(m.size).toBe('300x250');
      expect(m.gap).toBeGreaterThan(40);
      expect(m.inside).toBe(true);
      expect(m.scroll).toBe(0);
      await expect(panel.locator('[data-close]')).toBeFocused();
      await panel.locator('[data-close]').click();
      await expect(panel).toBeHidden();
      await expect(button).toBeFocused();
      // Nothing else happened: same page, no new tab.
      await expect(page).toHaveURL(`http://localhost:4321${s.url}`);
      expect(context.pages().length).toBe(1);
    }
    await context.close();
  });
}

for (const how of ['refused', 'answered with an empty script']) for (const { width, height } of [...SIZES, { width: 1276, height: 718 }, { width: 1920, height: 1080 }]) {
  test(`a blocked ad leaves no gap at ${width}: ${how}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('https://bellnewyork.org/**', (r) => (how === 'refused' ? r.abort() : r.fulfill({ contentType: 'text/javascript', body: '' })));
    for (const s of homes) {
      await page.goto(s.url);
      // The slot at the download button is gone completely.
      await expect(page.locator('.ad-small')).toHaveCount(0, { timeout: 8000 });
      // The others close or turn invisible as the reader passes them.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
      await expect.poll(() => page.locator('main .ad-label').evaluateAll((all) => all.filter((n) => getComputedStyle(n).visibility !== 'hidden').length), { timeout: 15_000 }).toBe(0);
    }
  });
}
