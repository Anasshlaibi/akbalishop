import React, { useEffect, useState } from 'react';
import { ArrowRight, MapPin, MessageCircle, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const WHATSAPP_NUMBER = '212701896033';
const ROTATION_MS = 6500;

// Shown when the admin leaves the announcement subtitle empty
const CATEGORY_HOOKS: Record<string, string> = {
  cameras: 'Donnez à vos images le rendu du cinéma.',
  objectifs: 'La netteté et le caractère que vos images méritent.',
  eclairage: 'Prenez le contrôle de la lumière, partout.',
  audio: 'Un son clair et professionnel, dès la première prise.',
  stabilisateurs: 'Des mouvements fluides, prise après prise.'
};
const DEFAULT_HOOK = 'Le matériel des pros, disponible au Maroc.';

export const AnnouncementShowcase: React.FC = React.memo(() => {
  const { slides, products, isLoading, setActiveTab, setSelectedProduct } = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const announcements = slides
    .filter(slide => slide.type === 'announcement' && slide.isActive !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(slide => {
      const product = slide.productId
        ? products.find(p => p.id === slide.productId || p.slug === slide.productId)
        : undefined;
      return {
        ...slide,
        product,
        // The announcement form has no price field, so the catalogue price is the reliable one
        price: product && product.price > 0 ? product.price.toLocaleString('fr-FR') + ' DH' : slide.price,
        oldPrice: product?.oldPrice && product.oldPrice > product.price
          ? product.oldPrice.toLocaleString('fr-FR') + ' DH'
          : undefined,
        hook: slide.subtitle || (product && CATEGORY_HOOKS[product.category]) || DEFAULT_HOOK
      };
    });

  const count = announcements.length;
  const current = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (isPaused || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setActiveIndex((current + 1) % count), ROTATION_MS);
    return () => clearTimeout(timer);
  }, [isPaused, count, current]);

  if (count === 0) return null;

  const openAnnouncement = (productId?: string) => {
    if (productId) {
      setSelectedProduct(productId);
      setActiveTab('product');
    } else {
      setActiveTab('shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      className="relative overflow-hidden bg-slate-950 text-white"
      aria-label="Annonces AKABLISHOP"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {/* Amber stage: product photos on white blend into it (mix-blend-multiply) */}
      <div className="hero-stage absolute inset-x-0 top-0 h-[270px] sm:h-[340px] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[56%]" />

      {/* All slides share one grid cell, so the banner keeps the height of the tallest one */}
      <div className={'relative mx-auto grid max-w-7xl transition-opacity duration-500 ' + (isLoading && products.length === 0 ? 'opacity-0' : 'opacity-100')}>
        {announcements.map((item, index) => {
          const isActive = index === current;
          const whatsappText = encodeURIComponent('Bonjour AKABLISHOP, je suis intéressé(e) par : ' + item.title);
          return (
            <div
              key={item.id}
              aria-hidden={!isActive}
              className={'col-start-1 row-start-1 grid grid-cols-1 transition-all duration-700 lg:min-h-[500px] lg:grid-cols-12 ' + (isActive ? 'visible opacity-100' : 'invisible opacity-0')}
            >
              <button
                type="button"
                onClick={() => openAnnouncement(item.productId)}
                className="group flex h-[270px] items-center justify-center p-3 sm:h-[340px] lg:order-2 lg:col-span-6 lg:col-start-7 lg:h-[500px] lg:p-4"
                aria-label={'Voir ' + item.title}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className={'h-full w-full object-contain mix-blend-multiply transition-transform duration-1000 ease-out group-hover:scale-105 ' + (isActive ? 'translate-x-0 scale-100' : 'translate-x-10 scale-95')}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </button>

              <div className="flex flex-col px-4 pb-20 lg:justify-center pt-7 sm:px-6 lg:order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:py-16 lg:pl-8 lg:pr-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-400">{item.badge}</p>
                <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] sm:text-4xl lg:text-5xl">{item.title}</h2>
                <p className="mt-3 line-clamp-3 max-w-md text-base leading-relaxed text-slate-300 lg:text-lg">{item.hook}</p>

                {item.price ? (
                  <p className="mt-5 flex items-baseline gap-3">
                    <span className="font-display text-3xl font-extrabold text-amber-400 lg:text-4xl">{item.price}</span>
                    {item.oldPrice ? <span className="text-base text-slate-400 line-through">{item.oldPrice}</span> : null}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openAnnouncement(item.productId)}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-6 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400 active:scale-95 sm:flex-none"
                  >
                    {item.product ? 'Voir le produit' : item.ctaText || 'Découvrir'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + whatsappText}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/30 px-6 text-sm font-bold text-white transition hover:border-white hover:bg-white/10 sm:flex-none"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>

                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-amber-400" />Livraison partout au Maroc</li>
                  {item.product?.inStock ? (
                    <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-amber-400" />En stock à Marrakech</li>
                  ) : null}
                </ul>
              </div>
            </div>
          );
        })}

        {count > 1 ? (
          <div className="absolute bottom-3 left-4 z-10 flex sm:left-6 lg:bottom-4 lg:left-8">
            {announcements.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className="flex h-11 items-center pr-2"
                aria-label={'Afficher ' + item.title}
                aria-current={index === current}
              >
                <span className={'block h-1.5 rounded-full transition-all duration-500 ' + (index === current ? 'w-12 bg-amber-400' : 'w-6 bg-white/30')} />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
});

AnnouncementShowcase.displayName = 'AnnouncementShowcase';
