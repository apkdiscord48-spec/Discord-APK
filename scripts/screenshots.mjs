/** Takes pictures of all pages at both review sizes. Usage: node scripts/screenshots.mjs outputFolder [full] */
import { chromium } from '@playwright/test';
const [out, mode] = process.argv.slice(2);
const urls = ['/', '/discord-giris/', '/discord-nedir/', '/discord-acildi-mi/', '/discord-canary/', '/en/', '/en/discord-login/', '/en/what-is-discord/', '/en/is-discord-banned-in-turkey/', '/en/discord-canary/', '/404.html', '/hakkimizda/', '/gizlilik/', '/yasal-uyari/', '/en/about/', '/en/privacy/', '/en/disclaimer/'];
const jobs = urls.flatMap((u, i) => [[1440, 900], [390, 844]].map(([w, h]) => ({ u, i, w, h })));
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all([0, 1, 2].map(async () => {
  for (let j; (j = jobs.shift()); ) {
    const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, isMobile: j.w < 500, hasTouch: j.w < 500 });
    await page.goto('http://localhost:4321' + j.u);
    await page.waitForTimeout(900);
    if (mode === 'full') {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); });
      await page.waitForTimeout(900);
    }
    await page.screenshot({ path: `${out}/${String(j.i).padStart(2, '0')}-${j.w}${mode === 'full' ? '-full' : ''}.png`, fullPage: mode === 'full' });
    await page.close();
  }
}));
await browser.close();
