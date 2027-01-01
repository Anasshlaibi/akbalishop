import React, { useEffect, useState } from 'react';
import { t, num, isEnglish } from '../../i18n';
import { Link } from '../Link';
import { useShop, ActiveTab } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { Search, ShoppingBag, Heart, Menu, Phone, Truck, Home, Grid3X3, RefreshCw, Calendar, FileText } from 'lucide-react';
import CategoryMenu from './CategoryMenu';
import { LanguageSwitch } from '../LanguageSwitch';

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

  // The black menu row slides away while reading down and comes back on the way up
  const [isRowHidden, setIsRowHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8 && y > 160) return;
      const isMenuOpen = Boolean(document.querySelector('[data-menu-row] [aria-expanded="true"]'));
      setIsRowHidden(y > 160 && y > last && !isMenuOpen);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { document.documentElement.toggleAttribute('data-row-hidden', isRowHidden); }, [isRowHidden]);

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
    <header className="sticky top-0 md:-top-9 z-40 w-full text-black pointer-events-none">

      {/* Slim strip: delivery and phone. It scrolls away, the two rows below stay */}
      <div className="hidden md:block bg-black text-white pointer-events-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-brand" />
            <span className="text-white/80">{t('Livraison offerte dès 2 000 DH')}</span>
            <span className="font-bold text-brand">{t('partout au Maroc')}</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="tel:+212701896033" className="flex items-center gap-2 hover:text-brand transition-colors">
              <Phone className="w-3.5 h-3.5 text-brand" />
              <span className="text-white/80">{t('Bureau')}</span>
              <span className="font-bold">+212 701 896 033</span>
            </a>
            <LanguageSwitch className="flex h-9 items-center gap-1.5 border-l border-white/25 pl-5 font-bold hover:text-brand transition-colors" />
          </div>
        </div>
      </div>

      {/* Row 1: logo, search, wishlist and cart */}
      <div className="relative z-10 bg-white shadow-[0_1px_0_rgba(0,0,0,.08)] pointer-events-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[76px] flex items-center justify-between gap-3 lg:gap-10 max-[359px]:gap-1 max-[359px]:px-3">

        <div className="flex items-center gap-2.5 flex-shrink-0 max-[359px]:gap-1">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden w-11 h-11 -ml-2 rounded-xl text-black hover:bg-brand flex items-center justify-center transition-colors"
            aria-label={t('Ouvrir le menu')}
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link
            to="/"
            onClick={() => { resetFilters(); setActiveTab('home'); }}
            className="flex items-center gap-2.5 lg:gap-3 text-left flex-shrink-0 max-[359px]:gap-1.5 max-[359px]:[zoom:.88]"
          >
            <div className="w-10 h-10 lg:w-[52px] lg:h-[52px] rounded-xl bg-brand p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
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
              <span className="font-display wide font-black text-xl lg:text-2xl text-black leading-none">
                AKABLI<span className="font-medium">SHOP</span>
              </span>
              <span className="max-[374px]:hidden text-2xs leading-4 lg:text-xs text-black/70 font-medium lg:mt-1">
                {t('Audiovisuel Pro Marrakech')}
              </span>
            </div>
          </Link>
        </div>

        {/* Search bar */}
        <div className="hidden md:flex flex-1 min-w-0 max-w-2xl">
          <div
            onClick={() => setIsSearchModalOpen(true)}
            className="group w-full h-[48px] flex items-stretch justify-between bg-white border-2 border-black rounded-xl overflow-hidden cursor-pointer hover:shadow-[0_0_0_4px_rgba(255,204,51,.55)] transition-shadow"
          >
            <span className="self-center text-black/70 text-sm truncate px-5">
              {t('Rechercher du matériel (Sony, Canon, Godox, DJI...)')}
            </span>
            <button
              type="button"
              aria-label={t('Rechercher')}
              className="w-16 bg-brand group-hover:bg-black group-hover:text-brand text-black flex items-center justify-center flex-shrink-0 transition-colors"
              title={t('Rechercher')}
            >
              <Search className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2.5 flex-shrink-0">
          {/* Wishlist */}
          <button
            onClick={() => setIsWishlistOpen(true)}
            className="relative w-11 h-11 lg:w-12 lg:h-12 rounded-xl lg:border lg:border-black/15 text-black hover:bg-brand hover:border-brand flex items-center justify-center transition-colors"
            title={t('Liste de souhaits')}
            aria-label={t('Liste de souhaits')}
          >
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-0.5 right-0.5 lg:-top-1.5 lg:-right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-black text-white text-2xs font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label={t('Panier : {0} DH', num(subtotal))}
            className="flex items-center gap-3 btn-y px-3 max-[374px]:px-2.5 lg:px-5 h-11 lg:h-12 rounded-xl font-bold text-sm"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-2.5 -right-2.5 min-w-[20px] h-5 px-1 rounded-full bg-black text-white ring-2 ring-white text-2xs font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </div>
            <span className="hidden sm:inline-block tabular-nums">{num(subtotal)}{' '}{t('DH')}</span>
          </button>
        </div>
      </div>

      </div>

      {/* Row 2: black navigation bar */}
      <div
        data-menu-row
        onFocus={() => setIsRowHidden(false)}
        className={'on-dark bg-black text-white pointer-events-auto transition-transform duration-300 ' + (isRowHidden ? '-translate-y-full' : '')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-[50px] flex items-center gap-2.5 lg:gap-6">
          <CategoryMenu />

          <nav className="hidden md:flex flex-1 self-stretch items-stretch gap-1 xl:gap-3">
            <Link
              to="/"
              onClick={() => { resetFilters(); setActiveTab('home'); }}
              className={`nav-link max-lg:!hidden ${
                activeTab === 'home'
                  ? 'nav-link-on'
                  : ''
              }`}
            >
              <Home className="w-4 h-4" />
              {t('Accueil')}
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
              <Grid3X3 className="w-4 h-4 max-lg:hidden" />
              {t('Boutique')}
            </Link>

            <Link
              to="/boutique/occasions"
              onClick={() => handleNavClick('shop', undefined, 'occasion')}
              className={`nav-link ${section === 'occasions' ? 'nav-link-on' : ''}`}
            >
              <RefreshCw className="w-4 h-4 max-lg:hidden" />
              {t('Occasions')}
            </Link>

            {!isEnglish() && <Link
              to="/location-materiel"
              onClick={() => handleNavClick('shop', undefined, 'location')}
              className={`nav-link ${section === 'location' ? 'nav-link-on' : ''}`}
            >
              <Calendar className="w-4 h-4 max-lg:hidden" />
              {t('Location')}
            </Link>}

            <Link
              to="/contact"
              onClick={() => { setActiveTab('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`ml-auto self-center h-9 px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                activeTab === 'contact'
                  ? 'bg-brand border-brand text-black'
                  : 'border-white/35 text-white hover:bg-brand hover:border-brand hover:text-black'
              }`}
            >
              <FileText className="w-4 h-4 max-lg:hidden" />
              {t('Contact & Devis')}
            </Link>
          </nav>

          {/* Search on phones */}
          <button
            onClick={() => setIsSearchModalOpen(true)}
            className="md:hidden flex-1 min-w-0 h-11 px-3 max-[374px]:px-2 rounded-xl bg-white text-black/70 flex items-center justify-between gap-1 text-sm"
            title={t('Rechercher')}
          >
            <span className="truncate">{t('Rechercher')}</span>
            <Search className="w-5 h-5 text-black flex-shrink-0" />
          </button>
          <LanguageSwitch short className="md:hidden flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/35 text-sm font-bold" />
        </div>
      </div>
    </header>
  );
};

export default Header;
