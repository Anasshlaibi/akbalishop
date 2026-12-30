import React, { useState } from 'react';
import { Link } from './Link';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';
import { Rail } from './Rail';
import { useShop } from '../context/ShopContext';
import { ArrowRight, Award, ChevronRight } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  const { products, isLoading, setActiveTab, resetFilters } = useShop();
  const [filterTab, setFilterTab] = useState<'all' | 'cameras' | 'objectifs' | 'occasions' | 'location'>('all');

  const activeProducts = products.filter(p => p.isActive !== false);

  const filteredProducts = activeProducts.filter(p => {
    if (filterTab === 'cameras') return p.category.toLowerCase() === 'cameras';
    if (filterTab === 'objectifs') return p.category.toLowerCase() === 'objectifs' || p.category.toLowerCase() === 'lenses';
    if (filterTab === 'occasions') return p.isOccasion === true || p.condition === 'used';
    if (filterTab === 'location') return p.isRental === true || p.commercialMode === 'rental' || p.commercialMode === 'both';
    return true;
  });

  return (
    <section className="py-8 sm:py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title & Filter Buttons */}
        <div className="mb-5 sm:mb-7">
            <div className="inline-flex items-center space-x-1.5 text-sm font-semibold text-black/70 mb-2">
              <Award className="w-4 h-4 duo" />
              <span>Sélection d'Excellence</span>
            </div>
            <h2 className="text-[1.75rem] leading-[1.1] sm:text-4xl font-extrabold font-display text-black title-bar">
              Nos Produits Populaires
            </h2>
        </div>

        <div className="lg:grid lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-5 lg:items-start">
          {/* Filter Tabs: a row on phones, a side panel on computers */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4 scrollbar-none -mx-1 px-1 lg:sticky lg:top-40 lg:mx-0 lg:mb-0 lg:flex-col lg:items-stretch lg:gap-2 lg:rounded-2xl lg:border lg:border-black/10 lg:p-3 lg:shadow-card">
            {[
              { id: 'all', label: 'Tous' },
              { id: 'cameras', label: 'Caméras' },
              { id: 'objectifs', label: 'Objectifs' },
              { id: 'occasions', label: 'Occasions' },
              { id: 'location', label: 'Location' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id as any)}
                className={`flex-shrink-0 px-4 py-2 lg:h-12 rounded-xl text-sm font-semibold whitespace-nowrap lg:flex lg:items-center lg:justify-between transition-all touch-manipulation ${
                  filterTab === tab.id
                    ? 'bg-brand border border-brand text-black'
                    : 'bg-white border border-black/15 text-black hover:border-black'
                }`}
              >
                {tab.label}
                <ChevronRight className="hidden lg:block w-4 h-4" />
              </button>
            ))}
          </div>

          {/* Product Grid */}
        <Rail grid resetKey={filterTab}>
          {isLoading && products.length === 0 && <ProductCardSkeleton count={8} />}
          {filteredProducts.slice(0, 8).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Rail>
        </div>

        {/* Bottom Call to Action */}
        <div className="mt-2 sm:mt-8 text-center">
          <Link
            to="/boutique"
            onClick={() => { resetFilters(); setActiveTab('shop'); }}
            className="px-8 py-4 rounded-xl btn-k font-bold text-sm inline-flex items-center space-x-2"
          >
            <span>Voir tout le catalogue ({activeProducts.length} produits)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
