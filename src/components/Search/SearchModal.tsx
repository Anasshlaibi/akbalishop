import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useShop } from '../../context/ShopContext';
import { Search, X, ArrowRight, Tag, Sparkles, Filter, CheckCircle2 } from 'lucide-react';
import { intelligentSearchService } from '../../services/intelligentSearchService';

export const SearchModal: React.FC = () => {
  const { products, isSearchModalOpen, setIsSearchModalOpen, setSelectedProduct, setActiveTab, setSearchQuery } = useShop();
  const [searchTerm, setSearchTerm] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setSearchTerm('');
    }
  }, [isSearchModalOpen]);

  // Compute Intelligent Ranked Results & Autocomplete Pills
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return intelligentSearchService.searchProducts(searchTerm, products);
  }, [searchTerm, products]);

  const autocomplete = useMemo(() => {
    if (!searchTerm.trim()) return null;
    return intelligentSearchService.getAutocompleteSuggestions(searchTerm, products);
  }, [searchTerm, products]);

  if (!isSearchModalOpen) return null;

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product.id);
    setActiveTab('product');
    setIsSearchModalOpen(false);
  };

  const handleViewAllResults = () => {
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
            placeholder="Rechercher (ex: 70 200, sony 85 1.8, objectif portrait, micro tournage...)"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-black placeholder-black/50 text-base h-9 focus:outline-none focus-visible:shadow-none font-medium"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="text-black/60 hover:text-black"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className="px-3 py-1.5 rounded-full btn-o text-xs font-semibold"
          >
            ESC
          </button>
        </div>

        {/* Dynamic Spec Pills & Smart Autocomplete Suggestions Header */}
        {autocomplete && autocomplete.specPills.length > 0 && (
          <div className="px-4 py-2.5 bg-brand-soft flex items-center space-x-2 overflow-x-auto text-xs">
            <Sparkles className="w-3.5 h-3.5 duo flex-shrink-0" />
            <span className="text-black font-semibold text-xs flex-shrink-0">Spécifications détectées:</span>
            {autocomplete.specPills.map((pill, idx) => (
              <span key={idx} className="px-2.5 py-0.5 rounded-full bg-brand text-black font-bold text-xs whitespace-nowrap">
                {pill}
              </span>
            ))}
          </div>
        )}

        {/* Live Search Results */}
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
          {searchTerm.trim() ? (
            searchResults.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-black/65 px-2">
                  <span>{searchResults.length} matériel(s) trouvé(s)</span>
                  <span className="text-black/65 font-medium text-xs">Classement Intelligent AKABLISHOP</span>
                </div>

                {searchResults.slice(0, 6).map(({ product: p, matchedSpecs, score }) => (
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
                        <span className="font-semibold">{p.brand}</span>
                        <span>•</span>
                        <span className="capitalize">{p.category}</span>
                      </div>

                      <h4 className="text-sm font-semibold text-black truncate">
                        {p.name}
                      </h4>

                      {/* Matched Specs Badges */}
                      {matchedSpecs.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {matchedSpecs.map((spec, i) => (
                            <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-semibold bg-brand text-black">
                              <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
                              {spec}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-base font-bold text-black">
                        {p.price.toLocaleString('fr-FR')} <span className="text-2xs text-black">DH</span>
                      </div>
                      {(p.isOccasion || p.condition === 'used') && <span className="text-2xs text-black font-semibold block">Occasion</span>}
                    </div>
                  </div>
                ))}

                {searchResults.length > 6 && (
                  <button
                    onClick={handleViewAllResults}
                    className="w-full py-3 rounded-full btn-y font-bold text-sm flex items-center justify-center space-x-1 mt-2"
                  >
                    <span>Voir les {searchResults.length} résultats dans la boutique</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center py-10 space-y-2 text-black/75 text-base">
                <p>Aucun résultat exact pour "<strong className="text-black">{searchTerm}</strong>"</p>
                <p className="text-sm text-black/65">Essayez de chercher par focale (ex: 70 200, 50 1.4), marque (Sony, Canon) ou usage (portrait, micro, éclairage).</p>
              </div>
            )
          ) : (
            /* Quick Search Suggestions & Popular Tags */
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-black/65 px-2">
                  Recherches Populaires
                </div>
                <div className="flex flex-wrap gap-2">
                  {['70 200', 'Sony FX3', 'Sony FX6', 'Sony 85 1.8', 'Objectif Portrait', 'Micro Tournage', 'Filtre 77mm', 'DJI RS 3 Pro'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSearchTerm(tag)}
                      className="px-4 py-2 rounded-full border border-black/15 hover:border-black hover:bg-brand transition-colors text-sm text-black flex items-center space-x-1.5 font-medium"
                    >
                      <Tag className="w-3.5 h-3.5 duo" />
                      <span>{tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-black/[0.07]">
                <div className="text-xs font-semibold text-black/65 px-2 mb-2">
                  Conseils de Recherche Intelligent
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-black/75 bg-mist p-4 rounded-2xl">
                  <div>• Tapez <strong className="text-black">70 200</strong> pour les téléobjectifs</div>
                  <div>• Tapez <strong className="text-black">sony 85 1.8</strong> pour la focale fixe</div>
                  <div>• Tapez <strong className="text-black">objectif portrait</strong> pour les optiques à portrait</div>
                  <div>• Tapez <strong className="text-black">lumiere interview</strong> pour l'éclairage studio</div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
