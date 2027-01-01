import React from 'react';
import { t, num } from '../i18n';
import { Link } from './Link';
import { GateArch } from './Marrakech';
import { ArrowRight } from 'lucide-react';
import { productPath } from '../seo/routes';
import { useShop } from '../context/ShopContext';
import { HeroSlide } from '../types';
import { Product } from '../data/products';

export interface SpotlightItem { slide: HeroSlide; product: Product }

// The first "secondary" slide of the Admin Panel, unless the top banner already shows it
export const spotlightOf = (slides: HeroSlide[], products: Product[]): SpotlightItem | null => {
  const active = (type: string) => slides.filter(s => s.type === type && s.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder);
  const onTop = new Set(active('announcement').slice(0, 5).map(s => s.productId));
  for (const slide of active('secondary')) {
    if (!slide.productId || onTop.has(slide.productId)) continue;
    const product = products.find(p => p.id === slide.productId || p.slug === slide.productId);
    if (product) return { slide, product };
  }
  return null;
};

// Tall banner beside the popular products: one product standing in the city gate
export const Spotlight: React.FC<{ item: SpotlightItem }> = ({ item: { slide, product } }) => {
  const { setActiveTab, setSelectedProduct } = useShop();
  const title = (slide.title || product.name).replace(/\s+-\s*(?=\S)/g, '\u00a0– ');
  const open = () => {
    setSelectedProduct(product.id);
    setActiveTab('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Link to={productPath(product)} onClick={open} className="promo spot zellige bg-brand text-black">
      <span className="relative z-10 flex flex-col items-start">
        <span className="text-xs font-semibold sm:text-sm">{t('Coup de projecteur')}</span>
        <span className="wide mt-1 line-clamp-3 text-xl font-extrabold leading-[1.1] lg:text-2xl">{title}</span>
        {product.price > 0 ? <span className="mt-1.5 text-lg font-bold">{num(product.price)}{' '}{t('DH')}</span> : null}
        <span className="btn-k mt-3 inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-bold sm:text-sm">
          {t('Voir le produit')}
          <ArrowRight className="promo-arrow h-4 w-4" />
        </span>
      </span>
      <span className="spot-gate" aria-hidden="true">
        <GateArch fill="#fff" className="absolute inset-0 h-full w-full" />
        <img src={slide.image || product.image} alt="" loading="lazy" decoding="async" />
      </span>
    </Link>
  );
};
