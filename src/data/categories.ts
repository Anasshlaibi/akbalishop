import { originalName } from '../i18n';
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  itemCount: number;
  image: string;
  iconName: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "cameras",
    name: "Caméras & Boîtiers",
    slug: "cameras",
    description: "Capturez chaque instant, chaque détail avec notre gamme de boîtiers hybrides et caméras cinéma.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/cameras.webp",
    iconName: "Camera"
  },
  {
    id: "objectifs",
    name: "Objectifs",
    slug: "objectifs",
    description: "La perfection de l'image et l'excellence optique pour Sony, Nikon, Canon et Leica.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/objectifs.webp",
    iconName: "Aperture"
  },
  {
    id: "eclairage",
    name: "Éclairage & Studio",
    slug: "eclairage",
    description: "Illuminez votre créativité avec nos panneaux LED, flashs studio et projecteurs Godox.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/eclairage.webp",
    iconName: "Sun"
  },
  {
    id: "stabilisateurs",
    name: "Stabilisateurs & Gimbals",
    slug: "stabilisateurs",
    description: "La stabilité à votre service : gimbals 3 axes DJI Ronin pour caméras et smartphones.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/stabilisateurs.webp",
    iconName: "Video"
  },
  {
    id: "occasions",
    name: "Occasions / Seconde Main",
    slug: "occasions",
    description: "Seconde vie, premières émotions : matériel audiovisuel contrôlé et garanti au meilleur prix.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/occasions.webp",
    iconName: "RefreshCw"
  },
  {
    id: "location",
    name: "Location de Matériel",
    slug: "location",
    description: "Louez votre équipement professionnel pour vos tournage à Marrakech et partout au Maroc.",
    itemCount: 0,
    image: "/wp-content/uploads/SONY-FX6-jpg-300x300.webp",
    iconName: "Calendar"
  },
  {
    id: "accessoires",
    name: "Accessoires & Produits Divers",
    slug: "accessoires",
    description: "Trouvez l'introuvable : cartes mémoire, batteries, filtres ND, sacs de transport et trépieds.",
    itemCount: 0,
    image: "/wp-content/uploads/rayons/accessoires.webp",
    iconName: "Sliders"
  }
];

// The shop's categories in menu order, then the two services
export const MENU = ['cameras', 'objectifs', 'eclairage', 'audio', 'stabilisateurs', 'accessoires', 'occasions', 'location'];

export function normalizeCategorySlug(rawCategory?: string | null): string {
  if (!rawCategory) return 'accessoires';
  const trimmed = rawCategory.trim();
  const lower = trimmed.toLowerCase();

  if (lower === 'cameras' || lower === 'camera' || lower === 'appareils-photo' || lower.includes('boitier') || lower.includes('boîtier') || lower.includes('caméra') || lower.includes('instax')) {
    return 'cameras';
  }
  if (lower === 'objectifs' || lower === 'objectif' || lower === 'lenses' || lower === 'lens' || lower.includes('obj')) {
    return 'objectifs';
  }
  if (lower === 'eclairage' || lower === 'lighting' || lower.includes('éclair') || lower.includes('eclair') || lower.includes('studio') || lower.includes('led') || lower.includes('flash')) {
    return 'eclairage';
  }
  if (lower === 'stabilisateurs' || lower === 'stabilizers' || lower === 'stabilizer' || lower.includes('stabilisat') || lower.includes('gimbal') || lower.includes('ronin')) {
    return 'stabilisateurs';
  }
  if (lower === 'occasions' || lower === 'occasion' || lower === 'used' || lower.includes('seconde') || lower.includes('main')) {
    return 'occasions';
  }
  if (lower === 'location' || lower === 'rental' || lower.includes('louer') || lower.includes('locat')) {
    return 'location';
  }
  if (lower === 'audio' || lower === 'son' || lower.includes('mic') || lower.includes('sound')) {
    return 'audio';
  }
  if (lower === 'accessoires' || lower === 'accessories' || lower.includes('divers') || lower.includes('carte')) {
    return 'accessoires';
  }

  const found = CATEGORIES.find(c => c.slug === lower || c.id === lower);
  if (found) return found.slug;

  return 'accessoires';
}

// The order of the catalogue: its menu and its filters
export const CATALOGUE = ['cameras', 'stabilisateurs', 'eclairage', 'objectifs', 'audio', 'accessoires'];

// Some products are stored in another category than the one customers look in:
// a tripod among the cameras, a lens filter among the accessories.
const PLACES: [RegExp, string][] = [
  [/filtre|filter/i, 'objectifs'],
  [/softbox|r[ée]flecteur|d[ée]clencheur de flash|ak-r22|stand inox|jmary mt/i, 'eclairage'],
  [/^(?!.*selfie).*(tr[ée]i?pied|tripod|monopod)/i, 'eclairage'],
  [/transmitter and receiver/i, 'accessoires']
];
const places = new Map<string, string>();
export const categoryOf = (p: { name: string; nameFr?: string; category?: string | null }): string => {
  const name = originalName(p);
  const key = `${p.category}|${name}`;
  let slug = places.get(key);
  if (slug === undefined) {
    const stored = normalizeCategorySlug(p.category);
    slug = CATALOGUE.includes(stored) ? PLACES.find(([words]) => words.test(name))?.[1] ?? stored : stored;
    places.set(key, slug);
  }
  return slug;
};

export function getCategoryCount(catSlug: string, products: any[]): number {
  const normTarget = normalizeCategorySlug(catSlug);
  const activeProducts = (products || []).filter(p => p && p.isActive !== false);

  if (normTarget === 'occasions') {
    return activeProducts.filter(p => normalizeCategorySlug(p.category) === 'occasions' || p.isOccasion || p.condition === 'used').length;
  }
  if (normTarget === 'location') {
    return activeProducts.filter(p => normalizeCategorySlug(p.category) === 'location' || p.isRental || p.commercialMode === 'rental' || p.commercialMode === 'both').length;
  }

  return activeProducts.filter(p => categoryOf(p) === normTarget).length;
}

const STORAGE_KEY = "akabli_custom_categories_v1";

export function getStoredCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return CATEGORIES.map(def => {
          const found = parsed.find((p: any) => p.id === def.id || p.slug === def.slug);
          return found ? { ...def, ...found } : def;
        });
      }
    }
  } catch (err) {
    console.error('Failed to parse categories from localStorage:', err);
  }
  return CATEGORIES;
}

export function saveStoredCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Failed to save categories to localStorage:', err);
  }
}
