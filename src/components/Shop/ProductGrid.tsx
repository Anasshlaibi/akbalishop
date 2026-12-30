import React from 'react';
import { Link } from '../Link';
import { SECTION_SEO } from '../../seo/content';
import { useShop, SortOption } from '../../context/ShopContext';
import { ProductCard } from '../ProductCard';
import { ProductCardSkeleton } from '../ProductCardSkeleton';
import { CATEGORIES, normalizeCategorySlug } from '../../data/categories';
import { Grid, List, SlidersHorizontal, ArrowUpDown, SearchX } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const {
    products,
    isLoading,
    filteredProducts,
    selectedCategory,
    selectedBrand,
    conditionFilter,
    searchQuery,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    setIsMobileFilterOpen,
    resetFilters
  } = useShop();

  // Public storefront products (excluding soft-deactivated is_active === false)
  const activeProducts = products.filter(p => p.isActive !== false);

  // Use filteredProducts directly from ShopContext
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // Default featured
  });

  // Get active category object for title
  const normSelCategory = selectedCategory ? normalizeCategorySlug(selectedCategory) : null;
  const section = normSelCategory || (conditionFilter === 'occasion' ? 'occasions' : conditionFilter === 'location' ? 'location' : null);
  const activeCategoryObj = CATEGORIES.find(c => c.slug === section) || (section && SECTION_SEO[section]) || undefined;

  return (
    <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
      
      {/* Header Bar (Breadcrumbs, Title & Controls) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b border-black/10">
        <div>
          <div className="text-sm text-black/70 mb-2">
            {activeCategoryObj || selectedBrand ? <Link to="/boutique" onClick={resetFilters}>Boutique</Link> : <span>Boutique</span>}
            {activeCategoryObj && (
              <>
                <span className="mx-1.5 text-black/60">/</span>
                <span className="text-black font-semibold">{activeCategoryObj.name}</span>
              </>
            )}
            {selectedBrand && (
              <>
                <span className="mx-1.5 text-black/60">/</span>
                <span className="text-black font-semibold">{selectedBrand}</span>
              </>
            )}
          </div>
          <h1 className="text-[1.75rem] leading-[1.1] sm:text-4xl font-extrabold font-display text-black">
            {activeCategoryObj ? activeCategoryObj.name : selectedBrand ? `Matériel ${selectedBrand}` : 'Catalogue Audiovisuel Pro'}
          </h1>
          <p className="text-sm text-black/70 mt-2">
            {sortedProducts.length} {sortedProducts.length === 1 ? 'produit disponible' : 'produits disponibles'}
          </p>
          <h2 className="sr-only">Produits</h2>
        </div>

        {/* Controls (Sort Dropdown & Grid Toggle) */}
        <div className="flex items-center space-x-3">
          
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden px-4 h-11 rounded-xl btn-k text-sm font-semibold flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtres</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2 bg-white border border-black/20 hover:border-black transition-colors px-4 h-11 rounded-xl text-sm min-w-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-black" />
            <select
              aria-label="Trier les produits"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-w-0 bg-transparent text-black font-medium focus:outline-none cursor-pointer"
            >
              <option value="featured" className="bg-white text-black">Trier par : En Vedette</option>
              <option value="price-asc" className="bg-white text-black">Prix : Croissant</option>
              <option value="price-desc" className="bg-white text-black">Prix : Décroissant</option>
              <option value="rating" className="bg-white text-black">Meilleures Notes</option>
            </select>
          </div>

          {/* Grid / List View Toggle */}
          <div className="hidden sm:flex items-center space-x-1 bg-white border border-black/20 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
              }`}
              title="Vue Grille"
              aria-label="Vue Grille"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
              }`}
              title="Vue Liste"
              aria-label="Vue Liste"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Product List / Grid Render */}
      {isLoading && products.length === 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          <ProductCardSkeleton count={8} />
        </div>
      ) : sortedProducts.length > 0 ? (
        <div className={
          viewMode === 'grid'
            ? "grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5"
            : "space-y-4"
        }>
          {sortedProducts.map(product => (
            <ProductCard key={product.id} product={product} layout={viewMode} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl bg-mist p-10 sm:p-16 text-center space-y-4 my-8">
          <div className="w-14 h-14 rounded-full bg-brand text-black flex items-center justify-center mx-auto">
            <SearchX className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-display text-black">Aucun produit ne correspond à votre recherche</h2>
            <p className="text-sm text-black/70 max-w-sm mx-auto mt-2">
              Changez de filtre ou affichez à nouveau tout le catalogue.
            </p>
          </div>
          <button
            onClick={resetFilters}
            className="px-6 py-3 rounded-xl btn-k font-bold text-sm inline-block"
          >
            Réinitialiser tous les filtres
          </button>
        </div>
      )}

    </div>
  );
};
