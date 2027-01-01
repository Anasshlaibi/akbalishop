import React, { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { Link } from './Link';
import { brandPath } from '../seo/routes';
import { BRANDS, Brand } from '../data/brands';
import { useShop } from '../context/ShopContext';

const COPIES = [0, 1, 2]; // enough to fill very wide screens while a row moves by one copy
const SECONDS_PER_LOGO = 4.5;

// Two rows of black logos passing in opposite directions. They move only while on screen and stop under the mouse.
export const BrandSection: React.FC = () => {
  const { availableBrands, hasBrandPage, setActiveTab, setSelectedBrand, resetFilters } = useShop();
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
      if (entry.isIntersecting) setIsLoaded(true);
    }, { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // A brand without products would open an empty page
  const brands = BRANDS.filter(b => availableBrands.some(a => a.brand.toLowerCase() === b.name.toLowerCase()));
  const half = Math.ceil(brands.length / 2);
  const rows = [brands.slice(0, half), brands.slice(half)];

  const openBrand = (name: string) => {
    resetFilters();
    setSelectedBrand(name);
    setActiveTab('shop');
  };

  const logo = (brand: Brand, copy: boolean) => {
    const props = {
      tabIndex: copy ? -1 : undefined,
      onClick: () => openBrand(brand.name),
      className: 'brand-logo'
    };
    const image = (
      <img
        // Nothing to download until the visitor comes near, then all at once: ready before they slide in
        src={isLoaded ? brand.logo : undefined}
        alt={copy ? '' : brand.name}
        width={brand.width}
        height={brand.height}
        decoding="async"
        style={{ '--w': `${brand.width}px` } as React.CSSProperties}
      />
    );
    return hasBrandPage(brand.name)
      ? <Link key={brand.id} to={brandPath(brand.name)} {...props}>{image}</Link>
      : <button key={brand.id} type="button" {...props}>{image}</button>;
  };

  return (
    <section className="overflow-hidden border-y border-black/10 bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-black/70">{t('Les plus grandes marques de la création audiovisuelle')}</p>
        <h2 className="mt-1 font-display text-3xl font-bold text-black sm:text-5xl">{t('Nos marques')}</h2>
      </div>

      <div ref={ref} className={`brand-rows ${isVisible ? 'is-moving' : ''}`}>
        {rows.map((row, r) => row.length > 0 && (
          <div key={r} className="brand-row" style={{ animationDuration: `${row.length * SECONDS_PER_LOGO}s` }}>
            {COPIES.slice(0, isLoaded ? undefined : 1).map(c => (
              <div key={c} className="brand-set" aria-hidden={c > 0 || undefined}>
                {row.map(b => logo(b, c > 0))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};
