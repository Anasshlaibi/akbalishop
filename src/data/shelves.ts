import { originalName, t } from '../i18n';
import type { Product } from '../types';
import { categoryOf } from './categories';
import { makerOf } from './makers';

// The sub-categories of each category, in the order customers see them. The database only knows
// the categories, so a product finds its place with its maker or the words of its name.
// A sub-category without products stays hidden until the shop has one.
type Item = Pick<Product, 'name' | 'nameFr' | 'brand' | 'category'>;
export interface Shelf { id: string; name: string; has: (p: Item) => boolean }

const words = (pattern: string) => { const re = new RegExp(pattern, 'i'); return (p: Item) => re.test(originalName(p)); };
const maker = (name: string) => (p: Item) => makerOf(p) === name;
const isFilter = words('filtre|filter|nd4-64|nisi');
// Lenses made by others are stored under the brand of the camera they fit
const mount = (brand: string) => (p: Item) => (p.brand === brand || new RegExp(brand, 'i').test(originalName(p))) && !isFilter(p);

// For lists where a product has one place only: the first line that fits. The last line takes the rest.
const sorted = (list: [string, string, ((p: Item) => boolean)?][]): Shelf[] =>
  list.map(([id, name, fits], i) => ({
    id, name,
    has: p => (!fits || fits(p)) && !list.slice(0, i).some(([, , before]) => before!(p))
  }));

export const SHELVES: Record<string, Shelf[]> = {
  cameras: sorted([
    ['fujifilm', 'Fujifilm', words('fujifilm|instax')],
    ...['Canon', 'Nikon', 'Sony', 'GoPro', 'Insta360', 'DJI', 'Agfaphoto', 'Kodak']
      .map(name => [name.toLowerCase(), name, maker(name)] as [string, string, (p: Item) => boolean]),
    ['divers', 'Caméras diverses']
  ]),
  stabilisateurs: sorted([
    ['telephones', 'Pour téléphones', words('mobile|smartphone|t[ée]l[ée]phone|flow')],
    ['cameras', 'Pour caméras']
  ]),
  eclairage: sorted([
    ['softbox', 'Softbox et modeleurs', words('softbox|octabox|parapluie|dome|d[ôo]me|beauty|snoot|grille|fresnel|barndoor|bo[iî]te [àa] lumi|spotlight|projection|r[ée]flecteur (bowens|[àa] lentille)|rft-|adaptateur|diffuser|lm-l5')],
    ['flash', 'Flash', words("flash(?! de synchro)|\\bv1\\b|v480|v860|sk ?[34i]|ad[1-9]\\d{2}|ak-r|speedlight|d[ée]clencheur|trigger|dp800|mf12|mf-r")],
    ['trepieds', 'Trépieds', words("^(?!.*(panneaux|led|lampe|torche|projecteur|mandarine|fond|studio de)).*(tr[ée]i?pied|tripod|monopod|monopode|stand|jmary|pied d|manfrotto|cayer|qzsd|chariot|reflector)")],
    ['fonds', 'Fonds et supports', words('fond\\b|fonds|rail studio|r[ée]flecteur|minibox|photo.?studio|studio (photo|box)|panneau rectangulaire|wishbone')],
    ['torches', 'Torches / LED', words('torche|tube|barre|portable|poche|b[âa]ton|stick|mini |ma5r|pt-15|c30|t2c|t4c|b7c|ace 25|ml[346]0|i-light|vl\\d|live light|anneau|ring|lr1\\d0|tl-?\\d')],
    ['continu', 'Éclairage continu']
  ]),
  objectifs: [
    { id: 'canon', name: 'Monture Canon', has: mount('Canon') },
    { id: 'fujifilm', name: 'Monture Fujifilm', has: mount('Fujifilm') },
    { id: 'nikon', name: 'Monture Nikon', has: mount('Nikon') },
    { id: 'sony', name: 'Monture Sony', has: mount('Sony') },
    ...['Sigma', 'Tamron', '7Artisans', 'Laowa'].map(name => ({ id: name.toLowerCase(), name, has: (p: Item) => maker(name)(p) && !isFilter(p) })),
    { id: 'filtres', name: 'Filtres', has: isFilter }
  ],
  audio: sorted([
    ['intercom', 'Intercoms', words('solidcom|x-talk|intercom')],
    ['casques', 'Casques', words('casque|ath-m|nth')],
    ['accessoires', 'Accessoires audio', words('c[âa]ble|bras|\\barm\\b|pied|support|boompole|blimp|adaptateur|interview go|sc\\d+')],
    ['enregistrement', 'Consoles et enregistreurs', words('caster|streamer|zoom h|scarlett|ai-1')],
    ['sans-fil', 'Micros sans fil', words('wireless|sans fil|lark|dji mic|mic mini|mic pro')],
    ['micros', 'Microphones']
  ]),
  accessoires: sorted([
    ['lecteurs', 'Lecteurs de cartes', words('lecteur|card reader|reader')],
    ['memoires-externes', 'Mémoires externes', words('ssd|disque|cl[ée] usb|jumpdrive|storejet')],
    ['cartes-memoires', 'Cartes mémoires', words("^(?!.*([ée]tui|slot)).*(carte m[ée]moire|sd[hx]c|cfexpress|cfast|microsd|\\bsd uhs|v60|1667x|tough)")],
    ['sacs', 'Sacs et valises', words('^(?!.*(perche|kit de nettoyage|slider|panneau)).*(\\bsac |sacs|sac$|backpack|valise|[ée]tui|pochette|\\bbag\\b|carrying case|cb-?\\d+|protective case|mini 12 case)')],
    ['batteries', 'Batteries et chargeurs', words("batter|charge|wall|goui|v-?mount|d-tap|dummy|hot swap|bg02|pg99")],
    ['cages', 'Cages et poignées', words("\\bcage|nitze|poign[ée]e|l bracket|\\brig\\b|matte box|tige|15 ?mm|follow focus|v-lock|plaque")],
    ['moniteurs', 'Moniteurs et vidéo', words('moniteur|monitor|atem|hollyland|feelworld|t[ée]l[ée]promp|atomos|desview|sdr trans|nucleus')],
    ['nettoyage', 'Nettoyage', words('nettoyage|chiffon|lingette|swab|souffleur|duster')],
    ['bouchons', 'Bouchons et pare-soleils', words('bouchon|capuchon|cache|pare-? ?soleil|lens cap|protector|lens guard|replacement lens')],
    ['fixations', 'Supports et fixations', words('bras|magic|clamp|pince|support|mount|ventouse|suction|perche|selfie|stick|sangle|ceinture|strap|bagues|grip|holder|adaptateur de fixation|cold shoe|griffe|desktop stand|arm\\b|pt-3|back bar|motorcycle|extension')],
    ['divers', 'Autres accessoires']
  ])
};
// Shown in the order of the shop's menu, whatever order the rules are read in
const ORDER: Record<string, string[]> = {
  cameras: ['canon', 'nikon', 'sony', 'fujifilm', 'gopro', 'insta360', 'dji', 'kodak', 'agfaphoto', 'divers'],
  stabilisateurs: ['cameras', 'telephones'],
  eclairage: ['flash', 'continu', 'fonds', 'softbox', 'trepieds', 'torches'],
  audio: ['micros', 'sans-fil', 'casques', 'enregistrement', 'intercom', 'accessoires'],
  accessoires: ['cartes-memoires', 'memoires-externes', 'lecteurs', 'batteries', 'cages', 'fixations', 'moniteurs', 'sacs', 'bouchons', 'nettoyage', 'divers']
};
for (const slug in ORDER) SHELVES[slug].sort((a, b) => ORDER[slug].indexOf(a.id) - ORDER[slug].indexOf(b.id));

export const findShelf = (category: string | null, id: string | null): Shelf | undefined =>
  category && id ? SHELVES[category]?.find(s => s.id === id) : undefined;
export const shelfName = (s: Pick<Shelf, 'name'>) => (s.name !== '7Artisans' && /[a-zà-ÿ] |É|[a-zà-ÿ]s$|Flash|Torches/.test(s.name) ? t(s.name) : s.name);

export const shelvesWithCount = (category: string, products: Product[]) => {
  const list = products.filter(p => p.isActive !== false && categoryOf(p) === category);
  return (SHELVES[category] || []).map(s => ({ ...s, count: list.filter(s.has).length })).filter(s => s.count > 0);
};

// /boutique/cameras?rayon=canon : a filter of the category's page, which stays the page for Google
export const shelfQuery = (id: string | null) => (id ? `?rayon=${id}` : '');
export const shelfInAddress = (category: string | null) =>
  findShelf(category, new URLSearchParams(window.location.search).get('rayon'))?.id ?? null;
