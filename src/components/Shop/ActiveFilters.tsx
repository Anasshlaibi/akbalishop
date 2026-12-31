import React from 'react';
import { X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { PRICE_RANGES } from '../../data/priceRanges';
import { normalizeCategorySlug } from '../../data/categories';
import { SECTION_SEO } from '../../seo/content';

// What the list is narrowed to right now. One touch removes a filter.
export const ActiveFilters: React.FC = () => {
  const {
    selectedCategory, setSelectedCategory, selectedBrand, setSelectedBrand, conditionFilter, setConditionFilter,
    priceRange, setPriceRange, searchQuery, setSearchQuery, resetFilters
  } = useShop();

  const category = selectedCategory ? normalizeCategorySlug(selectedCategory) : null;
  const filters: [string, () => void][] = [];
  if (searchQuery.trim()) filters.push([`« ${searchQuery.trim()} »`, () => setSearchQuery('')]);
  if (conditionFilter !== 'all') filters.push([{ neuf: 'Neuf', occasion: 'Occasion', location: 'Location' }[conditionFilter], () => setConditionFilter('all')]);
  if (category) filters.push([SECTION_SEO[category]?.name || category, () => setSelectedCategory(null)]);
  if (selectedBrand) filters.push([selectedBrand, () => setSelectedBrand(null)]);
  const price = PRICE_RANGES.find(r => r.id === priceRange);
  if (price) filters.push([price.label, () => setPriceRange(null)]);
  // The title and the sub-categories already show the category
  if (filters.length === 0 || (category && filters.length === 1)) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Filtres actifs">
      {filters.map(([label, remove]) => (
        <button
          key={label}
          onClick={remove}
          aria-label={`Retirer le filtre ${label}`}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-brand-soft px-3.5 text-sm font-semibold text-black transition-colors hover:bg-brand"
        >
          <span>{label}</span>
          <X className="h-3.5 w-3.5" />
        </button>
      ))}
      {filters.length > 1 && (
        <button onClick={resetFilters} className="min-h-[40px] px-2 text-sm font-medium text-black/70 underline underline-offset-4 hover:text-black">
          Tout effacer
        </button>
      )}
    </div>
  );
};
