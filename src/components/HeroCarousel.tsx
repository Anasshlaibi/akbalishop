import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from './Link';
import { productPath } from '../seo/routes';
import { useShop } from '../context/ShopContext';
import { ShoppingBag, Zap, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export const HeroCarousel: React.FC = () => {
  const { slides, products, setActiveTab, setSelectedProduct, resetFilters } = useShop();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Compute active main slides from context slides or fallback
  const mainSlides = useMemo(() => {
    const activeMain = (slides || []).filter(s => s.type === 'main' && s.isActive !== false);
    if (activeMain.length === 0) return [];
    
    return activeMain.map(slide => {
      const linkedProduct = slide.productId ? products.find(p => p.id === slide.productId || p.slug === slide.productId) : null;

      const title = slide.title || linkedProduct?.name || 'Nouveau Produit en Vedette';
      const image = slide.image || linkedProduct?.image || '/wp-content/uploads/SONY-FX6-jpg-300x300.webp';
      const price = slide.price || (linkedProduct ? (linkedProduct.price.toLocaleString('fr-FR') + ' DH') : '');
      const oldPrice = slide.oldPrice || (linkedProduct?.oldPrice ? (linkedProduct.oldPrice.toLocaleString('fr-FR') + ' DH') : undefined);
      const subtitle = slide.subtitle || linkedProduct?.shortDescription || '';
      const badge = slide.badge || (linkedProduct ? (linkedProduct.brand.toUpperCase() + ' • EN VEDETTE') : 'PROMO EXCLUSIVE');
      const ctaText = slide.ctaText || (linkedProduct ? ('Découvrir ' + linkedProduct.name.slice(0, 20)) : 'Commander');
      const stockBadge = slide.stockBadge || 'Stock Marrakech';

      return {
        id: slide.id,
        badge,
        title,
        subtitle,
        price,
        oldPrice,
        image,
        ctaText,
        stockBadge,
        product: linkedProduct
      };
    });
  }, [slides, products]);

  // Compute active secondary promotional banners
  const secondaryBanners = useMemo(() => {
    const activeSec = (slides || []).filter(s => s.type === 'secondary' && s.isActive !== false);
    if (activeSec.length === 0) return [];

    return activeSec.map(slide => {
      const linkedProduct = slide.productId ? products.find(p => p.id === slide.productId || p.slug === slide.productId) : null;

      const title = slide.title || linkedProduct?.name || 'Offre Spéciale';
      const image = slide.image || linkedProduct?.image || '/wp-content/uploads/AkabliShop-Lens.webp';
      const price = slide.price || (linkedProduct ? (linkedProduct.price.toLocaleString('fr-FR') + ' DH') : '');
      const oldPrice = slide.oldPrice || (linkedProduct?.oldPrice ? (linkedProduct.oldPrice.toLocaleString('fr-FR') + ' DH') : undefined);
      const badge = slide.badge || (linkedProduct ? (linkedProduct.brand.toUpperCase() + ' • OFFRE') : 'OFFRE SPÉCIALE');
      const ctaText = slide.ctaText || 'Profiter de l\'offre';

      return {
        id: slide.id,
        badge,
        title,
        price,
        oldPrice,
        image,
        ctaText,
        product: linkedProduct
      };
    });
  }, [slides, products]);

  const handleSlideChange = (newIndex: number) => {
    if (newIndex === currentIndex) return;
    setIsAnimating(true);
    setCurrentIndex(newIndex);
    setTimeout(() => setIsAnimating(false), 400);
  };

  const nextSlide = () => {
    if (mainSlides.length === 0) return;
    handleSlideChange((currentIndex + 1) % mainSlides.length);
  };

  const prevSlide = () => {
    if (mainSlides.length === 0) return;
    handleSlideChange((currentIndex - 1 + mainSlides.length) % mainSlides.length);
  };

  useEffect(() => {
    if (!isPaused && mainSlides.length > 1) {
      timerRef.current = setInterval(nextSlide, 5000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, currentIndex, mainSlides.length]);

  const handleProductClick = (productObj: any) => {
    if (productObj && productObj.id) {
      setSelectedProduct(productObj.id);
      setActiveTab('product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      resetFilters();
      setActiveTab('shop');
    }
  };

  const currentSlide = mainSlides[currentIndex] || mainSlides[0];
  const secondaryBanner = secondaryBanners[currentIndex % (secondaryBanners.length || 1)] || secondaryBanners[0];

  return (
    <section 
      className="py-8 sm:py-12 bg-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Desktop Layout: 65-70% Main Carousel + 30-35% Secondary Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Main Large Carousel (70% width) */}
          <div className="lg:col-span-8 relative rounded-3xl bg-mist p-6 sm:p-10 flex flex-col justify-between overflow-hidden min-h-[360px] sm:min-h-[420px]">
            
                        

            {/* Slide Body Content */}
            {currentSlide && (
              <div className={'grid grid-cols-1 sm:grid-cols-12 gap-6 items-center relative z-10 my-auto transition-all duration-500 ease-out ' + (
                isAnimating ? 'opacity-0 scale-[0.98] translate-y-2' : 'opacity-100 scale-100 translate-y-0'
              )}>
                
                {/* Text Area */}
                <div className="sm:col-span-7 space-y-4 text-left">
                  <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md badge-amber text-2xs font-bold">
                    <Zap className="w-3 h-3 text-black" />
                    <span>{currentSlide.badge}</span>
                  </div>

                  <h2 className="text-[1.75rem] sm:text-3xl lg:text-4xl font-extrabold font-display text-black leading-[1.08]">
                    {currentSlide.title}
                  </h2>

                  {currentSlide.subtitle && (
                    <p className="text-sm text-black/75 line-clamp-2 leading-relaxed">
                      {currentSlide.subtitle}
                    </p>
                  )}

                  {/* Price Display */}
                  <div className="flex items-baseline space-x-3 pt-1">
                    <span className="text-3xl font-extrabold font-display text-black">
                      {currentSlide.price}
                    </span>
                    {currentSlide.oldPrice && (
                      <span className="text-sm text-black/60 line-through">
                        {currentSlide.oldPrice}
                      </span>
                    )}
                  </div>

                  {/* Action CTA Button */}
                  <div className="pt-2">
                    <Link
                      to={currentSlide.product ? productPath(currentSlide.product) : '/boutique'}
                      onClick={() => handleProductClick(currentSlide.product)}
                      className="px-6 py-3.5 rounded-xl btn-y font-bold text-sm inline-flex items-center space-x-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{currentSlide.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </div>
                </div>

                {/* Product Artwork Image */}
                <div className="sm:col-span-5 flex items-center justify-center">
                  <div 
                    onClick={() => handleProductClick(currentSlide.product)}
                    className="relative vf aspect-square w-60 sm:w-full max-w-[320px] rounded-2xl bg-white p-8 flex items-center justify-center cursor-pointer group"
                  >
                    <img 
                      src={currentSlide.image} 
                      alt={currentSlide.title}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-6 right-6 px-2.5 py-1 rounded-md bg-black text-2xs text-white font-semibold z-10">
                      {currentSlide.stockBadge || 'Stock Marrakech'}
                    </span>
                  </div>
                </div>

              </div>
            )}

            {/* Slider Navigation Arrows & Dot Indicators */}
            <div className="pt-6 flex items-center justify-between relative z-10">
              
              {/* Slide Dots */}
              <div className="flex items-center space-x-2">
                {mainSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSlideChange(idx)}
                    className={'h-2 rounded-full transition-all ' + (
                      currentIndex === idx 
                        ? 'w-8 bg-black' 
                        : 'w-2 bg-black/15 hover:bg-black/15'
                    )}
                    aria-label={'Aller au slide ' + (idx + 1)}
                  />
                ))}
              </div>

              {/* Prev / Next Arrows */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevSlide}
                  className="w-11 h-11 rounded-xl btn-o flex items-center justify-center"
                  aria-label="Slide précédent"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  onClick={nextSlide}
                  className="w-11 h-11 rounded-xl btn-o flex items-center justify-center"
                  aria-label="Slide suivant"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>

          {/* Secondary Promotional Banner (30% width) */}
          {secondaryBanner && (
            <Link
              to={secondaryBanner.product ? productPath(secondaryBanner.product) : '/boutique'}
              onClick={() => handleProductClick(secondaryBanner.product)}
              className="lg:col-span-4 rounded-3xl bg-black text-white p-6 sm:p-8 flex flex-col justify-between cursor-pointer relative overflow-hidden group min-h-[360px] sm:min-h-[420px]"
            >
              <div className="space-y-2 relative z-10">
                <span className="inline-block px-3 py-1 rounded-md bg-brand text-black text-2xs font-bold">
                  {secondaryBanner.badge}
                </span>
                <h3 className="text-xl font-bold leading-tight text-white">
                  {secondaryBanner.title}
                </h3>
                <div className="flex items-baseline space-x-2 pt-1">
                  <span className="text-2xl font-extrabold font-display text-brand">{secondaryBanner.price}</span>
                  {secondaryBanner.oldPrice && (
                    <span className="text-sm text-white/65 line-through">{secondaryBanner.oldPrice}</span>
                  )}
                </div>
              </div>

              {/* Artwork Image */}
              <div className="my-auto py-4 flex items-center justify-center relative z-10">
                <div className="w-48 h-48 rounded-2xl bg-white p-4 flex items-center justify-center">
                  <img 
                    src={secondaryBanner.image} 
                    alt={secondaryBanner.title}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>

              {/* Bottom Link Action */}
              <div className="pt-4 border-t border-white/20 flex items-center justify-between text-sm font-bold text-brand relative z-10">
                <span>{secondaryBanner.ctaText || "Profiter de l'offre"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          )}

        </div>

      </div>
    </section>
  );
};
