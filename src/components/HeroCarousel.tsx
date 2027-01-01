import React from 'react';
import { t, num } from '../i18n';
import { Link } from './Link';
import { productPath } from '../seo/routes';
import { useShop } from '../context/ShopContext';
import { Product } from '../data/products';
import { Enter } from './Enter';
import { spotlightOf } from './Spotlight';
import { ArrowRight, ChevronRight } from 'lucide-react';

const dh = (n: number) => num(n) + ' ' + t('DH');

// "À la une": one large product, the others in a short list beside it.
// Filled from the "main" and "secondary" slides of the Admin Panel.
export const HeroCarousel: React.FC = () => {
  const { slides, products, setActiveTab, setSelectedProduct, resetFilters } = useShop();

  const active = (type: string) => (slides || []).filter(s => s.type === type && s.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder);
  // The top banner of the page already shows these products
  const onTop = new Set(active('announcement').slice(0, 5).map(s => s.productId).filter(Boolean));

  // ...and the banner beside the popular products this one
  const spotlightId = spotlightOf(slides || [], products)?.slide.id;

  const items = [...active('main'), ...active('secondary')]
    .filter(s => s.id !== spotlightId && (!s.productId || !onTop.has(s.productId)))
    .map(slide => {
      const product = slide.productId ? products.find(p => p.id === slide.productId || p.slug === slide.productId) : undefined;
      return {
        id: slide.id,
        product,
        title: slide.title || product?.name || '',
        image: slide.image || product?.image || '',
        subtitle: slide.subtitle || product?.shortDescription || '',
        badge: slide.badge,
        ctaText: slide.ctaText || t('Voir le produit'),
        stockBadge: slide.stockBadge,
        // The catalogue price is the reliable one
        price: product && product.price > 0 ? dh(product.price) : slide.price,
        oldPrice: product ? (product.oldPrice && product.oldPrice > product.price ? dh(product.oldPrice) : undefined) : slide.oldPrice
      };
    })
    .filter(item => item.title);

  if (items.length === 0) return null;
  const [lead, ...others] = items;

  const open = (product?: Product) => {
    if (product) {
      setSelectedProduct(product.id);
      setActiveTab('product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      resetFilters();
      setActiveTab('shop');
    }
  };

  return (
    <section className="pb-8 sm:pb-10 bg-white" aria-label={t('À la une')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Enter>
        <div className={'grid grid-cols-1 gap-3 rounded-3xl bg-mist p-3 sm:gap-4 sm:p-4 ' + (others.length ? 'lg:grid-cols-[minmax(0,1fr)_380px]' : '')}>

          <Link
            to={lead.product ? productPath(lead.product) : '/boutique'}
            onClick={() => open(lead.product)}
            className="group grid grid-cols-[minmax(0,1fr)_112px] items-center gap-3 p-2 sm:grid-cols-[minmax(0,1fr)_260px] sm:gap-8 sm:p-6 lg:grid-cols-[minmax(0,1fr)_300px]"
          >
            <div>
              {lead.badge ? <p className="text-xs font-semibold text-black/70 sm:text-sm">{lead.badge}</p> : null}
              <h2 className="mt-1 title font-display">{lead.title}</h2>
              {lead.subtitle ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-black/80 sm:mt-3">{lead.subtitle}</p> : null}
              <p className="mt-2 flex flex-wrap items-baseline gap-x-3 sm:mt-4">
                <span className="text-2xl font-extrabold font-display text-black sm:text-3xl">{lead.price}</span>
                {lead.oldPrice ? <span className="text-sm text-black/70 line-through">{lead.oldPrice}</span> : null}
              </p>
              <span className="btn-y mt-3 inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs sm:text-sm font-bold sm:mt-5 sm:px-6">
                {lead.ctaText}
                <ArrowRight className="h-4 w-4 flex-none" />
              </span>
            </div>
            <span className="vf relative flex aspect-[4/5] items-center justify-center rounded-2xl bg-white p-3 sm:aspect-square sm:p-8">
              <img src={lead.image} alt={lead.title} loading="lazy" decoding="async" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" />
              {lead.stockBadge ? <span className="absolute bottom-5 right-5 z-10 hidden rounded-md bg-black px-2.5 py-1 text-2xs font-semibold text-white sm:block">{lead.stockBadge}</span> : null}
            </span>
          </Link>

          {others.length ? (
            <div className="scrollbar-none -mx-3 flex gap-2.5 overflow-x-auto px-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:flex lg:flex-col lg:justify-center">
              {others.map(item => (
                <Link
                  key={item.id}
                  to={item.product ? productPath(item.product) : '/boutique'}
                  onClick={() => open(item.product)}
                  className="group flex w-[250px] flex-none items-center gap-3 rounded-2xl border border-black/10 bg-white p-2.5 text-black transition-colors hover:border-black sm:w-auto sm:flex-initial"
                >
                  <img src={item.image} alt="" loading="lazy" decoding="async" className="h-14 w-14 flex-none object-contain lg:h-[60px] lg:w-[60px]" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-bold leading-tight">{item.title}</span>
                    <span className="mt-1 block text-sm text-black/80">{item.price}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 flex-none transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          ) : null}

        </div>
        </Enter>
      </div>
    </section>
  );
};
