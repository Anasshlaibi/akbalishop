import { Product } from '../types';
import { enrichProductWithSeo } from './seoGenerator';
import { SITE_DOMAIN, productPath } from '../seo/routes';
import { productDescription } from '../seo/pageMeta';
import { makerOf } from '../data/makers';
import { escapeXml, googleCategory } from './googleMerchantFeed';

// Catalogue file for Facebook, Instagram and WhatsApp (Meta Commerce Manager).
// `photos` gives the JPEG made for each product by scripts/meta-photos.mjs; a product without one is left out.
// https://developers.facebook.com/documentation/ads-commerce/catalog/reference
export function generateMetaCatalogueXml(products: Product[], photos: Record<string, string>): string {
  const items = products
    .filter(p => p.isActive !== false && !p.seoNoindex && p.price > 0 && photos[p.id])
    .map(p => {
      const name = p.name.trim();
      const text = productDescription(enrichProductWithSeo(p)).trim();
      const fields: [string, string | number][] = [
        ['id', p.id],
        ['title', name.slice(0, 200)],
        ['description', (text.length < 40 ? `${name}. ${text.replace(/^\.+$/, '')}` : text).trim().slice(0, 9999)],
        ['link', SITE_DOMAIN + productPath(p)],
        ['image_link', SITE_DOMAIN + photos[p.id]],
        ['condition', p.isOccasion || p.condition === 'used' ? 'used' : 'new'],
        ['availability', p.inStock ? 'in stock' : 'out of stock'],
        ['price', `${p.price.toFixed(2)} MAD`],
        ['brand', (makerOf(p) || 'Sans marque').slice(0, 100)],
        ['google_product_category', googleCategory(p)]
      ];
      return `    <item>\n${fields.map(([k, v]) => `      <g:${k}>${escapeXml(String(v))}</g:${k}>`).join('\n')}\n    </item>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>AKABLISHOP</title>
    <link>${SITE_DOMAIN}</link>
    <description>Matériel photo et vidéo à Marrakech</description>
${items.join('\n')}
  </channel>
</rss>
`;
}
