import React, { useMemo } from 'react';
import { t, num } from '../../i18n';
import { makerOf } from '../../data/makers';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../context/ShopContext';
import { recommendationEngine } from '../../services/recommendationEngine';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, ShieldCheck, Check, Plus, Sparkles } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { 
    cart, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    addToCart,
    subtotal, 
    freeShippingThreshold 
  } = useCart();
  const { products, setIsCheckoutOpen } = useShop();

  const cartKitRecommendations = useMemo(() => {
    return recommendationEngine.getCartKitRecommendations(cart, products.filter(p => p.inStock)).slice(0, 2);
  }, [cart, products]);

  if (!isCartOpen) return null;

  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden font-sans">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="enter-right min-w-0 w-screen max-w-[460px] bg-white shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 sm:px-6 border-b border-black/10 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-6 h-6 duo" />
              <h2 className="text-xl font-extrabold text-black font-display">{t('Votre panier')}</h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label={t('Fermer')}
              className="w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center flex-shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="px-5 sm:px-6 py-4 bg-mist text-sm">
            {remainingForFreeShipping > 0 ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-black/80">
                  <span>{t('Plus que')}{' '}<strong className="text-black font-bold">{num(remainingForFreeShipping)}{' '}{t('DH')}</strong>{' '}{t('pour la livraison offerte')}</span>
                  <Truck className="w-5 h-5 duo" />
                </div>
                <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-black font-bold">
                <Check className="w-4 h-4" />
                <span>{t('Félicitations ! Livraison gratuite activée au Maroc.')}</span>
              </div>
            )}
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {cart.length > 0 ? (
              <>
                <div className="space-y-3">
                  {cart.map(item => (
                    <div 
                      key={item.product.id} 
                      className="p-3.5 rounded-2xl card flex items-center gap-3.5 relative group"
                    >
                      <img 
                        src={item.product.image} 
                        alt={item.product.name} 
                        className="w-20 h-20 rounded-xl object-contain bg-white p-1 flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <span className="text-xs text-black/70">{makerOf(item.product)}</span>
                        <h4 className="text-sm font-semibold text-black truncate">{item.product.name}</h4>
                        <div className="text-base font-bold text-black mt-0.5">
                          {num(item.product.price)} <span className="text-2xs text-black">{t('DH')}</span>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2 mt-2">
                          <div className="flex items-center border border-black/15 rounded-xl">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              aria-label={t('Diminuer la quantité')}
                              className="w-9 h-9 rounded-lg text-black hover:bg-brand transition-colors flex items-center justify-center font-bold text-sm"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-sm tabular-nums font-bold text-black">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              aria-label={t('Augmenter la quantité')}
                              className="w-9 h-9 rounded-lg text-black hover:bg-brand transition-colors flex items-center justify-center font-bold text-sm"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-black/70 hover:text-black hover:bg-mist transition-colors"
                            title={t('Supprimer du panier')}
                            aria-label={t('Supprimer du panier')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Smart Cart Kit Recommendations */}
                {cartKitRecommendations.length > 0 && (
                  <div className="pt-4 mt-6 border-t border-black/10 space-y-3">
                    <div className="flex items-center space-x-2 text-base text-black font-bold">
                      <Sparkles className="w-3.5 h-3.5 duo" />
                      <span>{t('Complétez votre kit tournage')}</span>
                    </div>

                    <div className="space-y-2">
                      {cartKitRecommendations.map(rec => (
                        <div key={rec.id} className="p-3 rounded-2xl bg-mist flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                            <img src={rec.image} alt={rec.name} className="w-12 h-12 rounded-lg object-contain bg-white p-1 flex-shrink-0" />
                            <div className="min-w-0">
                              <h5 className="font-semibold text-black truncate text-xs">{rec.name}</h5>
                              <span className="text-xs text-black font-bold">{num(rec.price)}{' '}{t('DH')}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => addToCart(rec, 1)}
                            className="px-3.5 min-h-[40px] rounded-xl btn-c text-xs font-bold flex items-center space-x-1 flex-shrink-0"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{t('Ajouter')}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 space-y-4">
                <ShoppingBag className="w-14 h-14 duo mx-auto stroke-[1.25]" />
                <h3 className="text-2xl font-extrabold font-display text-black">{t('Votre panier est vide')}</h3>
                <p className="text-sm text-black/70 max-w-xs mx-auto">
                  {t('Découvrez notre sélection de caméras, objectifs et éclairage pour commencer vos achats.')}
                </p>
              </div>
            )}
          </div>

          {/* Footer Checkout Controls */}
          {cart.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-black/10 bg-white space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-black/70">
                  <span>{t('Sous-total')}</span>
                  <span className="font-semibold text-black">{num(subtotal)}{' '}{t('DH')}</span>
                </div>
                <div className="flex items-center justify-between text-black/70">
                  <span>{t('Livraison Maroc')}</span>
                  <span className="font-semibold text-black">
                    {subtotal >= freeShippingThreshold ? t('Offerte') : t('Calculée à la commande')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-bold text-black pt-3 border-t border-black/10">
                  <span>{t('Total')}{' '}<span className="text-xs font-normal text-black/70">{t('TVA incluse')}</span></span>
                  <span className="text-black text-2xl font-extrabold font-display">{num(subtotal)}{' '}{t('DH')}</span>
                </div>
              </div>

              <button
                onClick={handleCheckoutClick}
                className="btn-main w-full btn-y"
              >
                <span>{t('Passer la commande')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-center text-black/70 flex items-center justify-center space-x-1">
                <ShieldCheck className="w-4 h-4 duo" />
                <span>{t('Paiement sécurisé à la livraison ou virement bancaire')}</span>
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
