/**
 * Look of the hero facts per page: which facts become the three highlight cards, in which order
 * the others follow, and their icons. Labels and values themselves always come from the .md files.
 */
import type { ArticleKey, PlatformKey } from './pages';

/** Line icons drawn for the facts, on a 24 x 24 grid. */
export const FACT_ICONS = {
  tag: '<path d="M20 13 13 20a1.800 1.800 0 0 1-2.500 0L3.500 13V4h9L20 11a1.500 1.500 0 0 1 0 2z"/><path d="M8 8.500h.01"/>',
  box: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>',
  star: '<path d="m12 3 2.800 5.800 6.200.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.200-.8z"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  android: '<path d="M5 17a7 7 0 0 1 14 0zM7.500 7l1.800 3M16.500 7l-1.800 3"/><path d="M9.500 14h.01M14.500 14h.01"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.500 5l-3 14"/>',
  package: '<rect x="3.500" y="6" width="17" height="12" rx="3"/><path d="M7.500 10h4M7.500 14h9"/>',
  price: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9.200c-.6-1-1.600-1.400-2.800-1.400-1.600 0-2.800.8-2.800 2.100 0 2.900 5.800 1.400 5.800 4.300 0 1.300-1.300 2.200-3 2.200-1.400 0-2.500-.6-3.100-1.600M12 6v12"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  lock: '<rect x="5" y="11" width="14" height="9.500" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><path d="M14 14h2.500v2.500M20 14v6h-6"/>',
  undo: '<path d="M8 6 4 10l4 4"/><path d="M4 10h10a5.500 5.500 0 0 1 0 11h-3"/>',
  trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
  key: '<circle cx="8" cy="15" r="4.500"/><path d="m11.500 11.500 8-8M16 7l3 3"/>',
  shield: '<path d="M12 3 5 6v5.500c0 4.500 3 7.700 7 9.500 4-1.800 7-5 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.200 10"/>',
  people: '<circle cx="9" cy="8.500" r="3.500"/><path d="M3 20a6 6 0 0 1 12 0M16 5.300a3.500 3.500 0 0 1 0 6.400M17.500 14.500A6 6 0 0 1 21 20"/>',
  age: '<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 16c2 0 2-1.500 4-1.500S10 16 12 16s2-1.500 4-1.500S18 16 20 16M12 11V7M12 4v.01"/>',
  rocket: '<path d="M12 15 9 12c1-4.500 4-8 10.500-8.500C19 10 15.500 14 12 15zM9 12l-4 .5 2-3.500 3-.5M12 15l-.5 4 3.500-2 .5-3M5 19l2.500-2.500"/>',
  chat: '<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z"/><path d="M8.500 10h7"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',
  crown: '<path d="m4 8 4 4 4-7 4 7 4-4-1.500 10.500h-13z"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
  devices: '<rect x="3" y="5" width="13" height="10" rx="2"/><path d="M7 19h5"/><rect x="15" y="10" width="6" height="10" rx="1.800"/>',
  gavel: '<path d="m13 4 6 6M10 7l6 6M14.500 5.500l-6 6 3 3 6-6M10 13l-6 6M12 21h8"/>',
  hash: '<path d="M9 4 7 20M17 4l-2 16M4.500 9h16M3.500 15h16"/>',
  law: '<path d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v15H7.500A2.500 2.500 0 0 0 5 20.500zM5 20.500A2.500 2.500 0 0 0 7.500 21H19v-3"/>',
  flask: '<path d="M10 3.500v6L4.500 18A2 2 0 0 0 6.200 21h11.600a2 2 0 0 0 1.700-3L14 9.500v-6M8.500 3.500h7M7.500 15h9"/>',
};
type IconName = keyof typeof FACT_ICONS;

interface Stat {
  /** Row in the fact table of the .md file, counted from 0. */
  row: number;
  icon: IconName;
  tone: 'brand' | 'green' | 'amber' | 'blue' | 'pink' | 'red';
  /** Part of the value shown large. Without it the whole value is large. */
  big?: RegExp;
  /** Words need a smaller size than numbers. */
  word?: boolean;
  dot?: 'live' | 'red';
  /** Fills five stars from a value like "4,4 / 5". */
  stars?: boolean;
}
interface Row {
  row: number;
  icon: IconName;
  copy?: boolean;
  /** Full width everywhere, or on phones only. */
  wide?: 'always' | 'phone';
}

export const FACT_LOOK: Record<ArticleKey | PlatformKey, { stats: Stat[]; rows: Row[] }> = {
  home: {
    stats: [
      { row: 0, icon: 'tag', tone: 'brand', big: /^[\d.]+/, dot: 'live' },
      { row: 2, icon: 'box', tone: 'green', big: /\d+ MB/ },
      { row: 6, icon: 'star', tone: 'amber', big: /^[\d.,]+ \/ 5/, stars: true },
    ],
    rows: [
      { row: 1, icon: 'calendar' }, { row: 3, icon: 'android' }, { row: 4, icon: 'code' },
      { row: 5, icon: 'package', copy: true }, { row: 7, icon: 'price' }, { row: 8, icon: 'download' },
    ],
  },
  login: {
    stats: [
      { row: 2, icon: 'qr', tone: 'brand' }, { row: 5, icon: 'undo', tone: 'green' }, { row: 6, icon: 'trash', tone: 'pink' },
    ],
    rows: [
      { row: 0, icon: 'link', copy: true, wide: 'always' }, { row: 1, icon: 'key' }, { row: 3, icon: 'shield' },
      { row: 4, icon: 'people' }, { row: 7, icon: 'age' },
    ],
  },
  about: {
    stats: [
      { row: 4, icon: 'people', tone: 'brand', word: true }, { row: 2, icon: 'rocket', tone: 'green', word: true },
      { row: 8, icon: 'age', tone: 'amber', big: /\d+/ },
    ],
    rows: [
      { row: 0, icon: 'chat' }, { row: 1, icon: 'person' }, { row: 3, icon: 'crown' },
      { row: 5, icon: 'globe' }, { row: 6, icon: 'devices' }, { row: 7, icon: 'price' },
    ],
  },
  status: {
    stats: [
      { row: 0, icon: 'lock', tone: 'red', word: true, dot: 'red' }, { row: 2, icon: 'calendar', tone: 'brand', word: true },
      { row: 1, icon: 'shield', tone: 'blue', word: true },
    ],
    rows: [
      { row: 3, icon: 'gavel' }, { row: 4, icon: 'hash' }, { row: 5, icon: 'law' }, { row: 7, icon: 'rocket' },
      { row: 6, icon: 'globe', wide: 'always' },
    ],
  },
  canary: {
    stats: [
      { row: 0, icon: 'flask', tone: 'amber', big: /^\S+/ }, { row: 1, icon: 'rocket', tone: 'blue', big: /^\S+/ },
      { row: 6, icon: 'price', tone: 'green', word: true },
    ],
    rows: [
      { row: 3, icon: 'link', copy: true, wide: 'phone' }, { row: 4, icon: 'link', copy: true, wide: 'phone' },
      { row: 2, icon: 'devices' }, { row: 7, icon: 'person' }, { row: 5, icon: 'android', wide: 'always' },
    ],
  },
  windows: {
    stats: [
      { row: 0, icon: 'devices', tone: 'blue', word: true }, { row: 1, icon: 'code', tone: 'brand', word: true },
      { row: 2, icon: 'box', tone: 'green', big: /\d+ MB/ },
    ],
    rows: [
      { row: 3, icon: 'package', copy: true, wide: 'phone' }, { row: 4, icon: 'rocket' }, { row: 5, icon: 'chat' },
      { row: 6, icon: 'price' }, { row: 7, icon: 'person' },
    ],
  },
  mac: {
    stats: [
      { row: 0, icon: 'devices', tone: 'brand', word: true }, { row: 1, icon: 'code', tone: 'pink', word: true },
      { row: 2, icon: 'box', tone: 'green', big: /\d+ MB/ },
    ],
    rows: [
      { row: 3, icon: 'package', copy: true, wide: 'phone' }, { row: 4, icon: 'rocket' }, { row: 5, icon: 'chat' },
      { row: 6, icon: 'price' }, { row: 7, icon: 'person' },
    ],
  },
  linux: {
    stats: [
      { row: 0, icon: 'box', tone: 'green', big: /^\d/ }, { row: 1, icon: 'code', tone: 'blue', word: true },
      { row: 2, icon: 'rocket', tone: 'amber', word: true },
    ],
    rows: [
      { row: 3, icon: 'package', wide: 'always' }, { row: 4, icon: 'devices' }, { row: 5, icon: 'download' },
      { row: 6, icon: 'price' }, { row: 7, icon: 'person' },
    ],
  },
};

/** Icon colours of the panel, in turn. */
export const ROW_COLOURS = ['#8ea1ff', '#4ade80', '#fbbf24', '#f9a8d4', '#5cc8ff', '#c4b5fd'];
