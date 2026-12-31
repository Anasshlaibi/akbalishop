import React, { useState } from 'react';
import { Link } from './Link';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';
import { Rail } from './Rail';
import { useShop } from '../context/ShopContext';
import { Product } from '../data/products';
import { normalizeCategorySlug } from '../data/categories';
import { ArrowRight } from 'lucide-react';

const SHOWN = 10;
// Main equipment first: below these prices a category holds mostly small accessories
const MAIN_FROM: Record<string, number> = { cameras: 5000, objectifs: 5000, eclairage: 3000, stabilisateurs: 6000, audio: 1400 };
const isMain = (p: Product) => p.price >= (MAIN_FROM[normalizeCategorySlug(p.category)] ?? Infinity);

// In stock first, then main equipment, else the order of the catalogue
const byInterest = (list: Product[]) => {
  const score = (p: Product) => (p.inStock ? 2 : 0) + (isMain(p) ? 1 : 0);
  return [...list].sort((a, b) => score(b) - score(a));
};

// A bit of everything: a camera, a lens, a light... in turn
const mixed = (list: Product[]) => {
  const groups = Object.keys(MAIN_FROM).map(slug => list.filter(p => p.inStock && isMain(p) && normalizeCategorySlug(p.category) === slug));
  const picked: Product[] = [];
  for (let i = 0; picked.length < SHOWN && groups.some(g => g[i]); i++) groups.forEach(g => { if (g[i]) picked.push(g[i]); });
  return picked.length >= SHOWN ? picked : [...picked, ...byInterest(list).filter(p => !picked.includes(p))];
};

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
    if (filterTab === 'location') return p.isRental === true || p.commercialMode === 'rental' || p.commercialMode === 'both';
    return true;
  });
  const filteredProducts = filterTab === 'all'
    ? mixed(matching.filter(p => !onBanners.has(p.id) && !onBanners.has(p.slug)))
    : byInterest(matching);

  return (
    <section className="pt-6 pb-8 sm:pt-8 sm:pb-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Title & Filter Buttons */}
        <div className="mb-4 sm:mb-6 md:flex md:items-end md:justify-between md:gap-6">
          <h2 className="text-[1.75rem] leading-[1.1] sm:text-4xl font-extrabold font-display text-black title-bar">
            Nos Produits Populaires
          </h2>
          <div className="mt-4 md:mt-0 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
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

        {/* Product Grid */}
        <Rail grid resetKey={filterTab}>
          {isLoading && products.length === 0 && <ProductCardSkeleton count={SHOWN} />}
          {filteredProducts.slice(0, SHOWN).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Rail>

        {/* Bottom Call to Action */}
        <div className="mt-1 sm:mt-7 text-center">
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
