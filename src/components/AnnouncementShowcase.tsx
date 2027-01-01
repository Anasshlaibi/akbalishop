import React, { useEffect, useRef, useState } from 'react';
import { t, num } from '../i18n';
import { Link } from './Link';
import { productPath } from '../seo/routes';
import { ArrowRight, MapPin, MessageCircle, Truck } from 'lucide-react';
import { GateArch } from './Marrakech';
import { useShop } from '../context/ShopContext';

const WHATSAPP_NUMBER = '212701896033';
const ROTATION_MS = 9000;

// Shown when the admin leaves the announcement subtitle empty
const CATEGORY_HOOKS: Record<string, string> = {
  cameras: 'Donnez à vos images le rendu du cinéma.',
  objectifs: 'La netteté et le caractère que vos images méritent.',
  eclairage: 'Prenez le contrôle de la lumière, partout.',
  audio: 'Un son clair et professionnel, dès la première prise.',
  stabilisateurs: 'Des mouvements fluides, prise après prise.'
};
// The slides take turns on yellow and light grey
const SCENES = [
  { section: 'bg-brand text-black', arch: '#fff', button: 'btn-k' },
  { section: 'bg-mist text-black', arch: '#FFCC33', button: 'btn-k' }
];
const DEFAULT_HOOK = 'Le matériel des pros, disponible au Maroc.';

export const AnnouncementShowcase: React.FC = React.memo(() => {
  const { slides, products, isLoading, setActiveTab, setSelectedProduct } = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isStopped, setIsStopped] = useState(false); // the visitor took over
  const picker = useRef<HTMLDivElement>(null);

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
        price: product && product.price > 0 ? num(product.price) + ' ' + t('DH') : slide.price,
        oldPrice: product?.oldPrice && product.oldPrice > product.price
          ? num(product.oldPrice) + ' ' + t('DH')
          : undefined,
        hook: slide.subtitle || t((product && CATEGORY_HOOKS[product.category]) || DEFAULT_HOOK)
      };
    });

  const count = announcements.length;
  const current = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (isPaused || isStopped || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setActiveIndex((current + 1) % count), ROTATION_MS);
    return () => clearTimeout(timer);
  }, [isPaused, isStopped, count, current]);

  // On phones the picker scrolls sideways: keep the shown product in view
  useEffect(() => {
    const row = picker.current;
    const button = row?.children[current] as HTMLElement | undefined;
    if (row && button && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [current]);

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
      aria-label={t('Annonces AKABLISHOP')}
      onTouchStart={() => setIsStopped(true)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className={'mx-auto max-w-7xl px-4 transition-opacity duration-500 sm:px-6 lg:px-8 ' + (isLoading && products.length === 0 ? 'opacity-0' : 'opacity-100')}>
        {/* All slides share one grid cell, so the banner keeps the height of the tallest one */}
        <div className={'relative zellige grid overflow-clip rounded-3xl px-4 transition-colors duration-700 sm:px-10 lg:px-14 ' + scene.section}>
          {announcements.map((item, index) => {
            const isActive = index === current;
            const itemScene = SCENES[index % SCENES.length];
            const whatsappText = encodeURIComponent(t('Bonjour AKABLISHOP, je suis intéressé(e) par : {0}', item.title));
            return (
              <div
                key={item.id}
                aria-hidden={!isActive}
                className={'col-start-1 row-start-1 grid grid-cols-1 transition-[visibility] duration-500 md:grid-cols-2 lg:h-[430px] ' + (isActive ? 'visible' : 'pointer-events-none invisible')}
              >
                {/* City gate: product photos on white blend into it (mix-blend-multiply).
                    Fade the photo itself, never a parent, or its white corners show. */}
                <Link
                  to={item.product ? productPath(item.product) : '/boutique'}
                  onClick={() => openAnnouncement(item.productId)}
                  className="group relative h-[210px] sm:h-[300px] md:h-full md:min-h-[340px] md:order-2 lg:order-2 lg:h-[430px]"
                  aria-label={t('Voir {0}', item.title)}
                >
                  <span className={'absolute left-1/2 top-[9%] block aspect-[460/400] h-[91%] -translate-x-1/2 md:max-lg:top-[24%] md:max-lg:h-[76%] [clip-path:inset(-60px_-60px_0_-60px)] transition duration-700 ease-out lg:top-[6%] lg:h-[104%] ' + (isActive ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0')}>
                    <GateArch fill={itemScene.arch} className="absolute inset-0 h-full w-full" />
                  </span>
                  <span className="absolute left-1/2 top-[9%] block aspect-[460/400] h-[91%] -translate-x-1/2 md:max-lg:top-[24%] md:max-lg:h-[76%] mix-blend-multiply lg:top-[6%] lg:h-[104%]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className={'absolute left-[12%] top-[15%] h-[72%] w-[76%] object-contain transition duration-500 ease-out group-hover:scale-105 ' + (isActive ? 'translate-x-0 opacity-100' : 'translate-x-16 opacity-0')}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      {...(index === 0 ? { fetchpriority: 'high' } : {})}
                    />
                  </span>
                </Link>

                <div className={'relative flex flex-col pb-5 pt-4 transition-opacity duration-300 md:order-1 md:justify-center md:py-8 lg:py-6 ' + (isActive ? 'opacity-100 delay-200' : 'opacity-0')}>
                  <p className="text-base font-semibold lg:text-lg">{item.badge}</p>
                  <h2 className="font-display mt-1 text-3xl font-extrabold leading-[1.06] lg:text-5xl lg:leading-[1.04]">{item.title}</h2>
                  <p className="mt-2 max-w-md text-base leading-snug sm:mt-3 sm:leading-relaxed opacity-90 lg:text-lg">{item.hook}</p>

                  {item.price ? (
                    <p className="mt-3 flex items-baseline gap-3 sm:mt-4">
                      <span className="font-display text-3xl font-extrabold lg:text-4xl">{item.price}</span>
                      {item.oldPrice ? <span className="text-base opacity-75 line-through">{item.oldPrice}</span> : null}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
                    <Link
                      to={item.product ? productPath(item.product) : '/boutique'}
                      onClick={() => openAnnouncement(item.productId)}
                      className={'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-xs sm:px-7 sm:text-sm font-bold sm:flex-none ' + itemScene.button}
                    >
                      {item.product ? t('Voir le produit') : item.ctaText || t('Découvrir')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      href={'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + whatsappText}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-current px-3 text-xs sm:px-6 sm:text-sm font-bold transition-opacity hover:opacity-70 sm:flex-none"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>

                  <ul className="mt-5 hidden flex-wrap sm:flex gap-x-5 gap-y-2 text-sm">
                    <li className="flex items-center gap-2"><Truck className="h-4 w-4" />{t('Livraison partout au Maroc')}</li>
                    {item.product?.inStock ? (
                      <li className="flex items-center gap-2"><MapPin className="h-4 w-4" />{t('En stock à Marrakech')}</li>
                    ) : null}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Product picker */}
        {count > 1 ? (
          <div ref={picker} className="scrollbar-none relative -mx-4 mt-1 flex gap-2 overflow-x-auto px-4 py-1.5 sm:mx-0 sm:px-0.5 lg:gap-3">
            {announcements.map((item, index) => {
              const isActive = index === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setIsStopped(true); setActiveIndex(index); }}
                  className={'flex w-[178px] flex-none items-center gap-2.5 rounded-2xl lg:w-auto lg:min-w-0 lg:flex-1 lg:gap-3 border border-black/10 bg-white p-1.5 text-left text-black transition duration-300 lg:p-2 ' + (isActive ? 'border-black ring-2 ring-brand' : 'hover:border-black/40')}
                  aria-label={t('Afficher {0}', item.title)}
                  aria-current={isActive}
                >
                  <img src={item.image} alt="" loading="lazy" decoding="async" className="h-11 w-11 flex-none object-contain lg:h-14 lg:w-14" />
                  <span className="block min-w-0">
                    <span className="block truncate text-xs font-bold leading-tight lg:whitespace-normal lg:text-sm">{item.title}</span>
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
