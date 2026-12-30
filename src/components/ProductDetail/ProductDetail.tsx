import React, { useState, useMemo } from 'react';
import { generateSeoAltText } from '../../utils/seoGenerator';
import { SITE_DOMAIN, categoryPath, productPath } from '../../seo/routes';
import { Link } from '../Link';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../context/ShopContext';
import { Rail } from '../Rail';
import { ProductCard } from '../ProductCard';
import { recommendationEngine } from '../../services/recommendationEngine';
import { 
  ShoppingBag, 
  MessageCircle, 
  Heart, 
  Star, 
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
  MessageSquare,
  Sparkles,
  Layers,
  Cpu,
  Zap
} from 'lucide-react';

interface ProductDetailProps {
  product: Product;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { products, setActiveTab, setSelectedCategory, resetFilters } = useShop();

  const [activeImage, setActiveImage] = useState(product.image);

  React.useEffect(() => {
    setActiveImage(product.image);
  }, [product.id, product.image]);
  const [quantity, setQuantity] = useState(1);
  const [activeTabSection, setActiveTabSection] = useState<'desc' | 'specs' | 'box' | 'reviews'>('desc');
  const [recTab, setRecTab] = useState<'compatible' | 'accessories' | 'bundle' | 'similar'>('compatible');
  const [copied, setCopied] = useState(false);

  const isLiked = isInWishlist(product.id);

  const openCategory = () => {
    resetFilters();
    setSelectedCategory(product.category);
    setActiveTab('shop');
  };

  // Compute domain-aware smart recommendation sets
  const recommendations = useMemo(() => {
    return recommendationEngine.getProductRecommendations(product, products);
  }, [product, products]);

  const handleWhatsAppRental = () => {
    const rentalPriceStr = product.rentalPricePerDay
      ? `${product.rentalPricePerDay.toLocaleString('fr-FR')} DH / jour`
      : 'Sur devis';
    const message = encodeURIComponent(
      `Bonjour AKABLISHOP, je souhaite louer le matériel suivant :\n\n*${product.name}*\nTarif indicatif : ${rentalPriceStr}\nQuantité : ${quantity}\n\nMerci de me donner la disponibilité et les conditions de réservation.`
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const handleWhatsAppOrder = () => {
    const message = encodeURIComponent(
      `Bonjour AKABLISHOP, je souhaite commander le produit suivant :\n\n*${product.name}*\nPrix : ${product.price.toLocaleString('fr-FR')} DH\nQuantité : ${quantity}\n\nMerci de me donner les détails de livraison.`
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
  };

  const shareUrl = SITE_DOMAIN + productPath(product);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Découvrez ${product.name} chez AKABLISHOP Maroc`,
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="enter-fade py-6 sm:py-10 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        
        {/* Breadcrumb Back Navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/boutique"
            onClick={() => setActiveTab('shop')}
            className="inline-flex items-center space-x-2 text-sm font-semibold text-black hover:underline underline-offset-4 decoration-2 decoration-brand"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à la Boutique</span>
          </Link>

          <button
            onClick={handleShare}
            className="inline-flex items-center space-x-1.5 text-sm font-semibold px-4 py-2 rounded-xl btn-o"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? 'Lien copié !' : 'Partager'}</span>
          </button>
        </div>

        {/* Top Product Hero Layout (Left Gallery, Right Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* LEFT: Product Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-40 space-y-4">
            {/* Main Preview */}
            <div className="vf aspect-square w-full rounded-3xl card p-10 flex items-center justify-center overflow-hidden">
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
                    <span>Occasion Certifiée</span>
                  </span>
                )}
                {(product.isRental || product.commercialMode === 'rental' || product.commercialMode === 'both') && (
                  <span className="px-3 py-1.5 rounded-md bg-brand text-black text-xs font-extrabold flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Disponible en Location</span>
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
                    aria-label={`Afficher la photo ${idx + 1}`}
                    className={`w-20 h-20 rounded-xl bg-white border p-2 flex-shrink-0 flex items-center justify-center transition-all ${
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
          <div className="lg:col-span-5 rounded-3xl card shadow-card p-5 sm:p-8 space-y-6">
            
            {/* Brand & Category */}
            <div>
              <div className="flex items-center justify-between text-xs text-black/70 mb-2">
                <span className="px-3 py-1 rounded-md bg-brand font-bold text-black">
                  {product.brand}
                </span>
                <Link to={categoryPath(product.category)} onClick={openCategory} className="capitalize text-black/70">Catégorie: {product.category}</Link>
              </div>

              <h1 className="text-[2rem] sm:text-4xl lg:text-[2.25rem] font-extrabold font-display text-black leading-[1.05]">
                {product.seoH1 || product.name}</h1>
            </div>

            {/* Ratings & Stock Status */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <div className="flex items-center space-x-1.5 text-black">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-brand' : 'text-black/20'}`} 
                    />
                  ))}
                </div>
                <span className="font-bold text-black ml-1">{product.rating}</span>
                <span className="text-black/65">({product.reviewCount} avis certifiés)</span>
              </div>

              <span className="hidden sm:inline text-black/20">|</span>

              <div className="flex items-center space-x-1.5 text-black font-bold">
                {product.inStock ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                <span>{product.inStock ? 'En Stock à Marrakech' : 'Rupture de stock'}</span>
              </div>
            </div>

            {/* Pricing Box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-mist flex items-center justify-between">
              <div>
                <span className="block text-sm text-black/70 font-medium">Prix Spécial</span>
                <div className="text-3xl sm:text-4xl whitespace-nowrap font-extrabold font-display text-black">
                  {product.price.toLocaleString('fr-FR')} <span className="text-xl font-bold">DH</span>
                </div>
                {product.oldPrice && (
                  <div className="text-sm text-black/65 line-through mt-0.5">
                    Ancien Prix: {product.oldPrice.toLocaleString('fr-FR')} DH
                  </div>
                )}
              </div>

              {product.rentalPricePerDay && (
                <div className="text-right border-l border-black/15 pl-5">
                  <span className="block text-xs text-black/70 font-medium">Option Location</span>
                  <span className="text-xl font-extrabold font-display text-black">{product.rentalPricePerDay} DH</span>
                  <span className="block text-2xs text-black/70">/ Jour de tournage</span>
                </div>
              )}
            </div>

            {/* Short Description */}
            <p className="text-base text-black/80 leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Quantity Selector & Main Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-semibold text-black">Quantité:</span>
                <div className="flex items-center bg-white border border-black/20 rounded-xl p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg text-lg text-black hover:bg-brand transition-colors font-bold flex items-center justify-center"
                    aria-label="Diminuer la quantité"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-base tabular-nums text-black">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-lg text-lg text-black hover:bg-brand transition-colors font-bold flex items-center justify-center"
                    aria-label="Augmenter la quantité"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
                <button
                  onClick={() => addToCart(product, quantity)}
                  className="sm:col-span-12 min-h-[54px] py-3 px-6 rounded-xl btn-y font-bold text-sm flex items-center justify-center space-x-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Ajouter au Panier</span>
                </button>

                <button
                  onClick={handleWhatsAppOrder}
                  className="sm:col-span-12 min-h-[54px] py-3 px-4 rounded-xl btn-k font-bold text-sm flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Acheter via WhatsApp</span>
                </button>

                {(product.isRental || product.rentalPricePerDay || product.commercialMode === 'rental' || product.commercialMode === 'both') && (
                  <button
                    onClick={handleWhatsAppRental}
                    className="sm:col-span-12 min-h-[54px] py-3 px-4 rounded-xl btn-o font-bold text-sm flex items-center justify-center space-x-2"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Demander un devis location (WhatsApp)</span>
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
                <span>{isLiked ? 'Produit dans votre Liste de Souhaits' : 'Ajouter aux favoris'}</span>
              </button>
            </div>

            {/* Delivery & Warranty Guarantees Box */}
            <div className="pt-6 border-t border-black/10 grid grid-cols-2 gap-4 text-left text-sm">
              <div className="flex items-start space-x-2.5">
                <Truck className="w-6 h-6 duo flex-shrink-0" />
                <div>
                  <p className="font-bold text-black">Livraison Express Maroc</p>
                  <p className="text-xs text-black/70">Gratuite dès 2 000 DH d'achat</p>
                </div>
              </div>
              <div className="flex items-start space-x-2.5">
                <ShieldCheck className="w-6 h-6 duo flex-shrink-0" />
                <div>
                  <p className="font-bold text-black">Garantie & Support</p>
                  <p className="text-xs text-black/70">SAV dédié à Marrakech</p>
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
              { id: 'desc', label: 'Description Détaillée', icon: FileText },
              { id: 'specs', label: 'Spécifications Techniques', icon: Sliders },
              { id: 'box', label: 'Contenu du Coffret', icon: Box },
              { id: 'reviews', label: `Avis Clients (${product.reviewCount})`, icon: MessageSquare }
            ].map(tab => {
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
          <div className="py-8 max-w-4xl">
            {activeTabSection === 'desc' && (
              <div className="max-w-[70ch] space-y-4 text-black/80 text-base leading-relaxed">
                <h2 className="text-2xl font-extrabold font-display text-black">À propos du {product.name}</h2>
                <p>{product.description}</p>
                <p>
                  Disponible chez <strong>AKABLISHOP Marrakech</strong>, votre spécialiste indépendant du matériel de prise de vue cinématographique et photographique au Maroc.
                </p>
              </div>
            )}

            {activeTabSection === 'specs' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold font-display text-black mb-4">Fiche Technique</h2>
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
                <h2 className="text-2xl font-extrabold font-display text-black mb-4">Qu'est-ce qui est inclus dans le coffret ?</h2>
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

            {activeTabSection === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-extrabold font-display text-black">Avis et Évaluations Clients</h2>
                  <span className="text-base text-black font-bold">★ {product.rating} / 5</span>
                </div>

                <div className="space-y-4">
                  {[
                    { name: 'Youssef B.', date: 'Il y a 3 jours', comment: 'Matériel commandé à Marrakech et livré le lendemain à Casablanca. Emballage irréprochable et caméra 100% conforme !', rating: 5 },
                    { name: 'Mehdi K.', date: 'Il y a 1 semaine', comment: 'Excellente équipe AKABLISHOP, conseils précieux pour le choix du kit optique Sony. Je recommande vivement !', rating: 5 }
                  ].map((rev, i) => (
                    <div key={i} className="p-5 rounded-2xl card space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black">{rev.name}</span>
                        <span className="text-black/60 text-xs">{rev.date}</span>
                      </div>
                      <div className="flex text-black">
                        {[...Array(rev.rating)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-brand" />)}
                      </div>
                      <p className="text-black/80">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* INTELLIGENT RECOMMENDATION SECTIONS */}
        {(recommendations.compatibleWith.length > 0 || recommendations.recommendedAccessories.length > 0 || recommendations.similarProducts.length > 0) && (
          <div className="pt-12 border-t border-black/10 space-y-6">
            <div className="flex flex-col gap-5">
              <div>
                <span className="text-sm font-semibold text-black/70 mb-1 flex items-center space-x-1">
                  <Sparkles className="w-4 h-4 duo inline mr-1" />
                  <span>Moteur d'Intelligence AKABLISHOP</span>
                </span>
                <h2 className="text-[1.75rem] sm:text-3xl leading-[1.1] font-extrabold font-display text-black title-bar">Recommandations & Compatibilité</h2>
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
                    <span>Compatible Avec ({recommendations.compatibleWith.length})</span>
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
                    <span>Accessoires Recommandés ({recommendations.recommendedAccessories.length})</span>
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
                    <span>Achetés Ensemble</span>
                  </button>
                )}

                {recommendations.similarProducts.length > 0 && (
                  <button
                    onClick={() => setRecTab('similar')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                      recTab === 'similar' ? 'bg-brand text-black' : 'bg-white border border-black/15 text-black hover:border-black'
                    }`}
                  >
                    <span>Similaires & Alternatives</span>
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
    </div>
  );
};

