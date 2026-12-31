import type { Product } from '../types';
import { categoryOf } from './categories';
import { makerOf } from './makers';

// The sub-categories of each category, in the order customers see them. The database only knows
// the categories, so a product finds its place with its maker or the words of its name.
// A sub-category without products stays hidden until the shop has one.
type Item = Pick<Product, 'name' | 'brand' | 'category'>;
export interface Shelf { id: string; name: string; has: (p: Item) => boolean }

const words = (pattern: string) => { const re = new RegExp(pattern, 'i'); return (p: Item) => re.test(p.name); };
const maker = (name: string) => (p: Item) => makerOf(p) === name;
const isFilter = words('filtre|filter');
// Lenses made by others are stored under the brand of the camera they fit
const mount = (brand: string) => (p: Item) => p.brand === brand && !isFilter(p);

// For lists where a product has one place only: the first line that fits. The last line takes the rest.
const sorted = (list: [string, string, ((p: Item) => boolean)?][]): Shelf[] =>
  list.map(([id, name, fits], i) => ({
    id, name,
    has: p => (!fits || fits(p)) && !list.slice(0, i).some(([, , before]) => before!(p))
  }));

export const SHELVES: Record<string, Shelf[]> = {
  cameras: sorted([
    ['canon', 'Canon', maker('Canon')],
    ['nikon', 'Nikon', maker('Nikon')],
    ['sony', 'Sony', maker('Sony')],
    ['fujifilm', 'Fujifilm', p => maker('Fujifilm')(p) || words('instax')(p)],
    ['gopro', 'GoPro', maker('GoPro')],
    ['insta360', 'Insta360', maker('Insta360')],
    ['dji', 'DJI', maker('DJI')],
    ['divers', 'Caméras diverses']
  ]),
  stabilisateurs: sorted([
    ['telephones', 'Pour téléphones', words('mobile|smartphone|t[ée]l[ée]phone|flow')],
    ['cameras', 'Pour caméras']
  ]).reverse(),
  eclairage: [
    ...sorted([
      ['trepieds', 'Trépieds', words('^(?!.*panneaux).*(tr[ée]i?pied|tripod|monopod|stand|jmary)')],
      ['softbox', 'Softbox', words('softbox|octabox|parabolique')],
      ['fonds', 'Fonds et supports', words('fond |fonds|rail studio|r[ée]flecteur|minibox')],
      ['flash', 'Flash', words('flash|\\bv1 pro|sk400|ak-r22|ad\\d{3}')],
      ['torches', 'Torches / LED', words('torche|tube|barre|portable|mini |ma5r|pt-15|tl-5')],
      ['continu', 'Éclairage continu']
    ])
  ],
  objectifs: [
    { id: 'canon', name: 'Monture Canon', has: mount('Canon') },
    { id: 'fujifilm', name: 'Monture Fujifilm', has: mount('Fujifilm') },
    { id: 'nikon', name: 'Monture Nikon', has: mount('Nikon') },
    { id: 'sony', name: 'Monture Sony', has: mount('Sony') },
    ...['Sigma', 'Tamron', '7Artisans', 'Laowa'].map(name => ({ id: name.toLowerCase(), name, has: (p: Item) => maker(name)(p) && !isFilter(p) })),
    { id: 'filtres', name: 'Filtres', has: isFilter }
  ],
  accessoires: sorted([
    ['sacs', 'Sacs et valises', words('sac |sacs|backpack|valise|[ée]tui|pochette')],
    ['cartes-memoires', 'Cartes mémoires', words('^(?!.*lecteur).*(carte m[ée]moire|carte sdxc|sdxc|v60)')],
    ['memoires-externes', 'Mémoires externes', words('ssd|disque dur')],
    ['batteries', 'Batteries et chargeurs', words('batter|charge|wall|goui')],
    ['moniteurs', 'Moniteurs et vidéo', words('moniteur|atem|hollyland')],
    ['cages', 'Cages et fixations', words('cage|nitze|bras magique|magic arm|clamp|\\brig\\b')],
    ['bouchons', 'Bouchons et pare-soleils', words('bouchon|capuchon|pare-?soleil')],
    ['divers', 'Autres accessoires']
  ])
};
// Shown in the order of the shop's menu, whatever order the rules are read in
const ORDER: Record<string, string[]> = {
  eclairage: ['flash', 'continu', 'fonds', 'softbox', 'trepieds', 'torches'],
  accessoires: ['cartes-memoires', 'memoires-externes', 'batteries', 'cages', 'moniteurs', 'sacs', 'bouchons', 'divers']
};
for (const slug in ORDER) SHELVES[slug].sort((a, b) => ORDER[slug].indexOf(a.id) - ORDER[slug].indexOf(b.id));

export const findShelf = (category: string | null, id: string | null): Shelf | undefined =>
  category && id ? SHELVES[category]?.find(s => s.id === id) : undefined;

export const shelvesWithCount = (category: string, products: Product[]) => {
  const list = products.filter(p => p.isActive !== false && categoryOf(p) === category);
  return (SHELVES[category] || []).map(s => ({ ...s, count: list.filter(s.has).length })).filter(s => s.count > 0);
};

// /boutique/cameras?rayon=canon : a filter of the category's page, which stays the page for Google
export const shelfQuery = (id: string | null) => (id ? `?rayon=${id}` : '');
export const shelfInAddress = (category: string | null) =>
  findShelf(category, new URLSearchParams(window.location.search).get('rayon'))?.id ?? null;
