import React from 'react';
import { Link } from './Link';
import { categoryPath } from '../seo/routes';
import { CATEGORIES, MENU, Category, normalizeCategorySlug, getCategoryCount } from '../data/categories';
import { SECTION_SEO } from '../seo/content';
import { useShop } from '../context/ShopContext';

// The database has no usable row for audio, so its tile lives here
const AUDIO: Category = { id: 'audio', name: 'Audio & Microphones', slug: 'audio', description: '', itemCount: 0, image: '/wp-content/uploads/rayons/audio.webp', iconName: 'Mic' };
const rank = (cat: Category) => { const i = MENU.indexOf(normalizeCategorySlug(cat.slug)); return i < 0 ? MENU.length : i; };

// How each photo sits in its arch: wide shots fill it, scenes stand on its floor,
// and product photos (the default) are shown whole, clear of the frame.
const photoFit = (cat: Category) => {
  const slug = normalizeCategorySlug(cat.slug);
  const isShopPhoto = CATEGORIES.some(c => c.slug === slug && c.image === cat.image);
  if (isShopPhoto && ['eclairage', 'accessoires'].includes(slug)) return 'inset-0 h-full w-full object-cover';
  if (isShopPhoto && ['cameras', 'objectifs'].includes(slug)) return 'inset-0 h-full w-full object-contain object-bottom';
  return 'left-[6%] top-[22%] h-[74%] w-[88%] object-contain';
};

export const CategoryCarousel: React.FC = () => {
  const { products, categories, setActiveTab, setSelectedCategory, setConditionFilter, resetFilters } = useShop();

  const shown = [...(categories || CATEGORIES).filter(c => normalizeCategorySlug(c.slug) !== 'audio'), AUDIO].sort((a, b) => rank(a) - rank(b));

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
    <section className="pt-5 pb-5 sm:pt-7 sm:pb-7 bg-white" aria-label="Nos catégories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Horizontal Category Cards List */}
        <div className="flex items-stretch gap-3 lg:gap-4 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
          {shown.map((cat) => {
            const name = SECTION_SEO[normalizeCategorySlug(cat.slug)]?.name || cat.name;
            const count = getCategoryCount(cat.slug, products);
            return (
              <Link
                key={cat.id}
                to={categoryPath(cat.slug)}
                onClick={() => handleCategoryClick(cat)}
                className="group flex-shrink-0 w-[7.6rem] sm:w-36 lg:w-auto lg:flex-1 lg:min-w-0 cursor-pointer flex flex-col items-center text-center snap-start"
              >
                {/* Category Image Box */}
                <div className="arch w-full aspect-[5/6] bg-brand group-hover:bg-black p-[5px] mb-3 transition-colors duration-300">
                  <div className="arch relative w-full h-full bg-mist overflow-hidden">
                  <img 
                    src={cat.image && (cat.image.startsWith('/') || cat.image.startsWith('http') || cat.image.startsWith('data:')) ? cat.image : '/wp-content/uploads/electronics-store-55.png'} 
                    alt={name} 
                    loading="lazy"
                    decoding="async"
                    className={'absolute mix-blend-multiply group-hover:scale-105 transition-transform duration-300 ' + photoFit(cat)}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/wp-content/uploads/electronics-store-55.png';
                    }}
                  />
                  </div>
                </div>

                {/* Category Title */}
                <h3 className="w-full line-clamp-2 min-h-[2.6em] leading-[1.3] first-letter:uppercase text-sm font-bold flex-1 text-black">
                  {name}
                </h3>
                {count >= 5 ? <span className="text-xs text-black/70">{count} produits</span> : null}
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
};
