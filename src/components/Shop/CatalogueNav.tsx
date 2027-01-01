import React from 'react';
import { t } from '../../i18n';
import { Link } from '../Link';
import { CategoryIcon } from '../CategoryIcon';
import { useShop } from '../../context/ShopContext';
import { CATALOGUE, getCategoryCount, normalizeCategorySlug } from '../../data/categories';
import { shelfName, shelfQuery, shelvesWithCount } from '../../data/shelves';
import { sections } from '../../seo/content';
import { categoryPath } from '../../seo/routes';

// Above the products: the six categories in the shop, then the sub-categories inside each one
export const CatalogueNav: React.FC = () => {
  const { products, selectedCategory, setSelectedCategory, selectedShelf, setSelectedShelf, selectedBrand, conditionFilter, priceRange, searchQuery } = useShop();
  const category = selectedCategory ? normalizeCategorySlug(selectedCategory) : null;

  if (!category) {
    if (selectedBrand || conditionFilter !== 'all' || priceRange || searchQuery.trim() || products.length === 0) return null;
    return (
      <nav aria-label={t('Catégories')} className="grid grid-cols-3 gap-2 sm:gap-3 xl:grid-cols-6">
        {CATALOGUE.map(slug => (
          <Link
            key={slug}
            to={categoryPath(slug)}
            onClick={() => setSelectedCategory(slug)}
            className="group flex flex-col items-center rounded-2xl border border-black/10 px-2 py-4 text-center transition-colors [--tone:#FFCC33] hover:border-black"
          >
            <CategoryIcon slug={slug} className="mb-2.5 w-11" />
            <span className="flex flex-1 items-center text-xs font-bold leading-snug text-black sm:text-sm">{sections()[slug].name}</span>
            <span className="mt-1 text-xs text-black/70">{getCategoryCount(slug, products)}{' '}{t('produits')}</span>
          </Link>
        ))}
      </nav>
    );
  }

  const shelves = shelvesWithCount(category, products);
  if (shelves.length < 2) return null;
  const chip = (active: boolean) => `inline-flex h-11 flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold transition-colors ${active ? 'border-brand bg-brand text-black' : 'border-black/15 bg-white text-black hover:border-black'}`;
  return (
    <nav aria-label={t('Rayons : {0}', sections()[category].name)} className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
      <Link to={categoryPath(category)} aria-current={!selectedShelf || undefined} onClick={() => setSelectedShelf(null)} className={chip(!selectedShelf)}>{t('Tout')}</Link>
      {shelves.map(s => (
        <Link key={s.id} to={categoryPath(category) + shelfQuery(s.id)} aria-current={selectedShelf === s.id || undefined} onClick={() => setSelectedShelf(s.id)} className={chip(selectedShelf === s.id)}>
          <span>{shelfName(s)}</span>
          <span className="text-xs font-medium tabular-nums text-black/70">{s.count}</span>
        </Link>
      ))}
    </nav>
  );
};
