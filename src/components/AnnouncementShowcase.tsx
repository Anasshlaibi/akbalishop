import React, { useEffect, useState } from 'react';
import { ArrowRight, MapPin, MessageCircle, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { IS_PREVIEW } from '../lib/supabase';
import { PREVIEW_ANNOUNCEMENTS } from '../data/previewAnnouncements';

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
// Each slide takes the next colour; white text stays readable on all of them
const SCENE_COLORS = ['#C2410C', '#B3122A', '#0B5563', '#1E3A8A', '#5B21B6'];
const DEFAULT_HOOK = 'Le matériel des pros, disponible au Maroc.';

export const AnnouncementShowcase: React.FC = React.memo(() => {
  const { slides, products, isLoading, setActiveTab, setSelectedProduct } = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const announcements = (IS_PREVIEW ? PREVIEW_ANNOUNCEMENTS : slides)
    .filter(slide => slide.type === 'announcement' && slide.isActive !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 5)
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
      className="relative overflow-hidden text-white transition-colors duration-700"
      style={{ backgroundColor: SCENE_COLORS[current % SCENE_COLORS.length] }}
      aria-label="Annonces AKABLISHOP"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className={'mx-auto max-w-7xl px-4 transition-opacity duration-500 sm:px-6 lg:px-8 ' + (isLoading && products.length === 0 ? 'opacity-0' : 'opacity-100')}>
        {/* All slides share one grid cell, so the banner keeps the height of the tallest one */}
        <div className="grid">
          {announcements.map((item, index) => {
            const isActive = index === current;
            const whatsappText = encodeURIComponent('Bonjour AKABLISHOP, je suis intéressé(e) par : ' + item.title);
            return (
              <div
                key={item.id}
                aria-hidden={!isActive}
                className={'col-start-1 row-start-1 grid grid-cols-1 transition-[visibility] duration-500 lg:h-[430px] lg:grid-cols-2 ' + (isActive ? 'visible' : 'pointer-events-none invisible')}
              >
                {/* White disc: product photos on white blend into it (mix-blend-multiply).
                    Fade the photo itself, never a parent, or its white corners show. */}
                <button
                  type="button"
                  onClick={() => openAnnouncement(item.productId)}
                  className="group relative flex h-[240px] items-center justify-center sm:h-[340px] lg:order-2 lg:h-[430px]"
                  aria-label={'Voir ' + item.title}
                >
                  <span className={'absolute left-1/2 top-1/2 aspect-square h-[104%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-transform duration-700 ease-out lg:h-[106%] ' + (isActive ? 'scale-100' : 'scale-75')} />
                  <img
                    src={item.image}
                    alt={item.title}
                    className={'relative h-[90%] w-full object-contain mix-blend-multiply transition duration-500 ease-out group-hover:scale-105 ' + (isActive ? 'translate-x-0 rotate-0 opacity-100' : 'translate-x-16 rotate-6 opacity-0')}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </button>

                <div className={'relative flex flex-col pb-5 pt-6 transition-opacity duration-300 lg:order-1 lg:justify-center lg:py-6 ' + (isActive ? 'opacity-100 delay-200' : 'opacity-0')}>
                  <p className="text-sm font-bold text-white/85 lg:text-base">{item.badge}</p>
                  <h2 className="mt-1 text-4xl font-extrabold leading-none sm:text-5xl lg:text-6xl">{item.title}</h2>
                  <p className="mt-3 max-w-md text-base leading-relaxed text-white/90 lg:text-lg">{item.hook}</p>

                  {item.price ? (
                    <p className="mt-4 flex items-baseline gap-3">
                      <span className="font-display text-3xl font-extrabold lg:text-4xl">{item.price}</span>
                      {item.oldPrice ? <span className="text-base text-white/75 line-through">{item.oldPrice}</span> : null}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => openAnnouncement(item.productId)}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-extrabold text-slate-950 transition hover:bg-amber-100 active:scale-95 sm:flex-none"
                    >
                      {item.product ? 'Voir le produit' : item.ctaText || 'Découvrir'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <a
                      href={'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + whatsappText}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/60 px-6 text-sm font-bold text-white transition hover:bg-white/15 sm:flex-none"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>

                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/90">
                    <li className="flex items-center gap-2"><Truck className="h-4 w-4" />Livraison partout au Maroc</li>
                    {item.product?.inStock ? (
                      <li className="flex items-center gap-2"><MapPin className="h-4 w-4" />En stock à Marrakech</li>
                    ) : null}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Product picker */}
        {count > 1 ? (
          <div className="relative flex gap-2 pb-5 lg:gap-3 lg:pb-6">
            {announcements.map((item, index) => {
              const isActive = index === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={'flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white p-1.5 text-left text-slate-900 shadow-lg transition duration-300 lg:p-2 ' + (isActive ? 'ring-4 ring-amber-400' : 'hover:-translate-y-0.5')}
                  aria-label={'Afficher ' + item.title}
                  aria-current={isActive}
                >
                  <img src={item.image} alt="" className="aspect-square w-full object-contain lg:w-14 lg:flex-none" />
                  <span className="hidden min-w-0 lg:block">
                    <span className="block text-sm font-bold leading-tight">{item.title}</span>
                    <span className="mt-0.5 block text-xs font-semibold text-slate-600">{item.price}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
});

AnnouncementShowcase.displayName = 'AnnouncementShowcase';
