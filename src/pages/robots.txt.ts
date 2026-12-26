import { abs } from '../lib/seo';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap-index.xml')}\n`);
