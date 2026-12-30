import React from 'react';
import { Link } from './Link';
import { ShoppingBag, Home, Grid3X3, MessageCircle, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';

export const MobileBottomBar: React.FC = () => {
  const { totalItems, setIsCartOpen } = useCart();
  const { activeTab, setActiveTab, resetFilters, setIsSearchModalOpen } = useShop();

  const handleWhatsApp = () => {
    window.open('https://wa.me/+212701896033?text=Bonjour AKABLISHOP, je voudrais des informations sur vos produits.', '_blank');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 sm:hidden bg-black text-white">
      <div className="flex items-stretch h-16 safe-bottom">

        {/* Home */}
        <Link
          to="/"
          onClick={() => { resetFilters(); setActiveTab('home'); window.scrollTo({ top: 0 }); }}
          className={`relative flex-1 flex flex-col items-center justify-center gap-1 transition-colors touch-manipulation ${
            activeTab === 'home' ? 'text-brand' : 'text-white/80'
          }`}
          aria-label="Accueil"
        >
          <Home className="w-5 h-5" />
          <span className="text-2xs font-semibold">Accueil</span>
          {activeTab === 'home' && <span className="absolute top-0 w-8 h-[3px] bg-brand rounded-full" />}
        </Link>

        {/* Boutique */}
        <Link
          to="/boutique"
          onClick={() => { resetFilters(); setActiveTab('shop'); window.scrollTo({ top: 0 }); }}
          className={`relative flex-1 flex flex-col items-center justify-center gap-1 transition-colors touch-manipulation ${
            activeTab === 'shop' ? 'text-brand' : 'text-white/80'
          }`}
          aria-label="Boutique"
        >
          <Grid3X3 className="w-5 h-5" />
          <span className="text-2xs font-semibold">Boutique</span>
          {activeTab === 'shop' && <span className="absolute top-0 w-8 h-[3px] bg-brand rounded-full" />}
        </Link>

        {/* Cart — Center prominent button */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 relative touch-manipulation"
          aria-label="Panier"
        >
          <div className="relative -mt-5 w-14 h-14 rounded-full bg-brand flex items-center justify-center shadow-lg border-4 border-black">
            <ShoppingBag className="w-5 h-5 text-black" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-white text-black text-[11px] font-bold flex items-center justify-center border-2 border-black">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </div>
          <span className="text-2xs font-semibold text-brand">Panier</span>
        </button>

        {/* Search */}
        <button
          onClick={() => setIsSearchModalOpen(true)}
          className="flex-1 flex flex-col items-center justify-center gap-1 text-white/80 touch-manipulation"
          aria-label="Recherche"
        >
          <Search className="w-5 h-5" />
          <span className="text-2xs font-semibold">Recherche</span>
        </button>

        {/* WhatsApp */}
        <button
          onClick={handleWhatsApp}
          className="flex-1 flex flex-col items-center justify-center gap-1 text-white/80 touch-manipulation"
          aria-label="WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-2xs font-semibold">WhatsApp</span>
        </button>

      </div>
    </nav>
  );
};
