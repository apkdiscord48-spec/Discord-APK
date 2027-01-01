/** Everything visitors can play with, by mouse, touch and keyboard, in both languages. */
import { devices, expect, test, type Page } from '@playwright/test';
import { abouts, homes, sources, watch } from './helpers';
import { DOWNLOAD_URL } from '../src/config';
import { QUIZ, UI } from '../src/i18n/ui';

/** Points without those for reading, which can arrive while a test is busy elsewhere. */
const xp = (page: Page) => page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('dapk.progress') ?? '{"xp":0,"done":{}}');
  return (p.xp as number) - 10 * Object.keys(p.done).filter((k) => k.startsWith('read')).length;
});

for (const home of homes) {
  const t = UI[home.lang];
  test.describe(`home ${home.lang}`, () => {
    test('game with the mouse, focus and dialog rules', async ({ page }) => {
      const problems = watch(page);
      await page.clock.install();
      await page.goto(home.url);
      const opener = page.locator('.rail-game');
      await opener.click();
      const game = page.locator('dialog.game');
      await expect(game).toBeVisible();
      await expect(game).toContainText(t.gameRules);
      await page.keyboard.press('Escape');
      await expect(game).toBeHidden();
      await expect(opener).toBeFocused();
      await opener.click();
      await expect(game).toBeVisible();
      await page.mouse.click(5, 5);
      await expect(game).toBeHidden();
      await opener.click();
      await expect(game).toBeVisible();
      // From here time only moves with runFor, so a badge cannot expire between finding and clicking it.
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
      await game.getByRole('button', { name: t.start, exact: true }).click();
      let expected = 0;
      for (let i = 0; i < 12; i++) {
        await page.clock.runFor(700);
        const target = page.locator('.ping:not(.mute)').first();
        if (!(await target.count())) continue;
        const gold = await target.evaluate((n) => n.classList.contains('gold'));
        const b = (await target.boundingBox())!;
        await page.mouse.click(b.x + 28, b.y + 28);
        expected += gold ? 5 : 1;
      }
      expect(expected).toBeGreaterThan(4);
      await expect(page.locator('.game-stats b').nth(1)).toHaveText(String(expected));
      // Grey icons take 3 away, and the score never goes below 0.
      for (let i = 0; i < 40 && !(await page.locator('.ping.mute').count()); i++) await page.clock.runFor(150);
      if (await page.locator('.ping.mute').count()) {
        const b = (await page.locator('.ping.mute').first().boundingBox())!;
        await page.mouse.click(b.x + 28, b.y + 28);
        expected = Math.max(0, expected - 3);
        await expect(page.locator('.game-stats b').nth(1)).toHaveText(String(expected));
      }
      await page.clock.runFor(31_000);
      await expect(game).toContainText(t.gameOver.replace('{n}', String(expected)));
      await expect(game).toContainText(t.record);
      expect(await xp(page)).toBe(20);
      await page.clock.runFor(600);
      await expect(game.getByRole('button', { name: t.again })).toBeFocused();
      // Points for at most three games a day.
      for (let i = 0; i < 3; i++) { await game.getByRole('button', { name: t.again }).click(); await page.clock.runFor(31_600); }
      expect(await xp(page)).toBe(60);
      await game.getByRole('button', { name: t.close }).click();
      await expect(game).toBeHidden();
      expect(problems).toEqual([]);
    });

    test('game with the keyboard', async ({ page }) => {
      await page.goto(home.url);
      await page.locator('.gamecard button').focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('dialog.game').getByRole('button', { name: t.start, exact: true })).toBeFocused();
      await page.keyboard.press('Enter');
      const score = page.locator('.game-stats b').nth(1);
      const until = Date.now() + 14_000;
      while (Date.now() < until && (await score.textContent()) === '0') {
        const to = await page.evaluate(() => {
          const ping = document.querySelector('.ping:not(.mute):last-of-type') ?? [...document.querySelectorAll('.ping:not(.mute)')].at(-1);
          const aim = document.querySelector('.game-aim')!;
          if (!ping) return null;
          const m = (n: Element) => new DOMMatrix(getComputedStyle(n).transform);
          return [m(ping).e - m(aim).e, m(ping).f - m(aim).f];
        });
        if (!to) { await page.waitForTimeout(40); continue; }
        await Promise.all([[to[0]!, 'ArrowRight', 'ArrowLeft'] as const, [to[1]!, 'ArrowDown', 'ArrowUp'] as const].map(async ([d, plus, minus]) => {
          if (Math.abs(d) > 12) await page.keyboard.press(d > 0 ? plus : minus, { delay: Math.abs(d) / 0.43 });
        }));
        await page.keyboard.press(' ');
      }
      expect(Number(await score.textContent())).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(page.locator('.gamecard button')).toBeFocused();
    });

    test('soundboard', async ({ page }) => {
      const problems = watch(page);
      await page.addInitScript(() => {
        const Real = AudioContext;
        (window as any).audios = 0;
        (window as any).AudioContext = class extends Real { constructor() { super(); (window as any).audios++; } };
      });
      await page.goto(home.url);
      const board = page.locator('[data-soundboard]');
      // Directly after the voice chat image.
      expect(await board.evaluate((n) => n.previousElementSibling!.querySelector('.shot:last-child img')!.getAttribute('src'))).toBe('/images/discord-sesli-sohbet.webp');
      await board.scrollIntoViewIfNeeded();
      await expect(board).toHaveAttribute('data-ready', '1');
      expect(await page.evaluate(() => (window as any).audios)).toBe(0);
      for (const [i, name] of t.pads.entries()) {
        const pad = board.getByRole('button', { name, exact: true });
        if (i % 2) await pad.click(); else { await pad.focus(); await page.keyboard.press('Enter'); }
        await expect(board).toHaveAttribute('data-played', String(i));
      }
      expect(await page.evaluate(() => (window as any).audios)).toBe(1);
      await board.getByRole('button', { name: t.mute, exact: true }).click();
      await board.getByRole('button', { name: t.unmute, exact: true }).click();
      await expect(board.getByRole('button', { name: t.mute, exact: true })).toBeVisible();
      expect(problems).toEqual([]);
    });

    test('quick switcher', async ({ page }) => {
      await page.goto(home.url);
      await page.keyboard.press('ControlOrMeta+k');
      const box = page.locator('dialog.switcher');
      await expect(box).toContainText(t.switcherTitle);
      await expect(box.locator('li')).toHaveCount(8);
      await box.locator('input').fill('zzzz');
      await expect(box.getByText(t.noResult)).toBeVisible();
      await box.locator('input').fill('canary');
      await page.keyboard.press('ArrowDown');
      await expect(box.locator('li').nth(1)).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${home.lang === 'en' ? '/en' : '4321'}/discord-canary/$`));
      await page.locator('[data-open-switcher]').click();
      await box.locator('input').fill(home.lang === 'tr' ? 'QR KOD ILE GIRIS' : 'qr code login');
      await box.locator('li a').first().click();
      await expect(page).toHaveURL(/#.*qr/);
      await page.locator('[data-open-switcher]').click();
      await expect(box).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-open-switcher]')).toBeFocused();
    });

    test('reactions, mascot, secret and levels are saved', async ({ page }) => {
      await page.goto(home.url);
      const row = page.locator('[data-reactions]').first();
      await row.locator('button').nth(1).click();
      await row.locator('button').nth(2).focus();
      await page.keyboard.press('Enter');
      const mascot = page.locator('.mascot');
      await expect(mascot).toBeVisible();
      await expect(page.locator('.mascot-bubble')).toBeHidden();
      for (const tip of [...t.tips, t.tips[0]!]) {
        await mascot.getByRole('button', { name: t.tip, exact: true }).click();
        await expect(mascot).toContainText(tip);
      }
      await page.mouse.move(100, 100);
      expect(await mascot.locator('[data-pupils]').getAttribute('transform')).toMatch(/translate\(-/);
      await mascot.getByRole('button', { name: t.gameName }).click();
      await expect(page.locator('dialog.game')).toBeVisible();
      await page.keyboard.press('Escape');
      await mascot.getByRole('button', { name: t.hide }).click();
      await expect(mascot).toHaveCount(0);

      await page.keyboard.type('discord');
      await expect(page.locator('.toast').first()).toHaveText(t.secret);
      await expect(page.locator('#bg')).toHaveAttribute('data-party', '1');
      expect(await xp(page)).toBe(30);
      for (let i = 0; i < 5; i++) await page.locator('[data-secret-tap]').click();
      expect(await xp(page)).toBe(30);

      await page.reload();
      await expect(row.locator('button').nth(1)).toHaveAttribute('aria-pressed', 'true');
      await expect(row.locator('button').nth(2)).toHaveAttribute('aria-pressed', 'true');
      await row.locator('button').nth(1).click();
      await expect(row.locator('button').nth(1)).toHaveAttribute('aria-pressed', 'false');
      await page.waitForTimeout(1200);
      await expect(mascot).toHaveCount(0);
    });

    test('reading gives points, clears the dot and raises the level', async ({ page }) => {
      await page.addInitScript(() => { if (!localStorage.getItem('dapk.progress')) localStorage.setItem('dapk.progress', JSON.stringify({ xp: 45, done: {} })); });
      await page.goto(home.url);
      const first = page.locator('.panel [data-toc="0"]');
      await expect(first).not.toHaveClass(/is-read/);
      await page.locator('[data-section="0"]').evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await expect(first).toHaveClass(/is-read/, { timeout: 8000 });
      await expect(first).toHaveClass(/is-current/);
      await expect(page.locator('.toast').first()).toHaveText(t.levelToast.replace(/\{\w+\}/, t.levels[1]!));
      await expect(page.locator('.panel [data-level-name]')).toHaveText(t.levels[1]!);
      await expect(page.locator('.panel [data-xp]')).toHaveText('55 / 120 XP');
    });
  });

  test.describe(`phone ${home.lang}`, () => {
    const { defaultBrowserType: _, ...pixel } = devices['Pixel 7'];
    test.use({ ...pixel });
    test('sheets, game, soundboard and secret by touch', async ({ page }) => {
      const problems = watch(page);
      await page.goto(home.url);
      const bar = page.locator('.bottombar');
      await bar.getByText(t.contents).tap();
      const contents = page.locator('#sheet-contents');
      await expect(contents).toBeVisible();
      await contents.locator('.channels a').nth(3).tap();
      await expect(contents).toBeHidden();
      const target = page.locator('[data-section="3"] h2');
      await expect(target).toBeInViewport();
      expect((await target.boundingBox())!.y).toBeGreaterThan(60);
      await bar.getByText(t.pages).tap();
      await expect(page.locator('#sheet-pages')).toBeVisible();
      await page.locator('#sheet-pages').getByRole('link', { name: t.close }).tap();
      await expect(page.locator('#sheet-pages')).toBeHidden();
      await expect(page.locator('.mascot')).toHaveCount(0);

      await bar.getByText(t.game).tap();
      const game = page.locator('dialog.game');
      await expect(game.locator('.mascot-svg')).toBeVisible();
      await game.getByRole('button', { name: t.start, exact: true }).tap();
      const ping = page.locator('.ping:not(.mute)');
      await ping.first().waitFor({ state: 'attached' });
      const b = (await ping.first().boundingBox())!;
      await page.touchscreen.tap(b.x + 28, b.y + 28);
      await expect(page.locator('.game-stats b').nth(1)).not.toHaveText('0');
      await game.getByRole('button', { name: t.close }).tap();

      await page.locator('[data-soundboard]').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-soundboard]')).toHaveAttribute('data-ready', '1');
      await page.locator('[data-pad="5"]').tap();
      await expect(page.locator('[data-soundboard]')).toHaveAttribute('data-played', '5');
      const logo = page.locator('[data-secret-tap]');
      for (let i = 0; i < 5; i++) await logo.tap();
      await expect(page.locator('.toast').first()).toBeVisible();
      await expect(page.getByText(t.secret)).toBeVisible();
      expect(problems).toEqual([]);
    });
  });
}

for (const about of abouts) {
  const t = UI[about.lang];
  test(`quiz ${about.lang}`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(about.url);
    const quiz = page.locator('[data-quiz]');
    expect(await quiz.evaluate((n) => n.nextElementSibling!.classList.contains('faq'))).toBe(true);
    await quiz.scrollIntoViewIfNeeded();
    const height = (await quiz.boundingBox())!.height;
    for (const [i, q] of QUIZ[about.lang].entries()) {
      await expect(quiz.locator('.quiz-q')).toHaveText(`${i + 1}. ${q.q}`);
      const right = q.a[q.right]!;
      const wrong = i === 1;
      const choice = quiz.getByRole('button', { name: wrong ? q.a[(q.right + 1) % 3]! : right, exact: true });
      if (i % 2) await choice.click(); else { await choice.focus(); await page.keyboard.press('Enter'); }
      await expect(quiz.locator('.quiz-feedback')).toHaveText(wrong ? t.wrong.replace('{x}', right) : t.correct);
      expect((await quiz.boundingBox())!.height).toBe(height);
      if (i < 4) await quiz.getByRole('button', { name: t.next }).click();
    }
    await expect(quiz.locator('.quiz-final')).toHaveText(t.quizResult.replace('{n}', '4'));
    expect((await quiz.boundingBox())!.height).toBe(height);
    const done = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('dapk.progress')!).done).filter((k) => k.startsWith('quiz')));
    expect(done.length).toBe(4);
    await quiz.getByRole('button', { name: t.quizRestart }).click();
    await expect(quiz.locator('.quiz-q')).toHaveText(`1. ${QUIZ[about.lang][0]!.q}`);
    expect(problems).toEqual([]);
  });
}

for (const home of homes) {
  const t = UI[home.lang];
  test(`download starts without leaving the page ${home.lang}`, async ({ browser }) => {
    for (const phone of [false, true]) {
      const context = await browser.newContext({ baseURL: 'http://localhost:4321', viewport: phone ? { width: 360, height: 800 } : { width: 1440, height: 900 }, hasTouch: phone, isMobile: phone });
      const page = await context.newPage();
      // Same headers as the real address, with a tiny file: the tests never load the 240 MB.
      await context.route(DOWNLOAD_URL, (r) => r.fulfill({ status: 200, contentType: 'application/octet-stream', headers: { 'content-disposition': 'attachment; filename=discord-359.24.xapk' }, body: 'PK' }));
      await page.goto(home.url);
      const links = [page.locator('.hero .btn-dl'), page.locator('.again .btn-dl'), ...(phone ? [page.locator('.bottombar .is-download')] : [])];
      for (const link of links) {
        const label = link.locator('.dl-label');
        const idle = (await label.textContent())!;
        await link.scrollIntoViewIfNeeded();
        const wait = page.waitForEvent('download');
        const from = Date.now();
        await link.click();
        expect((await wait).suggestedFilename()).toBe('discord-359.24.xapk');
        await expect(label).toHaveText(t.downloadStarted);
        // The panel with the ad has its own test.
        await page.locator('#download-panel [data-close]').click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        if (phone) expect((await page.locator('.bottombar').boundingBox())!.height).toBeLessThanOrEqual(60);
        await expect(label).toHaveText(idle, { timeout: 6000 });
        expect(Date.now() - from).toBeGreaterThan(3900);
        await expect(page).toHaveURL(`http://localhost:4321${home.url}`);
        expect(context.pages().length).toBe(1);
      }
      await context.close();
    }
  });
}

test('facts: copy buttons, light and hover', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  // Opens every page and waits for each copy button to reset.
  test.setTimeout(90_000);
  let copied = 0;
  for (const s of sources) {
    await page.goto(s.url);
    const t = UI[s.lang];
    for (const b of await page.locator('.hf-copy').all()) {
      const value = (await b.locator('xpath=../dd').textContent())!;
      await expect(b).toHaveAttribute('aria-label', `${t.copy}: ${value}`);
      if (copied++ % 2) await b.click(); else { await b.focus(); await page.keyboard.press('Enter'); }
      await expect(b).toHaveClass(/is-done/);
      await expect(b).toHaveAttribute('aria-label', t.copied);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value);
      await expect(b).toHaveAttribute('aria-label', `${t.copy}: ${value}`, { timeout: 3000 });
    }
  }
  expect(copied).toBe(12);
  await page.goto('/');
  const card = page.locator('.hf-stat').first();
  await page.waitForTimeout(700);
  const before = (await card.boundingBox())!;
  await card.hover();
  await expect(page.locator('.hf')).toHaveClass(/is-lit/);
  await expect.poll(async () => (await card.boundingBox())!.y).toBeLessThan(before.y - 3);
  expect(await card.evaluate((n) => (n as HTMLElement).style.getPropertyValue('--mx'))).toMatch(/px$/);
  await page.mouse.move(700, 890);
  await expect(page.locator('.hf')).not.toHaveClass(/is-lit/);
  // Endless motion rests off screen.
  await page.evaluate(() => scrollTo(0, 3000));
  await expect(page.locator('.hf')).toHaveClass(/is-resting/);
});

for (const home of homes) {
  test(`device links jump to their section ${home.lang}`, async ({ page }) => {
    for (const [w, h] of [[1440, 900], [390, 844]] as const) {
      await page.setViewportSize({ width: w, height: h });
      for (const [i, picture] of ['discord-pc-indir', 'discord-pc-indir', 'discord-pc-indir', 'discord-iphone'].entries()) {
        await page.goto(home.url);
        const link = page.locator('.hero-devices a').nth(i);
        if (i % 2) await link.click();
        else {
          await link.focus();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          expect(await link.evaluate((n) => getComputedStyle(n).outlineStyle)).toBe('solid');
          await page.keyboard.press('Enter');
        }
        const section = page.locator('.block:target');
        await expect(section.locator(`img[src*="${picture}"]`)).toHaveCount(1);
        const top = () => page.evaluate(() => document.querySelector('.block:target h2')!.getBoundingClientRect().top - document.querySelector('.header')!.getBoundingClientRect().bottom);
        await expect.poll(top).toBeGreaterThan(0);
        await expect.poll(top).toBeLessThan(150);
      }
    }
  });
}

test('badge on the cards of the own computer', async ({ browser }) => {
  const agents: [string, string | null][] = [
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36', 'windows'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', 'mac'],
    ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36', 'linux'],
    ['Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', null],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148', null],
  ];
  for (const [userAgent, os] of agents) for (const js of [true, false]) {
    const context = await browser.newContext({ userAgent, javaScriptEnabled: js, baseURL: 'http://localhost:4321' });
    const page = await context.newPage();
    await page.goto('/');
    await page.goto('/en/discord-canary/');
    await expect(page.locator('.dd-you:visible')).toHaveCount(js && os ? 2 : 0);
    if (js && os) await expect(page.locator(`.dd-card[data-os="${os}"].is-you .dd-you:visible`)).toHaveText(['Your device', 'Your device']);
    await page.goto('/');
    await expect(page.locator('.dd-you:visible')).toHaveCount(js && os ? 1 : 0);
    if (js && os) await expect(page.locator(`.dd-card[data-os="${os}"].is-you .dd-you`)).toHaveText('Sizin cihazınız');
    await context.close();
  }
});
