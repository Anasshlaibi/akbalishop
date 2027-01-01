import React, { useState, useRef, useEffect } from 'react';
import { t, isEnglish } from '../../i18n';
import { Link } from '../Link';
import { categoryPath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { CATALOGUE, MENU, normalizeCategorySlug, getCategoryCount } from '../../data/categories';
import { shelfName, shelfQuery, shelvesWithCount } from '../../data/shelves';
import { sections } from '../../seo/content';
import { Menu, ChevronDown, ChevronRight, Camera, Aperture, Sun, Mic, Video, RefreshCw, Calendar, Sliders, Tag } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  cameras: <Camera className="w-4 h-4" />,
  objectifs: <Aperture className="w-4 h-4" />,
  eclairage: <Sun className="w-4 h-4" />,
  audio: <Mic className="w-4 h-4" />,
  stabilisateurs: <Video className="w-4 h-4" />,
  accessoires: <Sliders className="w-4 h-4" />,
  occasions: <RefreshCw className="w-4 h-4" />,
  location: <Calendar className="w-4 h-4" />
};

export const CategoryMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null); // the category whose sub-categories are shown beside the list
  const { categories, products, setSelectedCategory, setSelectedShelf, setConditionFilter, setActiveTab, resetFilters } = useShop();
  // One line per category, plus any category added later in the admin
  const extra = categories.filter((c, i) => !MENU.includes(normalizeCategorySlug(c.slug)) && categories.findIndex(o => normalizeCategorySlug(o.slug) === normalizeCategorySlug(c.slug)) === i);
  const entries = [...[...CATALOGUE, 'occasions', ...(isEnglish() ? [] : ['location'])].map(slug => ({ slug, name: sections()[slug].name })), ...(isEnglish() ? [] : extra).map(c => ({ slug: c.slug, name: c.name }))];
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

  const handleSelectCategory = (categorySlug: string, shelf: string | null = null) => {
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
      setSelectedShelf(shelf);
    }
    setActiveTab('shop');
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shelves = isOpen && openSlug ? shelvesWithCount(openSlug, products) : [];

  return (
    <div className="relative flex-shrink-0 lg:self-stretch" ref={menuRef}>
      <button
        onClick={() => { setIsOpen(!isOpen); setOpenSlug(null); }}
        aria-expanded={isOpen}
        className="flex items-center space-x-2 px-3.5 lg:px-6 h-11 lg:h-full lg:w-64 lg:justify-between rounded-xl lg:rounded-none btn-y font-bold text-sm"
      >
        <Menu className="w-4 h-4" />
        <span>{t('Nos catégories')}</span>
        <ChevronDown className={`w-3.5 h-3.5 max-[374px]:hidden transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 lg:mt-0 w-80 lg:w-[22rem] max-w-[calc(100vw-2rem)] bg-white text-black border border-black/10 rounded-2xl lg:rounded-t-none shadow-2xl p-2 z-50 enter-pop">
          <div className="px-3 py-2.5 text-sm font-bold text-black">
            {t('Rayons')}
          </div>

          <div className="py-1 max-h-[70vh] overflow-y-auto">
            {entries.map((cat) => (
              <Link
                to={categoryPath(cat.slug)}
                key={cat.slug}
                onClick={() => handleSelectCategory(cat.slug)}
                onMouseEnter={() => setOpenSlug(cat.slug)}
                onFocus={() => setOpenSlug(cat.slug)}
                className={`group w-full px-3 py-2 rounded-xl flex items-center space-x-3 text-sm font-medium text-black hover:bg-brand-soft transition-colors text-left ${openSlug === cat.slug ? 'lg:bg-brand-soft' : ''}`}
              >
                <span className="p-2 rounded-lg bg-brand-soft group-hover:bg-brand text-black flex-shrink-0 transition-colors">
                  {iconMap[cat.slug] || <Tag className="w-4 h-4" />}
                </span>
                <span className="block flex-1 truncate first-letter:uppercase">{cat.name}</span>
                <span className="text-xs text-black/70 tabular-nums">
                  {getCategoryCount(cat.slug, products)}
                </span>
                <ChevronRight className={`hidden lg:block w-3.5 h-3.5 flex-shrink-0 ${cat.slug !== 'audio' && CATALOGUE.includes(cat.slug) ? '' : 'invisible'}`} />
              </Link>
            ))}
          </div>
          {shelves.length > 0 && (
            <div className="absolute left-full top-0 hidden min-h-full w-72 rounded-r-2xl border border-l-0 border-black/10 bg-white p-2 shadow-2xl lg:block">
              <div className="px-3 py-2.5 text-sm font-bold">{sections()[openSlug!].name}</div>
              {shelves.map(s => (
                <Link
                  key={s.id}
                  to={categoryPath(openSlug!) + shelfQuery(s.id)}
                  onClick={() => handleSelectCategory(openSlug!, s.id)}
                  className="flex min-h-[40px] items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors hover:bg-brand-soft"
                >
                  <span>{shelfName(s)}</span>
                  <span className="text-xs text-black/70 tabular-nums">{s.count}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryMenu;
