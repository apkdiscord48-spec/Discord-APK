import { SITE_NAME } from '../config';
export const GET = () =>
  new Response(JSON.stringify({
    name: SITE_NAME, short_name: SITE_NAME, start_url: '/', lang: 'tr',
    display: 'browser', background_color: '#1E1F22', theme_color: '#1E1F22',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }, null, 2));
