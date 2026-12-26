/** Marks the download cards of the visitor's own computer. Everything works without it. */
const ua = navigator.userAgent;
// An iPad calls itself a Mac, but only the iPad has a touch screen.
const phone = /Android|iPhone|iPad|iPod/i.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const os = phone ? '' : /Windows/i.test(ua) ? 'windows' : /Mac/i.test(ua) ? 'mac' : /Linux|X11/i.test(ua) && !/CrOS/.test(ua) ? 'linux' : '';
// The Canary page has two groups of cards.
if (os) for (const card of document.querySelectorAll(`.dd-card[data-os="${os}"]`)) {
  card.classList.add('is-you');
  card.querySelector<HTMLElement>('.dd-you')!.hidden = false;
}
