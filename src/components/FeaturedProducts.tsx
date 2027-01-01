import React, { useState } from 'react';
import { t, isEnglish } from '../i18n';
import { Link } from './Link';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';
import { Rail } from './Rail';
import { useShop } from '../context/ShopContext';
import { Enter } from './Enter';
import { Spotlight, spotlightOf } from './Spotlight';
import { SHOWN, byInterest, isForRent, mixed } from '../data/popular';
import { ArrowRight } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  const { products, slides, isLoading, setActiveTab, resetFilters } = useShop();
  const [filterTab, setFilterTab] = useState<'all' | 'cameras' | 'objectifs' | 'occasions' | 'location'>('all');

  const activeProducts = products.filter(p => p.isActive !== false);

  // The banners of this page already show these ones
  const onBanners = new Set(slides.filter(s => s.isActive !== false).map(s => s.productId));

  const matching = activeProducts.filter(p => {
    if (filterTab === 'cameras') return p.category.toLowerCase() === 'cameras';
    if (filterTab === 'objectifs') return p.category.toLowerCase() === 'objectifs' || p.category.toLowerCase() === 'lenses';
    if (filterTab === 'occasions') return p.isOccasion === true || p.condition === 'used';
    if (filterTab === 'location') return isForRent(p);
    return true;
  });
  const spotlight = spotlightOf(slides, products);
  const filteredProducts = filterTab === 'all'
    ? mixed(matching.filter(p => !onBanners.has(p.id) && !onBanners.has(p.slug)))
    : byInterest(matching);

  return (
    <section className="overflow-x-clip pt-6 pb-8 sm:pt-8 sm:pb-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Title & Filter Buttons */}
        <div className="mb-4 sm:mb-6 md:flex md:items-end md:justify-between md:gap-6">
          <h2 className="title font-display title-bar">
            {t('Nos produits populaires')}
          </h2>
          <div className="mt-4 md:mt-0 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { id: 'all', label: t('Tous') },
              { id: 'cameras', label: t('Caméras') },
              { id: 'objectifs', label: t('Objectifs') },
              { id: 'occasions', label: t('Occasions') },
              ...(isEnglish() ? [] : [{ id: 'location', label: t('Location') }])
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id as any)}
                aria-pressed={filterTab === tab.id}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all touch-manipulation ${
                  filterTab === tab.id
                    ? 'bg-brand border border-brand text-black'
                    : 'bg-white border border-black/15 text-black hover:border-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tall banner on the left, the products pass on the right */}
        <div className={spotlight ? 'grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-5 lg:pb-6' : ''}>
          {spotlight && <Enter from="left" className="min-w-0"><Spotlight item={spotlight} /></Enter>}
          <Enter from="right" delay={120} className="min-w-0">
            <Rail auto resetKey={filterTab}>
              {isLoading && products.length === 0 && <ProductCardSkeleton count={SHOWN} />}
              {filteredProducts.slice(0, SHOWN).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </Rail>
          </Enter>
        </div>

        {/* Bottom Call to Action */}
        <div className="mt-1 text-center">
          <Link
            to="/boutique"
            onClick={() => { resetFilters(); setActiveTab('shop'); }}
            className="btn-main btn-k"
          >
            <span>{t('Voir tout le catalogue (')}{activeProducts.length}{' '}{t('produits)')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
