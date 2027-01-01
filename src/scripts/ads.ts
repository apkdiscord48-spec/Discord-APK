/** Puts the Adsterra code into one reserved ad slot. */
let last: Promise<unknown> = Promise.resolve();

/** One after another: every banner reads its settings from the same global name. */
export function start(slot: HTMLElement) {
  last = last.then(() => fill(slot));
}

function fill(slot: HTMLElement) {
  const box = slot.querySelector<HTMLElement>('.ad-box')!;
  const { ad: host, native, wide, box: medium, small } = slot.dataset;
  const script = document.createElement('script');
  script.dataset.cfasync = 'false';
  if (native) {
    const holder = document.createElement('div');
    holder.id = `container-${native}`;
    script.src = `${host}/21/${native}`;
    box.append(holder);
  } else {
    const [key, width, height] = small ? [small, 320, 50] : box.clientWidth >= 728 ? [wide!, 728, 90] : [medium!, 300, 250];
    Object.assign(window, { atOptions: { key, format: 'iframe', height, width, params: {} } });
    script.src = `${host}/22/${key}`;
  }
  return new Promise<void>((done) => {
    script.onload = () => done();
    // Ad blocker or network fault: the slot goes away in the download panel and while it is still below the screen. Later it only turns invisible, so the text never jumps.
    script.onerror = () => {
      if (slot.closest('dialog') || slot.getBoundingClientRect().top > innerHeight) slot.remove(); else slot.style.visibility = 'hidden';
      done();
    };
    box.prepend(script);
  });
}
