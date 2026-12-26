/** Six sounds made with the Web Audio API. Nothing plays before a tap. */
import { $$, reduced, t } from './core';

let audio: AudioContext | undefined;
let master: GainNode;

/** One tone that slides from one pitch to another. */
function tone(type: OscillatorType, from: number, to: number, length: number, volume = 0.3, delay = 0) {
  const at = audio!.currentTime + delay;
  const osc = audio!.createOscillator();
  const gain = audio!.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** Short noise, the rattle of the drum. */
function noise(length: number) {
  const buffer = audio!.createBuffer(1, audio!.sampleRate * length, audio!.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const src = audio!.createBufferSource();
  const gain = audio!.createGain();
  gain.gain.value = 0.25;
  src.buffer = buffer;
  src.connect(gain).connect(master);
  src.start();
}

const sounds = [
  () => tone('square', 880, 880, 0.14, 0.12),
  () => { tone('sine', 170, 45, 0.32, 0.8); noise(0.16); },
  () => tone('sawtooth', 1500, 110, 0.32, 0.16),
  () => { tone('sine', 220, 720, 0.16, 0.35); tone('sine', 260, 860, 0.16, 0.25, 0.17); },
  () => { tone('triangle', 82, 55, 0.7, 0.8); tone('sawtooth', 82, 55, 0.5, 0.08); },
  () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, i === 3 ? 0.5 : 0.16, 0.3, i * 0.13)),
];

export function start(root: HTMLElement) {
  let muted = false;
  const mute = root.querySelector<HTMLButtonElement>('[data-mute]')!;
  mute.addEventListener('click', () => {
    muted = !muted;
    // The text already says what the button does next, so there is no pressed state to announce.
    mute.lastElementChild!.textContent = muted ? t.unmute : t.mute;
    mute.classList.toggle('is-muted', muted);
    if (audio) master.gain.value = muted ? 0 : 0.7;
  });
  for (const pad of $$<HTMLButtonElement>('[data-pad]', root)) {
    pad.addEventListener('click', () => {
      if (!reduced()) { pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); }
      if (!audio) {
        audio = new AudioContext();
        master = audio.createGain();
        master.gain.value = muted ? 0 : 0.7;
        master.connect(audio.destination);
      }
      void audio.resume();
      sounds[Number(pad.dataset.pad)]!();
      root.dataset.played = pad.dataset.pad;
    });
    pad.addEventListener('animationend', (e) => { if (e.animationName === 'ring') pad.classList.remove('hit'); });
  }
  root.dataset.ready = '1';
}
