// The address of every page of the shop. Each page has one clean address, e.g.
// /boutique/cameras, /marque/sony, /produit/sony-fx3-camera-cinema-1a2b3
// The English pages are /en, /en/shop/cameras, /en/brand/sony, /en/product/sony-fx3-cinema-camera-1a2b3
import { Lang, isEnglish, language, originalName } from '../i18n';
import type { ActiveTab, ConditionFilter } from '../context/ShopContext';
import { normalizeCategorySlug } from '../data/categories';
import { BRANDS } from '../data/brands';
import { getInitialData } from './initialData';
import { findGuide } from '../guides/store';

export const SITE_DOMAIN = 'https://www.akablishop.ma';

export interface Route {
  tab: ActiveTab;
  category: string | null;
  brand: string | null;
  condition: ConditionFilter;
  product: string | null; // id, or the last part of the product's address
  guide: string | null; // the last part of the buying guide's address. Empty: the list of guides
}

const HOME: Route = { tab: 'home', category: null, brand: null, condition: 'all', product: null, guide: null };
export const CATEGORY_SLUGS = ['cameras', 'objectifs', 'eclairage', 'audio', 'stabilisateurs', 'accessoires'];
const BRAND_NAMES = [...BRANDS.map(b => b.name), 'Insta360', 'Hollyland', 'Lexar', 'SanDisk', '7Artisans', 'Fujifilm', 'Ulanzi', 'AKABLISHOP'];
const LEGACY_PARAMS = ['product', 'id', 'p', 'slug', 'category', 'brand', 'tab', 'rayon'];

export const slugify = (text: string): string =>
  text.toLowerCase()
    .replace(/ø/g, 'o').replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Five characters that never change for a product, so its address keeps working after a new name
export const productCode = (id: string): string => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
  return (h % 60466176).toString(36).padStart(5, '0');
};

type Named = { id: string; name: string; nameFr?: string; slug?: string };
const ENGLISH: Record<string, string> = { objectifs: 'lenses', eclairage: 'lighting', stabilisateurs: 'gimbals', accessoires: 'accessories', occasions: 'used' };
export const isEnglishPath = (pathname: string) => /^\/en(\/|$)/.test(pathname);
const shortName = (name: string) => {
  const slug = slugify(name);
  return slug.length <= 60 ? slug : slug.slice(0, 61).replace(/-[^-]*$/, '');
};
export const productPath = (p: Named, lang: Lang = language()) =>
  `${lang === 'en' ? '/en/product' : '/produit'}/${shortName(lang === 'en' ? p.name : originalName(p))}-${productCode(p.id)}`;
export const findProduct = <T extends Named>(key: string | null, products: T[]): T | null => {
  if (!key) return null;
  const code = key.split('-').pop();
  return products.find(p => p.id === key || p.slug === key) || products.find(p => productCode(p.id) === code) || null;
};

export const categoryPath = (slug: string, lang: Lang = language()) => {
  const cat = normalizeCategorySlug(slug);
  if (lang === 'en') return cat === 'location' ? '/en/shop' : `/en/shop/${ENGLISH[cat] || cat}`;
  if (cat === 'location') return '/location-materiel';
  return `/boutique/${cat}`;
};
export const brandPath = (name: string, lang: Lang = language()) => `${lang === 'en' ? '/en/brand' : '/marque'}/${slugify(name)}`;
export const guidePath = (slug: string | null, lang: Lang = language()) => {
  const guide = findGuide(slug);
  return `${lang === 'en' ? '/en' : ''}/guides${guide ? `/${guide[lang].slug}` : ''}`;
};
// The links written in the components use the French address of the main pages
const MAIN: Record<string, string> = { '/': '/en', '/boutique': '/en/shop', '/boutique/occasions': '/en/shop/used', '/location-materiel': '/en/shop', '/contact': '/en/contact' };
export const localPath = (path: string, lang: Lang = language()) => (lang === 'en' && MAIN[path]) || path;
const brandName = (slug: string) =>
  BRAND_NAMES.find(n => slugify(n) === slug || slugify(n).replace(/-/g, '') === slug) || slug.replace(/-/g, ' ');

const shop = (part: Partial<Route> = {}): Route => ({ ...HOME, tab: 'shop', ...part });
const categoryRoute = (slug: string): Route => {
  const cat = normalizeCategorySlug(slug);
  if (cat === 'occasions') return shop({ condition: 'occasion' });
  if (cat === 'location') return shop({ condition: 'location' });
  return shop({ category: cat });
};

export function parseRoute(pathname: string, search = ''): Route {
  let path = pathname.replace(/\/+$/, '') || '/';
  try { path = decodeURIComponent(path); } catch { /* keep it as it is */ }
  const english = isEnglishPath(path);
  const [first, value] = path.split('/').slice(english ? 2 : 1);
  const section = english ? { product: 'produit', shop: 'boutique', brand: 'marque', contact: 'contact', guides: 'guides' }[first] : first;
  if (section === 'produit' && value) return { ...HOME, tab: 'product', product: value };
  if (section === 'boutique') return value ? categoryRoute(value) : shop();
  if (section === 'location-materiel') return shop({ condition: 'location' });
  if (section === 'marque' && value) return shop({ brand: brandName(value) });
  if (section === 'contact') return { ...HOME, tab: 'contact' };

  if (section === 'guides') return { ...HOME, tab: 'guide', guide: value || null };

  // Addresses used before: /?product=…, /?category=…, /?brand=…, /?tab=…
  const params = new URLSearchParams(search);
  const product = params.get('product') || params.get('id') || params.get('p') || params.get('slug');
  if (product) return { ...HOME, tab: 'product', product };
  if (params.get('category')) return categoryRoute(params.get('category')!);
  if (params.get('brand')) return shop({ brand: brandName(params.get('brand')!) });
  const tab = params.get('tab');
  if (tab === 'shop') return shop();
  if (tab === 'rental') return shop({ condition: 'location' });
  if (tab === 'contact') return { ...HOME, tab };
  return HOME;
}

export function routePath(route: Route, product?: Named | null, lang: Lang = language()): string | null {
  if (route.tab === 'product') return product ? productPath(product, lang) : null;
  if (route.tab === 'contact') return localPath('/contact', lang);
  if (route.tab === 'guide') return guidePath(route.guide, lang);
  if (route.tab !== 'shop') return localPath('/', lang);
  if (route.category) return categoryPath(route.category, lang);
  if (route.condition === 'occasion') return localPath('/boutique/occasions', lang);
  if (route.condition === 'location') return localPath('/location-materiel', lang);
  if (route.brand) return brandPath(route.brand, lang);
  return localPath('/boutique', lang);
}

// The same page in the other language. A product keeps its code, so the address works before its name is known there.
export const otherLanguagePath = (route: Route, product?: Named | null): string => {
  const other = isEnglish() ? 'fr' : 'en';
  const known = getInitialData()?.full;
  if (other === 'en' && product && known?.en_path && known.id === product.id) return known.en_path;
  return routePath(route, product, other) || localPath('/', other);
};

// Drops the old parameters, keeps the rest (campaign tags)
export const cleanSearch = (search: string) => {
  const params = new URLSearchParams(search);
  LEGACY_PARAMS.forEach(k => params.delete(k));
  const rest = params.toString();
  return rest ? `?${rest}` : '';
};
