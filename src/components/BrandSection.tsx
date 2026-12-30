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
    <section className="py-12 sm:py-16 bg-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 reveal">
          <div className="text-sm font-semibold text-black/70 mb-2">
            Partenaires & Marques Officiellement Référencées
          </div>
          <h2 className="max-w-2xl text-[1.75rem] leading-[1.1] sm:text-4xl font-extrabold font-display text-black title-bar">
            Les Plus Grandes Marques de la Création Audiovisuelle
          </h2>
        </div>

        {/* Brand Grid */}
        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 items-stretch ${brands.length > 7 ? 'lg:grid-cols-8' : 'lg:grid-cols-7'}`}>
          {brands.map(brand => (
            <Link
              key={brand.id}
              to={brandPath(brand.name)}
              onClick={() => handleBrandClick(brand.name)}
              className="group rounded-2xl card card-hover p-4 cursor-pointer flex flex-col items-center justify-center text-center h-32 last:odd:col-span-2 sm:last:odd:col-span-1"
            >
              <img 
                src={brand.logo} 
                alt={`Logo ${brand.name}`}
                loading="lazy"
                decoding="async"
                className={'object-contain group-hover:scale-110 transition-transform ' + (['nikon', 'gopro', 'kfconcept'].includes(brand.id) ? 'h-14 rounded-md' : brand.id === 'dji' ? 'h-14 w-[92px] p-2' : 'h-14 w-[92px]')}
              />
              <span className="text-xs font-medium text-black/70 group-hover:text-black mt-2 transition-colors">
                {brand.name}
              </span>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
};
