import React from 'react';
import { t, num } from '../i18n';
import { generateSeoAltText } from '../utils/seoGenerator';
import { productPath } from '../seo/routes';
import { Link } from './Link';
import { Product } from '../data/products';
import { makerOf } from '../data/makers';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { ShoppingBag, Check, Eye, Heart, RefreshCw, Calendar, MessageCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
  showStock?: boolean; // in the catalogue, says above the price that the product is available
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid', showStock }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { setQuickViewProduct, setSelectedProduct, setActiveTab, conditionFilter, selectedCategory } = useShop();

  const isLiked = isInWishlist(product.id);
  const isRentalMode = conditionFilter === 'location' || selectedCategory === 'location';

  const handleCardClick = () => {
    setSelectedProduct(product);
    setActiveTab('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRentalWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rentalPriceStr = product.rentalPricePerDay
      ? t('{0} DH / jour', num(product.rentalPricePerDay))
      : t('Sur devis');
    const message = encodeURIComponent(
      t('Bonjour AKABLISHOP, je souhaite louer le matériel suivant :\n\n*{0}*\nTarif indicatif : {1}\n\nEst-il disponible pour mes dates ? Merci.', product.name, rentalPriceStr)
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const handleNotifyWhatsApp = () => {
    const message = encodeURIComponent(t('Bonjour AKABLISHOP, pouvez-vous me prévenir quand ce produit sera de nouveau disponible ?\n\n*{0}*\n\nMerci.', product.name));
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const calculateDiscount = () => {
    if (isRentalMode) return null;
    if (!product.oldPrice || product.oldPrice <= product.price) return null;
    const percentage = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
    return percentage;
  };

  const discount = calculateDiscount();

  // One badge on the photo, the others beside the maker's name
  const isOccasion = Boolean(product.isOccasion) && !isRentalMode;
  const isForRent = isRentalMode || (Boolean(product.isRental) && !product.isOccasion);
  const badge = discount ? 'discount' : isOccasion ? 'occasion' : isForRent ? 'location' : null;
  const note = badge === 'discount' ? (isOccasion ? t('Occasion') : isForRent ? t('Location') : '') : '';
  const maker = makerOf(product);

  if (layout === 'list') {
    return (
      <div className="group rounded-2xl card card-hover p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div
          onClick={handleCardClick}
          className="relative w-full sm:w-40 h-36 rounded-xl bg-white p-3 flex items-center justify-center cursor-pointer overflow-hidden flex-shrink-0"
        >
          <img src={product.image} alt={generateSeoAltText(product)} loading="lazy" decoding="async" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" />
          {product.isOccasion && !isRentalMode && (
            <span className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-white border border-black/15 text-black text-2xs font-bold">{t('Occasion')}</span>
          )}
          {(isRentalMode || (product.isRental && !product.isOccasion)) && (
            <span className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-white border border-black/15 text-black text-2xs font-bold flex items-center gap-1">
              <Calendar className="w-3 h-3" /><span>{t('Location')}</span>
            </span>
          )}
        </div>

        <div className="flex-1 space-y-1.5 text-left">
          <span className="text-2xs font-bold text-black">{maker}</span>
          <h3 className="text-sm font-bold text-black hover:text-black cursor-pointer transition-colors line-clamp-2 leading-snug">
            <Link to={productPath(product)} onClick={handleCardClick}>{product.name}</Link>
          </h3>
          <p className="text-xs text-black/70 line-clamp-2 leading-relaxed max-sm:hidden">{product.shortDescription}</p>
          {showStock && !isRentalMode && product.inStock && <div className="flex items-center gap-1.5 text-xs font-medium text-black"><Check className="w-3.5 h-3.5" strokeWidth={2.5} /><span>{t('En stock')}</span></div>}
        </div>

        <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 flex-shrink-0">
          <div className="text-left sm:text-right">
            {isRentalMode ? (
              <div>
                {product.rentalPricePerDay ? (
                  <>
                    <div className="text-xl font-extrabold font-display text-black">
                      {num(product.rentalPricePerDay)} <span className="text-xs font-semibold text-black/70">{t('DH / jour')}</span>
                    </div>
                    <div className="text-2xs text-black/70 font-medium">{t('Tarif journalier')}</div>
                  </>
                ) : (
                  <>
                    <div className="text-xl font-extrabold font-display text-black">{t('Sur devis')}</div>
                    <div className="text-2xs text-black/70 font-medium">{t('Prix sur demande')}</div>
                  </>
                )}
              </div>
            ) : (
              <div>
                <div className="text-xl font-extrabold font-display text-black">{num(product.price)} <span className="text-xs font-semibold text-black">{t('DH')}</span></div>
                {product.oldPrice && product.oldPrice > product.price && <div className="text-xs text-black/70 line-through">{num(product.oldPrice)}{' '}{t('DH')}</div>}
                {!product.inStock && <div className="text-xs font-semibold text-black/70">{t('Rupture de stock')}</div>}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button aria-label={isLiked ? t('Retirer des favoris') : t('Ajouter aux favoris')} onClick={() => toggleWishlist(product.id)} className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors touch-manipulation ${isLiked ? 'bg-brand border-brand text-black' : 'bg-white border-black/15 text-black/70 hover:text-black hover:border-black'}`}>
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            {isRentalMode ? (
              <button
                onClick={handleRentalWhatsApp}
                className="px-5 rounded-xl btn-y font-bold text-sm flex items-center gap-2 touch-manipulation"
                title={t('Demander un devis location')}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{t('Louer')}</span>
              </button>
            ) : (
              <button
                onClick={() => (product.inStock ? addToCart(product) : handleNotifyWhatsApp())}
                className={`min-h-[44px] px-5 rounded-xl font-bold text-sm flex items-center gap-2 touch-manipulation ${product.inStock ? 'btn-c' : 'btn-off'}`}
              >
                {product.inStock ? <ShoppingBag className="w-3.5 h-3.5" /> : <MessageCircle className="w-3.5 h-3.5" />}
                <span>{product.inStock ? t('Ajouter') : t('Me prévenir')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative rounded-2xl card card-hover flex flex-col justify-between overflow-hidden">

      {/* Top Badges */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-start justify-between pointer-events-none">
        <div className="flex flex-col items-start gap-1">
          {badge === 'discount' && (
            <span className="khatam w-14 h-14 -ml-1 -mt-1 flex items-center justify-center bg-black text-white text-2xs font-extrabold">
              -{discount}%
            </span>
          )}
          {badge === 'occasion' && (
            <span className="px-2.5 py-1 rounded-md bg-black text-white text-2xs font-bold flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /><span>{t('Occasion')}</span>
            </span>
          )}
          {badge === 'location' && (
            <span className="px-2.5 py-1 rounded-md bg-white border border-black/15 text-black text-2xs font-bold flex items-center gap-1">
              <Calendar className="w-3 h-3" /><span>{t('Location')}</span>
            </span>
          )}
        </div>

        {/* Wishlist — always tappable on mobile */}
        <button
          onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
          className={`pointer-events-auto w-10 h-10 rounded-full border flex items-center justify-center transition-colors touch-manipulation ${isLiked ? 'bg-brand border-brand text-black' : 'bg-white border-black/10 text-black/70 hover:text-black hover:border-black'}`}
          aria-label={t('Favoris')}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Image */}
      <div
        onClick={handleCardClick}
        className="relative m-1.5 sm:m-2 rounded-xl aspect-square bg-mist p-4 sm:p-6 flex items-center justify-center cursor-pointer overflow-hidden"
      >
        <img
          src={product.image}
          alt={generateSeoAltText(product)}
          decoding="async"
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Quick View — hidden on mobile (tap = navigate), shown on hover desktop */}
        <button
          onClick={(e) => { e.stopPropagation(); setQuickViewProduct(product); }}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-2 rounded-xl bg-black hover:bg-brand text-white hover:text-black text-xs font-semibold opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition duration-300 items-center gap-1.5 hidden sm:flex"
        >
          <Eye className="w-4 h-4" />
          <span>{t('Aperçu rapide')}</span>
        </button>
      </div>

      {/* Product Info */}
      <div className="px-3 pb-3 pt-1.5 sm:px-4 sm:pb-4 sm:pt-2 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-black/70 truncate min-h-[1rem]">{maker}</span>
            {note && <span className="flex-shrink-0 text-2xs font-semibold text-black">{note}</span>}
          </div>

          <h3
            className="text-sm sm:text-base font-semibold text-black cursor-pointer line-clamp-3 leading-snug decoration-brand decoration-2 underline-offset-4 group-hover:underline"
          >
            <Link to={productPath(product)} onClick={handleCardClick}>{product.name}</Link>
          </h3>
        </div>

        {/* Price + Action Button */}
        <div className="space-y-3">
          {showStock && !isRentalMode && product.inStock && <div className="flex items-center gap-1.5 text-xs font-medium text-black -mb-1.5"><Check className="w-3.5 h-3.5" strokeWidth={2.5} /><span>{t('En stock')}</span></div>}
          {isRentalMode ? (
            <div className="min-w-0">
              {product.rentalPricePerDay ? (
                <>
                  <div className="text-lg sm:text-xl font-extrabold font-display text-black leading-tight">
                    {num(product.rentalPricePerDay)} <span className="text-2xs font-semibold text-black/70">{t('DH/j')}</span>
                  </div>
                  <div className="text-2xs text-black/70 font-medium leading-none mt-0.5">
                    {t('Tarif par jour')}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-lg sm:text-xl font-extrabold font-display text-black leading-tight">
                    {t('Sur devis')}
                  </div>
                  <div className="text-2xs text-black/70 font-medium leading-none mt-0.5">
                    {t('Demander tarif')}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 min-h-[28px]">
              <div className="text-lg sm:text-xl font-extrabold font-display text-black leading-tight">
                {num(product.price)} <span className="text-2xs font-semibold text-black">{t('DH')}</span>
              </div>
              {product.oldPrice && product.oldPrice > product.price && (
                <div className="text-2xs text-black/70 line-through leading-none mt-0.5">
                  {num(product.oldPrice)}{' '}{t('DH')}
                </div>
              )}
              {!product.inStock && <div className="text-xs font-semibold text-black/70">{t('Rupture de stock')}</div>}
            </div>
          )}

          {isRentalMode ? (
            <button
              onClick={handleRentalWhatsApp}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl btn-c text-sm font-bold touch-manipulation"
              aria-label={t('Demander un devis location')}
              title={t('Demander un devis location')}
            >
              <Calendar className="w-4 h-4" />
              <span>{t('Louer')}</span>
            </button>
          ) : (
            <button
              onClick={() => (product.inStock ? addToCart(product) : handleNotifyWhatsApp())}
              className={`w-full h-11 flex items-center justify-center gap-2 rounded-xl text-sm font-bold touch-manipulation whitespace-nowrap ${product.inStock ? 'btn-c' : 'btn-off'}`}
              title={product.inStock ? undefined : t('Être prévenu sur WhatsApp')}
            >
              {product.inStock ? <ShoppingBag className="w-4 h-4 hidden sm:block" /> : <MessageCircle className="w-4 h-4" />}
              <span>{product.inStock ? t('Ajouter au panier') : t('Me prévenir')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
