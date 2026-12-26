/** Real pixel size of every article image, and how wide it is shown. */
export type ImageKind = 'phone' | 'medium' | 'wide';
export interface ImageInfo { w: number; h: number; kind: ImageKind; show: number }

const phone = (h: number): ImageInfo => ({ w: 720, h, kind: 'phone', show: 300 });
const wide = (w: number, h: number): ImageInfo => ({ w, h, kind: 'wide', show: w });

export const IMAGES: Record<string, ImageInfo> = {
  'discord-apk-indir': phone(1500),
  'discord-sunucular-ve-kanallar': phone(1500),
  'discord-sesli-sohbet': phone(1500),
  'discord-mobil-ekran-paylasimi': { w: 720, h: 340, kind: 'medium', show: 360 },
  'discord-apk-kurulum': phone(1500),
  'discord-apk-son-surum': phone(1160),
  'discord-apk-kaldirma': phone(940),
  'discord-pc-indir': wide(1600, 1000),
  'discord-iphone': phone(1500),
  'discord-web-giris': wide(1000, 600),
  'discord-telefon-giris': phone(1500),
  'discord-qr-kod-giris': phone(957),
  'discord-hesap-acma': wide(800, 780),
  'discord-iki-adimli-dogrulama': wide(1600, 582),
  'discord-sunucu-kurma': wide(1600, 1000),
  'discord-nitro': wide(1554, 909),
  'discord-sunucu-durumu': wide(960, 800),
  'discord-update-failed-hatasi': wide(800, 670),
  'discord-canary': { w: 560, h: 190, kind: 'medium', show: 560 },
};

export function imageInfo(src: string): ImageInfo {
  const info = IMAGES[src.replace(/^\/images\/|\.webp$/g, '')];
  if (!info) throw new Error(`No size known for image ${src}. Add it to src/lib/images.ts.`);
  return info;
}
