/** Lighthouse on mobile for both home pages. Test visits are kept out of Google Analytics and Adsterra. Usage: node scripts/lighthouse.mjs [path ...] */
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
const paths = process.argv.length > 2 ? process.argv.slice(2) : ['/', '/en/'];
const chrome = await launch({ chromeFlags: ['--headless=new'] });
for (const path of paths) {
  const { lhr } = await lighthouse(`http://localhost:4321${path}`, { port: chrome.port, blockedUrlPatterns: ['*google-analytics.com/*', '*bellnewyork.org/*'], onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
  const score = Object.values(lhr.categories).map((c) => `${c.title} ${Math.round(c.score * 100)}`).join(', ');
  const value = (id) => lhr.audits[id].displayValue;
  console.log(`${path}: ${score} | LCP ${value('largest-contentful-paint')}, CLS ${value('cumulative-layout-shift')}, TBT ${value('total-blocking-time')}, FCP ${value('first-contentful-paint')}`);
  const weak = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative');
  for (const a of weak) console.log(`  - ${a.id}: ${a.title} ${a.displayValue ?? ''} ${JSON.stringify(a.details?.items?.slice(0, 3) ?? '').slice(0, 300)}`);
}
await chrome.kill();
