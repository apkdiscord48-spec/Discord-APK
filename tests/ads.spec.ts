import { expect, test } from '@playwright/test';
import { adCount, isInfo, sources } from './helpers';

/** Stands in for the ad network: a frame of the ordered size, like the real code makes. */
const fakeAd = `(() => { const o = window.atOptions, f = document.createElement('iframe'); f.width = o.width; f.height = o.height; f.style.border = 0; f.dataset.key = o.key; document.currentScript.after(f); })()`;
const SIZES = [{ width: 1440, height: 900, ad: '728x90' }, { width: 390, height: 844, ad: '300x250' }, { width: 360, height: 800, ad: '300x250' }];

for (const { width, height, ad } of SIZES) {
  test(`ads at ${width}: right size, no jump, far from the download buttons`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    const asked: string[] = [];
    await page.route('https://bellnewyork.org/**', (r) => { asked.push(r.request().url()); return r.fulfill({ contentType: 'text/javascript', body: fakeAd }); });
    for (const s of sources.filter((x) => !isInfo(x))) {
      asked.length = 0;
      await page.goto(s.url);
      // Nothing is asked from the ad network while the reader is still at the top.
      await page.waitForTimeout(150);
      expect(asked, s.url).toEqual([]);
      const before = await page.locator('.article').evaluate((n: HTMLElement) => n.offsetHeight);
      for (let n = 0; n < adCount(s); n++) {
        const slot = page.locator('[data-ad]').nth(n);
        await slot.scrollIntoViewIfNeeded();
        await expect(slot.locator('iframe')).toHaveCount(1);
        expect(await slot.locator('iframe').evaluate((f: HTMLIFrameElement) => `${f.offsetWidth}x${f.offsetHeight}`)).toBe(ad);
        await expect(slot.locator('.ad-label')).toHaveText(s.lang === 'tr' ? 'Reklam' : 'Advertisement');
      }
      expect(await page.locator('.article').evaluate((n: HTMLElement) => n.offsetHeight), s.url).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), s.url).toBe(0);
      // An ad beside a download button could be taken for one.
      const gap = await page.evaluate(() => {
        const ads = [...document.querySelectorAll('[data-ad]')].map((n) => n.getBoundingClientRect());
        const buttons = [...document.querySelectorAll('main .btn-dl, main .dd a, main [download]')].map((n) => n.getBoundingClientRect());
        return Math.min(9999, ...ads.flatMap((a) => buttons.map((b) => Math.max(b.top - a.bottom, a.top - b.bottom))));
      });
      expect(gap, s.url).toBeGreaterThan(200);
    }
  });
}

test('a blocked ad shows nothing', async ({ page }) => {
  await page.goto('/');
  const label = page.locator('[data-ad]').first().locator('.ad-label');
  await label.scrollIntoViewIfNeeded();
  await expect(label).toBeHidden();
});
