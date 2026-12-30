import React from 'react';
import { useShop, ActiveTab } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { Search, ShoppingBag, Heart, Menu, Database, Phone, Truck, User } from 'lucide-react';
import CategoryMenu from './CategoryMenu';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    activeTab,
    setActiveTab,
    setSelectedCategory,
    setConditionFilter,
    setIsSearchModalOpen,
    setIsAdminOpen,
    resetFilters
  } = useShop();
  const { totalItems, subtotal, setIsCartOpen, wishlist } = useCart();

  const handleNavClick = (tab: ActiveTab, categorySlug?: string, condition?: 'occasion' | 'location') => {
    setActiveTab(tab);
    if (categorySlug) {
      setSelectedCategory(categorySlug);
    } else {
      setSelectedCategory(null);
    }

    if (condition) {
      setConditionFilter(condition);
    } else if (tab !== 'shop') {
      setConditionFilter('all');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="on-dark sticky top-0 z-40 w-full bg-black text-white">
      
      {/* Row 1: Brand Logo, Wide Pill Search Bar, & Business Contact Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 lg:py-4">
        <div className="flex items-center justify-between gap-4">

          {/* Left: Mobile Menu Trigger & Official AKABLISHOP Brand Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden w-11 h-11 rounded-full bg-white/10 text-white hover:bg-brand hover:text-black flex items-center justify-center transition-colors"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => { resetFilters(); setActiveTab('home'); }}
              className="flex items-center space-x-3 group text-left flex-shrink-0"
            >
              {/* Clean White Container Logo */}
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-brand p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                  src="/logo-icon.png"
                  alt="AKABLISHOP Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/logo.png';
                  }}
                />
              </div>

              <div className="flex flex-col">
                <span className="font-display font-black text-xl sm:text-2xl text-white leading-none">
                  AKABLI<span className="text-brand">SHOP</span>
                </span>
                <span className="text-2xs text-white/75 font-medium mt-1">
                  Audiovisuel Pro Marrakech
                </span>
              </div>
            </button>
          </div>

          {/* Center: Wide Pill-Shaped Search Bar (Yahyaoui Style) */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <div
              onClick={() => setIsSearchModalOpen(true)}
              className="w-full flex items-center justify-between bg-white rounded-full p-1 pl-6 cursor-pointer ring-0 hover:ring-4 ring-brand/50 transition-shadow"
            >
              <span className="text-black/65 text-sm truncate pr-2">
                Rechercher du matériel (Sony, Canon, Godox, DJI...)
              </span>
              <button
                type="button"
                className="w-10 h-10 rounded-full bg-brand hover:bg-black hover:text-brand text-black flex items-center justify-center flex-shrink-0 transition-colors"
                title="Rechercher"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Right: Contact Details (Bureau & Livraison) */}
          <div className="hidden xl:flex items-center space-x-6 text-xs font-semibold flex-shrink-0">
            <a
              href="tel:+212701896033"
              className="flex items-center space-x-3 text-white hover:text-brand transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-brand">
                <Phone className="w-4 h-4" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-2xs text-white/70 font-medium">Bureau</span>
                <span className="font-bold text-sm leading-tight">+212 701 896 033</span>
              </div>
            </a>

            <div className="flex items-center space-x-3 text-white">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-brand">
                <Truck className="w-4 h-4" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-2xs text-white/70 font-medium">Livraison Disponible</span>
                <span className="font-bold text-sm leading-tight text-brand">Partout au Maroc</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Row 2: Soft, Smooth Pastel Tint Navigation Accent Bar */}
      <div className="border-t border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">

          {/* Left: Solid Rounded "Nos Catégories" Button */}
          <div className="flex items-center space-x-4">
            <CategoryMenu />
          </div>

          {/* Middle: Clean Smooth Navigation Links */}
          <nav className="hidden lg:flex self-stretch items-stretch gap-1 xl:gap-3">
            <button
              onClick={() => { resetFilters(); setActiveTab('home'); }}
              className={`nav-link ${
                activeTab === 'home'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              Accueil
            </button>

            <button
              onClick={() => { resetFilters(); setActiveTab('shop'); }}
              className={`nav-link ${
                activeTab === 'shop'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              Boutique
            </button>

            <button
              onClick={() => handleNavClick('shop', undefined, 'occasion')}
              className="nav-link"
            >
              Occasions
            </button>

            <button
              onClick={() => handleNavClick('shop', undefined, 'location')}
              className="nav-link"
            >
              Location
            </button>

            <button
              onClick={() => { setActiveTab('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`nav-link ${
                activeTab === 'contact'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              Contact & Devis
            </button>
          </nav>

          {/* Right: Circular Action Buttons (Admin CMS, Wishlist, Cart) */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            {/* Search Button for Mobile */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="md:hidden w-10 h-10 rounded-full bg-white/10 text-white hover:bg-brand hover:text-black flex items-center justify-center transition-colors"
              title="Rechercher"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Wishlist Circular Button */}
            <button
              onClick={() => { setActiveTab('shop'); }}
              className="relative w-10 h-10 rounded-full bg-white/10 text-white hover:bg-brand hover:text-black flex items-center justify-center transition-colors"
              title="Liste de souhaits"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand text-black text-[11px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center space-x-2.5 btn-y px-4 h-10 rounded-full font-bold text-sm"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-white text-black ring-2 ring-black text-[11px] font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline-block tabular-nums">{subtotal.toLocaleString('fr-FR')} DH</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
