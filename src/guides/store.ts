// The buying guides (/guides/…, /en/guides/…) are only downloaded by the visitors who open one.
// They are always loaded before the page is drawn: see loadGuides() in main.tsx and ShopContext.
import type { ComponentType } from 'react';

export interface GuideText {
  slug: string;
  name: string;        // short, for links
  title: string;       // for search engines
  description: string;
  h1: string;
  answer: string;      // the direct answer, first thing on the page
  picks: [string, string][]; // for whom, and why: same order as the products
  advice: [string, string][];
  questions: [string, string][];
}
export interface Guide {
  key: string;
  products: string[];  // ids: names, prices and photos always come from the live catalogue
  max?: number;        // budget written in the title: a dearer product is left out
  shelves: string[];   // categories to open next
  fr: GuideText;
  en: GuideText;
}
interface Guides { GUIDES: Guide[]; HUB: Record<'fr' | 'en', Pick<GuideText, 'name' | 'title' | 'description' | 'h1' | 'answer'>>; GuidePage: ComponentType }

let loaded: Guides | null = null;
export const setGuides = (next: Guides) => { loaded = next; };
export const guides = () => loaded;
export const loadGuides = async () => { if (!loaded) loaded = await import('./index'); };
export const findGuide = (slug: string | null | undefined): Guide | null =>
  (slug && loaded?.GUIDES.find(g => g.key === slug || g.fr.slug === slug || g.en.slug === slug)) || null;
export const guidePicks = <T extends { id: string; price: number; inStock: boolean }>(guide: Guide, products: T[]) =>
  guide.products.map((id, i) => ({ i, product: products.find(p => p.id === id) }))
    .filter((x): x is { i: number; product: T } => Boolean(x.product?.inStock && (!guide.max || x.product.price <= guide.max)));
