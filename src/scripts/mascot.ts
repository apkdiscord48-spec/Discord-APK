/** The little red helper in the corner. Tips appear only after a click. */
import { $$, el, isWide, onMotionChange, reduced, save, t } from './core';

const SVG = `<svg class="mascot-svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
<ellipse cx="24" cy="58" rx="7" ry="4" fill="#B32A2D"/><ellipse cx="40" cy="58" rx="7" ry="4" fill="#B32A2D"/><circle cx="32" cy="31" r="26" fill="#F23F43"/>
<path d="M14 22a20 20 0 0 1 12-10" fill="none" stroke="#FF9B9D" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="31" r="7" fill="#fff"/><circle cx="41" cy="31" r="7" fill="#fff"/>
<g data-pupils><circle cx="23" cy="31" r="3.500" fill="#1E1F22"/><circle cx="41" cy="31" r="3.500" fill="#1E1F22"/></g></svg>`;

export function start(openGame: (from?: Element | null) => void) {
  if (document.querySelector('.mascot')) return;
  const box = el('div', 'mascot', '', { 'data-nosnippet': '' });
  const bubble = el('div', 'mascot-bubble');
  bubble.hidden = true;
  const tip = el('p', '', '', { role: 'status' });
  const row = el('div', 'mascot-row');
  const play = el('button', '', t.gameName, { type: 'button' });
  const hide = el('button', '', t.hide, { type: 'button' });
  row.append(play, hide);
  bubble.append(tip, row);
  const button = el('button', 'mascot-btn', '', { type: 'button', 'aria-label': t.tip });
  button.innerHTML = SVG;
  box.append(bubble, button);
  document.body.append(box);

  let next = 0;
  button.addEventListener('click', () => {
    bubble.hidden = false;
    tip.textContent = t.tips[next++ % t.tips.length]!;
    if (!reduced()) button.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(.95,1.08)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  });
  play.addEventListener('click', () => openGame(button));
  hide.addEventListener('click', () => {
    save('mascot-hidden', true);
    removeEventListener('pointermove', look);
    box.remove();
    document.getElementById('main')!.focus({ preventScroll: true });
  });

  const [pupils] = $$('[data-pupils]', box);
  function look(e: PointerEvent) {
    if (reduced() || !isWide()) return;
    const r = button.getBoundingClientRect();
    const dx = e.clientX - r.left - 32, dy = e.clientY - r.top - 31, d = Math.hypot(dx, dy) || 1;
    const k = Math.min(3, d / 20);
    pupils!.setAttribute('transform', `translate(${(dx / d) * k} ${(dy / d) * k})`);
  }
  addEventListener('pointermove', look, { passive: true });
  onMotionChange(() => pupils!.removeAttribute('transform'));
}
