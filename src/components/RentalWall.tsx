import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from './Link';
import { useShop } from '../context/ShopContext';
import { Product } from '../types';
import { normalizeCategorySlug } from '../data/categories';
import { productPath } from '../seo/routes';

const COLUMNS = 3;
const SECONDS = [38, 48, 42]; // one full turn of each column

// The products for rent, one of each category in turn so that neighbours differ
const mix = (products: Product[]) => {
  const groups = new Map<string, Product[]>();
  products.forEach(p => {
    const key = normalizeCategorySlug(p.category);
    groups.set(key, [...(groups.get(key) || []), p]);
  });
  const lists = [...groups.values()];
  const mixed: Product[] = [];
  for (let i = 0; mixed.length < products.length; i++) lists.forEach(list => { if (list[i]) mixed.push(list[i]); });
  return mixed;
};

// Columns of product photos rising without end. Moves only while on screen, stops under the mouse.
export const RentalWall: React.FC = () => {
  const { products, setSelectedProduct, setActiveTab } = useShop();
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { rootMargin: '80px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const columns = useMemo(() => {
    let list = mix(products.filter(p => p.isActive !== false && p.isRental));
    if (list.length === 0) return [];
    while (list.length < COLUMNS * 5) list = [...list, ...list];
    return Array.from({ length: COLUMNS }, (_, c) => list.filter((_, i) => i % COLUMNS === c));
  }, [products]);

  const tile = (p: Product, key: string, copy: boolean) => (
    <Link
      key={key}
      to={productPath(p)}
      tabIndex={copy ? -1 : undefined}
      onClick={() => { setSelectedProduct(p); setActiveTab('product'); }}
      title={p.name}
      className="mb-2.5 block aspect-square overflow-hidden rounded-2xl bg-white p-3 transition-shadow hover:shadow-[inset_0_0_0_3px_#FFCC33] sm:mb-3.5 sm:p-4"
    >
      <img src={p.image} alt={copy ? '' : p.name} width={160} height={160} loading="lazy" decoding="async" className="h-full w-full object-contain" />
    </Link>
  );

  return (
    <div ref={ref} className={`rental-wall ${isVisible ? 'is-moving' : ''}`}>
      {columns.map((list, c) => (
        <div key={c} className="min-w-0 flex-1">
          <div className="rental-column" style={{ animationDuration: `${SECONDS[c]}s` }}>
            <div>{list.map((p, i) => tile(p, `${p.id}-${i}`, false))}</div>
            <div aria-hidden="true">{list.map((p, i) => tile(p, `${p.id}-${i}`, true))}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
