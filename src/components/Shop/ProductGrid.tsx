import React, { useEffect, useState } from 'react';
import { t, isEnglish } from '../../i18n';
import { Link } from '../Link';
import { sections } from '../../seo/content';
import { useShop, SortOption } from '../../context/ShopContext';
import { ProductCard } from '../ProductCard';
import { ProductCardSkeleton } from '../ProductCardSkeleton';
import { normalizeCategorySlug } from '../../data/categories';
import { categoryPath, productPath } from '../../seo/routes';
import { ActiveFilters } from './ActiveFilters';
import { CatalogueNav } from './CatalogueNav';
import { findShelf, shelfName } from '../../data/shelves';
import { RentalGuide } from './RentalGuide';
import { Grid, List, SlidersHorizontal, ArrowUpDown, SearchX, MessageCircle, ChevronDown } from 'lucide-react';

const PAGE_SIZE = 24;
// How far the visitor had opened a list, kept while they look at a product and come back
const opened = { list: '', count: PAGE_SIZE, scroll: 0, back: false };
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { opened.back = true; });

export const ProductGrid: React.FC = () => {
  const {
    products,
    isLoading,
    filteredProducts,
    selectedCategory,
    setSelectedCategory,
    selectedShelf,
    selectedBrand,
    conditionFilter,
    searchQuery,
    priceRange,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    setIsMobileFilterOpen,
    resetFilters
  } = useShop();

  // Already filtered and sorted
  const sortedProducts = filteredProducts;

  const [, refresh] = useState(0);
  const listKey = [selectedCategory, selectedShelf, selectedBrand, conditionFilter, priceRange, searchQuery, sortBy].join('|');
  if (opened.list !== listKey) { opened.list = listKey; opened.count = PAGE_SIZE; opened.scroll = 0; }
  useEffect(() => {
    const top = opened.scroll;
    if (opened.back && top) requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' as ScrollBehavior }));
    opened.back = false;
  }, []);
  const shownProducts = sortedProducts.slice(0, opened.count);
  const nextProducts = sortedProducts.slice(opened.count);

  // An empty brand or category is not the visitor's mistake
  const isEmptySection = !searchQuery.trim() && !priceRange && (selectedCategory || selectedBrand || conditionFilter !== 'all');

  // Get active category object for title
  const normSelCategory = selectedCategory ? normalizeCategorySlug(selectedCategory) : null;
  const section = normSelCategory || (conditionFilter === 'occasion' ? 'occasions' : conditionFilter === 'location' ? 'location' : null);
  const activeCategoryObj = section ? sections()[section] : undefined;
  const shelf = findShelf(normSelCategory, selectedShelf);

  return (
    <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
      
      {/* Header Bar (Breadcrumbs, Title & Controls) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-black/10">
        <div>
          <div className="text-sm text-black/70 mb-2">
            {activeCategoryObj || selectedBrand ? <Link to="/boutique" onClick={resetFilters}>{t('Boutique')}</Link> : <span>{t('Boutique')}</span>}
            {activeCategoryObj && (
              <>
                <span className="mx-1.5 text-black/70">/</span>
                {shelf
                  ? <Link to={categoryPath(normSelCategory!)} onClick={() => setSelectedCategory(normSelCategory)}>{activeCategoryObj.name}</Link>
                  : <span className="text-black font-semibold">{activeCategoryObj.name}</span>}
                {shelf && <><span className="mx-1.5 text-black/70">/</span><span className="text-black font-semibold">{shelfName(shelf)}</span></>}
              </>
            )}
            {selectedBrand && (
              <>
                <span className="mx-1.5 text-black/70">/</span>
                <span className="text-black font-semibold">{selectedBrand}</span>
              </>
            )}
          </div>
          <h1 className="title font-display">
            {searchQuery.trim() ? t('Résultats pour « {0} »', searchQuery.trim()) : activeCategoryObj ? (shelf ? `${activeCategoryObj.name}${isEnglish() ? '' : ' '}: ${shelfName(shelf)}` : activeCategoryObj.name) : selectedBrand ? t('Matériel {0}', selectedBrand) : t('Catalogue Audiovisuel Pro')}
          </h1>
          <p className="text-sm text-black/70 mt-2">
            {sortedProducts.length} {sortedProducts.length === 1 ? t('produit disponible') : t('produits disponibles')}
          </p>
          <h2 className="sr-only">{t('Produits')}</h2>
        </div>

        {/* Controls (Sort Dropdown & Grid Toggle) */}
        <div className="flex items-center space-x-3">
          
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden px-4 h-11 rounded-xl btn-k text-sm font-semibold flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t('Filtres')}</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2 bg-white border border-black/15 hover:border-black transition-colors px-4 h-11 rounded-xl text-sm min-w-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-black" />
            <select
              aria-label={t('Trier les produits')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-w-0 bg-transparent text-black font-medium focus:outline-none cursor-pointer"
            >
              <option value="featured" className="bg-white text-black">{t('Trier par : En Vedette')}</option>
              <option value="price-asc" className="bg-white text-black">{t('Prix : Croissant')}</option>
              <option value="price-desc" className="bg-white text-black">{t('Prix : Décroissant')}</option>
            </select>
          </div>

          {/* Grid / List View Toggle */}
          <div className="hidden sm:flex items-center space-x-1 bg-white border border-black/15 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
              }`}
              title={t('Vue Grille')}
              aria-label={t('Vue Grille')}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
              }`}
              title={t('Vue Liste')}
              aria-label={t('Vue Liste')}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      <CatalogueNav />
      {section === 'location' && <RentalGuide />}
      <ActiveFilters />

      {/* Product List / Grid Render */}
      {isLoading && products.length === 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          <ProductCardSkeleton count={8} />
        </div>
      ) : sortedProducts.length > 0 ? (
        <div onClickCapture={() => { opened.scroll = window.scrollY; opened.back = false; }} className={
          viewMode === 'grid'
            ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5"
            : "space-y-4"
        }>
          {shownProducts.map(product => (
            <ProductCard key={product.id} product={product} layout={viewMode} showStock />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl bg-mist p-10 sm:p-16 text-center space-y-4 my-8">
          <div className="khatam w-14 h-14 bg-brand text-black flex items-center justify-center mx-auto">
            <SearchX className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-display text-black">{isEmptySection ? t('Bientôt disponible') : t('Aucun produit ne correspond à votre recherche')}</h2>
            <p className="text-sm text-black/70 max-w-sm mx-auto mt-2">
              {isEmptySection
                ? t('Aucun produit en ligne ici pour le moment. Demandez-nous sur WhatsApp ce que nous pouvons vous trouver.')
                : t('Changez de filtre, ou demandez-nous ce produit sur WhatsApp.')}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`https://wa.me/212701896033?text=${encodeURIComponent(t('Bonjour AKABLISHOP, je cherche : {0}. Est-ce disponible ?', searchQuery.trim() || selectedBrand || activeCategoryObj?.name || t('un produit')))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-main btn-y"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('Demander sur WhatsApp')}</span>
            </a>
            <button onClick={resetFilters} className="btn-main btn-o">
              {t('Voir tout le catalogue')}
            </button>
          </div>
        </div>
      )}

      {nextProducts.length > 0 && !(isLoading && products.length === 0) && (
        <div className="flex flex-col items-center gap-4 pt-4">
          <p className="text-sm text-black/70 tabular-nums" aria-live="polite">{shownProducts.length}{' '}{t('produits affichés sur')}{' '}{sortedProducts.length}</p>
          <div className="h-1 w-48 overflow-hidden rounded-full bg-black/10">
            <div className="h-full bg-brand" style={{ width: `${(shownProducts.length / sortedProducts.length) * 100}%` }} />
          </div>
          <button
            onClick={() => { opened.count += PAGE_SIZE; refresh(n => n + 1); }}
            className="btn-main btn-k"
          >
            <span>{t('Voir plus de produits')}</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          {/* The products behind the button, so that search engines find them too (each category page has all of its own) */}
          <div hidden>
            {(!selectedCategory && !selectedBrand ? nextProducts.slice(0, 200) : nextProducts).map(p => <a key={p.id} href={productPath(p)}>{p.name}</a>)}
          </div>
        </div>
      )}

    </div>
  );
};
