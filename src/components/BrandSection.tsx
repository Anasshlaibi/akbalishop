import React from 'react';
import { Link } from './Link';
import { brandPath } from '../seo/routes';
import { BRANDS } from '../data/brands';
import { useShop } from '../context/ShopContext';

export const BrandSection: React.FC = () => {
  const { availableBrands, setActiveTab, setSelectedBrand, resetFilters } = useShop();

  // A brand without products would open an empty page
  const brands = BRANDS.filter(b => availableBrands.some(a => a.brand.toLowerCase() === b.name.toLowerCase()));

  const handleBrandClick = (brandName: string) => {
    resetFilters();
    setSelectedBrand(brandName);
    setActiveTab('shop');
  };

  return (
    <section className="py-7 sm:py-9 bg-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-4 sm:mb-5 sm:flex sm:items-baseline sm:gap-4">
          <h2 className="flex-none text-xl sm:text-2xl font-extrabold font-display text-black">Nos marques</h2>
          <p className="mt-1 text-sm text-black/70">Les plus grandes marques de la création audiovisuelle</p>
        </div>

        {/* Brand Grid */}
        <div className={`grid grid-cols-4 gap-2 sm:gap-3 items-stretch ${brands.length > 7 ? 'md:grid-cols-8' : 'md:grid-cols-7'}`}>
          {brands.map(brand => (
            <Link
              key={brand.id}
              to={brandPath(brand.name)}
              onClick={() => handleBrandClick(brand.name)}
              className="group rounded-2xl card card-hover p-2 cursor-pointer flex items-center justify-center h-16 sm:h-20"
            >
              <img 
                src={brand.logo} 
                alt={`Logo ${brand.name}`}
                loading="lazy"
                decoding="async"
                className={'object-contain group-hover:scale-110 transition-transform ' + (['nikon', 'gopro', 'kfconcept'].includes(brand.id) ? 'h-9 sm:h-11 rounded-md' : brand.id === 'dji' ? 'h-9 w-full max-w-[84px] p-1 sm:h-12 sm:p-1.5' : 'h-10 w-full max-w-[84px] sm:h-12')}
              />
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
};
