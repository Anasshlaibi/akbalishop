// The address of every page of the shop. Each page has one clean address, e.g.
// /boutique/cameras, /marque/sony, /produit/sony-fx3-camera-cinema-1a2b3
import type { ActiveTab, ConditionFilter } from '../context/ShopContext';
import { normalizeCategorySlug } from '../data/categories';
import { BRANDS } from '../data/brands';

export const SITE_DOMAIN = 'https://www.akablishop.ma';

export interface Route {
  tab: ActiveTab;
  category: string | null;
  brand: string | null;
  condition: ConditionFilter;
  product: string | null; // id, or the last part of the product's address
}

const HOME: Route = { tab: 'home', category: null, brand: null, condition: 'all', product: null };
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

type Named = { id: string; name: string; slug?: string };
const shortName = (name: string) => {
  const slug = slugify(name);
  return slug.length <= 60 ? slug : slug.slice(0, 61).replace(/-[^-]*$/, '');
};
export const productPath = (p: Named) => `/produit/${shortName(p.name)}-${productCode(p.id)}`;
export const findProduct = <T extends Named>(key: string | null, products: T[]): T | null => {
  if (!key) return null;
  const code = key.split('-').pop();
  return products.find(p => p.id === key || p.slug === key) || products.find(p => productCode(p.id) === code) || null;
};

export const categoryPath = (slug: string) => {
  const cat = normalizeCategorySlug(slug);
  if (cat === 'location') return '/location-materiel';
  return `/boutique/${cat}`;
};
export const brandPath = (name: string) => `/marque/${slugify(name)}`;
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
  const [, section, value] = path.split('/');
  if (section === 'produit' && value) return { ...HOME, tab: 'product', product: value };
  if (section === 'boutique') return value ? categoryRoute(value) : shop();
  if (section === 'location-materiel') return shop({ condition: 'location' });
  if (section === 'marque' && value) return shop({ brand: brandName(value) });
  if (section === 'contact') return { ...HOME, tab: 'contact' };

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

export function routePath(route: Route, product?: Named | null): string | null {
  if (route.tab === 'product') return product ? productPath(product) : null;
  if (route.tab === 'contact') return '/contact';
  if (route.tab !== 'shop') return '/';
  if (route.category) return categoryPath(route.category);
  if (route.condition === 'occasion') return '/boutique/occasions';
  if (route.condition === 'location') return '/location-materiel';
  if (route.brand) return brandPath(route.brand);
  return '/boutique';
}

// Drops the old parameters, keeps the rest (campaign tags)
export const cleanSearch = (search: string) => {
  const params = new URLSearchParams(search);
  LEGACY_PARAMS.forEach(k => params.delete(k));
  const rest = params.toString();
  return rest ? `?${rest}` : '';
};
