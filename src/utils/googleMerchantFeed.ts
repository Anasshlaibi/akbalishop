import { Product } from '../types';
import { enrichProductWithSeo } from './seoGenerator';
import { SITE_DOMAIN, productPath } from '../seo/routes';
import { absolute, productDescription } from '../seo/pageMeta';
import { categoryOf } from '../data/categories';
import { makerOf } from '../data/makers';
import { SHELVES } from '../data/shelves';

// Google's own category numbers, one for each sub-category of the shop:
// https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt
const GOOGLE: Record<string, { all: number } & Record<string, number>> = {
  cameras: { all: 142 },
  objectifs: { all: 4432, filtres: 147 },
  eclairage: { all: 2926, flash: 148, softbox: 2475, trepieds: 2007, fonds: 1611 },
  audio: { all: 234, casques: 505771, accessoires: 3306, enregistrement: 236 },
  stabilisateurs: { all: 499998 },
  accessoires: {
    all: 143, 'cartes-memoires': 3387, 'memoires-externes': 380, batteries: 276, sacs: 6308,
    moniteurs: 500107, bouchons: 2911
  }
};

const shelfOf = (p: Product) => SHELVES[categoryOf(p)]?.find(s => s.id !== 'divers' && s.has(p) && (categoryOf(p) !== 'objectifs' || s.id === 'filtres'));

export function googleCategory(p: Product): number {
  const numbers = GOOGLE[categoryOf(p)];
  return numbers?.[shelfOf(p)?.id || 'all'] ?? numbers?.all ?? 141;
}

export function escapeXml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateGoogleMerchantXml(products: Product[]): string {
  const itemsXml = products
    .filter(p => p.isActive !== false && !p.seoNoindex)
    .map(p => {
      const enriched = enrichProductWithSeo(p);
      const id = escapeXml(p.id);
      const title = escapeXml(p.name.trim().slice(0, 150));
      const desc = escapeXml(productDescription(enriched));
      const link = escapeXml(SITE_DOMAIN + productPath(p));
      
      const imageLink = escapeXml(absolute(p.image));

      const condition = p.isOccasion || p.condition === 'used' ? 'used' : 'new';
      const availability = p.inStock ? 'in_stock' : 'out_of_stock';
      const priceFormatted = `${p.price.toFixed(2)} MAD`;
      const maker = makerOf(p);
      const brand = maker ? `\n      <g:brand>${escapeXml(maker)}</g:brand>` : '';
      const moreImages = Array.from(new Set((p.gallery || []).filter(Boolean).map(absolute))).filter(u => u !== absolute(p.image)).slice(0, 10)
        .map(u => `\n      <g:additional_image_link>${escapeXml(u)}</g:additional_image_link>`).join('');

      return `    <item>
      <g:id>${id}</g:id>
      <g:title>${title}</g:title>
      <g:description>${desc}</g:description>
      <g:link>${link}</g:link>
      <g:image_link>${imageLink}</g:image_link>${moreImages}
      <g:condition>${condition}</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${priceFormatted}</g:price>${brand}
      <g:google_product_category>${googleCategory(p)}</g:google_product_category>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>AKABLISHOP – Flux Produits Google Merchant Center</title>
    <link>${SITE_DOMAIN}</link>
    <description>Catalogue officiel des équipements audiovisuels et photo/vidéo AKABLISHOP Marrakech Maroc.</description>
${itemsXml}
  </channel>
</rss>`;
}
