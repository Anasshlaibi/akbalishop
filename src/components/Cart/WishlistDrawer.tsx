import React from 'react';
import { t, num } from '../../i18n';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../context/ShopContext';
import { productPath } from '../../seo/routes';
import { Link } from '../Link';

export const WishlistDrawer: React.FC = () => {
  const { wishlist, isWishlistOpen, setIsWishlistOpen, toggleWishlist, addToCart } = useCart();
  const { products, setSelectedProduct, setActiveTab } = useShop();

  if (!isWishlistOpen) return null;

  const close = () => setIsWishlistOpen(false);
  const saved = wishlist
    .map(id => products.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.isActive !== false));

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden font-sans" role="dialog" aria-modal="true" aria-label={t('Vos favoris')}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade" onClick={close} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="enter-right min-w-0 w-screen max-w-[460px] bg-white shadow-2xl flex flex-col">
          <div className="p-5 sm:px-6 border-b border-black/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="w-6 h-6 duo" />
              <h2 className="text-xl font-extrabold text-black font-display">{t('Vos favoris')}{saved.length > 0 && ` (${saved.length})`}</h2>
            </div>
            <button
              onClick={close}
              aria-label={t('Fermer')}
              className="w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
            {saved.map(product => (
              <div key={product.id} className="p-3.5 rounded-2xl card flex items-center gap-3.5">
                <img src={product.image} alt={product.name} className="w-20 h-20 rounded-xl object-contain bg-white p-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link
                    to={productPath(product)}
                    onClick={() => { setSelectedProduct(product); setActiveTab('product'); close(); }}
                    className="block text-sm font-semibold text-black line-clamp-2 hover:underline"
                  >
                    {product.name}
                  </Link>
                  <div className="text-base font-bold text-black mt-0.5">
                    {num(product.price)} <span className="text-2xs">{t('DH')}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => { close(); addToCart(product); }}
                      disabled={!product.inStock}
                      className="disabled:opacity-50 disabled:cursor-not-allowed min-h-[40px] px-3 whitespace-nowrap rounded-xl btn-c text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{product.inStock ? t('Ajouter au panier') : t('Rupture de stock')}</span>
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={t('Retirer {0} des favoris', product.name)}
                      title={t('Retirer des favoris')}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-black/70 hover:text-black hover:bg-mist transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {saved.length === 0 && (
              <div className="text-center py-16 space-y-4">
                <Heart className="w-14 h-14 duo mx-auto stroke-[1.25]" />
                <h3 className="text-2xl font-extrabold font-display text-black">{t('Aucun favori')}</h3>
                <p className="text-sm text-black/70 max-w-xs mx-auto">
                  {t('Touchez le cœur d\'un produit pour le retrouver ici.')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
