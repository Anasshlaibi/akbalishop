import { Product } from './products';
import { normalizeCategorySlug } from './categories';

export const SHOWN = 10;
// Main equipment first: below these prices a category holds mostly small accessories
const MAIN_FROM: Record<string, number> = { cameras: 5000, objectifs: 5000, eclairage: 3000, stabilisateurs: 6000, audio: 1400 };
const isMain = (p: Product) => p.price >= (MAIN_FROM[normalizeCategorySlug(p.category)] ?? Infinity);

// In stock first, then main equipment, else the order of the catalogue
export const byInterest = (list: Product[]) => {
  const score = (p: Product) => (p.inStock ? 2 : 0) + (isMain(p) ? 1 : 0);
  return [...list].sort((a, b) => score(b) - score(a));
};

// A bit of everything: a camera, a lens, a light... in turn
export const mixed = (list: Product[]) => {
  const groups = Object.keys(MAIN_FROM).map(slug => list.filter(p => p.inStock && isMain(p) && normalizeCategorySlug(p.category) === slug));
  const picked: Product[] = [];
  for (let i = 0; picked.length < SHOWN && groups.some(g => g[i]); i++) groups.forEach(g => { if (g[i]) picked.push(g[i]); });
  return picked.length >= SHOWN ? picked : [...picked, ...byInterest(list).filter(p => !picked.includes(p))];
};

export const isForRent = (p: Product) => p.isRental === true || p.commercialMode === 'rental' || p.commercialMode === 'both';
