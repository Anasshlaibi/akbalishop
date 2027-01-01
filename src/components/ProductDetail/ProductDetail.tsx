import React, { useState, useMemo } from 'react';
import { t, num, isEnglish, preview } from '../../i18n';
import { generateSeoAltText } from '../../utils/seoGenerator';
import { categoryOf } from '../../data/categories';
import { sections } from '../../seo/content';
import { SITE_DOMAIN, categoryPath, otherLanguagePath, productPath } from '../../seo/routes';
import { Link } from '../Link';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../context/ShopContext';
import { Rail } from '../Rail';
import { ProductCard } from '../ProductCard';
import { makerOf } from '../../data/makers';
import { ProductDescription } from './ProductDescription';
import { recommendationEngine } from '../../services/recommendationEngine';
import { 
  ShoppingBag, 
  MessageCircle, 
  Heart, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Calendar, 
  Check, 
  X,
  ArrowLeft,
  Share2,
  Box,
  FileText,
  Sliders,
  Layers,
  Cpu,
  Zap
} from 'lucide-react';

interface ProductDetailProps {
  product: Product;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { products, currentRoute, setActiveTab, setSelectedCategory, resetFilters } = useShop();

  const [activeImage, setActiveImage] = useState(product.image);

  React.useEffect(() => {
    setActiveImage(product.image);
  }, [product.id, product.image]);
  const [quantity, setQuantity] = useState(1);
  const [activeTabSection, setActiveTabSection] = useState<'desc' | 'specs' | 'box'>('desc');
  const [chosenRecTab, setRecTab] = useState<'compatible' | 'accessories' | 'bundle' | 'similar'>('compatible');
  const [copied, setCopied] = useState(false);

  const promotion = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : 0;

  const isLiked = isInWishlist(product.id);

  const openCategory = () => {
    resetFilters();
    setSelectedCategory(categoryOf(product));
    setActiveTab('shop');
  };

  // Compute domain-aware smart recommendation sets
  const recommendations = useMemo(() => {
    return recommendationEngine.getProductRecommendations(product, products);
  }, [product, products]);
  // Never open on an empty list: some products have nothing under the first tab
  const recTabs = {
    compatible: recommendations.compatibleWith,
    accessories: recommendations.recommendedAccessories,
    bundle: recommendations.frequentlyBoughtTogether,
    similar: recommendations.similarProducts
  };
  const recTab = recTabs[chosenRecTab].length > 0
    ? chosenRecTab
    : (['accessories', 'similar', 'bundle'] as const).find(k => recTabs[k].length > 0) || 'similar';

  const handleWhatsAppRental = () => {
    const rentalPriceStr = product.rentalPricePerDay
      ? t('{0} DH / jour', num(product.rentalPricePerDay))
      : t('Sur devis');
    const message = encodeURIComponent(
      t('Bonjour AKABLISHOP, je souhaite louer le matériel suivant :\n\n*{0}*\nTarif indicatif : {1}\nQuantité : {2}\n\nMerci de me donner la disponibilité et les conditions de réservation.', product.name, rentalPriceStr, quantity)
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const handleWhatsAppOrder = () => {
    const message = encodeURIComponent(
      t('Bonjour AKABLISHOP, je souhaite commander le produit suivant :\n\n*{0}*\nPrix : {1} DH\nQuantité : {2}\n\nMerci de me donner les détails de livraison.', product.name, num(product.price), quantity)
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const shareUrl = SITE_DOMAIN + productPath(product);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: t('Découvrez {0} chez AKABLISHOP Maroc', product.name),
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="enter-fade py-4 sm:py-6 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 [&>:nth-child(2)]:!mt-4">
        
        {/* Breadcrumb Back Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/boutique"
            onClick={() => setActiveTab('shop')}
            className="inline-flex items-center space-x-2 text-sm font-semibold text-black hover:underline underline-offset-4 decoration-2 decoration-brand"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('Retour à la boutique')}</span>
          </Link>

          <button
            onClick={handleShare}
            className="inline-flex items-center space-x-1.5 text-sm font-semibold px-4 py-2 rounded-xl btn-o"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? t('Lien copié !') : t('Partager')}</span>
          </button>
        </div>

        {/* Top Product Hero Layout (Left Gallery, Right Info) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6 lg:gap-10 items-start">
          
          {/* LEFT: Product Gallery */}
          <div className="lg:col-span-7 under-header lg:sticky space-y-3 sm:space-y-4">
            {/* Main Preview */}
            <div className="vf aspect-[4/3] sm:aspect-square w-full rounded-3xl card p-6 sm:p-10 flex items-center justify-center overflow-hidden">
              <img 
                src={activeImage} 
                {...{ fetchpriority: 'high' }}
                alt={product.seoAltText || generateSeoAltText(product, 0)} 
                className="w-full h-full object-contain max-h-[520px]"
              />

              {/* Badges */}
              <div className="absolute top-8 left-8 z-10 flex flex-col items-start gap-1.5">
                {(product.isOccasion || product.condition === 'used') && (
                  <span className="px-3 py-1.5 rounded-md bg-black text-brand text-xs font-extrabold flex items-center space-x-1">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t('Occasion certifiée')}</span>
                  </span>
                )}
                {(product.isRental || product.commercialMode === 'rental' || product.commercialMode === 'both') && (
                  <span className="px-3 py-1.5 rounded-md bg-brand text-black text-xs font-extrabold flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{t('Disponible en location')}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Selector Carousel */}
            {product.gallery && product.gallery.length > 1 && (
              <div className="flex items-center space-x-3 overflow-x-auto pb-2">
                {product.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    aria-label={t('Afficher la photo {0}', idx + 1)}
                    className={`w-14 h-14 p-1.5 sm:w-20 sm:h-20 sm:p-2 rounded-xl bg-white border flex-shrink-0 flex items-center justify-center transition-all ${
                      activeImage === img
                        ? 'border-black ring-2 ring-brand'
                        : 'border-black/15 hover:border-black'
                    }`}
                  >
                    <img src={img} loading="lazy" decoding="async" alt={generateSeoAltText(product, idx)} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Information & Purchase Panel */}
          <div className="lg:col-span-5 rounded-3xl card p-5 lg:p-8 space-y-5">
            
            {/* Brand & Category */}
            <div>
              <div className="flex items-center justify-between text-xs text-black/70 mb-2">
                <span className="font-semibold text-black">
                  {makerOf(product) || product.brand}
                </span>
                <Link to={categoryPath(categoryOf(product))} onClick={openCategory} className="text-black/70">{sections()[categoryOf(product)]?.name}</Link>
              </div>

              <h1 className="title font-display">
                {product.seoH1 || product.name}</h1>
            </div>

            {/* Stock Status */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <div className="flex items-center space-x-1.5 text-black font-bold">
                {product.inStock ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                <span>{product.inStock ? t('En stock à Marrakech') : t('Rupture de stock')}</span>
              </div>
            </div>

            {/* Pricing Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-mist flex items-center justify-between">
              <div>
                <span className="block text-sm text-black/70 font-medium">{promotion ? t('Promotion') : t('Prix')}</span>
                <div className="text-3xl sm:text-4xl whitespace-nowrap font-extrabold font-display text-black">
                  {num(product.price)} <span className="text-xl font-bold">{t('DH')}</span>
                </div>
                <span className="block text-xs text-black/70">{t('TVA incluse')}</span>
                {promotion > 0 && (
                  <div className="text-sm text-black/70 mt-0.5">
                    <span className="line-through">{num(product.oldPrice!)}{' '}{t('DH')}</span>
                    <strong className="ml-2 font-semibold text-black">{t('Vous économisez')}{' '}{num(promotion)}{' '}{t('DH')}</strong>
                  </div>
                )}
              </div>

              {product.rentalPricePerDay && (
                <div className="text-right border-l border-black/15 pl-5">
                  <span className="block text-xs text-black/70 font-medium">{t('Option location')}</span>
                  <span className="text-xl font-extrabold font-display text-black">{product.rentalPricePerDay}{' '}{t('DH')}</span>
                  <span className="block text-2xs text-black/70">{t('/ jour de tournage')}</span>
                </div>
              )}
            </div>

            {/* Short Description */}
            <p className="text-base text-black/80 leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Quantity Selector & Main Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-stretch gap-3">
                <div role="group" aria-label={t('Quantité')} className="flex items-center flex-shrink-0 bg-white border border-black/15 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg text-lg text-black hover:bg-brand transition-colors font-bold flex items-center justify-center"
                    aria-label={t('Diminuer la quantité')}
                  >
                    -
                  </button>
                  <span className="w-7 text-center font-bold text-base tabular-nums text-black">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-lg text-lg text-black hover:bg-brand transition-colors font-bold flex items-center justify-center"
                    aria-label={t('Augmenter la quantité')}
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => addToCart(product, quantity)}
                  disabled={!product.inStock}
                  className="btn-main disabled:opacity-50 disabled:cursor-not-allowed flex-1 btn-y"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.inStock ? t('Ajouter au panier') : t('Rupture de stock')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={handleWhatsAppOrder}
                  className="btn-main btn-k"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('Acheter via WhatsApp')}</span>
                </button>

                {(product.isRental || product.rentalPricePerDay || product.commercialMode === 'rental' || product.commercialMode === 'both') && (
                  <button
                    onClick={handleWhatsAppRental}
                    className="btn-main btn-o"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{t('Demander un devis location (WhatsApp)')}</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`w-full py-3 rounded-xl border text-sm font-semibold flex items-center justify-center space-x-2 transition-all ${
                  isLiked 
                    ? 'bg-brand border-brand text-black' 
                    : 'bg-white border-transparent text-black hover:bg-mist'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{isLiked ? t('Produit dans votre liste de souhaits') : t('Ajouter aux favoris')}</span>
              </button>
            </div>

            {/* Delivery & Warranty Guarantees Box */}
            <div className="pt-6 border-t border-black/10 grid grid-cols-2 gap-4 text-left text-sm">
              <div className="flex items-start space-x-2.5">
                <Truck className="w-6 h-6 duo flex-shrink-0" />
                <div>
                  <p className="font-bold text-black">{t('Livraison express Maroc')}</p>
                  <p className="text-xs text-black/70">{t('Gratuite dès 2 000 DH d\'achat')}</p>
                </div>
              </div>
              <div className="flex items-start space-x-2.5">
                <ShieldCheck className="w-6 h-6 duo flex-shrink-0" />
                <div>
                  <p className="font-bold text-black">{t('Garantie et support')}</p>
                  <p className="text-xs text-black/70">{t('SAV dédié à Marrakech')}</p>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* BOTTOM: Detailed Tabs (Description, Specifications, Box Content, Reviews) */}
        <div className="pt-8 border-t border-black/10">
          
          {/* Tabs Selector */}
          <div className="flex items-center space-x-2 border-b border-black/10 pb-4 overflow-x-auto scrollbar-none">
            {[
              { id: 'desc', label: t('Description'), icon: FileText },
              { id: 'specs', label: t('Caractéristiques'), icon: Sliders },
              { id: 'box', label: t('Contenu du coffret'), icon: Box }
            ].filter(tab => !isEnglish() || (tab.id === 'box' ? product.whatsInTheBox.length > 0 : tab.id !== 'specs' || Object.keys(product.specs).length > 0)).map(tab => {
              const Icon = tab.icon;
              const active = activeTabSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTabSection(tab.id as any)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex items-center space-x-2 ${
                    active
                      ? 'bg-brand text-black'
                      : 'bg-white border border-black/15 text-black hover:border-black'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Body */}
          <div className="pt-6 max-w-4xl">
            {activeTabSection === 'desc' && (
              <div className="max-w-[70ch] space-y-4 text-black/80 text-base leading-relaxed">
                <h2 className="text-2xl font-extrabold font-display text-black">{t('À propos du')}{' '}{product.name}</h2>
                {product.description ? <ProductDescription key={product.id} text={product.description} /> : isEnglish() && <p>{product.shortDescription}</p>}
                <p>
                  {t('Disponible chez')}{' '}<strong>{t('AKABLISHOP Marrakech')}</strong>{t(', votre spécialiste indépendant du matériel de prise de vue cinématographique et photographique au Maroc.')}
                </p>
                {isEnglish() && <p><a href={otherLanguagePath(currentRoute, product)} lang="en" hrefLang="fr" className="font-semibold text-black underline decoration-brand decoration-2 underline-offset-4" onClick={e => { if (preview.switchTo) { e.preventDefault(); preview.switchTo('fr', currentRoute); } }}>{t('Fiche détaillée en français')}</a></p>}
              </div>
            )}

            {activeTabSection === 'specs' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold font-display text-black mb-4">{t('Fiche technique')}</h2>
                <div className="rounded-2xl border border-black/10 overflow-hidden divide-y divide-black/10 bg-white">
                  {Object.entries(product.specs).map(([key, val], idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 px-5 py-4 text-sm odd:bg-mist">
                      <span className="font-medium text-black/70">{key}</span>
                      <span className="sm:col-span-2 text-black font-semibold">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTabSection === 'box' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold font-display text-black mb-4">{t('Qu\'est-ce qui est inclus dans le coffret ?')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.whatsInTheBox.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl card flex items-center space-x-3 text-sm text-black">
                      <div className="p-1.5 rounded-full bg-brand text-black">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* INTELLIGENT RECOMMENDATION SECTIONS */}
        {(recommendations.compatibleWith.length > 0 || recommendations.recommendedAccessories.length > 0 || recommendations.similarProducts.length > 0) && (
          <div className="pt-8 border-t border-black/10 space-y-6">
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="title font-display">{t('Recommandations et compatibilité')}</h2>
              </div>

              {/* Recommendation Strategy Tabs */}
              <div className="flex items-center space-x-2 overflow-x-auto scrollbar-none pb-1">
                {recommendations.compatibleWith.length > 0 && (
                  <button
                    onClick={() => setRecTab('compatible')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                      recTab === 'compatible' ? 'bg-brand text-black' : 'bg-white border border-black/15 text-black hover:border-black'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>{t('Compatible avec (')}{recommendations.compatibleWith.length})</span>
                  </button>
                )}

                {recommendations.recommendedAccessories.length > 0 && (
                  <button
                    onClick={() => setRecTab('accessories')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                      recTab === 'accessories' ? 'bg-brand text-black' : 'bg-white border border-black/15 text-black hover:border-black'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{t('Accessoires recommandés (')}{recommendations.recommendedAccessories.length})</span>
                  </button>
                )}

                {recommendations.frequentlyBoughtTogether.length > 0 && (
                  <button
                    onClick={() => setRecTab('bundle')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                      recTab === 'bundle' ? 'bg-brand text-black' : 'bg-white border border-black/15 text-black hover:border-black'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{t('Achetés ensemble')}</span>
                  </button>
                )}

                {recommendations.similarProducts.length > 0 && (
                  <button
                    onClick={() => setRecTab('similar')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                      recTab === 'similar' ? 'bg-brand text-black' : 'bg-white border border-black/15 text-black hover:border-black'
                    }`}
                  >
                    <span>{t('Similaires et alternatives')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Recommendation Tab Content Grid */}
            <Rail resetKey={recTab}>
              {recTab === 'compatible' && recommendations.compatibleWith.map(rec => (
                <ProductCard key={rec.id} product={rec} />
              ))}

              {recTab === 'accessories' && recommendations.recommendedAccessories.map(rec => (
                <ProductCard key={rec.id} product={rec} />
              ))}

              {recTab === 'bundle' && recommendations.frequentlyBoughtTogether.map(rec => (
                <ProductCard key={rec.id} product={rec} />
              ))}

              {recTab === 'similar' && (
                (recommendations.similarProducts.length > 0 ? recommendations.similarProducts : recommendations.alternatives).map(rec => (
                  <ProductCard key={rec.id} product={rec} />
                ))
              )}
            </Rail>
          </div>
        )}

      </div>

      {/* Phones: price and buy button always within reach, in place of the bottom menu */}
      <div className="fixed bottom-0 inset-x-0 z-50 sm:hidden bg-white border-t border-black/10 shadow-[0_-8px_24px_-16px_rgba(0,0,0,.35)] safe-bottom">
        <div className="flex items-center gap-2.5 px-4 h-[68px]">
          <div className="min-w-0 mr-auto text-xl font-extrabold font-display text-black whitespace-nowrap">
            {num(product.price)} <span className="text-sm font-bold">{t('DH')}</span>
            <span className="block text-2xs font-medium text-black/70">{t('TVA incluse')}</span>
          </div>
          <button
            onClick={handleWhatsAppOrder}
            aria-label={t('Acheter via WhatsApp')}
            className="w-12 h-12 flex-shrink-0 rounded-xl btn-o flex items-center justify-center"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
          <button
            onClick={() => addToCart(product, quantity)}
            disabled={!product.inStock}
            className="disabled:opacity-50 disabled:cursor-not-allowed h-12 px-5 flex-shrink-0 rounded-xl btn-y font-bold text-sm flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{product.inStock ? t('Ajouter') : t('Rupture')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

