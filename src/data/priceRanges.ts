export interface PriceRange { id: string; label: string; min: number; max: number }

export const PRICE_RANGES: PriceRange[] = [
  { id: '0-500', label: 'Moins de 500 DH', min: 0, max: 500 },
  { id: '500-2000', label: '500 à 2 000 DH', min: 500, max: 2000 },
  { id: '2000-10000', label: '2 000 à 10 000 DH', min: 2000, max: 10000 },
  { id: '10000-25000', label: '10 000 à 25 000 DH', min: 10000, max: 25000 },
  { id: '25000+', label: '25 000 DH et plus', min: 25000, max: Infinity }
];
