/** Five questions, one at a time, with instant feedback. */
import type { Question } from '../i18n/ui';
import { award, confetti, el, t } from './core';

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
};

export function start(root: HTMLElement) {
  const questions: Question[] = JSON.parse(root.dataset.quiz!);
  const stage = root.querySelector<HTMLElement>('[data-quiz-stage]')!;
  let results: boolean[] = [];

  const dots = () => {
    const row = el('div', 'quiz-dots', '', { 'aria-hidden': 'true' });
    questions.forEach((_, i) => row.append(el('i', results[i] === undefined ? (i === results.length ? 'on' : '') : results[i] ? 'ok' : 'no')));
    return row;
  };

  const ask = (focus: boolean) => {
    const n = results.length;
    const { q, a, right } = questions[n]!;
    const answer = a[right]!;
    const title = el('p', 'quiz-q', `${n + 1}. ${q}`, { tabindex: '-1' });
    const feedback = el('p', 'quiz-feedback', '', { role: 'status' });
    const foot = el('div', 'quiz-foot');
    const buttons = shuffle(a).map((text) => {
      const b = el('button', 'quiz-answer', text, { type: 'button' });
      b.addEventListener('click', () => {
        if (b.hasAttribute('aria-disabled')) return;
        const ok = text === answer;
        results.push(ok);
        buttons.forEach((other) => {
          other.setAttribute('aria-disabled', 'true');
          if (other.textContent === answer) other.classList.add('ok');
        });
        if (!ok) b.classList.add('no');
        feedback.textContent = ok ? t.correct : t.wrong.replace('{x}', answer);
        stage.firstElementChild!.replaceWith(dots());
        if (ok) award(`quiz-${n}`, 10);
        if (results.length === questions.length) {
          setTimeout(finish, 1800);
        } else {
          const next = el('button', 'btn', t.next, { type: 'button' });
          next.addEventListener('click', () => ask(true));
          foot.append(next);
        }
      });
      return b;
    });
    stage.replaceChildren(dots(), title, ...buttons, feedback, foot);
    if (focus) title.focus({ preventScroll: true });
  };

  const finish = () => {
    const right = results.filter(Boolean).length;
    const hadFocus = stage.contains(document.activeElement);
    const text = el('p', 'quiz-final', t.quizResult.replace('{n}', String(right)), { role: 'status', tabindex: '-1' });
    const foot = el('div', 'quiz-foot');
    const again = el('button', 'btn', t.quizRestart, { type: 'button' });
    again.addEventListener('click', () => { results = []; ask(true); });
    foot.append(again);
    stage.replaceChildren(dots(), text, foot);
    if (hadFocus) text.focus({ preventScroll: true });
    if (right >= 4) { const r = root.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 120); }
  };

  ask(false);
  root.dataset.ready = '1';
}
