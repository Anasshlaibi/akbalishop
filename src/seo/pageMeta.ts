// Everything search engines and social networks read about a page: used when the pages are
// generated and again in the browser when the visitor moves to another page.
import type { Product } from '../types';
import { SECTION_SEO } from './content';
import { Route, SITE_DOMAIN, brandPath, categoryPath, productPath, routePath } from './routes';
import { normalizeCategorySlug } from '../data/categories';
import { generateSeoDescription, generateSeoTitle } from '../utils/seoGenerator';

export interface PageMeta {
  title: string;
  description: string;
  canonical: string | null;
  robots: string;
  type: string;
  image: string;
  schema: object[];
}

const SHARE_IMAGE = `${SITE_DOMAIN}/partage.jpg`;
const INDEX = 'index, follow, max-image-preview:large';
export const absolute = (url: string) => (/^https?:/.test(url) ? url : `${SITE_DOMAIN}${url.startsWith('/') ? '' : '/'}${url}`);

const breadcrumb = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_DOMAIN + path }))
});

export const productDescription = (p: Product) =>
  (p.description || p.shortDescription || generateSeoDescription(p)).replace(/\s+/g, ' ').trim().slice(0, 4900);

function productMeta(p: Product): PageMeta {
  const canonical = SITE_DOMAIN + productPath(p);
  const category = normalizeCategorySlug(p.category);
  const section = SECTION_SEO[category];
  const used = p.isOccasion || p.condition === 'used';
  return {
    title: generateSeoTitle(p),
    description: generateSeoDescription(p),
    canonical,
    robots: p.seoNoindex ? 'noindex, follow' : INDEX,
    type: 'product',
    image: absolute(p.image),
    schema: [
      {
        '@type': 'Product',
        '@id': `${canonical}#product`,
        name: p.name,
        url: canonical,
        image: Array.from(new Set([p.image, ...(p.gallery || [])])).filter(Boolean).slice(0, 6).map(absolute),
        description: productDescription(p),
        sku: p.id,
        category: section?.name,
        // "AKABLISHOP" is only the default of the catalogue, not the maker's name
        ...(p.brand && p.brand !== 'AKABLISHOP' ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
        offers: {
          '@type': 'Offer',
          url: canonical,
          priceCurrency: 'MAD',
          price: p.price,
          itemCondition: used ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
          availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          seller: { '@id': `${SITE_DOMAIN}/#magasin` }
        }
      },
      breadcrumb([['Accueil', '/'], ['Boutique', '/boutique'], [section?.name || 'Boutique', categoryPath(category)], [p.name, productPath(p)]])
    ]
  };
}

export function getPageMeta(route: Route, product: Product | null, list: Product[]): PageMeta {
  if (route.tab === 'product') {
    if (product) return productMeta(product);
    return { title: 'Produit introuvable | AKABLISHOP', description: SECTION_SEO.boutique.description, canonical: null, robots: 'noindex, follow', type: 'website', image: SHARE_IMAGE, schema: [] };
  }

  const path = routePath(route) || '/';
  const base = { canonical: SITE_DOMAIN + (path === '/' ? '/' : path), robots: INDEX, type: 'website', image: SHARE_IMAGE };
  if (route.tab === 'contact') {
    const s = SECTION_SEO.contact;
    return { ...base, ...s, schema: [
      { '@type': 'ContactPage', name: s.title, url: base.canonical, about: { '@id': `${SITE_DOMAIN}/#magasin` } },
      breadcrumb([['Accueil', '/'], [s.name, path]])
    ] };
  }
  if (route.tab !== 'shop') return { ...base, ...SECTION_SEO.home, schema: [] };

  const key = route.category ? normalizeCategorySlug(route.category)
    : route.condition === 'occasion' ? 'occasions'
    : route.condition === 'location' ? 'location'
    : route.brand ? null : 'boutique';
  let name: string, title: string, description: string;
  if (key) ({ name, title, description } = SECTION_SEO[key] || SECTION_SEO.boutique);
  else {
    const brand = route.brand!;
    name = `Matériel ${brand}`;
    title = `${brand} au Maroc : prix et produits | AKABLISHOP Marrakech`;
    const names = list.filter(p => p.brand.toLowerCase() === brand.toLowerCase()).map(p => p.name.replace(/\s*[–(,].*$/, '').trim()).filter(n => n.length < 40).slice(0, 3);
    description = `Matériel ${brand} chez AKABLISHOP à Marrakech${names.length ? ` : ${names.join(', ')}…` : '.'} Showroom et livraison partout au Maroc.`;
  }
  const crumbs: [string, string][] = [['Accueil', '/'], ['Boutique', '/boutique']];
  if (path !== '/boutique') crumbs.push([name, path]);
  // The house name groups unbranded products: the whole shop is the page to show in Google
  const house = route.brand && path === brandPath('AKABLISHOP');
  return {
    ...base, title, description,
    canonical: house ? `${SITE_DOMAIN}/boutique` : base.canonical,
    schema: [
      {
        '@type': 'CollectionPage', name: title, description, url: base.canonical, isPartOf: { '@id': `${SITE_DOMAIN}/#site` },
        mainEntity: {
          '@type': 'ItemList', numberOfItems: list.length,
          itemListElement: list.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: SITE_DOMAIN + productPath(p) }))
        }
      },
      breadcrumb(crumbs)
    ]
  };
}

export const schemaJson = (schema: object[]) =>
  schema.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c') : '';
