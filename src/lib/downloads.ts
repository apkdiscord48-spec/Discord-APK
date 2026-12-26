/** Texts and official links of the device buttons and the desktop downloads on the home and Canary pages. */
import type { Lang } from './pages';

export const DEVICE_ICONS = {
  windows: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  mac: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M2 19h20"/>',
  linux: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  iphone: '<rect x="7" y="2" width="10" height="20" rx="2.500"/><path d="M11 18h2"/>',
};
export const ARROW = '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>';

export const DEVICE_WORDS: Record<Lang, { others: string; yours: string }> = {
  tr: { others: 'Diğer cihazlar', yours: 'Sizin cihazınız' },
  en: { others: 'Other devices', yours: 'Your device' },
};

// Discord's own addresses. They always give the newest version, so never put a fixed version link here.
const INSTALLER = 'https://discord.com/api/downloads/distributions/app/installers/latest';
const PACKAGE = 'https://discord.com/api/download';

type Words = Record<Lang, string>;
/** Stable on the home pages, the two test versions on the Canary pages. */
export type Channel = 'stable' | 'canary' | 'ptb';
interface System { os: 'windows' | 'mac' | 'linux'; title: (app: string) => Words; need: Words; files: { name: string; hint: Words; url: (channel: Channel) => string }[] }
const both = (text: string): Words => ({ tr: text, en: text });

export const APP: Record<Channel, string> = { stable: 'Discord', canary: 'Discord Canary', ptb: 'Discord PTB' };
const installer = (platform: string, arch: string) => (channel: Channel) => `${INSTALLER}?channel=${channel}&platform=${platform}&arch=${arch}`;
/** Discord links deb and tar.gz of the stable version without the channel name. */
const linux = (format: string, short = false) => (channel: Channel) => `${PACKAGE}${short && channel === 'stable' ? '' : `/${channel}`}?platform=linux&format=${format}`;

export const DESKTOP: System[] = [
  {
    os: 'windows',
    title: (app) => ({ tr: `Windows için ${app}`, en: `${app} for Windows` }),
    need: { tr: 'Windows 10 ve üzeri', en: 'Windows 10 or newer' },
    files: [
      { name: 'Windows x64', hint: { tr: 'Çoğu bilgisayar (Intel, AMD)', en: 'Most computers (Intel, AMD)' }, url: installer('win', 'x64') },
      { name: 'Windows ARM64', hint: { tr: 'Snapdragon işlemcili bilgisayarlar', en: 'Computers with a Snapdragon chip' }, url: installer('win', 'arm64') },
    ],
  },
  {
    os: 'mac',
    title: (app) => ({ tr: `Mac için ${app}`, en: `${app} for Mac` }),
    need: { tr: 'macOS 12 ve üzeri', en: 'macOS 12 or newer' },
    // Discord currently answers both with the same universal file.
    files: [
      { name: 'Apple Silicon', hint: { tr: 'M serisi işlemcili Mac', en: 'Macs with an M-series chip' }, url: installer('osx', 'arm64') },
      { name: 'Intel Mac', hint: { tr: 'Intel işlemcili Mac', en: 'Macs with an Intel chip' }, url: installer('osx', 'x64') },
    ],
  },
  {
    os: 'linux',
    title: (app) => ({ tr: `Linux için ${app}`, en: `${app} for Linux` }),
    need: { tr: 'Ubuntu 20.04, Debian 11 ve üzeri', en: 'Ubuntu 20.04, Debian 11 or newer' },
    files: [
      { name: 'deb', hint: both('Ubuntu, Debian, Mint'), url: linux('deb', true) },
      { name: 'rpm', hint: both('Fedora, openSUSE'), url: linux('rpm') },
      { name: 'tar.gz', hint: { tr: 'Diğer dağıtımlar', en: 'Other distributions' }, url: linux('tar.gz', true) },
      { name: 'pkg.tar.zst', hint: both('Arch, Manjaro'), url: linux('pkg.tar.zst') },
    ],
  },
];
