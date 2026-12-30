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
    <section className="pb-10 sm:pb-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal Category Cards List */}
        <div className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
          {(categories || CATEGORIES).map((cat) => {
            const count = getCategoryCount(cat.slug, products);
            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className="group flex-shrink-0 w-36 sm:w-40 lg:w-auto lg:flex-1 lg:min-w-[9rem] rounded-2xl bg-mist hover:bg-brand p-4 cursor-pointer transition-colors duration-300 flex flex-col items-center text-center"
              >
                {/* Category Image Box */}
                <div className="w-20 h-20 rounded-full bg-white p-3 flex items-center justify-center overflow-hidden mb-3">
                  <img 
                    src={cat.image && (cat.image.startsWith('/') || cat.image.startsWith('http') || cat.image.startsWith('data:')) ? cat.image : '/wp-content/uploads/electronics-store-55.png'} 
                    alt={cat.name} 
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/wp-content/uploads/electronics-store-55.png';
                    }}
                  />
                </div>

                {/* Category Title */}
                <h4 className="block w-full truncate first-letter:uppercase text-sm font-bold text-black">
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
