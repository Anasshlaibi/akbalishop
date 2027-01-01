import { isEnglish } from '../i18n';
import { Product } from '../types';
import { SITE_DOMAIN, productPath } from '../seo/routes';

export { SITE_DOMAIN };

export function normalizeText(text?: string): string {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
}

// Texts written by the old automatic button repeat the same words and are too long for Google.
// They are replaced; texts written by hand in the Admin Panel are kept.
const OLD_TITLE = /au Maroc \| AKABLISHOP$/i;
const OLD_DESCRIPTION = /^(Achetez .+ au meilleur prix au Maroc|Découvrez .+ par .+ chez AKABLISHOP Marrakech\. Vente)/i;
const OLD_ALT = /Marrakech Maroc$/i;
const written = (text: string | undefined, old: RegExp, max: number): string => {
  const t = normalizeText(text);
  return t && !old.test(t) && t.length <= max ? t : '';
};

export function generateSeoTitle(product: Partial<Product>): string {
  const own = written(product.seoTitle, OLD_TITLE, 90);
  if (own) return own;
  const name = normalizeText(product.name || 'Produit audiovisuel');
  if (isEnglish()) return [`${name} – Price in Morocco | AKABLISHOP`, `${name} | AKABLISHOP Marrakech`, `${name} | AKABLISHOP`].find(t => t.length <= 65) || name;
  return [`${name} – Prix au Maroc | AKABLISHOP`, `${name} | AKABLISHOP Marrakech`, `${name} | AKABLISHOP`].find(t => t.length <= 65) || name;
}

export function generateSeoDescription(product: Partial<Product>): string {
  const own = written(product.seoDescription, OLD_DESCRIPTION, 320);
  if (own) return own;
  const name = normalizeText(product.name || 'Matériel audiovisuel');
  if (isEnglish()) {
    // The automatic introduction of a product starts with its name
    const intro = normalizeText(product.shortDescription);
    const text = intro.startsWith(name) || intro.startsWith(`Used ${name}`) ? `Buy ${intro.startsWith('Used') ? 'used ' : ''}${name} at AKABLISHOP in Marrakech.` : `${name}: ${intro}`;
    return [`${text} Delivery to your hotel and anywhere in Morocco.`, `${text} Delivery anywhere in Morocco.`, text].find(x => x.length <= 165) || `${name}. Delivery anywhere in Morocco.`;
  }
  const end = 'Livraison partout au Maroc, paiement à la livraison.';
  const lead = `${name} chez AKABLISHOP à Marrakech.${product.isRental ? ' Vente et location.' : ''}`;
  const text = normalizeText(product.shortDescription || product.description || '').replace(/[*#]/g, '');
  // A text that already names the product doesn't need the introduction
  const named = text.toLowerCase().slice(0, name.length + 40).includes(name.toLowerCase());
  const [first, last] = named ? ['', 'AKABLISHOP Marrakech, livraison partout au Maroc.'] : [`${lead} `, 'Livraison partout au Maroc.'];
  const room = 157 - first.length - last.length;
  if (text && room > 30) {
    const cut = text.length <= room ? text : text.slice(0, room - 1).replace(/[\s,;:–-]+\S*$/, '') + '…';
    return `${first}${cut}${/[.!?…]$/.test(cut) ? '' : '.'} ${last}`;
  }
  return `${lead} ${end}`;
}

export function generateSeoH1(product: Partial<Product>): string {
  if (product.seoH1 && product.seoH1.trim()) {
    return normalizeText(product.seoH1);
  }
  return normalizeText(product.name || 'Détails du Produit');
}

export function generateSeoKeywords(product: Partial<Product>): string {
  if (product.seoKeywords && product.seoKeywords.trim()) {
    return normalizeText(product.seoKeywords);
  }
  const name = normalizeText(product.name || '');
  const brand = normalizeText(product.brand || '');
  const category = normalizeText(product.category || '');

  const baseKeywords = [
    name,
    brand,
    `${brand} Maroc`,
    `${name} prix Maroc`,
    `achat ${name} Marrakech`,
    `${category} Maroc`,
    'AKABLISHOP Marrakech',
    'matériel audiovisuel Maroc'
  ];

  return Array.from(new Set(baseKeywords.filter(Boolean))).join(', ');
}

export function generateSeoAltText(product: Partial<Product>, index = 0): string {
  const own = written(product.seoAltText, OLD_ALT, 160);
  const name = normalizeText(product.name || 'Matériel audiovisuel');
  const brand = normalizeText(product.brand || '');
  const full = brand && brand !== 'AKABLISHOP' && !name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${name}` : name;
  if (index > 0) return `${full}, photo ${index + 1}`;
  return own || full;
}

export function generateCanonicalUrl(product: Partial<Product>): string {
  return SITE_DOMAIN + productPath({ id: product.id || '', name: product.name || '' });
}

export function generateOpenGraph(product: Partial<Product>) {
  return {
    title: generateSeoTitle(product),
    description: generateSeoDescription(product),
    image: product.ogImage || product.image || `${SITE_DOMAIN}/logo.png`,
    url: generateCanonicalUrl(product),
    type: 'product'
  };
}

export function enrichProductWithSeo(product: Product): Product {
  const seoTitle = generateSeoTitle(product);
  const seoDescription = generateSeoDescription(product);
  const seoH1 = generateSeoH1(product);
  const seoKeywords = generateSeoKeywords(product);
  const seoAltText = generateSeoAltText(product);
  const canonicalUrl = generateCanonicalUrl(product);
  const og = generateOpenGraph(product);

  return {
    ...product,
    seoTitle,
    seoDescription,
    seoH1,
    seoKeywords,
    seoShortDescription: product.seoShortDescription || product.shortDescription || seoDescription.slice(0, 150),
    seoAltText,
    canonicalUrl,
    ogTitle: og.title,
    ogDescription: og.description,
    ogImage: og.image,
    seoNoindex: Boolean(product.seoNoindex)
  };
}

// Automatic texts are recalculated each time, so only texts written by hand are saved
export function ownSeoText(product: Product) {
  const bare = { ...product, seoTitle: undefined, seoDescription: undefined, seoAltText: undefined };
  const own = (value: string | undefined, auto: string) => (value && value !== auto ? value : null);
  return {
    seo_title: own(product.seoTitle, generateSeoTitle(bare)),
    seo_description: own(product.seoDescription, generateSeoDescription(bare)),
    seo_alt_text: own(product.seoAltText, generateSeoAltText(bare))
  };
}
