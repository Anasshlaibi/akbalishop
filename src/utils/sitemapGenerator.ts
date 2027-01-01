import { Product } from '../types';
import { SITE_DOMAIN, productPath } from '../seo/routes';
import { absolute } from '../seo/pageMeta';
import { escapeXml } from './googleMerchantFeed';

// Google ignores "priority" and "changefreq", so only real facts are listed
export function generateSitemapXml(products: Product[], paths: string[], english: Product[] = []): string {
  const day = (d?: string) => (d || '').slice(0, 10);
  const listed = products.filter(p => p.isActive !== false && !p.seoNoindex);
  const inEnglish = english.filter(p => p.isActive !== false && !p.seoNoindex);
  const newest = listed.map(p => day(p.updatedAt)).sort().pop();
  const url = (loc: string, lastmod?: string, image?: string) =>
    `  <url><loc>${escapeXml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${image ? `<image:image><image:loc>${escapeXml(image)}</image:loc></image:image>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${paths.map(path => url(SITE_DOMAIN + path, path.endsWith('/contact') ? undefined : newest)).join('\n')}
${listed.map(p => url(SITE_DOMAIN + productPath(p), day(p.updatedAt), absolute(p.image))).join('\n')}
${inEnglish.map(p => url(SITE_DOMAIN + productPath(p, 'en'), day(p.updatedAt), absolute(p.image))).join('\n')}
</urlset>
`;
}
