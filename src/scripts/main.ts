/** Loaded at page start. Keep this small: everything playful is imported only when needed. */
import './facts';
import './device';
import { $$, award, client, confetti, drawLevel, isDone, isWide, load, onMotionChange, openDialog, reduced, save, t, toast } from './core';

drawLevel();

/* ---------- Openers: game, quick switcher, phone sheets ---------- */
const openGame = (from?: Element | null) => import('./game').then((m) => m.openGame(from));
const openSwitcher = (from?: Element | null) => import('./switcher').then((m) => m.openSwitcher(from));

document.addEventListener('click', (e) => {
  const target = e.target as Element;
  const game = target.closest('[data-open-game]');
  if (game) return void openGame(game);
  const search = target.closest('[data-open-switcher]');
  if (search) return void openSwitcher(search);
  const sheet = target.closest<HTMLElement>('[data-sheet]');
  if (sheet) {
    e.preventDefault();
    openDialog(document.getElementById(sheet.dataset.sheet!) as HTMLDialogElement, sheet);
    return;
  }
  // A link inside a sheet closes the sheet first, then jumps.
  const link = target.closest<HTMLAnchorElement>('.sheet .channels a');
  if (link) {
    e.preventDefault();
    link.closest('dialog')!.close();
    location.hash = link.hash;
  }
});

/* ---------- Keyboard: Ctrl+K, and the secret word ---------- */
let typed = '';
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    void openSwitcher(document.activeElement);
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || (e.target as Element).closest?.('input, textarea, dialog')) return;
  typed = (typed + e.key.toLowerCase()).slice(-7);
  // A Turkish keyboard has two i keys, both are fine.
  if (typed.replace('ı', 'i') === 'discord') { typed = ''; party(); }
});

let taps: number[] = [];
document.querySelector('[data-secret-tap]')?.addEventListener('click', () => {
  const now = Date.now();
  taps = [...taps.filter((x) => now - x < 4000), now];
  if (taps.length >= 5) { taps = []; party(); }
});

function party() {
  toast(t.secret);
  award('secret', 30);
  confetti(innerWidth * 0.3);
  confetti(innerWidth * 0.7);
  void startBackground().then((bg) => bg.party());
}

/* ---------- Contents: current section, unread dots, points for reading ---------- */
const sections = $$('[data-section]');
const tocLinks = $$<HTMLAnchorElement>('[data-toc]');
const readId = (i: number) => `read-${client.page}-${i}`;
const markRead = (i: number) => tocLinks.filter((a) => a.dataset.toc === String(i)).forEach((a) => a.classList.add('is-read'));
sections.forEach((_, i) => isDone(readId(i)) && markRead(i));

let current = -1;
let queued = false;
function spy() {
  queued = false;
  const line = innerHeight * 0.35;
  let now = -1;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < line) now = i; });
  if (now === current) return;
  current = now;
  for (const a of tocLinks) {
    const on = a.dataset.toc === String(now);
    a.classList.toggle('is-current', on);
    if (!on) { a.removeAttribute('aria-current'); continue; }
    a.setAttribute('aria-current', 'true');
    const box = a.closest<HTMLElement>('.panel-nav');
    if (box) {
      const gap = a.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (gap < 70 || gap > box.clientHeight - 50) box.scrollTop += gap - box.clientHeight / 2;
    }
  }
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
if (sections.length) requestAnimationFrame(spy);

/** Read = its end was on screen and it was visible for at least 2.5 seconds in total. */
const visible = new Map<number, { ms: number; end: boolean }>();
const onScreen = new Set<number>();
if (sections.length) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const i = sections.indexOf(e.target as HTMLElement);
      if (e.isIntersecting) onScreen.add(i); else onScreen.delete(i);
    }
  }, { rootMargin: '-15% 0px' });
  sections.forEach((s, i) => { if (!isDone(readId(i))) io.observe(s); });
  setInterval(() => {
    if (document.hidden) return;
    for (const i of onScreen) {
      const v = visible.get(i) ?? { ms: 0, end: false };
      v.ms += 500;
      v.end ||= sections[i]!.getBoundingClientRect().bottom <= innerHeight + 90;
      visible.set(i, v);
      if (v.end && v.ms >= 2500) {
        io.unobserve(sections[i]!);
        onScreen.delete(i);
        markRead(i);
        award(readId(i), 10);
      }
    }
  }, 500);
}

/* ---------- Emoji reactions ---------- */
const mine = load<Record<string, 1>>('reactions', {});
for (const row of $$('[data-reactions]')) {
  $$<HTMLButtonElement>('button', row).forEach((b, i) => {
    const id = `${row.dataset.reactions}-${i}`;
    if (mine[id]) b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', () => {
      const on = !mine[id];
      if (on) mine[id] = 1; else delete mine[id];
      b.setAttribute('aria-pressed', String(on));
      save('reactions', mine);
      if (!on || reduced()) return;
      b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45) rotate(-10deg)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    });
  });
}

/* ---------- Scroll motion: runs once per element, text is never hidden beforehand ---------- */
if (!reduced()) {
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      if (reduced() || boundingClientRect.top < innerHeight * 0.4) continue;
      if (target.matches('.steps')) [...target.children].forEach((li, i) => setTimeout(() => li.classList.add('lit'), 200 + i * 220));
      else if (target.matches('.shot')) target.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 500, easing: ease });
      else target.animate([{ transform: 'translateY(28px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: ease });
    }
  });
  $$('.block, .steps, .shot').forEach((n) => seen.observe(n));
}

/* ---------- Phone in the hero tilts with the pointer ---------- */
const phone = document.querySelector<HTMLElement>('[data-tilt] .phone');
if (phone && matchMedia('(hover: hover)').matches) {
  const hero = phone.closest('.hero') as HTMLElement;
  const tilt = (x: number, y: number) => { phone.style.setProperty('--ry', `${x}deg`); phone.style.setProperty('--rx', `${y}deg`); };
  hero.addEventListener('pointermove', (e) => {
    if (reduced()) return;
    const r = phone.getBoundingClientRect();
    const k = (v: number) => Math.max(-1, Math.min(1, v));
    tilt(k((e.clientX - r.left - r.width / 2) / 500) * 14, k((r.top + r.height / 2 - e.clientY) / 500) * 12);
  });
  hero.addEventListener('pointerleave', () => { if (!reduced()) tilt(0, 0); });
}
// Endless CSS motion stops while its element is off screen or the tab is hidden.
for (const n of $$('.hero-phone, .hf, .btn-dl')) {
  let onView = true;
  const run = () => n.classList.toggle('is-resting', !onView || document.hidden);
  new IntersectionObserver(([e]) => { onView = e!.isIntersecting; run(); }).observe(n);
  document.addEventListener('visibilitychange', run);
}

/* ---------- Load on sight: soundboard and quiz ---------- */
const lazy = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    lazy.unobserve(target);
    if (target.matches('[data-soundboard]')) void import('./soundboard').then((m) => m.start(target as HTMLElement));
    else void import('./quiz').then((m) => m.start(target as HTMLElement));
  }
}, { rootMargin: '300px' });
$$('[data-soundboard], [data-quiz]').forEach((n) => lazy.observe(n));

/* ---------- Ads: loaded only when the reader comes near them ---------- */
const nearAd = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    nearAd.unobserve(target);
    void import('./ads').then((m) => m.start(target as HTMLElement));
  }
}, { rootMargin: '300px 0px' });
$$('[data-ad]:not([data-small])').forEach((n) => nearAd.observe(n));
/** The one on the first screen waits until the page itself is ready, so it does not slow it down. */
const firstAd = () => $$('[data-small]').forEach((n) => nearAd.observe(n));
if (document.readyState === 'complete') firstAd(); else addEventListener('load', firstAd, { once: true });
/** The link starts the file. The panel comes a moment later, so a double tap never lands on the ad. Too narrow screens have no room for it. */
const panel = document.getElementById('download-panel') as HTMLDialogElement | null;
if (panel) $$('a[data-started]').forEach((a) => a.addEventListener('click', () => setTimeout(() => innerWidth > 351 && openDialog(panel, a), 700)));

/* ---------- After the page is ready: background, then the mascot on wide screens ---------- */
let background: Promise<typeof import('./background')> | undefined;
function startBackground() {
  background ??= import('./background').then((m) => { m.start(); return m; });
  return background;
}
onMotionChange(() => void startBackground().then((m) => m.refresh()));

const whenIdle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 600));
const later = () => whenIdle(() => {
  void startBackground();
  const mascot = () => { if (isWide() && !load('mascot-hidden', false)) void import('./mascot').then((m) => m.start(openGame)); };
  mascot();
  matchMedia('(min-width: 1100px)').addEventListener('change', mascot);
});
if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
