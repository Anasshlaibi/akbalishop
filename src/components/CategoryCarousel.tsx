import React from 'react';
import { CATEGORIES, Category, normalizeCategorySlug, getCategoryCount } from '../data/categories';
import { useShop } from '../context/ShopContext';

export const CategoryCarousel: React.FC = () => {
  const { products, categories, setActiveTab, setSelectedCategory, setConditionFilter, resetFilters } = useShop();

  const activeProducts = products.filter(p => p.isActive !== false);

  const handleCategoryClick = (cat: Category) => {
    resetFilters();
    setActiveTab('shop');
    const norm = normalizeCategorySlug(cat.slug);
    if (norm === 'occasions') {
      setConditionFilter('occasion');
    } else if (norm === 'location') {
      setConditionFilter('location');
    } else {
      setSelectedCategory(norm);
    }
  };

  

  return (
    <section className="py-7 sm:py-8 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal Category Cards List */}
        <div className="flex items-stretch gap-3 lg:gap-5 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
          {(categories || CATEGORIES).map((cat) => {
            const count = getCategoryCount(cat.slug, products);
            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className="group flex-shrink-0 w-36 sm:w-40 lg:w-auto lg:flex-1 lg:min-w-[9rem] cursor-pointer flex flex-col items-center text-center snap-start"
              >
                {/* Category Image Box */}
                <div className="arch w-full aspect-[5/6] bg-brand group-hover:bg-black p-[5px] mb-3 transition-colors duration-300">
                  <div className="arch w-full h-full bg-mist overflow-hidden">
                  <img 
                    src={cat.image && (cat.image.startsWith('/') || cat.image.startsWith('http') || cat.image.startsWith('data:')) ? cat.image : '/wp-content/uploads/electronics-store-55.png'} 
                    alt={cat.name} 
                    className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/wp-content/uploads/electronics-store-55.png';
                    }}
                  />
                  </div>
                </div>

                {/* Category Title */}
                <h4 className="w-full line-clamp-2 min-h-[2.6em] leading-[1.3] first-letter:uppercase text-sm font-bold flex-1 text-black">
                  {cat.name}
                </h4>
                <span className="text-xs text-black/70">
                  {count} {count === 1 ? 'produit' : 'produits'}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
