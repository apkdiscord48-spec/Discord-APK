/**
 * Makes the header logo, icons and share images from the owner's logo. Colours stay unchanged.
 * Usage: node scripts/make-icons.mjs path/to/folder-with-logo-1024.png
 * Needs Google Chrome for the two share images.
 */
import { copyFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { chromium } from '@playwright/test';

const dir = process.argv[2];
if (!dir) throw new Error('Give the folder that holds logo-1024.png and favicon.ico');
const logo = path.join(dir, 'logo-1024.png');
const out = (f) => path.resolve('public', f);

await copyFile(path.join(dir, 'favicon.ico'), out('favicon.ico'));
await Promise.all([192, 512].map((s) => sharp(logo).resize(s, s).png({ compressionLevel: 9 }).toFile(out(`icon-${s}.png`))));
// The one logo file of the pages: header, hero title and footer (src/components/Logo.astro).
await sharp(logo).resize(192, 192).webp({ lossless: true, effort: 6 }).toFile(out('logo-192.webp'));
// iOS shows transparent corners as black, so they get the site background instead.
await sharp(logo).resize(180, 180).flatten({ background: '#1E1F22' }).png().toFile(out('apple-touch-icon.png'));

const b64 = async (f) => (await readFile(f)).toString('base64');
const font = 'node_modules/@fontsource-variable/figtree/files/figtree-';
const [img, latin, ext] = await Promise.all([b64(logo), b64(`${font}latin-wght-normal.woff2`), b64(`${font}latin-ext-wght-normal.woff2`)]);
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all([['tr', '1-ana-sayfa'], ['en', '1-home']].map(async ([lang, file]) => {
  const h1 = (await readFile(`src/content/${lang}/${file}.md`, 'utf8')).match(/^# (.+)$/m)[1];
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<html lang="${lang}"><style>
    @font-face{font-family:F;font-weight:300 900;src:url(data:font/woff2;base64,${ext})}
    @font-face{font-family:F;font-weight:300 900;src:url(data:font/woff2;base64,${latin});unicode-range:U+20-7E,U+A0-FF,U+131}
    body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:70px;display:flex;align-items:center;gap:60px;overflow:hidden;font-family:F;color:#F2F3F5;
      background:radial-gradient(circle at 92% 8%,#5865F266,transparent 45%),radial-gradient(circle at 5% 100%,#EB459E44,transparent 40%),#313338}
    img{width:250px;height:250px;flex:none} p{margin:0;font-weight:800;font-size:70px;line-height:1.12;letter-spacing:-.02em;text-wrap:balance}
    i{display:block;width:110px;height:12px;border-radius:6px;background:#23A55A;margin-top:34px}
  </style><img src="data:image/png;base64,${img}"><div><p>${h1}</p><i></i></div></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out(`og-${lang}.png`) });
}));
await browser.close();
