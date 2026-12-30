import React from 'react';
import { Link } from '../Link';
import { brandPath, categoryPath } from '../../seo/routes';
import { useShop, ConditionFilter } from '../../context/ShopContext';
import { CATEGORIES, normalizeCategorySlug, getCategoryCount } from '../../data/categories';
import { BRANDS } from '../../data/brands';
import { Filter, RotateCcw, Check, Sparkles, RefreshCw, Calendar, Tag } from 'lucide-react';

export const FilterSidebar: React.FC = () => {
  const {
    products,
    availableBrands,
    selectedCategory,
    setSelectedCategory,
    selectedBrand,
    setSelectedBrand,
    conditionFilter,
    setConditionFilter,
    resetFilters
  } = useShop();

  return (
    <aside className="w-full lg:w-72 space-y-7 flex-shrink-0 bg-white p-5 rounded-2xl border border-black/10 shadow-card lg:sticky lg:top-40">
      
      {/* Header Reset */}
      <div className="flex items-center justify-between pb-4 border-b border-black/[0.07]">
        <div className="flex items-center space-x-2 text-black font-bold text-base">
          <Filter className="w-4 h-4 duo" />
          <span>Filtres Catalogue</span>
        </div>

        <button
          onClick={resetFilters}
          className="text-xs text-black/70 hover:text-black flex items-center space-x-1 transition-colors font-medium"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Réinitialiser</span>
        </button>
      </div>

      {/* Condition Filter (Neuf, Occasion, Location) */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-black">Type de Matériel</h2>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'all', label: 'Tous', icon: Tag },
            { id: 'neuf', label: 'Neuf', icon: Sparkles },
            { id: 'occasion', label: 'Occasion', icon: RefreshCw },
            { id: 'location', label: 'Location', icon: Calendar }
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
        <h2 className="text-sm font-bold text-black">Catégories</h2>
        <div className="space-y-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
              selectedCategory === null 
                ? 'bg-brand text-black font-bold'
                : 'text-black hover:bg-brand-soft'
            }`}
          >
            <span>Toutes les catégories</span>
          </button>

          {CATEGORIES.map(cat => {
            const normSel = selectedCategory ? normalizeCategorySlug(selectedCategory) : null;
            const active = normSel === cat.slug;
            const count = getCategoryCount(cat.slug, products);
            return (
              <Link
                to={categoryPath(cat.slug)}
                key={cat.id}
                onClick={() => setSelectedCategory(active ? null : cat.slug)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                  active
                    ? 'bg-brand text-black font-bold'
                    : 'text-black hover:bg-brand-soft'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-xs text-black/65 font-medium tabular-nums">{count}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Brand Selection Filter */}
      <div className="space-y-2 pt-2 border-t border-black/[0.07]">
        <h2 className="text-sm font-bold text-black">Marque</h2>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          <button
            onClick={() => setSelectedBrand(null)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
              selectedBrand === null 
                ? 'bg-brand text-black font-bold'
                : 'text-black hover:bg-brand-soft'
            }`}
          >
            <span>Toutes les marques</span>
          </button>

          {(availableBrands || []).map((b: { brand: string; count: number }) => {
            const active = selectedBrand === b.brand;
            return (
              <Link
                to={brandPath(b.brand)}
                key={b.brand}
                onClick={() => setSelectedBrand(active ? null : b.brand)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left transition-colors ${
                  active
                    ? 'bg-brand text-black font-bold'
                    : 'text-black hover:bg-brand-soft'
                }`}
              >
                <span>{b.brand}</span>
                <span className="text-xs text-black/65 font-medium tabular-nums">{b.count}</span>
              </Link>
            );
          })}
        </div>
      </div>

    </aside>
  );
};
