import { DOWNLOAD_URL } from '../config';

export type Lang = 'tr' | 'en';
/** The five article pages. 'about' is "What is Discord?". */
export type ArticleKey = 'home' | 'login' | 'about' | 'status' | 'canary';
/** Simple text pages, linked in the footer only. */
export type InfoKey = 'about-us' | 'privacy' | 'disclaimer';
export type PageKey = ArticleKey | InfoKey;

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
}

/** The five pages, in navigation order. */
export const PAGES: PageInfo<ArticleKey>[] = [
  { key: 'home', tr: '/', en: '/en/', label: { tr: 'Discord APK', en: 'Discord APK' }, button: DOWNLOAD_URL },
  { key: 'login', tr: '/discord-giris/', en: '/en/discord-login/', label: { tr: 'Discord Giriş', en: 'Discord Login' }, button: 'https://discord.com/login' },
  { key: 'about', tr: '/discord-nedir/', en: '/en/what-is-discord/', label: { tr: 'Discord Nedir?', en: 'What Is Discord?' } },
  { key: 'status', tr: '/discord-acildi-mi/', en: '/en/is-discord-banned-in-turkey/', label: { tr: 'Açıldı mı?', en: 'Is It Banned?' } },
  { key: 'canary', tr: '/discord-canary/', en: '/en/discord-canary/', label: { tr: 'Canary', en: 'Canary' }, button: 'https://discord.com/download' },
];

/** Footer links after the five pages. They are not part of any other navigation. */
export const INFO_PAGES: PageInfo<InfoKey>[] = [
  { key: 'about-us', tr: '/hakkimizda/', en: '/en/about/', label: { tr: 'Hakkımızda', en: 'About' } },
  { key: 'privacy', tr: '/gizlilik/', en: '/en/privacy/', label: { tr: 'Gizlilik', en: 'Privacy' } },
  { key: 'disclaimer', tr: '/yasal-uyari/', en: '/en/disclaimer/', label: { tr: 'Yasal Uyarı', en: 'Disclaimer' } },
];
export const ALL_PAGES: PageInfo[] = [...PAGES, ...INFO_PAGES];
export const isInfo = (key: PageKey): key is InfoKey => INFO_PAGES.some((p) => p.key === key);

/** Links to other sites open in a new tab and pass no ranking or referrer. */
export const EXTERNAL = { target: '_blank', rel: 'nofollow noopener noreferrer' } as const;
