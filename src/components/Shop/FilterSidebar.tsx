import React, { useState } from 'react';
import { t, isEnglish } from '../../i18n';
import { Link } from '../Link';
import { brandPath, categoryPath } from '../../seo/routes';
import { useShop, ConditionFilter } from '../../context/ShopContext';
import { CATALOGUE, normalizeCategorySlug } from '../../data/categories';
import { PRICE_RANGES } from '../../data/priceRanges';
import { filterCatalogue } from '../../hooks/useProducts';
import { sections } from '../../seo/content';
import { ChevronDown, Filter, RotateCcw, Sparkles, RefreshCw, Calendar, Tag } from 'lucide-react';

const SHOWN_BRANDS = 8;

export const FilterSidebar: React.FC = () => {
  const {
    searchedProducts,
    hasBrandPage,
    priceRange,
    setPriceRange,
    availableBrands,
    selectedCategory,
    setSelectedCategory,
    selectedShelf,
    selectedBrand,
    setSelectedBrand,
    conditionFilter,
    setConditionFilter,
    resetFilters
  } = useShop();
  const [allBrands, setAllBrands] = useState(false);

  // Each number is what the visitor gets by touching that line, with the other filters kept
  const count = (part: { category?: string | null; brand?: string | null; condition?: ConditionFilter; price?: string | null }) => {
    const pick = { category: selectedCategory, brand: selectedBrand, condition: conditionFilter, price: priceRange, ...part };
    return filterCatalogue(searchedProducts, pick.category, pick.brand, pick.condition, pick.price, part.category === undefined ? selectedShelf : null).length;
  };
  const isRental = conditionFilter === 'location' || selectedCategory === 'location';
  const brands = availableBrands
    .map(({ brand }) => ({ brand, count: count({ brand }) }))
    .filter(b => b.count > 0 || b.brand === selectedBrand)
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand, 'fr'));
  const shownBrands = allBrands ? brands : brands.filter((b, i) => i < SHOWN_BRANDS || b.brand === selectedBrand);
  const line = (active: boolean) => `w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${active ? 'bg-brand text-black font-bold' : 'text-black hover:bg-brand-soft'}`;
  const number = (n: number) => <span className="text-xs text-black/70 font-medium tabular-nums">{n}</span>;

  return (
    <aside className="w-full lg:w-72 space-y-7 flex-shrink-0 bg-white lg:p-5 lg:rounded-2xl lg:border border-black/10">
      
      {/* Header Reset */}
      <div className="flex items-center justify-between pb-4 border-b border-black/10">
        <div className="hidden lg:flex items-center space-x-2 text-black font-bold text-base">
          <Filter className="w-4 h-4 duo" />
          <span>{t('Filtres')}</span>
        </div>

        <button
          onClick={resetFilters}
          className="text-xs text-black/70 hover:text-black flex items-center space-x-1 transition-colors font-medium"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t('Réinitialiser')}</span>
        </button>
      </div>

      {/* Condition Filter (Neuf, Occasion, Location) */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-black">{t('Type de matériel')}</h2>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: t('Tous'), icon: Tag },
            { id: 'neuf', label: t('Neuf'), icon: Sparkles },
            { id: 'occasion', label: t('Occasion'), icon: RefreshCw },
            ...(isEnglish() ? [] : [{ id: 'location', label: t('Location'), icon: Calendar }])
          ].map(cond => {
            const Icon = cond.icon;
            const active = conditionFilter === cond.id;
            return (
              <button
                key={cond.id}
                onClick={() => setConditionFilter(cond.id as ConditionFilter)}
                className={`px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-1.5 transition-all ${
                  active 
                    ? 'bg-brand text-black'
                    : 'bg-white border border-black/15 text-black hover:border-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cond.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category List Filter */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-black">{t('Catégories')}</h2>
        <div className="space-y-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
              selectedCategory === null 
                ? 'bg-brand text-black font-bold'
                : 'text-black hover:bg-brand-soft'
            }`}
          >
            <span>{t('Toutes les catégories')}</span>
          </button>

          {CATALOGUE.map(slug => {
            const active = (selectedCategory ? normalizeCategorySlug(selectedCategory) : null) === slug;
            const total = count({ category: slug });
            if (total === 0 && !active) return null;
            return (
              <Link to={categoryPath(slug)} key={slug} onClick={() => setSelectedCategory(active ? null : slug)} className={line(active)}>
                <span>{sections()[slug].name}</span>
                {number(total)}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Price. Rentals have a price per day instead */}
      {!isRental && (
        <div className="space-y-2 pt-5 border-t border-black/10">
          <h2 className="text-sm font-bold text-black">{t('Prix')}</h2>
          <div className="space-y-1">
            {PRICE_RANGES.map(range => {
              const active = priceRange === range.id;
              const total = count({ price: range.id });
              if (total === 0 && !active) return null;
              return (
                <button key={range.id} aria-pressed={active} onClick={() => setPriceRange(active ? null : range.id)} className={line(active)}>
                  <span>{t(range.label)}</span>
                  {number(total)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Brand Selection Filter */}
      <div className="space-y-2 pt-5 border-t border-black/10">
        <h2 className="text-sm font-bold text-black">{t('Marque')}</h2>
        <div className="space-y-1">
          {selectedBrand && (
            <button onClick={() => setSelectedBrand(null)} className={line(false)}>
              <span>{t('Toutes les marques')}</span>
            </button>
          )}
          {shownBrands.map(b => {
            const active = selectedBrand === b.brand;
            const select = () => setSelectedBrand(active ? null : b.brand);
            const content = <><span>{b.brand}</span>{number(b.count)}</>;
            return hasBrandPage(b.brand)
              ? <Link to={brandPath(b.brand)} key={b.brand} onClick={select} className={line(active)}>{content}</Link>
              : <button key={b.brand} aria-pressed={active} onClick={select} className={line(active)}>{content}</button>;
          })}
          {brands.length > SHOWN_BRANDS && (
            <button
              onClick={() => setAllBrands(!allBrands)}
              aria-expanded={allBrands}
              className="flex min-h-[40px] items-center gap-1.5 px-3 text-sm font-semibold text-black underline decoration-brand decoration-2 underline-offset-4"
            >
              <span>{allBrands ? t('Moins de marques') : t('Voir les {0} marques', brands.length)}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${allBrands ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>

    </aside>
  );
};
