import React from 'react';
import { Link } from '../Link';
import { useShop, ActiveTab } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { Search, ShoppingBag, Heart, Menu, Phone, Truck, Home, Grid3X3, RefreshCw, Calendar, FileText } from 'lucide-react';
import CategoryMenu from './CategoryMenu';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    activeTab,
    setActiveTab,
    selectedCategory,
    conditionFilter,
    setSelectedCategory,
    setConditionFilter,
    setIsSearchModalOpen,
    setIsAdminOpen,
    resetFilters
  } = useShop();
  const { totalItems, subtotal, setIsCartOpen, setIsWishlistOpen, wishlist } = useCart();

  const section = activeTab !== 'shop' ? null
    : conditionFilter === 'location' || selectedCategory === 'location' ? 'location'
    : conditionFilter === 'occasion' || selectedCategory === 'occasions' ? 'occasions'
    : 'boutique';

  const handleNavClick = (tab: ActiveTab, categorySlug?: string, condition?: 'occasion' | 'location') => {
    resetFilters();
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
    <header className="sticky top-0 md:-top-9 z-40 w-full bg-white text-black shadow-[0_1px_0_rgba(0,0,0,.08)]">

      {/* Slim strip: delivery and phone. It scrolls away, the two rows below stay */}
      <div className="hidden md:block bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-brand" />
            <span className="text-white/80">Livraison Disponible</span>
            <span className="font-bold text-brand">Partout au Maroc</span>
          </div>
          <a href="tel:+212701896033" className="flex items-center gap-2 hover:text-brand transition-colors">
            <Phone className="w-3.5 h-3.5 text-brand" />
            <span className="text-white/80">Bureau</span>
            <span className="font-bold">+212 701 896 033</span>
          </a>
        </div>
      </div>

      {/* Row 1: logo, search, wishlist and cart */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[84px] flex items-center justify-between gap-3 lg:gap-10 max-[359px]:gap-1 max-[359px]:px-3">

        <div className="flex items-center gap-2.5 flex-shrink-0 max-[359px]:gap-1">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden w-11 h-11 -ml-2 rounded-xl text-black hover:bg-brand flex items-center justify-center transition-colors"
            aria-label="Ouvrir le menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link
            to="/"
            onClick={() => { resetFilters(); setActiveTab('home'); }}
            className="flex items-center gap-2.5 lg:gap-3 text-left flex-shrink-0 max-[359px]:gap-1.5 max-[359px]:[zoom:.88]"
          >
            <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-xl bg-brand p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                src="/logo-icon.png"
                alt=""
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo.png';
                }}
              />
            </div>

            <div className="flex flex-col">
              <span className="font-display font-black text-lg lg:text-[1.65rem] text-black leading-none">
                AKABLI<span className="font-medium">SHOP</span>
              </span>
              <span className="text-[11px] leading-4 lg:text-xs text-black/70 font-medium lg:mt-1">
                Audiovisuel Pro Marrakech
              </span>
            </div>
          </Link>
        </div>

        {/* Search bar */}
        <div className="hidden md:flex flex-1 min-w-0 max-w-2xl">
          <div
            onClick={() => setIsSearchModalOpen(true)}
            className="group w-full h-[52px] flex items-stretch justify-between bg-white border-2 border-black rounded-xl overflow-hidden cursor-pointer hover:shadow-[0_0_0_4px_rgba(255,204,51,.55)] transition-shadow"
          >
            <span className="self-center text-black/65 text-sm truncate px-5">
              Rechercher du matériel (Sony, Canon, Godox, DJI...)
            </span>
            <button
              type="button"
              aria-label="Rechercher"
              className="w-16 bg-brand group-hover:bg-black group-hover:text-brand text-black flex items-center justify-center flex-shrink-0 transition-colors"
              title="Rechercher"
            >
              <Search className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
          {/* Wishlist */}
          <button
            onClick={() => setIsWishlistOpen(true)}
            className="relative w-11 h-11 lg:w-[52px] lg:h-[52px] rounded-xl lg:border lg:border-black/15 text-black hover:bg-brand hover:border-brand flex items-center justify-center transition-colors"
            title="Liste de souhaits"
            aria-label="Liste de souhaits"
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0.5 right-0.5 lg:-top-1.5 lg:-right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-black text-white text-[11px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={`Panier : ${subtotal.toLocaleString('fr-FR')} DH`}
            className="flex items-center gap-3 btn-y px-3 lg:px-5 h-11 lg:h-[52px] rounded-xl font-bold text-sm"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-2.5 -right-2.5 min-w-[20px] h-5 px-1 rounded-full bg-black text-white ring-2 ring-white text-[11px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </div>
            <span className="hidden sm:inline-block tabular-nums">{subtotal.toLocaleString('fr-FR')} DH</span>
          </button>
        </div>
      </div>

      {/* Row 2: black navigation bar */}
      <div className="on-dark bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60px] lg:h-[52px] flex items-center gap-2.5 lg:gap-6">
          <CategoryMenu />

          <nav className="hidden lg:flex flex-1 self-stretch items-stretch gap-1 xl:gap-3">
            <Link
              to="/"
              onClick={() => { resetFilters(); setActiveTab('home'); }}
              className={`nav-link ${
                activeTab === 'home'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              <Home className="w-4 h-4" />
              Accueil
            </Link>

            <Link
              to="/boutique"
              onClick={() => { resetFilters(); setActiveTab('shop'); }}
              className={`nav-link ${
                section === 'boutique'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
              Boutique
            </Link>

            <Link
              to="/boutique/occasions"
              onClick={() => handleNavClick('shop', undefined, 'occasion')}
              className={`nav-link ${section === 'occasions' ? 'nav-link-on' : ''}`}
            >
              <RefreshCw className="w-4 h-4" />
              Occasions
            </Link>

            <Link
              to="/location-materiel"
              onClick={() => handleNavClick('shop', undefined, 'location')}
              className={`nav-link ${section === 'location' ? 'nav-link-on' : ''}`}
            >
              <Calendar className="w-4 h-4" />
              Location
            </Link>

            <Link
              to="/contact"
              onClick={() => { setActiveTab('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`ml-auto self-center h-9 px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                activeTab === 'contact'
                  ? 'bg-brand border-brand text-black'
                  : 'border-white/35 text-white hover:bg-brand hover:border-brand hover:text-black'
              }`}
            >
              <FileText className="w-4 h-4" />
              Contact & Devis
            </Link>
          </nav>

          {/* Search on phones */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="md:hidden flex-1 min-w-0 h-11 pl-3.5 pr-3 rounded-xl bg-white text-black/70 flex items-center justify-between gap-2 text-sm"
            title="Rechercher"
          >
            <span className="truncate">Rechercher</span>
            <Search className="w-5 h-5 text-black flex-shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
