/** Everything you may want to change later lives in this one file. */

/** The live address, without a slash at the end. */
export const SITE_URL = 'https://discordapk.app';

/** Used in the logo alt text, web manifest, Open Graph and JSON-LD, in both languages. */
export const SITE_NAME = 'Discord APK';

/** The file itself: a click on the download button of the home pages starts it at once. */
export const DOWNLOAD_URL = 'https://github.com/apkdiscord48-spec/Discord-APK/releases/download/359.24/discord-359.24.xapk';

/** Leave empty to show no contact address anywhere. */
export const CONTACT_EMAIL = '';

/** Google Tag Manager container. Google Analytics 4 runs inside it. Leave empty to switch both off, and then change the privacy pages too. */
export const GTM_ID = 'GTM-T9T8DV6T';

/**
 * Adsterra ads. The keys come from GET CODE in the Adsterra account. Set ADS to null to switch all ads off, and then change the privacy pages too.
 * Banners only: no popunder, no social bar and no ad links on the download buttons. A download button starts the file itself, then a closable panel with an ad opens on the same page.
 */
export const ADS: { host: string; wide: string; box: string; small: string; native: string } | null = {
  host: 'https://bellnewyork.org',
  /** 728x90, where there is room for it. */
  wide: '4c6e99f36c6afa91011779d99d5a3da5',
  /** 300x250, on phones. */
  box: 'b41964e83ecdcf91cd6e5aa3fdc60d09',
  /** 320x50, above the download button of the home pages. Empty = no ad there. */
  small: '65a7d89e40a37be08990c1d56fa68b70',
  /**
   * Native banner, off: in our check it showed gambling and dating ads. Empty = the second place shows a banner too.
   * To switch it on: 'f72f453bc5f4823d1d9364c31b8ac781'
   */
  native: '',
};

/** Proves to Google Search Console that this site is yours. Do not remove it, or Google drops the verification. */
export const GOOGLE_VERIFICATION = '6ZSZ1lpOFoS236y6b6S8Fds89V3cjcASKGzwIUZnKA8';
