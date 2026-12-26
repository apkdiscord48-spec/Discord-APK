/** Living background: drifting pixel stars and our own shapes on one canvas behind the page. */
import { reduced } from './core';

interface Star { x: number; y: number; z: number; s: number; tw: number }
interface Shape { x: number; y: number; z: number; r: number; kind: number; rot: number; vr: number; vx: number; vy: number; ox: number; oy: number }
interface Pixel { x: number; y: number; vx: number; vy: number; life: number; c: string }

const COLORS = ['#5865F2', '#23A55A', '#F0B232', '#F23F43', '#EB459E', '#00A8FC'];
const canvas = document.createElement('canvas');
canvas.id = 'bg';
canvas.setAttribute('aria-hidden', 'true');
const ctx = canvas.getContext('2d')!;

let w = 0, h = 0, raf = 0, last = 0, partyUntil = 0, slow = 0, started = false;
let stars: Star[] = [], shapes: Shape[] = [], pixels: Pixel[] = [];
const pointer = { x: -999, y: -999, px: 0, py: 0 };

/* Five simple outline shapes, drawn once into small pictures. */
type Draw = (c: CanvasRenderingContext2D) => void;
const draws: Draw[] = [
  (c) => { // controller
    c.beginPath(); c.roundRect(-38, -20, 76, 40, 20); c.stroke();
    c.beginPath(); c.moveTo(-20, -8); c.lineTo(-20, 8); c.moveTo(-28, 0); c.lineTo(-12, 0); c.stroke();
    c.beginPath(); c.arc(16, 5, 3.5, 0, 7); c.arc(25, -5, 3.5, 0, 7); c.fill();
  },
  (c) => { // headphones
    c.beginPath(); c.arc(0, 4, 28, Math.PI, 0); c.stroke();
    c.beginPath(); c.roundRect(-35, 2, 15, 28, 7); c.roundRect(20, 2, 15, 28, 7); c.fill();
  },
  (c) => { // chat bubble
    c.beginPath(); c.roundRect(-34, -26, 68, 44, 15); c.stroke();
    c.beginPath(); c.moveTo(-16, 18); c.lineTo(-20, 33); c.lineTo(0, 18); c.fill();
    for (const x of [-15, 0, 15]) { c.beginPath(); c.arc(x, -4, 4, 0, 7); c.fill(); }
  },
  (c) => { // planet
    c.beginPath(); c.arc(0, 0, 21, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 38, 10, -0.35, 0, 7); c.stroke();
  },
  (c) => { // crystal
    c.beginPath(); c.moveTo(0, -36); c.lineTo(22, -10); c.lineTo(0, 36); c.lineTo(-22, -10); c.closePath();
    c.moveTo(-22, -10); c.lineTo(22, -10); c.moveTo(0, -36); c.lineTo(-7, -10); c.lineTo(0, 36); c.lineTo(7, -10); c.closePath(); c.stroke();
  },
];
const sprites = draws.map((draw, i) => {
  const s = document.createElement('canvas');
  s.width = s.height = 128;
  const c = s.getContext('2d')!;
  c.translate(64, 64); c.scale(1.3, 1.3);
  c.strokeStyle = c.fillStyle = COLORS[(i * 2 + (i > 2 ? 1 : 0)) % 6]!;
  c.lineWidth = 4; c.lineJoin = c.lineCap = 'round';
  draw(c);
  return s;
});

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function build() {
  const small = innerWidth < 1100;
  const weak = (navigator.hardwareConcurrency || 8) <= 4;
  const ratio = Math.min(devicePixelRatio || 1, small || weak ? 1 : 1.5);
  w = innerWidth; h = innerHeight;
  canvas.width = w * ratio; canvas.height = h * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const [nStars, nShapes] = small ? [32, 6] : weak ? [50, 9] : [90, 15];
  stars = Array.from({ length: nStars }, () => ({ x: rnd(0, w), y: rnd(0, h), z: rnd(0.2, 1), s: Math.random() < 0.25 ? 4 : 2, tw: rnd(0, 6) }));
  shapes = Array.from({ length: nShapes }, (_, i) => ({
    x: rnd(0, w), y: rnd(0, h), z: rnd(0.35, 1), r: rnd(24, 46), kind: i % 5,
    rot: rnd(-0.5, 0.5), vr: rnd(-0.12, 0.12), vx: rnd(-7, 7), vy: rnd(-7, 7), ox: 0, oy: 0,
  }));
}

/** Keeps a position on screen while it drifts and scrolls. */
const wrap = (v: number, size: number, pad: number) => ((v + pad) % (size + pad * 2) + size + pad * 2) % (size + pad * 2) - pad;

function draw(time: number, dt: number) {
  const party = time < partyUntil;
  ctx.clearRect(0, 0, w, h);
  if (party) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    for (let i = 0; i <= 3; i++) g.addColorStop(i / 3, `hsl(${(time / 8 + i * 80) % 360} 75% 38%)`);
    ctx.globalAlpha = 0.75; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (dt && Math.random() < 0.2) burst(rnd(0, w), rnd(0, h));
  }
  const sy = scrollY;
  for (const s of stars) {
    s.x += dt * 4 * s.z;
    ctx.globalAlpha = (0.25 + 0.35 * Math.abs(Math.sin(time / 1400 + s.tw))) * (party ? 1.5 : 1);
    ctx.fillStyle = party ? COLORS[(s.tw * 10 | 0) % 6]! : '#DBDEE1';
    ctx.fillRect(wrap(s.x - pointer.px * 12 * s.z, w, 5) | 0, wrap(s.y - sy * 0.05 * s.z - pointer.py * 12 * s.z, h, 5) | 0, s.s, s.s);
  }
  for (const s of shapes) {
    const speed = party ? 8 : 1;
    s.x += s.vx * dt * speed; s.y += s.vy * dt * speed; s.rot += s.vr * dt * speed;
    let x = wrap(s.x - pointer.px * 34 * s.z, w, 70) + s.ox;
    let y = wrap(s.y - sy * 0.12 * s.z - pointer.py * 34 * s.z, h, 70) + s.oy;
    const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy) || 1;
    if (d < 170) { const push = (170 - d) * dt * 3; s.ox += (dx / d) * push; s.oy += (dy / d) * push; }
    s.ox *= 1 - Math.min(1, dt * 1.2); s.oy *= 1 - Math.min(1, dt * 1.2);
    ctx.globalAlpha = party ? 0.95 : 0.16 + 0.2 * s.z;
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot);
    ctx.drawImage(sprites[s.kind]!, -s.r, -s.r, s.r * 2, s.r * 2);
    ctx.restore();
  }
  pixels = pixels.filter((p) => (p.life -= dt) > 0);
  for (const p of pixels) {
    p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c;
    ctx.fillRect(p.x, p.y, 6, 6);
  }
  keepTextClear();
  ctx.globalAlpha = 1;
}

/** Fades the drawing out behind the words of the first screen, so nothing crosses a letter. */
const words = [...document.querySelectorAll('.hero h1, .hero-intro, .hero-note, .hf, .notfound h1')];
function keepTextClear() {
  if (scrollY > h) return;
  ctx.globalCompositeOperation = 'destination-out';
  for (const n of words) {
    const r = n.getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) continue;
    for (const [grow, alpha] of [[14, 0.35], [8, 0.5], [3, 0.8]] as const) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.roundRect(r.left - grow, r.top - grow, r.width + grow * 2, r.height + grow * 2, 12);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function frame(time: number) {
  raf = requestAnimationFrame(frame);
  const dt = time - last;
  if (dt < 30) return; // about 30 pictures per second is enough
  last = time;
  const t0 = performance.now();
  draw(time, Math.min(dt, 80) / 1000);
  // A device that cannot keep up gets fewer shapes.
  slow = performance.now() - t0 > 9 ? slow + 1 : Math.max(0, slow - 1);
  if (slow > 20) { slow = 0; shapes.length = Math.ceil(shapes.length / 2); stars.length = Math.ceil(stars.length / 2); }
}

function burst(x: number, y: number) {
  if (pixels.length > 200) return;
  for (let i = 0; i < 16; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(60, 230);
    pixels.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(0.5, 1), c: COLORS[i % 6]! });
  }
}

/** Starts or stops the motion. With reduced motion one still picture stays. */
export function refresh() {
  cancelAnimationFrame(raf);
  raf = 0;
  canvas.dataset.running = String(!reduced() && !document.hidden);
  if (reduced()) { pixels = []; draw(0, 0); } else if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
}

export function party() {
  if (reduced()) {
    // No motion: the page background simply takes a festive colour for the same time.
    const root = document.documentElement;
    root.style.background = '#5B2A86';
    setTimeout(() => { root.style.background = ''; }, 6000);
    return;
  }
  partyUntil = performance.now() + 6000;
  canvas.dataset.party = '1';
  setTimeout(() => delete canvas.dataset.party, 6000);
}

export function start() {
  if (started) return;
  started = true;
  document.body.prepend(canvas);
  build();
  refresh();
  document.addEventListener('visibilitychange', refresh);
  let timer = 0;
  addEventListener('resize', () => {
    // Phone browsers resize while scrolling, which must not rebuild everything.
    if (innerWidth === w && Math.abs(innerHeight - h) < 160) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => { build(); if (reduced()) draw(0, 0); }, 150);
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX; pointer.y = e.clientY;
    pointer.px = e.clientX / w - 0.5; pointer.py = e.clientY / h - 0.5;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });
  document.addEventListener('click', (e) => {
    if (reduced() || (e.target as Element).closest('a, button, input, dialog, .block, .widget, .header, .rail, .panel, .footer, .hf, .phone, .mascot')) return;
    burst(e.clientX, e.clientY);
  });
}
