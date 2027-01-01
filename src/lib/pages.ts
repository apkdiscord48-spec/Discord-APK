import { DOWNLOAD_URL } from '../config';

export type Lang = 'tr' | 'en';
/** The five article pages. 'about' is "What is Discord?". */
export type ArticleKey = 'home' | 'login' | 'about' | 'status' | 'canary';
/** Simple text pages, linked in the footer only. */
export type InfoKey = 'about-us' | 'privacy' | 'disclaimer';
/** Download guides per computer system, linked from the download cards of the home pages. */
export type PlatformKey = 'windows' | 'mac' | 'linux';
export type PageKey = ArticleKey | PlatformKey | InfoKey;

/** Day of the last real change to the page texts. Search engines read it, so change it only together with the texts. */
export const TEXTS_UPDATED = '2026-12-26';

export interface PageInfo<K extends PageKey = PageKey> {
  key: K;
  tr: string;
  en: string;
  /** Navigation label per language. */
  label: Record<Lang, string>;
  /** Target of [[BUTTON: ...]]. Pages without a button have none. */
  button?: string;
  /** Day of the last text change, when it is not TEXTS_UPDATED. */
  updated?: string;
}

/** The five pages, in navigation order. */
export const PAGES: PageInfo<ArticleKey>[] = [
  { key: 'home', tr: '/', en: '/en/', label: { tr: 'Discord APK', en: 'Discord APK' }, button: DOWNLOAD_URL },
  { key: 'login', tr: '/discord-giris/', en: '/en/discord-login/', label: { tr: 'Discord Giriş', en: 'Discord Login' }, button: 'https://discord.com/login' },
  { key: 'about', tr: '/discord-nedir/', en: '/en/what-is-discord/', label: { tr: 'Discord Nedir?', en: 'What Is Discord?' } },
  { key: 'status', tr: '/discord-acildi-mi/', en: '/en/is-discord-banned-in-turkey/', label: { tr: 'Açıldı mı?', en: 'Is It Banned?' } },
  { key: 'canary', tr: '/discord-canary/', en: '/en/discord-canary/', label: { tr: 'Canary', en: 'Canary' }, button: 'https://discord.com/download' },
];

const LATEST = 'https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable';
/** They stay out of the menus, so the five main pages keep their navigation. */
export const PLATFORM_PAGES: PageInfo<PlatformKey>[] = [
  { key: 'windows', tr: '/discord-indir-windows/', en: '/en/discord-for-windows/', label: { tr: 'Windows İçin Discord', en: 'Discord for Windows' }, button: `${LATEST}&platform=win&arch=x64`, updated: '2026-12-27' },
  { key: 'mac', tr: '/discord-indir-mac/', en: '/en/discord-for-mac/', label: { tr: 'Mac İçin Discord', en: 'Discord for Mac' }, button: `${LATEST}&platform=osx&arch=arm64`, updated: '2026-12-27' },
  { key: 'linux', tr: '/discord-indir-linux/', en: '/en/discord-for-linux/', label: { tr: 'Linux İçin Discord', en: 'Discord for Linux' }, button: 'https://discord.com/api/download?platform=linux&format=deb', updated: '2026-12-27' },
];
export const platformOf = (key: PageKey) => PLATFORM_PAGES.find((p) => p.key === key)?.key;

/** Footer links after the five pages. They are not part of any other navigation. */
export const INFO_PAGES: PageInfo<InfoKey>[] = [
  { key: 'about-us', tr: '/hakkimizda/', en: '/en/about/', label: { tr: 'Hakkımızda', en: 'About' } },
  { key: 'privacy', tr: '/gizlilik/', en: '/en/privacy/', label: { tr: 'Gizlilik', en: 'Privacy' }, updated: '2027-01-01' },
  { key: 'disclaimer', tr: '/yasal-uyari/', en: '/en/disclaimer/', label: { tr: 'Yasal Uyarı', en: 'Disclaimer' } },
];
export const ALL_PAGES: PageInfo[] = [...PAGES, ...PLATFORM_PAGES, ...INFO_PAGES];
export const isInfo = (key: PageKey): key is InfoKey => INFO_PAGES.some((p) => p.key === key);

/** Links to other sites open in a new tab and pass no ranking or referrer. */
export const EXTERNAL = { target: '_blank', rel: 'nofollow noopener noreferrer' } as const;
