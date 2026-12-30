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
// The slides take turns in the three brand colours
const SCENES = [
  { section: 'bg-brand text-black', disc: 'bg-white', button: 'btn-k' },
  { section: 'bg-black text-white on-dark', disc: 'bg-white', button: 'btn-y' },
  { section: 'bg-mist text-black', disc: 'bg-brand', button: 'btn-k' }
];
const DEFAULT_HOOK = 'Le matériel des pros, disponible au Maroc.';

export const AnnouncementShowcase: React.FC = React.memo(() => {
  const { slides, products, isLoading, setActiveTab, setSelectedProduct } = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const announcements = slides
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

  const scene = SCENES[current % SCENES.length];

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
      className="bg-white pt-3 sm:pt-5"
      aria-label="Annonces AKABLISHOP"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className={'mx-auto max-w-7xl px-4 transition-opacity duration-500 sm:px-6 lg:px-8 ' + (isLoading && products.length === 0 ? 'opacity-0' : 'opacity-100')}>
        {/* All slides share one grid cell, so the banner keeps the height of the tallest one */}
        <div className={'relative grid overflow-clip rounded-3xl px-4 transition-colors duration-700 sm:px-10 lg:px-14 ' + scene.section}>
          {announcements.map((item, index) => {
            const isActive = index === current;
            const itemScene = SCENES[index % SCENES.length];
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
                  <span className={'absolute left-1/2 top-1/2 aspect-square h-[104%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-700 ease-out lg:h-[106%] ' + itemScene.disc + ' ' + (isActive ? 'scale-100' : 'scale-75')} />
                  <img
                    src={item.image}
                    alt={item.title}
                    className={'relative h-[90%] w-full object-contain mix-blend-multiply transition duration-500 ease-out group-hover:scale-105 ' + (isActive ? 'translate-x-0 rotate-0 opacity-100' : 'translate-x-16 rotate-6 opacity-0')}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </button>

                <div className={'relative flex flex-col pb-5 pt-6 transition-opacity duration-300 lg:order-1 lg:justify-center lg:py-6 ' + (isActive ? 'opacity-100 delay-200' : 'opacity-0')}>
                  <p className="text-base font-semibold lg:text-lg">{item.badge}</p>
                  <h2 className="font-display mt-1 text-[2.1rem] font-extrabold leading-[1.04] sm:text-5xl lg:text-[3.75rem]">{item.title}</h2>
                  <p className="mt-3 max-w-md text-base leading-relaxed opacity-90 lg:text-lg">{item.hook}</p>

                  {item.price ? (
                    <p className="mt-4 flex items-baseline gap-3">
                      <span className="font-display text-3xl font-extrabold lg:text-4xl">{item.price}</span>
                      {item.oldPrice ? <span className="text-base opacity-75 line-through">{item.oldPrice}</span> : null}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => openAnnouncement(item.productId)}
                      className={'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-[13px] sm:px-7 sm:text-sm font-bold sm:flex-none ' + itemScene.button}
                    >
                      {item.product ? 'Voir le produit' : item.ctaText || 'Découvrir'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <a
                      href={'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + whatsappText}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-current px-3 text-[13px] sm:px-6 sm:text-sm font-bold transition-opacity hover:opacity-70 sm:flex-none"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>

                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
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
          <div className="relative mt-2.5 flex gap-2 lg:mt-3 lg:gap-3">
            {announcements.map((item, index) => {
              const isActive = index === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={'flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-black/10 bg-white p-1.5 text-left text-black transition duration-300 lg:p-2 ' + (isActive ? 'border-black ring-2 ring-brand' : 'hover:border-black/40')}
                  aria-label={'Afficher ' + item.title}
                  aria-current={isActive}
                >
                  <img src={item.image} alt="" className="aspect-square w-full object-contain lg:w-14 lg:flex-none" />
                  <span className="hidden min-w-0 lg:block">
                    <span className="block text-sm font-bold leading-tight">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-black/70">{item.price}</span>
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
