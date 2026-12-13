import { getSiteOrigin, PUBLIC_PATHS } from '../src/config/seo.js';

export function createSitemap(siteUrl, productIds = '') {
  const origin = getSiteOrigin(siteUrl);
  if (!origin) return null;
  const ids = [...new Set(productIds.split(',').map((id) => id.trim()).filter((id) => /^\d+$/.test(id)))];
  const paths = [...PUBLIC_PATHS, ...ids.map((id) => `/produk/${id}`)];
  const urls = paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
