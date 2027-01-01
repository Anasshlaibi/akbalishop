import React, { createContext, useContext, useState, useMemo } from 'react';
import { dictionary, isEnglish } from '../i18n';
import { Product, ConditionFilter, SortOption, Order, OrderStatus, HeroSlide } from '../types';
import { Category } from '../data/categories';
import { useCategories } from '../hooks/useCategories';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { MutationResult } from '../services/productService';
import { Route, cleanSearch, findProduct, parseRoute, routePath } from '../seo/routes';
import { guides, loadGuides } from '../guides/store';
import { shelfInAddress, shelfQuery } from '../data/shelves';

export type { ConditionFilter, SortOption, Product, Order, HeroSlide };
export type ActiveTab = 'home' | 'shop' | 'product' | 'contact' | 'about' | 'rental' | 'guide';

interface ShopContextType {
  categories: Category[];
  addCategory: (categoryData: Partial<Category>) => void;
  updateCategory: (id: string, updated: Partial<Category>) => void;
  products: Product[];
  searchedProducts: Product[];
  filteredProducts: Product[];
  priceRange: string | null;
  setPriceRange: (range: string | null) => void;
  hasBrandPage: (brand: string) => boolean;
  isLoading: boolean;
  currentRoute: Route;

  // Hero Slides & Banners Management
  slides: HeroSlide[];
  addSlide: (slide: Partial<HeroSlide>) => void;
  updateSlide: (id: string, updated: Partial<HeroSlide>) => void;
  deleteSlide: (id: string) => void;
  reorderSlides: (slides: HeroSlide[]) => void;

  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  openGuide: (slug: string | null) => void; // null: the list of guides
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  selectedShelf: string | null;
  setSelectedShelf: (shelf: string | null) => void;
  selectedBrand: string | null;
  availableBrands: { brand: string; count: number }[];
  setSelectedBrand: (brand: string | null) => void;
  conditionFilter: ConditionFilter;
  setConditionFilter: (cond: ConditionFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  
  // Single Source of Truth for Selected & QuickView Products
  selectedProduct: Product | null;
  setSelectedProduct: (prod: Product | string | null) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (prod: Product | string | null) => void;

  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  isMobileFilterOpen: boolean;
  setIsMobileFilterOpen: (open: boolean) => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;

  // Product CRUD (return Supabase MutationResult so callers can display errors)
  addProduct: (product: Product) => Promise<MutationResult<Product>>;
  updateProduct: (product: Product) => Promise<MutationResult<Product>>;
  deleteProduct: (id: string) => Promise<MutationResult<string>>;

  // Order Management
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => Promise<string>;
  updateOrderStatus: (id: string, status: OrderStatus) => void;

  resetFilters: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const readRoute = () => parseRoute(window.location.pathname, window.location.search);

export const ShopProvider: React.FC<{ children: React.ReactNode; route?: Route }> = ({ children, route }) => {
  const [firstRoute] = useState<Route>(() => route || readRoute());
  const { categories, addCategory, updateCategory } = useCategories();
  const productState = useProducts(firstRoute);
  const orderState = useOrders(productState.products);

  const [activeTab, setActiveTab] = useState<ActiveTab>(firstRoute.tab);
  const [guide, setGuide] = useState<string | null>(firstRoute.guide);
  const openGuide = (slug: string | null) => {
    loadGuides().then(() => { setGuide(slug); setActiveTab('guide'); }, error => console.error('Guides not loaded:', error));
  };
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Store target IDs to ensure selected & quickView products always resolve dynamically from productState.products
  const [selectedProductId, setSelectedProductId] = useState<string | null>(firstRoute.product);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Derived selected product from synchronized products state
  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return findProduct(selectedProductId, productState.products);
  }, [selectedProductId, productState.products]);

  // Only the brands of the database have their own address. Other makers are a filter of the shop.
  const hasBrandPage = (brand: string) => {
    const name = brand.toLowerCase();
    return productState.products.length === 0 || productState.products.some(p => p.brand.toLowerCase() === name);
  };

  // The banners are typed in French in the Admin Panel
  const slides = useMemo(() => (isEnglish() ? productState.slides.map(dictionary().slide) : productState.slides), [productState.slides]);

  const currentRoute: Route = {
    tab: activeTab,
    category: productState.selectedCategory,
    brand: productState.selectedBrand && hasBrandPage(productState.selectedBrand) ? productState.selectedBrand : null,
    condition: productState.conditionFilter,
    product: selectedProductId,
    guide: activeTab === 'guide' ? guide : null
  };

  // Back and forward buttons: show the page of that address
  const fromHistory = React.useRef(false);
  React.useEffect(() => {
    if (window.__NO_ROUTES__) return;
    const onPopState = async () => {
      const next = readRoute();
      if (next.tab === 'guide' && !guides()) await loadGuides();
      fromHistory.current = true;
      setActiveTab(next.tab);
      setSelectedProductId(next.product);
      setGuide(next.guide);
      productState.setSelectedCategory(next.category);
      productState.setSelectedShelf(shelfInAddress(next.category));
      productState.setSelectedBrand(next.brand);
      productState.setConditionFilter(next.condition);
      if (next.tab !== 'shop') productState.setSearchQuery('');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Each page has its own address in the browser
  const path = routePath(currentRoute, selectedProduct);
  const shelf = path && activeTab === 'shop' ? shelfQuery(productState.selectedShelf) : '';
  const shownPage = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!path) return;
    const page = activeTab === 'product' || activeTab === 'guide' ? path : activeTab;
    const first = shownPage.current === null;
    const samePage = shownPage.current === page;
    shownPage.current = page;
    const back = fromHistory.current;
    fromHistory.current = false;
    // A new page starts at the top. Filters inside the shop keep the reader's place.
    if (!first && !samePage && !back) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (window.__NO_ROUTES__) return;
    const { pathname, search, hash } = window.location;
    if (path === '/' && pathname.toLowerCase().startsWith('/admin')) return;
    // The page starts as it was generated, then opens the sub-category of its address
    const asked = first && activeTab === 'shop' ? shelfInAddress(firstRoute.category) : null;
    if (asked) { productState.setSelectedShelf(asked); return; }
    const rest = cleanSearch(search);
    const url = path + (shelf ? shelf + rest.replace('?', '&') : rest) + hash;
    if (url === pathname + search + hash) return;
    if (first || back || (path === pathname && shelf === shelfQuery(new URLSearchParams(search).get('rayon')))) window.history.replaceState({}, '', url);
    else window.history.pushState({}, '', path + shelf);
  }, [path, shelf, activeTab]);

  const setSelectedProduct = (prod: Product | string | null) => {
    if (!prod) {
      setSelectedProductId(null);
    } else if (typeof prod === 'string') {
      setSelectedProductId(prod);
    } else {
      setSelectedProductId(prod.id);
    }
  };

  // Derived quickView product from synchronized products state
  const quickViewProduct = useMemo(() => {
    if (!quickViewProductId) return null;
    return findProduct(quickViewProductId, productState.products);
  }, [quickViewProductId, productState.products]);

  const setQuickViewProduct = (prod: Product | string | null) => {
    if (!prod) {
      setQuickViewProductId(null);
    } else if (typeof prod === 'string') {
      setQuickViewProductId(prod);
    } else {
      setQuickViewProductId(prod.id);
    }
  };

  // The lists come without the long texts: get them for the product on screen, the search and the admin
  const loaded = !productState.isLoading;
  React.useEffect(() => {
    if (loaded && activeTab === 'product' && selectedProduct) productState.completeProduct(selectedProduct.id);
  }, [loaded, activeTab, selectedProduct?.id]);
  React.useEffect(() => {
    if (quickViewProduct?.partial) productState.completeProduct(quickViewProduct.id);
  }, [quickViewProduct?.id]);
  const needsAll = isAdminOpen || isSearchModalOpen || Boolean(productState.searchQuery.trim());
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (!needsAll || asked.current) return;
    asked.current = true;
    productState.refreshProducts(true);
  }, [needsAll]);

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<string> =>
    orderState.createOrder({
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      city: orderData.city,
      address: orderData.address,
      paymentMethod: orderData.paymentMethod,
      items: orderData.items.map(i => ({ id: i.id, quantity: i.quantity }))
    }).then(order => order.id);

  return (
    <ShopContext.Provider value={{
      categories,
      addCategory,
      updateCategory,
      products: productState.products,
      searchedProducts: productState.searchedProducts,
      filteredProducts: productState.filteredProducts,
      priceRange: productState.priceRange,
      setPriceRange: productState.setPriceRange,
      hasBrandPage,
      isLoading: productState.isLoading,
      currentRoute,
      slides,
      addSlide: productState.addSlide,
      updateSlide: productState.updateSlide,
      deleteSlide: productState.deleteSlide,
      reorderSlides: productState.reorderSlides,
      activeTab,
      setActiveTab,
      openGuide,
      selectedCategory: productState.selectedCategory,
      setSelectedCategory: productState.setSelectedCategory,
      selectedShelf: productState.selectedShelf,
      setSelectedShelf: productState.setSelectedShelf,
      selectedBrand: productState.selectedBrand,
      availableBrands: productState.availableBrands,
      setSelectedBrand: productState.setSelectedBrand,
      conditionFilter: productState.conditionFilter,
      setConditionFilter: productState.setConditionFilter,
      searchQuery: productState.searchQuery,
      setSearchQuery: productState.setSearchQuery,
      sortBy: productState.sortBy,
      setSortBy: productState.setSortBy,
      viewMode,
      setViewMode,
      selectedProduct,
      setSelectedProduct,
      quickViewProduct,
      setQuickViewProduct,
      isCheckoutOpen,
      setIsCheckoutOpen,
      isSearchModalOpen,
      setIsSearchModalOpen,
      isMobileFilterOpen,
      setIsMobileFilterOpen,
      isAdminOpen,
      setIsAdminOpen,
      addProduct: productState.addProduct,
      updateProduct: productState.updateProduct,
      deleteProduct: productState.deleteProduct,
      orders: orderState.orders,
      addOrder,
      updateOrderStatus: orderState.updateOrderStatus,
      resetFilters: productState.resetFilters
    }}>
      {children}
    </ShopContext.Provider>
  );
};


export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
};
