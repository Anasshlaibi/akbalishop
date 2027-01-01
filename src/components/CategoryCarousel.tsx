import React from 'react';
import { t, isEnglish } from '../i18n';
import { Link } from './Link';
import { categoryPath } from '../seo/routes';
import { CATEGORIES, MENU, Category, normalizeCategorySlug, getCategoryCount } from '../data/categories';
import { sections } from '../seo/content';
import { CategoryIcon } from './CategoryIcon';
import { useShop } from '../context/ShopContext';

// The database has no usable row for audio, so its tile lives here
const AUDIO: Category = { id: 'audio', name: 'Audio & Microphones', slug: 'audio', description: '', itemCount: 0, image: '', iconName: 'Mic' };
const rank = (cat: Category) => { const i = MENU.indexOf(normalizeCategorySlug(cat.slug)); return i < 0 ? MENU.length : i; };

export const CategoryCarousel: React.FC = () => {
  const { products, categories, setActiveTab, setSelectedCategory, setConditionFilter, resetFilters } = useShop();

  const shown = [...(categories || CATEGORIES).filter(c => normalizeCategorySlug(c.slug) !== 'audio' && !(isEnglish() && normalizeCategorySlug(c.slug) === 'location')), AUDIO].sort((a, b) => rank(a) - rank(b));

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
    <section className="pt-5 pb-5 sm:pt-7 sm:pb-7 bg-white" aria-label={t('Nos catégories')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Horizontal Category Cards List */}
        <div className="flex items-stretch gap-3 lg:gap-4 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none">
          {shown.map((cat) => {
            const name = sections()[normalizeCategorySlug(cat.slug)]?.name || cat.name;
            const count = getCategoryCount(cat.slug, products);
            return (
              <Link
                key={cat.id}
                to={categoryPath(cat.slug)}
                onClick={() => handleCategoryClick(cat)}
                className="group flex-shrink-0 w-[7.6rem] sm:w-36 lg:w-auto lg:flex-1 lg:min-w-0 cursor-pointer flex flex-col items-center text-center snap-start"
              >
                {/* The city gate, with the category's icon under it */}
                <span className="arch mb-3 flex aspect-square w-full items-center justify-center bg-mist pt-[13%] text-black transition-colors duration-300 [--tone:#FFCC33] group-hover:bg-brand group-hover:[--tone:#fff]">
                  <CategoryIcon slug={normalizeCategorySlug(cat.slug)} className="w-[54%] transition-transform duration-300 group-hover:scale-105" />
                </span>

                {/* Category Title */}
                <h3 className="w-full line-clamp-2 min-h-[2.6em] leading-[1.3] first-letter:uppercase text-sm font-bold flex-1 text-black">
                  {name}
                </h3>
                {count >= 5 ? <span className="text-xs text-black/70">{count}{' '}{t('produits')}</span> : null}
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
};
