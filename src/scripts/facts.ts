/** Hero facts: pointer light and copy buttons. Download links: short "started" state. All work without it. */
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';

const hf = document.querySelector<HTMLElement>('.hf');
if (hf) {
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    const cards = hf.querySelectorAll<HTMLElement>('.hf-stat, .hf-list');
    hf.addEventListener('pointermove', (e) => {
      hf.classList.add('is-lit');
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', `${e.clientX - r.left}px`);
        c.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    }, { passive: true });
    hf.addEventListener('pointerleave', () => hf.classList.remove('is-lit'));
  }
  hf.querySelectorAll<HTMLButtonElement>('.hf-copy').forEach((b) => {
    const idle = b.innerHTML;
    const label = b.getAttribute('aria-label')!;
    let timer = 0;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy!); } catch { return; }
      b.classList.add('is-done');
      b.setAttribute('aria-label', b.dataset.done!);
      b.innerHTML = TICK;
      clearTimeout(timer);
      timer = window.setTimeout(() => { b.classList.remove('is-done'); b.innerHTML = idle; b.setAttribute('aria-label', label); }, 1600);
    });
  });
}

// The link itself does the download.
document.querySelectorAll<HTMLAnchorElement>('a[data-started]').forEach((a) => {
  const text = a.querySelector('.dl-label')!;
  const idle = text.textContent;
  a.addEventListener('click', () => {
    if (a.classList.contains('is-started')) return;
    a.classList.add('is-started');
    text.textContent = a.dataset.started!;
    setTimeout(() => { a.classList.remove('is-started'); text.textContent = idle; }, 4000);
  });
});
