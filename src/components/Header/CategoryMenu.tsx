import React, { useState, useRef, useEffect } from 'react';
import { Link } from '../Link';
import { categoryPath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { CATEGORIES, normalizeCategorySlug, getCategoryCount } from '../../data/categories';
import { Menu, ChevronDown, Camera, Aperture, Sun, Mic, Video, RefreshCw, Calendar, Sliders, Package, Tag, Sparkles, Film, Star, Zap, Grid, Shield } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Camera: <Camera className="w-4 h-4" />,
  Aperture: <Aperture className="w-4 h-4" />,
  Sun: <Sun className="w-4 h-4" />,
  Mic: <Mic className="w-4 h-4" />,
  Video: <Video className="w-4 h-4" />,
  RefreshCw: <RefreshCw className="w-4 h-4" />,
  Calendar: <Calendar className="w-4 h-4" />,
  Sliders: <Sliders className="w-4 h-4" />,
  Package: <Package className="w-4 h-4" />,
  Tag: <Tag className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  Film: <Film className="w-4 h-4" />,
  Star: <Star className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Grid: <Grid className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />
};

export const CategoryMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { categories, products, setSelectedCategory, setConditionFilter, setActiveTab, resetFilters } = useShop();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCategory = (categorySlug: string) => {
    resetFilters();
    const normSlug = normalizeCategorySlug(categorySlug);
    if (normSlug === 'occasions') {
      setConditionFilter('occasion');
      setSelectedCategory(null);
    } else if (normSlug === 'location') {
      setConditionFilter('location');
      setSelectedCategory(null);
    } else {
      setConditionFilter('all');
      setSelectedCategory(normSlug);
    }
    setActiveTab('shop');
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative flex-shrink-0 lg:self-stretch" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex items-center space-x-2 px-3.5 lg:px-6 h-11 lg:h-full lg:w-64 lg:justify-between rounded-xl lg:rounded-none btn-y font-bold text-sm"
      >
        <Menu className="w-4 h-4" />
        <span>Nos Catégories</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 lg:mt-0 w-80 max-w-[calc(100vw-2rem)] bg-white text-black border border-black/10 rounded-2xl lg:rounded-t-none shadow-2xl p-2 z-50 enter-pop">
          <div className="px-3 py-2.5 text-sm font-bold text-black">
            Rayons Matériel Audiovisuel
          </div>

          <div className="py-1 max-h-[70vh] overflow-y-auto">
            {(categories || CATEGORIES).map((cat) => (
              <Link
                to={categoryPath(cat.slug)}
                key={cat.id}
                onClick={() => handleSelectCategory(cat.slug)}
                className="group w-full px-3 py-2 rounded-xl flex items-center space-x-3 text-sm font-medium text-black hover:bg-brand-soft transition-colors text-left"
              >
                <span className="p-2 rounded-lg bg-brand-soft group-hover:bg-brand text-black flex-shrink-0 transition-colors">
                  {iconMap[cat.iconName] || <Camera className="w-4 h-4" />}
                </span>
                <span className="block flex-1 truncate first-letter:uppercase">{cat.name}</span>
                <span className="text-xs text-black/60 tabular-nums">
                  {getCategoryCount(cat.slug, products)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryMenu;
