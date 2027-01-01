import React, { useState, useEffect, useRef, useMemo } from 'react';
import { t, num } from '../../i18n';
import { useShop } from '../../context/ShopContext';
import { Search, X, ArrowRight, Tag } from 'lucide-react';
import { makerOf } from '../../data/makers';
import { sections } from '../../seo/content';
import { normalizeCategorySlug } from '../../data/categories';
import { intelligentSearchService } from '../../services/intelligentSearchService';

export const SearchModal: React.FC = () => {
  const { products, isSearchModalOpen, setIsSearchModalOpen, setSelectedProduct, setActiveTab, setSearchQuery, resetFilters } = useShop();
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchModalOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsSearchModalOpen(false); };
      window.addEventListener('keydown', onKeyDown);
      return () => { clearTimeout(timer); window.removeEventListener('keydown', onKeyDown); };
    }
    setSearchTerm('');
    return undefined;
  }, [isSearchModalOpen]);

  // Compute Intelligent Ranked Results & Autocomplete Pills
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return intelligentSearchService.searchProducts(searchTerm, products);
  }, [searchTerm, products]);

  if (!isSearchModalOpen) return null;

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product.id);
    setActiveTab('product');
    setIsSearchModalOpen(false);
  };

  const handleViewAllResults = () => {
    resetFilters();
    setSearchQuery(searchTerm);
    setActiveTab('shop');
    setIsSearchModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto p-4 sm:p-6 lg:p-20 flex items-start justify-center font-sans">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade"
        onClick={() => setIsSearchModalOpen(false)}
      />

      <div className="relative w-full max-w-2xl enter-pop bg-white rounded-3xl shadow-2xl overflow-hidden z-50">
        
        {/* Search Input Bar */}
        <div className="px-5 py-4 border-b border-black/10 flex items-center space-x-3 focus-within:shadow-[inset_0_-3px_0_#FFCC33] transition-shadow">
          <Search className="w-5 h-5 duo flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder={t('Sony FX3, 70-200, micro sans fil...')}
            aria-label={t('Rechercher un produit')}
            enterKeyHint="search"
            onKeyDown={e => { if (e.key === 'Enter' && searchResults.length > 0) handleViewAllResults(); }}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-black placeholder-black/50 text-base h-9 focus:outline-none focus-visible:shadow-none font-medium"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="min-h-[40px] flex-shrink-0 px-2 text-sm font-medium text-black/70 underline underline-offset-4 hover:text-black"
            >
              {t('Effacer')}
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            aria-label={t('Fermer la recherche')}
            className="w-10 h-10 flex-shrink-0 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Search Results */}
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
          {searchTerm.trim() ? (
            searchResults.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-black/70 px-2">
                  <span>{searchResults.length} {searchResults.length > 1 ? t('produits trouvés') : t('produit trouvé')}</span>
                </div>

                {searchResults.slice(0, 8).map(({ product: p }) => (
                  <div
                    key={p.id}
                    onClick={() => handleProductSelect(p)}
                    className="p-3 rounded-2xl hover:bg-brand-soft cursor-pointer transition-colors flex items-center space-x-3 group"
                  >
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-16 h-16 rounded-xl object-contain bg-white p-1 border border-black/10 flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 text-xs text-black/70 mb-0.5">
                        <span className="truncate">{[makerOf(p), sections()[normalizeCategorySlug(p.category)]?.name].filter(Boolean).join(' • ')}</span>
                      </div>

                      <h4 className="text-sm font-semibold text-black line-clamp-2 leading-snug">
                        {p.name}
                      </h4>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-base font-bold text-black">
                        {num(p.price)} <span className="text-2xs text-black">{t('DH')}</span>
                      </div>
                      {(p.isOccasion || p.condition === 'used') && <span className="text-2xs text-black font-semibold block">{t('Occasion')}</span>}
                    </div>
                  </div>
                ))}

                {searchResults.length > 8 && (
                  <button
                    onClick={handleViewAllResults}
                    className="btn-main w-full btn-y mt-2"
                  >
                    <span>{t('Voir les')}{' '}{searchResults.length}{' '}{t('résultats dans la boutique')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center py-10 space-y-2 text-black/80 text-base">
                <p>{t('Aucun résultat exact pour "')}<strong className="text-black">{searchTerm}</strong>"</p>
                <p className="text-sm text-black/70">{t('Essayez de chercher par focale (ex: 70 200, 50 1.4), marque (Sony, Canon) ou usage (portrait, micro, éclairage).')}</p>
              </div>
            )
          ) : (
            /* Quick Search Suggestions & Popular Tags */
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-black/70 px-2">
                  {t('Recherches Populaires')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {['70 200', 'Sony FX3', 'Sony FX6', 'DJI RS 5', t('Micro sans fil'), t('Objectif portrait'), t('Filtre 77mm'), t('Carte SD')].map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSearchTerm(tag)}
                      className="px-4 py-2 rounded-xl border border-black/15 hover:border-black hover:bg-brand transition-colors text-sm text-black flex items-center space-x-1.5 font-medium"
                    >
                      <Tag className="w-3.5 h-3.5 duo" />
                      <span>{tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-black/10">
                <div className="text-xs font-semibold text-black/70 px-2 mb-2">
                  {t('Conseils de recherche')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-black/80 bg-mist p-4 rounded-2xl">
                  <div>{t('• Tapez')}{' '}<strong className="text-black">70 200</strong>{' '}{t('pour les téléobjectifs')}</div>
                  <div>{t('• Tapez')}{' '}<strong className="text-black">{t('sony 50 1.2')}</strong>{' '}{t('pour la focale fixe')}</div>
                  <div>{t('• Tapez')}{' '}<strong className="text-black">{t('objectif portrait')}</strong>{' '}{t('pour les optiques à portrait')}</div>
                  <div>{t('• Tapez')}{' '}<strong className="text-black">{t('lumiere interview')}</strong>{' '}{t('pour l\'éclairage studio')}</div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
