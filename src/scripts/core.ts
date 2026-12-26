/** Shared helpers: page data, storage, toasts, confetti and the level system. */
import type { Strings } from '../i18n/ui';

export const client: { lang: 'tr' | 'en'; page: string; t: Strings } =
  JSON.parse(document.getElementById('client-data')!.textContent!);
export const t = client.t;

export const $$ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

const motion = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => motion.matches;
export const onMotionChange = (fn: () => void) => motion.addEventListener('change', fn);
export const isWide = () => matchMedia('(min-width: 1100px)').matches;

/** localStorage can be blocked or full. The site must work anyway. */
export function load<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem('dapk.' + key)!) as T) ?? fallback; } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem('dapk.' + key, JSON.stringify(value)); } catch { /* not saved, not a problem */ }
}

/** Creates an element with text, class and attributes. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '', attrs: Record<string, string> = {}) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/* ---------- Toasts and confetti ---------- */
const top = () => document.querySelector<HTMLElement>('dialog:modal') ?? document.body;

export function toast(text: string) {
  const box = document.getElementById('toasts')!;
  // An open dialog covers the page, so the message moves into it.
  if (box.parentElement !== top()) top().append(box);
  const node = el('div', 'toast', text);
  box.append(node);
  if (!reduced()) node.animate([{ transform: 'translateY(-24px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  setTimeout(() => node.remove(), 4200);
}

const COLORS = ['#5865F2', '#23A55A', '#F0B232', '#F23F43', '#EB459E', '#00A8FC'];
export function confetti(x = innerWidth / 2, y = innerHeight / 3, count = 36) {
  if (reduced() || document.hidden) return;
  for (let i = 0; i < count; i++) {
    const bit = el('i', 'confetto');
    bit.style.cssText = `left:${x}px;top:${y}px;background:${COLORS[i % 6]}`;
    top().append(bit);
    const angle = Math.random() * Math.PI * 2;
    const far = 60 + Math.random() * 180;
    const dx = Math.cos(angle) * far;
    const dy = Math.sin(angle) * far;
    bit.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${angle * 200}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(${dx * 1.2}px,${dy + 260}px) rotate(${angle * 500}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 600, easing: 'ease-out' }).finished.then(() => bit.remove(), () => bit.remove());
  }
}

/* ---------- Levels ---------- */
const STEPS = [0, 50, 120, 220, 350];
interface Progress { xp: number; done: Record<string, 1>; day: string; games: number }
const progress: Progress = { xp: 0, done: {}, day: '', games: 0, ...load<Partial<Progress>>('progress', {}) };

const levelOf = (xp: number) => STEPS.filter((s) => xp >= s).length;
export const isDone = (id: string) => id in progress.done;

export function drawLevel() {
  const level = levelOf(progress.xp);
  const from = STEPS[level - 1]!;
  const to = STEPS[level];
  for (const bar of $$('[data-userbar]')) {
    const part = (name: string) => bar.querySelector<HTMLElement>(`[data-${name}]`)!;
    part('level-number').textContent = String(level);
    part('level-name').textContent = t.levels[level - 1]!;
    part('level-label').textContent = `${t.level} ${level}`;
    part('xp').textContent = to ? `${progress.xp} / ${to} XP` : `${progress.xp} XP`;
    part('xp-fill').style.transform = `scaleX(${to ? (progress.xp - from) / (to - from) : 1})`;
  }
}

function add(points: number) {
  const before = levelOf(progress.xp);
  progress.xp += points;
  save('progress', progress);
  drawLevel();
  const now = levelOf(progress.xp);
  if (now > before) {
    toast(t.levelToast.replace(/\{\w+\}/, t.levels[now - 1]!));
    confetti();
  }
}

/** Points for a section, quiz question or secret. Each id counts once. */
export function award(id: string, points: number) {
  if (isDone(id)) return false;
  progress.done[id] = 1;
  add(points);
  return true;
}

/** A finished game gives points at most three times a day. */
export function awardGame() {
  const now = new Date();
  const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  if (progress.day !== today) { progress.day = today; progress.games = 0; }
  if (progress.games >= 3) return;
  progress.games++;
  add(20);
}

/* ---------- Dialogs ---------- */
/** Opens a dialog. Close button, tap outside and Esc close it, and focus goes back to the opener. */
export function openDialog(dialog: HTMLDialogElement, opener?: Element | null) {
  if (dialog.open) return;
  if (!dialog.dataset.ready) {
    dialog.dataset.ready = '1';
    dialog.addEventListener('click', (e) => {
      const target = e.target as Element;
      if (target === dialog) dialog.close();
      if (target.closest('[data-close]')) { e.preventDefault(); dialog.close(); }
    });
  }
  dialog.showModal();
  dialog.addEventListener('close', () => {
    const box = document.getElementById('toasts')!;
    if (dialog.contains(box)) document.body.append(box);
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
  }, { once: true });
}
export const closeButton = () => {
  const b = el('button', 'round-btn', '', { type: 'button', 'data-close': '' });
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  b.append(el('span', 'sr', t.close));
  return b;
};
