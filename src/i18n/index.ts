// The shop is written in French. The English pages (/en/…) read their words from src/i18n/en.tsx, which
// only English visitors download. A text missing there is shown in French and listed at the end of the build.
import type { ComponentType } from 'react';
import type { HeroSlide, Product } from '../types';

export type Lang = 'fr' | 'en';
export interface Section { name: string; title: string; description: string }
export interface Dictionary {
  texts: Record<string, string>;
  sections: Record<string, Section>;
  product: (p: Product) => Product;
  slide: (s: HeroSlide) => HeroSlide;
  Visitors: ComponentType; // in place of the rental section
}

let lang: Lang = 'fr';
let words: Dictionary | null = null;
export const missing = new Set<string>();

// The language is chosen before the page is drawn and does not change on it
export const setLanguage = (next: Lang, dictionary: Dictionary | null = words) => {
  words = dictionary;
  lang = next === 'en' && dictionary ? 'en' : 'fr';
};
export const isEnglish = () => lang === 'en';
export const language = () => lang;
export const dictionary = () => words!;

// t('Voir les {0} produits', 12)
export const t = (text: string, ...values: (string | number)[]): string => {
  let out = text;
  if (lang === 'en' && /[A-Za-zÀ-ÿ]/.test(text)) {
    const found = words!.texts[text];
    if (found === undefined) missing.add(text);
    else out = found;
  }
  return values.length ? out.replace(/\{(\d)\}/g, (_, i) => String(values[Number(i)])) : out;
};

// 35 899 in French, 35,899 in English
export const num = (n: number) => n.toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR');

// The name in the shop's database: orders, categories and makers are always read from it
export const originalName = (p: { name: string; nameFr?: string }) => p.nameFr ?? p.name;

// The private preview has one address: it changes language without loading a page (see src/main.tsx)
export const preview: { switchTo?: (next: Lang, route: unknown) => void } = {};
