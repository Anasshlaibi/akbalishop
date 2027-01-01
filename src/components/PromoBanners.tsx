import React from 'react';
import { t, isEnglish } from '../i18n';
import { Link } from './Link';
import { Enter } from './Enter';
import { MarrakechSkyline } from './Marrakech';
import { ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Product } from '../data/products';
import { normalizeCategorySlug } from '../data/categories';
import { byInterest, isForRent, mixed } from '../data/popular';

const inCategory = (slug: string) => (p: Product) => normalizeCategorySlug(p.category) === slug;

// Two gates of the medina, one product standing in each
const Arcade: React.FC<{ products: Product[] }> = ({ products }) => (
  <span className="arcade" aria-hidden="true">
    {products.map(p => (
      <span key={p.id} className="arch arcade-gate">
        <img src={p.image} alt="" loading="lazy" decoding="async" />
      </span>
    ))}
  </span>
);

const Words: React.FC<{ title: string; arabic: string; action: string }> = ({ title, arabic, action }) => (
  <span className="relative z-10 flex flex-col items-start justify-center">
    <span className="wide text-xl font-extrabold leading-[1.08] xl:text-2xl">{title}</span>
    <span lang="ar" dir="rtl" className="mt-1 text-base font-bold leading-snug xl:text-xl">{arabic}</span>
    <span className="mt-2.5 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold sm:text-sm">
      {action}
      <ArrowRight className="promo-arrow h-4 w-4" />
    </span>
  </span>
);

// Above the popular products: the catalogue, the rental service and the showroom
export const PromoBanners: React.FC = () => {
  const { products, setActiveTab, setConditionFilter, resetFilters } = useShop();
  const active = products.filter(p => p.isActive !== false && p.inStock);

  const popular = mixed(active);
  const [camera, lens, , otherLens, audio] = popular;
  const rentals = byInterest(active.filter(isForRent)).sort((a, b) => b.price - a.price);
  const [bigCamera, smallCamera] = rentals.filter(inCategory('cameras'));
  const present = (list: (Product | undefined)[]) => list.filter((p): p is Product => Boolean(p));

  const open = (tab: 'shop' | 'contact', rental = false) => {
    resetFilters();
    setActiveTab(tab);
    if (rental) setConditionFilter('location');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="overflow-x-clip bg-white pb-5 sm:pb-7" aria-label={t('À découvrir')}>
      <div className="promo-row mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Enter from="left">
          <Link to="/boutique" onClick={() => open('shop')} className="promo bg-mist text-black [--gate:#FFCC33]">
            <Words title={t('Les plus populaires')} arabic="الأكثر شعبية" action={t('Voir la boutique')} />
            <Arcade products={present([audio, lens])} />
          </Link>
        </Enter>
        <Enter from="up" delay={120}>
          {isEnglish() ? (
            <Link to="/contact" onClick={() => open('contact')} className="promo zellige zellige-gold bg-black text-white [--gate:#FFCC33]">
              <Words title={t('Livré à votre hôtel ou tournage')} arabic="نوصلكم أينما كنتم" action={t('Comment ça marche')} />
              <Arcade products={present([otherLens, camera])} />
            </Link>
          ) : (
            <Link to="/location-materiel" onClick={() => open('shop', true)} className="promo zellige zellige-gold bg-black text-white [--gate:#FFCC33]">
              <Words title={t('Location & réservation')} arabic="كراء المعدات" action="Voir le matériel" />
              <Arcade products={present([smallCamera, bigCamera])} />
            </Link>
          )}
        </Enter>
        <Enter from="right" delay={240}>
          <Link to="/contact" onClick={() => open('contact')} className="promo bg-brand text-black">
            <Words title={t('Showroom à Marrakech')} arabic="زورونا في مراكش" action={t('Nous rendre visite')} />
            <span className="promo-skyline"><MarrakechSkyline /></span>
          </Link>
        </Enter>
      </div>
    </section>
  );
};
