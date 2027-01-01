import React from 'react';
import { t } from '../i18n';
import { Link } from './Link';
import { ShoppingBag, Home, Grid3X3, MessageCircle, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';

const item = 'relative flex flex-1 flex-col items-center justify-center gap-0.5 text-2xs font-semibold text-black touch-manipulation';
const badge = 'absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-2xs font-bold ring-2 ring-white ';

export const MobileBottomBar: React.FC<{ onOpenMenu: () => void }> = ({ onOpenMenu }) => {
  const { totalItems, setIsCartOpen, setIsWishlistOpen, wishlist } = useCart();
  const { activeTab, setActiveTab, resetFilters } = useShop();

  const handleWhatsApp = () => {
    window.open('https://wa.me/+212701896033?text=' + encodeURIComponent(t('Bonjour AKABLISHOP, je voudrais des informations sur vos produits.')), '_blank');
  };

  return (
    <nav aria-label={t('Raccourcis')} className="fixed bottom-0 left-0 right-0 z-50 border-t border-black/10 bg-white shadow-[0_-8px_24px_-16px_rgba(0,0,0,.35)] sm:hidden safe-bottom">
      <div className="flex h-14 items-stretch">
        <Link to="/" onClick={() => { resetFilters(); setActiveTab('home'); window.scrollTo({ top: 0 }); }} className={item} aria-current={activeTab === 'home' ? 'page' : undefined}>
          {activeTab === 'home' && <span className="absolute top-0 h-[3px] w-9 rounded-b-full bg-brand" />}
          <Home className={'h-5 w-5 ' + (activeTab === 'home' ? 'duo' : '')} />
          <span>{t('Accueil')}</span>
        </Link>

        <button type="button" onClick={onOpenMenu} className={item}>
          {activeTab === 'shop' && <span className="absolute top-0 h-[3px] w-9 rounded-b-full bg-brand" />}
          <Grid3X3 className={'h-5 w-5 ' + (activeTab === 'shop' ? 'duo' : '')} />
          <span>{t('Catégories')}</span>
        </button>

        <button type="button" onClick={() => setIsWishlistOpen(true)} className={item}>
          <span className="relative">
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && <span className={badge + 'bg-black text-white'}>{wishlist.length > 9 ? '9+' : wishlist.length}</span>}
          </span>
          <span>{t('Favoris')}</span>
        </button>

        <button type="button" onClick={() => setIsCartOpen(true)} className={item}>
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && <span className={badge + 'bg-brand text-black'}>{totalItems > 9 ? '9+' : totalItems}</span>}
          </span>
          <span>{t('Panier')}</span>
        </button>

        <button type="button" onClick={handleWhatsApp} className={item}>
          <MessageCircle className="h-5 w-5" />
          <span>WhatsApp</span>
        </button>
      </div>
    </nav>
  );
};
