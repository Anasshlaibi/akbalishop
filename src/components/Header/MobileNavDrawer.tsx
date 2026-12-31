import React from 'react';
import { Link } from '../Link';
import { categoryPath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { SECTION_SEO } from '../../seo/content';
import { MENU, normalizeCategorySlug, getCategoryCount } from '../../data/categories';
import { X, Search, Phone, ChevronRight, MessageCircle, MapPin } from 'lucide-react';
import { useCart } from '../../context/CartContext';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({ isOpen, onClose }) => {
  const { 
    products,
    setActiveTab, 
    setSelectedCategory, 
    setConditionFilter, 
    setIsSearchModalOpen,
    resetFilters 
  } = useShop();

  if (!isOpen) return null;

  const handleCategorySelect = (categorySlug?: string, condition?: 'occasion' | 'location') => {
    resetFilters();
    setActiveTab('shop');
    if (categorySlug) setSelectedCategory(normalizeCategorySlug(categorySlug));
    if (condition) setConditionFilter(condition);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade" 
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-full enter-left max-w-[340px] bg-white p-5 flex flex-col justify-between overflow-y-auto shadow-2xl z-50">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b border-black/[0.07]">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-brand p-1.5">
                <div className="w-full h-full flex items-center justify-center"><img src="/logo-icon.png" alt="AKABLISHOP" className="w-full h-full object-contain" /></div>
              </div>
              <div>
                <span className="font-display font-extrabold text-lg text-black">AKABLI<span className="font-medium">SHOP</span></span>
                <span className="block text-xs text-black/70 -mt-0.5">Marrakech</span>
              </div>
            </div>
            <button 
              onClick={onClose}
              aria-label="Fermer le menu"
              className="w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Search Button */}
          <div className="mt-4">
            <button
              onClick={() => { onClose(); setIsSearchModalOpen(true); }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl field text-sm"
            >
              <span className="flex items-center space-x-2">
                <Search className="w-4 h-4 duo" />
                <span>Rechercher du matériel...</span>
              </span>
            </button>
          </div>

          {/* Navigation Category List */}
          <nav className="mt-6 space-y-1">
            <Link
              to="/"
              onClick={() => { resetFilters(); setActiveTab('home'); onClose(); }}
              className="w-full flex items-center justify-between px-3 py-3 rounded-xl text-left text-base font-bold text-black hover:bg-brand-soft transition-colors"
            >
              <span>Accueil</span>
            </Link>

            <Link
              to="/boutique"
              onClick={() => handleCategorySelect()}
              className="w-full flex items-center justify-between px-3 py-3 rounded-xl text-left text-base font-bold text-black hover:bg-brand-soft transition-colors"
            >
              <span>Toute la Boutique</span>
              <ChevronRight className="w-4 h-4 text-black/60" />
            </Link>

            <div className="pt-2 pb-1 text-xs font-semibold text-black/60 px-3">
              Nos Catégories Matériel
            </div>

            {MENU.filter(slug => slug !== 'occasions' && slug !== 'location').map(slug => (
              <Link
                to={categoryPath(slug)}
                key={slug}
                onClick={() => handleCategorySelect(slug)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium text-black hover:bg-brand-soft transition-colors"
              >
                <span>{SECTION_SEO[slug].name}</span>
                <span className="text-xs text-black/60 tabular-nums">{getCategoryCount(slug, products)}</span>
              </Link>
            ))}

            <div className="pt-3 pb-1 text-xs font-semibold text-black/60 px-3">
              Services Spéciaux
            </div>

            <Link
              to="/boutique/occasions"
              onClick={() => handleCategorySelect(undefined, 'occasion')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-semibold text-black hover:bg-brand-soft transition-colors"
            >
              <span>Occasions Certifiées</span>
              <ChevronRight className="w-4 h-4" />
            </Link>

            <Link
              to="/location-materiel"
              onClick={() => handleCategorySelect(undefined, 'location')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-semibold text-black hover:bg-brand-soft transition-colors"
            >
              <span>Location Matériel Pro</span>
              <ChevronRight className="w-4 h-4" />
            </Link>

            <Link
              to="/contact"
              onClick={() => { setActiveTab('contact'); onClose(); window.scrollTo({ top: 0 }); }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-semibold text-black hover:bg-brand-soft transition-colors"
            >
              <span>Contact & Devis</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>

        {/* Footer Contact Info */}
        <div className="pt-6 border-t border-black/10 space-y-3">
          <a
            href="https://wa.me/+212701896033"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl btn-k font-bold text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Commander par WhatsApp</span>
          </a>

          <div className="text-xs text-black/75 space-y-1.5 pt-2">
            <div className="flex items-center space-x-2">
              <Phone className="w-3.5 h-3.5 duo" />
              <span>+212 701896033</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-3.5 h-3.5 duo" />
              <span>Bayt Elkheir 2, Azli, Marrakech</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


