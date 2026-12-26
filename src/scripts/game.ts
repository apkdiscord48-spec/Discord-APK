/** Ping Hunt: catch the notification badges for 30 seconds. */
import { $$, awardGame, closeButton, confetti, el, load, openDialog, reduced, save, t } from './core';

const SECONDS = 30;
const RADIUS = 40; // generous, so fingers hit easily
type Kind = 'ping' | 'gold' | 'mute';
const POINTS: Record<Kind, number> = { ping: 1, gold: 5, mute: -3 };
interface Ping { node: HTMLElement; kind: Kind; x: number; y: number; left: number }

let dialog: HTMLDialogElement | undefined;
let field: HTMLElement, aim: HTMLElement, over: HTMLElement;
const stat: Record<'time' | 'score' | 'combo' | 'best', HTMLElement> = {} as never;

let running = false, raf = 0, last = 0, time = 0, score = 0, combo = 0, sinceHit = 0, nextSpawn = 0;
let pings: Ping[] = [];
const keys = new Set<string>();
const cursor = { x: 0, y: 0 };
let best = load('best', 0);

function build() {
  dialog = el('dialog', 'modal game', '', { 'aria-label': t.gameName, 'data-nosnippet': '' });
  const body = el('div', 'modal-body');
  const head = el('div', 'modal-head');
  head.append(el('p', '', t.gameName), closeButton());
  const stats = el('div', 'game-stats');
  for (const key of ['time', 'score', 'combo', 'best'] as const) {
    const box = el('div');
    box.append(el('span', '', t[key]), (stat[key] = el('b', '', '0')));
    stats.append(box);
  }
  field = el('div', 'game-field', '', { tabindex: '0', role: 'application', 'aria-label': `${t.gameName}. ${t.gameRules}` });
  aim = el('div', 'game-aim');
  aim.hidden = true;
  over = el('div', 'game-over');
  field.append(aim, over);
  body.append(head, stats, field);
  dialog.append(body);
  document.body.append(dialog);

  field.addEventListener('pointerdown', (e) => {
    if (!running) return;
    e.preventDefault();
    field.focus({ preventScroll: true });
    aim.hidden = true;
    const r = field.getBoundingClientRect();
    hit(e.clientX - r.left, e.clientY - r.top);
  });
  dialog.addEventListener('keydown', (e) => {
    if (!running) return;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      keys.add(e.key);
      aim.hidden = false;
    } else if (e.key === ' ' && !(e.target as Element).closest('button')) {
      e.preventDefault();
      if (!e.repeat && !aim.hidden) hit(cursor.x, cursor.y);
    }
  });
  dialog.addEventListener('keyup', (e) => keys.delete(e.key));
  dialog.addEventListener('close', stop);
}

/** Start and result screen inside the field. */
function panel(result: boolean) {
  over.replaceChildren();
  const mascot = document.querySelector('.gamecard .mascot-svg, .mascot .mascot-svg')?.cloneNode(true);
  if (mascot && !result) over.append(mascot);
  if (result) {
    const isRecord = score > best;
    if (isRecord) { best = score; save('best', best); }
    over.append(el('p', 'big', t.gameOver.replace('{n}', String(score))));
    if (isRecord) { over.append(el('p', 'rec', t.record)); confetti(); }
    over.setAttribute('role', 'status');
  } else {
    over.append(el('p', '', t.gameRules));
  }
  const go = el('button', 'btn', result ? t.again : t.start, { type: 'button' });
  go.addEventListener('click', begin);
  over.append(go);
  over.hidden = false;
  show();
  // A short pause, so the last quick tap does not start a new round by accident.
  if (result) { go.disabled = true; setTimeout(() => { go.disabled = false; if (dialog!.open) go.focus(); }, 500); } else go.focus();
}

function show() {
  stat.time.textContent = String(Math.ceil(time));
  stat.score.textContent = String(score);
  stat.combo.textContent = combo > 1 ? `x${combo}` : '0';
  stat.best.textContent = String(best);
}

function clear() {
  pings.forEach((p) => p.node.remove());
  pings = [];
  $$('.game-float', field).forEach((n) => n.remove());
}

function begin() {
  clear();
  time = SECONDS; score = 0; combo = 0; sinceHit = 9; nextSpawn = 0.2;
  cursor.x = field.clientWidth / 2; cursor.y = field.clientHeight / 2;
  place(aim, cursor.x, cursor.y);
  keys.clear();
  over.hidden = true;
  running = true;
  field.focus({ preventScroll: true });
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function stop() {
  running = false;
  cancelAnimationFrame(raf);
  aim.hidden = true;
  clear();
}

const place = (n: HTMLElement, x: number, y: number) => { n.style.transform = `translate(${x}px,${y}px)`; };

function spawn(pace: number) {
  const roll = Math.random();
  const kind: Kind = roll < 0.12 ? 'gold' : roll < 0.32 ? 'mute' : 'ping';
  // Try a few places so badges do not cover each other.
  let x = 0, y = 0;
  for (let i = 0; i < 8; i++) {
    x = 34 + Math.random() * (field.clientWidth - 68);
    y = 34 + Math.random() * (field.clientHeight - 68);
    if (pings.every((p) => Math.hypot(p.x - x, p.y - y) > 66)) break;
  }
  const node = el('div', `ping ${kind}`);
  const face = el('span', '', kind === 'mute' ? '' : kind === 'gold' ? '★' : String(1 + Math.floor(Math.random() * 9)));
  if (kind === 'mute') face.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>';
  node.append(face);
  place(node, x, y);
  field.append(node);
  if (!reduced()) face.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 200 });
  pings.push({ node, kind, x, y, left: (kind === 'gold' ? 1.15 : 1.7) * pace });
}

function hit(x: number, y: number) {
  const near = pings.map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) })).filter((n) => n.d <= RADIUS).sort((a, b) => a.d - b.d)[0]?.p;
  if (!near) { combo = 0; show(); return; }
  pings = pings.filter((p) => p !== near);
  near.node.remove();
  const points = POINTS[near.kind];
  score = Math.max(0, score + points);
  combo = near.kind === 'mute' ? 0 : sinceHit < 1.4 ? combo + 1 : 1;
  sinceHit = 0;
  const label = el('span', 'game-float', points > 0 ? `+${points}` : String(points));
  label.style.color = near.kind === 'gold' ? '#F0B232' : near.kind === 'mute' ? '#FF7B7E' : '#fff';
  field.append(label);
  const at = `translate(${near.x - 12}px,`;
  label.animate([{ transform: `${at}${near.y - 14}px)`, opacity: 1 }, { transform: `${at}${near.y - (reduced() ? 14 : 60)}px)`, opacity: 0 }], { duration: 600 }).finished.then(() => label.remove(), () => {});
  show();
}

function tick(now: number) {
  if (!running) return;
  raf = requestAnimationFrame(tick);
  // A hidden tab stops the frames, and this cap keeps the clock fair afterwards.
  const dt = Math.min(now - last, 100) / 1000;
  last = now;
  time -= dt;
  sinceHit += dt;
  if (combo && sinceHit > 1.4) combo = 0;
  const pace = 1 - 0.45 * (1 - time / SECONDS); // everything gets a little faster
  if ((nextSpawn -= dt) <= 0) { spawn(pace); nextSpawn = 0.62 * pace; }
  pings = pings.filter((p) => {
    if ((p.left -= dt) > 0) { p.node.style.opacity = String(Math.min(1, p.left * 5)); return true; }
    p.node.remove();
    return false;
  });
  if (keys.size) {
    const step = 430 * dt;
    const dir = (a: string, b: string) => (keys.has(b) ? step : 0) - (keys.has(a) ? step : 0);
    cursor.x = Math.max(0, Math.min(field.clientWidth, cursor.x + dir('ArrowLeft', 'ArrowRight')));
    cursor.y = Math.max(0, Math.min(field.clientHeight, cursor.y + dir('ArrowUp', 'ArrowDown')));
    place(aim, cursor.x, cursor.y);
  }
  if (time <= 0) {
    time = 0;
    stop();
    panel(true);
    awardGame();
    return;
  }
  show();
}

export function openGame(from?: Element | null) {
  if (!dialog) build();
  if (dialog!.open) return;
  time = SECONDS; score = 0; combo = 0;
  openDialog(dialog!, from);
  panel(false);
}
