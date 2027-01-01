import { originalName } from '../i18n';
import { CATEGORIES, categoryOf, normalizeCategorySlug, getCategoryCount } from '../data/categories';
import { findShelf } from '../data/shelves';
import { useState, useEffect, useMemo, useRef } from 'react';
import { Product, ConditionFilter, SortOption, HeroSlide, DEFAULT_SLIDES, getStoredSlides, saveStoredSlides } from '../types';
import { productService, MutationResult } from '../services/productService';
import { intelligentSearchService } from '../services/intelligentSearchService';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Database } from '../types/database.types';
import { getInitialData } from '../seo/initialData';
import { Route } from '../seo/routes';
import { makerOf } from '../data/makers';
import { PRICE_RANGES } from '../data/priceRanges';

const withDefaultAnnouncements = (slides: HeroSlide[]): HeroSlide[] =>
  slides.some(slide => slide.type === 'announcement')
    ? slides
    : [...slides, ...DEFAULT_SLIDES.filter(slide => slide.type === 'announcement')];

export function filterCatalogue(list: Product[], selectedCategory: string | null, selectedBrand: string | null, conditionFilter: ConditionFilter, priceRange: string | null = null, shelfId: string | null = null): Product[] {
  const shelf = findShelf(selectedCategory, shelfId);
  const price = PRICE_RANGES.find(r => r.id === priceRange);
  return list.filter(p => {
    if (price && (p.price < price.min || p.price >= price.max)) return false;
    if (shelf && !shelf.has(p)) return false;
    if (selectedCategory) {
      const normSel = normalizeCategorySlug(selectedCategory);
      const normPCat = categoryOf(p);

      if (normSel === 'occasions') {
        if (normPCat !== 'occasions' && !p.isOccasion && p.condition !== 'used') return false;
      } else if (normSel === 'location') {
        if (normPCat !== 'location' && !p.isRental && p.commercialMode !== 'rental' && p.commercialMode !== 'both') return false;
      } else {
        if (normPCat !== normSel) return false;
      }
    }
    if (selectedBrand) {
      const normSelectedBrand = selectedBrand.toLowerCase().trim();
      const pBrandNorm = (makerOf(p) || p.brand || '').toLowerCase().trim();
      const isMatch = pBrandNorm === normSelectedBrand ||
                      pBrandNorm.includes(normSelectedBrand) ||
                      normSelectedBrand.includes(pBrandNorm) ||
                      originalName(p).toLowerCase().includes(normSelectedBrand);
      if (!isMatch) return false;
    }
    if (conditionFilter === 'neuf' && !p.isNew && p.condition !== 'new') return false;
    if (conditionFilter === 'occasion' && !p.isOccasion && p.condition !== 'used') return false;
    if (conditionFilter === 'location' && !p.isRental && p.commercialMode !== 'rental' && p.commercialMode !== 'both') return false;

    return true;
  });
}

// The catalogue the page was generated with, until the live one arrives
const initialProducts = (): Product[] => {
  const data = getInitialData();
  if (!data) return [];
  return data.products.map(row => productService.mapRowToProduct(data.full?.id === row.id ? data.full : row));
};

export function useProducts(route: Route) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState(products.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setCategory] = useState<string | null>(route.category);
  const [selectedShelf, setSelectedShelf] = useState<string | null>(null);
  // A sub-category belongs to its category
  const setSelectedCategory = (category: string | null) => { setCategory(category); setSelectedShelf(null); };
  const [selectedBrand, setSelectedBrand] = useState<string | null>(route.brand);
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>(route.condition);
  const [priceRange, setPriceRange] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Hero Slides State
  const [slides, setSlides] = useState<HeroSlide[]>(() => {
    const data = getInitialData();
    return data ? withDefaultAnnouncements(data.slides) : getStoredSlides();
  });

  // Sync Cloud Slides on Mount & Realtime
  useEffect(() => {
    productService.fetchCloudSlides().then(cloudSlides => {
      if (cloudSlides && cloudSlides.length > 0) {
        const nextSlides = withDefaultAnnouncements(cloudSlides);
        setSlides(nextSlides);
        saveStoredSlides(nextSlides);
      }
    });

    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    const channelId = `slide_rt_${Math.random().toString(36).substring(2, 9)}`;

    let channel: any;
    try {
      channel = client
        .channel(channelId)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'hero_slides' },
          () => {
            productService.fetchCloudSlides().then(fresh => {
              if (fresh && fresh.length > 0) {
                const nextSlides = withDefaultAnnouncements(fresh);
                setSlides(nextSlides);
                saveStoredSlides(nextSlides);
              }
            });
          }
        )
        .subscribe();
    } catch (err) {
      console.warn('Slide realtime error:', err);
    }

    return () => {
      if (channel) client.removeChannel(channel);
    };
  }, []);


  const addSlide = (slideData: Partial<HeroSlide>) => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      type: slideData.type || 'main',
      badge: slideData.badge || 'PROMO EXCLUSIVE',
      title: slideData.title || 'Nouveau Produit en Vedette',
      subtitle: slideData.subtitle || '',
      price: slideData.price || '0 DH',
      oldPrice: slideData.oldPrice || undefined,
      image: slideData.image || '/wp-content/uploads/SONY-FX6-jpg-300x300.webp',
      ctaText: slideData.ctaText || 'Profiter de l\'offre',
      productId: slideData.productId || undefined,
      stockBadge: slideData.stockBadge || 'Stock Marrakech',
      isActive: slideData.isActive !== false,
      sortOrder: slideData.sortOrder || slides.length + 1
    };

    setSlides(prev => {
      const next = [...prev, newSlide];
      saveStoredSlides(next);
      productService.saveCloudSlides(next);
      return next;
    });
  };

    const updateSlide = (id: string, updatedFields: Partial<HeroSlide>) => {
    setSlides(prev => {
      const next = prev.map(s => {
        if (s.id === id) {
          return { ...s, ...updatedFields, updatedAt: new Date().toISOString() };
        }
        return s;
      });
      saveStoredSlides(next);
      productService.saveCloudSlides(next);
      return next;
    });
  };

  const deleteSlide = (id: string) => {
    setSlides(prev => {
      const next = prev.filter(s => s.id !== id);
      saveStoredSlides(next);
      productService.saveCloudSlides(next);
      return next;
    });
  };

  const reorderSlides = (newSlides: HeroSlide[]) => {
    const updated = newSlides.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
    setSlides(updated);
    saveStoredSlides(updated);
    productService.saveCloudSlides(updated);
  };

  const wantsFull = useRef(false);
  const refreshProducts = async (full = false) => {
    if (full) wantsFull.current = true;
    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.getProducts(full);
      // The short list never replaces the complete one, nor the texts already on screen
      if (data.length > 0 && (full || !wantsFull.current)) {
        setProducts(prev => {
          if (full) return data;
          const complete = new Map(prev.filter(p => !p.partial).map(p => [p.id, p]));
          return data.map(p => {
            const known = complete.get(p.id);
            return known ? { ...known, price: p.price, oldPrice: p.oldPrice, inStock: p.inStock, name: p.name, image: p.image } : p;
          });
        });
      }
    } catch (err: any) {
      console.error('useProducts refresh error:', err);
      setError(err?.message || 'Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  // Everything about one product, when its page or its quick view opens
  const completeProduct = async (id: string) => {
    const product = await productService.getProductById(id);
    if (product) setProducts(prev => prev.map(p => (p.id === product.id ? product : p)));
  };

  // Initial Load & Realtime Supabase Subscription
  useEffect(() => {
    refreshProducts();

    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;
    const channelId = `prod_rt_${Math.random().toString(36).substring(2, 9)}`;

    let channel: any;
    try {
      channel = client
        .channel(channelId)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          (payload: any) => {
            if (payload.eventType === 'INSERT' && payload.new) {
              const newProd = productService.mapRowToProduct(payload.new as Database['public']['Tables']['products']['Row']);
              setProducts(prev => {
                const exists = prev.some(p => p.id === newProd.id);
                return exists ? prev.map(p => (p.id === newProd.id ? newProd : p)) : [newProd, ...prev];
              });
            } else if (payload.eventType === 'UPDATE' && payload.new) {
              const updatedProd = productService.mapRowToProduct(payload.new as Database['public']['Tables']['products']['Row']);
              setProducts(prev => prev.map(p => (p.id === updatedProd.id ? updatedProd : p)));
            } else if (payload.eventType === 'DELETE' && payload.old) {
              const deletedId = payload.old.id;
              setProducts(prev => prev.filter(p => p.id !== deletedId));
            }
          }
        )
        .subscribe();
    } catch (err) {
      console.warn('Realtime subscription error:', err);
    }

    return () => {
      if (channel) {
        client.removeChannel(channel);
      }
    };
  }, []);

  // Database-First Mutations: Send directly to Supabase via productService
  const addProduct = async (product: Product): Promise<MutationResult<Product>> => {
    const res = await productService.createProduct(product);
    if (res.success && res.data) {
      setProducts(prev => {
        const exists = prev.some(p => p.id === res.data!.id);
        return exists ? prev.map(p => (p.id === res.data!.id ? res.data! : p)) : [res.data!, ...prev];
      });
    }
    return res;
  };

  const updateProduct = async (product: Product): Promise<MutationResult<Product>> => {
    const res = await productService.updateProduct(product);
    if (res.success && res.data) {
      setProducts(prev => prev.map(p => (p.id === res.data!.id ? res.data! : p)));
    }
    return res;
  };

  const deleteProduct = async (id: string): Promise<MutationResult<string>> => {
    const res = await productService.deleteProduct(id);
    if (res.success) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
    return res;
  };

  const deactivateProduct = async (id: string): Promise<MutationResult<string>> => {
    const res = await productService.deactivateProduct(id);
    if (res.success) {
      setProducts(prev => prev.map(p => (p.id === id ? { ...p, isActive: false } : p)));
    }
    return res;
  };

  // Active products for public storefront
  const activeProducts = useMemo(() => {
    return products.filter(p => p.isActive !== false);
  }, [products]);

  // Derived categories from active catalog
  const availableCategories = useMemo(() => {
    return CATEGORIES.map(cat => ({
      category: cat.slug,
      count: getCategoryCount(cat.slug, activeProducts)
    }));
  }, [activeProducts]);

  // Real makers with at least two products
  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    activeProducts.forEach(p => {
      const b = makerOf(p);
      if (b) counts.set(b, (counts.get(b) || 0) + 1);
    });
    return Array.from(counts.entries()).filter(([, count]) => count > 1).map(([brand, count]) => ({ brand, count }));
  }, [activeProducts]);

  // 1. Intelligent Search Filter & Rank if searchQuery is present
  const searchedProducts = useMemo(() => searchQuery.trim()
    ? intelligentSearchService.searchProducts(searchQuery, activeProducts).map(r => r.product)
    : activeProducts, [activeProducts, searchQuery]);

  const filteredProducts = useMemo(() => {
    // 2. Apply Category, Brand, Condition and Price Filters
    return filterCatalogue(searchedProducts, selectedCategory, selectedBrand, conditionFilter, priceRange, selectedShelf).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      // Sold-out products last. The rest keeps its order (search score when searching)
      return Number(b.inStock) - Number(a.inStock);
    });
  }, [searchedProducts, selectedCategory, selectedBrand, conditionFilter, priceRange, selectedShelf, sortBy]);

  const resetFilters = () => {
    setSelectedCategory(null);
    setSelectedBrand(null);
    setConditionFilter('all');
    setPriceRange(null);
    setSearchQuery('');
    setSortBy('featured');
  };

  return {
    products,
    activeProducts,
    searchedProducts,
    filteredProducts,
    priceRange,
    setPriceRange,
    isLoading,
    error,
    slides,
    addSlide,
    updateSlide,
    deleteSlide,
    reorderSlides,
    selectedCategory,
    setSelectedCategory,
    selectedShelf,
    setSelectedShelf,
    selectedBrand,
    setSelectedBrand,
    conditionFilter,
    setConditionFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    availableCategories,
    availableBrands,
    addProduct,
    updateProduct,
    deleteProduct,
    deactivateProduct,
    refreshProducts,
    completeProduct,
    resetFilters
  };
}

