import { writeFile, rm } from 'node:fs/promises';
import { loadEnv } from 'vite';
import { getSiteOrigin } from '../src/config/seo.js';
import { createSitemap } from './sitemap.js';

const env = loadEnv('production', process.cwd(), '');
const origin = getSiteOrigin(env.VITE_SITE_URL);
const sitemap = createSitemap(origin, env.SEO_PRODUCT_IDS);
const robots = 'User-agent: *\nAllow: /\nDisallow: /api/\n';

if (sitemap) {
  await writeFile('dist/sitemap.xml', sitemap);
  await writeFile('dist/robots.txt', `${robots}\nSitemap: ${origin}/sitemap.xml\n`);
  console.log('SEO: sitemap.xml dan robots.txt berhasil dibuat.');
} else {
  await rm('dist/sitemap.xml', { force: true });
  await writeFile('dist/robots.txt', robots);
  console.warn('SEO: isi VITE_SITE_URL dengan domain hosting tetap untuk membuat sitemap.xml.');
}
