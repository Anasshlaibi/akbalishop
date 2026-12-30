import React from 'react';
import { Link } from '../Link';
import { productPath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { X, ShoppingBag, Star, ArrowRight, Calendar } from 'lucide-react';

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
      ? `${quickViewProduct.rentalPricePerDay.toLocaleString('fr-FR')} DH / jour`
      : 'Sur devis';
    const message = encodeURIComponent(
      `Bonjour AKABLISHOP, je souhaite louer le matériel suivant :\n\n*${quickViewProduct.name}*\nTarif indicatif : ${rentalPriceStr}\n\nEst-il disponible pour mes dates ? Merci.`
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
          aria-label="Fermer"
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
                <Calendar className="w-3 h-3" /> Location
              </span>
            )}
          </div>

          {/* Right Info */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <span className="text-sm font-medium text-black/70">{quickViewProduct.brand}</span>
              <h2 className="text-2xl sm:text-3xl leading-[1.08] font-extrabold text-black font-display mt-1">{quickViewProduct.name}</h2>
            </div>

            <div className="flex items-center space-x-2 text-black text-sm">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(quickViewProduct.rating) ? 'fill-brand' : 'text-black/20'}`} />
                ))}
              </div>
              <span className="font-bold text-black">{quickViewProduct.rating}</span>
              <span className="text-black/70">({quickViewProduct.reviewCount} avis)</span>
            </div>

            {isRentalMode && (conditionFilter === 'location' || selectedCategory === 'location') ? (
              <div>
                <div className="text-3xl font-extrabold font-display text-black">
                  {quickViewProduct.rentalPricePerDay ? (
                    <>
                      {quickViewProduct.rentalPricePerDay.toLocaleString('fr-FR')} <span className="text-sm font-bold text-black/70">DH / jour</span>
                    </>
                  ) : (
                    <span>Sur devis</span>
                  )}
                </div>
                <div className="text-xs text-black/70 font-medium mt-0.5">Tarif journalier pour tournage & production</div>
              </div>
            ) : (
              <div className="text-3xl font-extrabold font-display text-black">
                {quickViewProduct.price.toLocaleString('fr-FR')} <span className="text-sm font-bold text-black">DH</span>
                {quickViewProduct.oldPrice && (
                  <span className="text-sm font-normal font-sans text-black/65 line-through ml-2">
                    {quickViewProduct.oldPrice.toLocaleString('fr-FR')} DH
                  </span>
                )}
                {quickViewProduct.rentalPricePerDay && (
                  <span className="block text-sm font-semibold font-sans text-black mt-2">
                    Option Location : {quickViewProduct.rentalPricePerDay} DH / jour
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
                  className="w-full py-3.5 rounded-xl btn-y font-bold text-sm flex items-center justify-center space-x-2 transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Demander un devis location (WhatsApp)</span>
                </button>
              ) : (
                <button
                  onClick={() => { addToCart(quickViewProduct); setQuickViewProduct(null); }}
                  className="w-full py-3.5 rounded-xl btn-y font-bold text-sm flex items-center justify-center space-x-2 transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Ajouter au Panier</span>
                </button>
              )}

              <Link
                to={productPath(quickViewProduct)}
                onClick={handleFullDetail}
                className="w-full py-3 rounded-xl btn-o text-sm font-semibold flex items-center justify-center space-x-1.5"
              >
                <span>Voir la fiche technique complète</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
