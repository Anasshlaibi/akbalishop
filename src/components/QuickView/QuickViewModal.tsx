import React from 'react';
import { t, num } from '../../i18n';
import { makerOf } from '../../data/makers';
import { Link } from '../Link';
import { productPath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { X, ShoppingBag, ArrowRight, Calendar } from 'lucide-react';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, setSelectedProduct, setActiveTab, conditionFilter, selectedCategory } = useShop();
  const { addToCart } = useCart();

  if (!quickViewProduct) return null;

  const isRentalMode = conditionFilter === 'location' || selectedCategory === 'location' || quickViewProduct.isRental;

  const handleFullDetail = () => {
    setSelectedProduct(quickViewProduct);
    setActiveTab('product');
    setQuickViewProduct(null);
  };

  const handleRentalWhatsApp = () => {
    const rentalPriceStr = quickViewProduct.rentalPricePerDay
      ? t('{0} DH / jour', num(quickViewProduct.rentalPricePerDay))
      : t('Sur devis');
    const message = encodeURIComponent(
      t('Bonjour AKABLISHOP, je souhaite louer le matériel suivant :\n\n*{0}*\nTarif indicatif : {1}\n\nEst-il disponible pour mes dates ? Merci.', quickViewProduct.name, rentalPriceStr)
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
    setQuickViewProduct(null);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto p-4 sm:p-6 lg:p-12 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative w-full max-w-3xl enter-pop bg-white rounded-3xl shadow-2xl overflow-hidden z-50">
        
        <button
          onClick={() => setQuickViewProduct(null)}
          aria-label={t('Fermer')}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center flex-shrink-0 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 p-5 sm:p-8 gap-8 items-center">
          
          {/* Left Preview Image */}
          <div className="md:col-span-5 vf aspect-square rounded-2xl card p-8 flex items-center justify-center">
            <img 
              src={quickViewProduct.image} 
              alt={quickViewProduct.name} 
              className="w-full h-full object-contain"
            />
            {isRentalMode && (
              <span className="absolute top-6 left-6 z-10 px-2.5 py-1 rounded-md bg-brand text-black text-2xs font-bold flex items-center gap-1">
                <Calendar className="w-3 h-3" />{' '}{t('Location')}
              </span>
            )}
          </div>

          {/* Right Info */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <span className="text-sm font-medium text-black/70">{makerOf(quickViewProduct)}</span>
              <h2 className="text-2xl sm:text-3xl leading-[1.08] font-extrabold text-black font-display mt-1">{quickViewProduct.name}</h2>
            </div>

            {isRentalMode && (conditionFilter === 'location' || selectedCategory === 'location') ? (
              <div>
                <div className="text-3xl font-extrabold font-display text-black">
                  {quickViewProduct.rentalPricePerDay ? (
                    <>
                      {num(quickViewProduct.rentalPricePerDay)} <span className="text-sm font-bold text-black/70">{t('DH / jour')}</span>
                    </>
                  ) : (
                    <span>{t('Sur devis')}</span>
                  )}
                </div>
                <div className="text-xs text-black/70 font-medium mt-0.5">{t('Tarif journalier pour tournage & production')}</div>
              </div>
            ) : (
              <div className="text-3xl font-extrabold font-display text-black">
                {num(quickViewProduct.price)} <span className="text-sm font-bold text-black">{t('DH')}</span>
                {quickViewProduct.oldPrice && (
                  <span className="text-sm font-normal font-sans text-black/70 line-through ml-2">
                    {num(quickViewProduct.oldPrice)}{' '}{t('DH')}
                  </span>
                )}
                <span className="block text-xs font-normal font-sans text-black/70">{t('TVA incluse')}</span>
                {quickViewProduct.rentalPricePerDay && (
                  <span className="block text-sm font-semibold font-sans text-black mt-2">
                    {t('Option location :')}{' '}{quickViewProduct.rentalPricePerDay}{' '}{t('DH / jour')}
                  </span>
                )}
              </div>
            )}

            <p className="text-sm text-black/80 line-clamp-3 leading-relaxed">
              {quickViewProduct.shortDescription}
            </p>

            <div className="pt-2 space-y-2">
              {isRentalMode && (conditionFilter === 'location' || selectedCategory === 'location') ? (
                <button
                  onClick={handleRentalWhatsApp}
                  className="btn-main w-full btn-y"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t('Demander un devis location (WhatsApp)')}</span>
                </button>
              ) : (
                <button
                  onClick={() => { addToCart(quickViewProduct); setQuickViewProduct(null); }}
                  disabled={!quickViewProduct.inStock}
                  className="btn-main disabled:opacity-50 disabled:cursor-not-allowed w-full btn-y"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{quickViewProduct.inStock ? t('Ajouter au panier') : t('Rupture de stock')}</span>
                </button>
              )}

              <Link
                to={productPath(quickViewProduct)}
                onClick={handleFullDetail}
                className="btn-main w-full btn-o"
              >
                <span>{t('Voir la fiche technique complète')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
