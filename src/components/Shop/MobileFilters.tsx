import React from 'react';
import { t } from '../../i18n';
import { useShop } from '../../context/ShopContext';
import { FilterSidebar } from './FilterSidebar';
import { X, Check } from 'lucide-react';

export const MobileFilters: React.FC = () => {
  const { isMobileFilterOpen, setIsMobileFilterOpen, filteredProducts } = useShop();

  if (!isMobileFilterOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm enter-fade" 
        onClick={() => setIsMobileFilterOpen(false)}
      />

      {/* Slide-Up Panel */}
      <div className="fixed inset-y-0 right-0 w-full enter-right max-w-[360px] bg-white p-4 flex flex-col justify-between overflow-y-auto shadow-2xl z-50">
        <div>
          <div className="flex items-center justify-between pl-1 pb-4">
            <h3 className="text-xl font-extrabold font-display text-black">{t('Filtres')}</h3>
            <button 
              onClick={() => setIsMobileFilterOpen(false)}
              aria-label={t('Fermer les filtres')}
              className="w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <FilterSidebar />
        </div>

        <div className="sticky -bottom-4 -mx-4 -mb-4 p-4 bg-white border-t border-black/10">
          <button
            onClick={() => setIsMobileFilterOpen(false)}
            className="btn-main w-full btn-y"
          >
            <Check className="w-4 h-4" />
            <span>{filteredProducts.length > 1 ? t('Voir les {0} produits', filteredProducts.length) : filteredProducts.length === 1 ? t('Voir le produit') : t('Aucun produit')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
