// Everything search engines and social networks read about a page: used when the pages are
// generated and again in the browser when the visitor moves to another page.
import { Lang, isEnglish, t } from '../i18n';
import type { Product } from '../types';
import { makerOf } from '../data/makers';
import { sections } from './content';
import { getInitialData } from './initialData';
import { Route, SITE_DOMAIN, brandPath, categoryPath, guidePath, localPath, otherLanguagePath, productPath, routePath } from './routes';
import { categoryOf, normalizeCategorySlug } from '../data/categories';
import { findGuide, guidePicks, guides } from '../guides/store';
import { generateSeoDescription, generateSeoTitle } from '../utils/seoGenerator';

export interface PageMeta {
  title: string;
  description: string;
  canonical: string | null;
  robots: string;
  type: string;
  image: string;
  schema: object[];
  languages?: [Lang, string][]; // the address of this page in each language
}

const SHARE_IMAGE = `${SITE_DOMAIN}/partage.jpg`;
const INDEX = 'index, follow, max-image-preview:large';
export const absolute = (url: string) => (/^https?:/.test(url) ? url : `${SITE_DOMAIN}${url.startsWith('/') ? '' : '/'}${url}`);

const bothLanguages = (path: string, other: string): [Lang, string][] => (isEnglish() ? [['fr', other], ['en', path]] : [['fr', path], ['en', other]]);

const breadcrumb = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_DOMAIN + path }))
});

export const productDescription = (p: Product) =>
  (p.description || p.shortDescription || generateSeoDescription(p)).replace(/\s+/g, ' ').trim().slice(0, 4900);

function productMeta(p: Product): PageMeta {
  const canonical = SITE_DOMAIN + productPath(p);
  const category = categoryOf(p);
  const section = sections()[category];
  const used = p.isOccasion || p.condition === 'used';
  // Each language has its page, but Google only gets the English ones that have something to say
  const other = isEnglish() ? productPath(p, 'fr') : getInitialData()?.full?.id === p.id ? getInitialData()?.full?.en_index && getInitialData()?.full?.en_path : null;
  return {
    ...(other && !p.seoNoindex ? { languages: bothLanguages(productPath(p), other) } : {}),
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
        // The real maker, or nothing when the shop does not know it
        ...(makerOf(p) ? { brand: { '@type': 'Brand', name: makerOf(p) } } : {}),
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
      breadcrumb([[t('Accueil'), localPath('/')], [t('Boutique'), localPath('/boutique')], [section?.name || t('Boutique'), categoryPath(category)], [p.name, productPath(p)]])
    ]
  };
}

export function getPageMeta(route: Route, product: Product | null, list: Product[]): PageMeta {
  if (route.tab === 'product') {
    if (product) return productMeta(product);
    return { title: `${t('Produit introuvable')} | AKABLISHOP`, description: sections().boutique.description, canonical: null, robots: 'noindex, follow', type: 'website', image: SHARE_IMAGE, schema: [] };
  }

  const path = routePath(route) || '/';
  const hasBoth = !(route.tab === 'shop' && route.condition === 'location');
  const base = { ...(hasBoth ? { languages: bothLanguages(path, otherLanguagePath(route)) } : {}), canonical: SITE_DOMAIN + path, robots: INDEX, type: 'website', image: SHARE_IMAGE };
  if (route.tab === 'contact') {
    const s = sections().contact;
    return { ...base, ...s, schema: [
      { '@type': 'ContactPage', name: s.title, url: base.canonical, about: { '@id': `${SITE_DOMAIN}/#magasin` } },
      breadcrumb([[t('Accueil'), localPath('/')], [s.name, path]])
    ] };
  }
  if (route.tab === 'guide' && guides()) {
    const lang = isEnglish() ? 'en' : 'fr';
    const hub = guides()!.HUB[lang];
    const guide = findGuide(route.guide);
    const home: [string, string] = [t('Accueil'), localPath('/')];
    const { title, description } = guide?.[lang] || hub;
    if (!guide) return { ...base, title, description, schema: [
      { '@type': 'CollectionPage', name: title, description, url: base.canonical, isPartOf: { '@id': `${SITE_DOMAIN}/#site` },
        hasPart: guides()!.GUIDES.map(g => ({ '@type': 'Article', headline: g[lang].h1, url: SITE_DOMAIN + guidePath(g.key) })) },
      breadcrumb([home, [hub.name, path]])
    ] };
    const text = guide[lang];
    const picks = guidePicks(guide, list);
    return { ...base, title, description, type: 'article', schema: [
      { '@type': 'Article', headline: text.h1, description, url: base.canonical, mainEntityOfPage: base.canonical, inLanguage: isEnglish() ? 'en' : 'fr-MA', image: SHARE_IMAGE,
        author: { '@id': `${SITE_DOMAIN}/#magasin` }, publisher: { '@id': `${SITE_DOMAIN}/#magasin` } },
      ...(picks.length ? [{ '@type': 'ItemList', itemListElement: picks.map(({ product }, i) => ({ '@type': 'ListItem', position: i + 1, name: product.name, url: SITE_DOMAIN + productPath(product) })) }] : []),
      { '@type': 'FAQPage', mainEntity: [[text.h1, text.answer], ...text.questions].map(([name, answer]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
      breadcrumb([home, [hub.name, guidePath(null)], [text.name, path]])
    ] };
  }
  if (route.tab !== 'shop') return { ...base, ...sections().home, schema: [] };

  const key = route.category ? normalizeCategorySlug(route.category)
    : route.condition === 'occasion' ? 'occasions'
    : route.condition === 'location' ? 'location'
    : route.brand ? null : 'boutique';
  let name: string, title: string, description: string;
  if (key) ({ name, title, description } = sections()[key] || sections().boutique);
  else {
    const brand = route.brand!;
    name = t('Matériel {0}', brand);
    title = t('{0} au Maroc : prix et produits | AKABLISHOP Marrakech', brand);
    const names = list.filter(p => p.brand.toLowerCase() === brand.toLowerCase()).map(p => p.name.replace(/\s*[–(,].*$/, '').trim()).filter(n => n.length < 40).slice(0, 3);
    description = `${t('Matériel {0} chez AKABLISHOP à Marrakech', brand)}${names.length ? `${isEnglish() ? '' : ' '}: ${names.join(', ')}…` : '.'} ${t('Showroom et livraison partout au Maroc.')}`;
  }
  const crumbs: [string, string][] = [[t('Accueil'), localPath('/')], [t('Boutique'), localPath('/boutique')]];
  if (path !== localPath('/boutique')) crumbs.push([name, path]);
  // The house name groups unbranded products: the whole shop is the page to show in Google
  const house = route.brand && path === brandPath('AKABLISHOP');
  return {
    ...base, title, description, ...(house ? { languages: undefined } : {}),
    canonical: house ? SITE_DOMAIN + localPath('/boutique') : base.canonical,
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

// Tells Google which page to show in which language
export const hreflang = (meta: PageMeta): [string, string][] =>
  meta.languages ? [...meta.languages, ['x-default', meta.languages[0][1]] as [string, string]].map(([lang, path]) => [lang, SITE_DOMAIN + path]) : [];
