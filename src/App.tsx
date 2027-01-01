import React, { Suspense, lazy, useState } from 'react';
import { isEnglish, t } from './i18n';
import { ShopProvider, useShop } from './context/ShopContext';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header/Header';
import { MobileNavDrawer } from './components/Header/MobileNavDrawer';
import { IS_PREVIEW } from './lib/supabase';
import { HeroCarousel } from './components/HeroCarousel';
import { AnnouncementShowcase } from './components/AnnouncementShowcase';
import { CategoryCarousel } from './components/CategoryCarousel';
import { PromoBanners } from './components/PromoBanners';
import { FeaturedProducts } from './components/FeaturedProducts';
import { BrandSection } from './components/BrandSection';
import { RentalSection } from './components/RentalSection';
import { TrustBadges } from './components/TrustBadges';
import { BrandStory } from './components/BrandStory';
import { FilterSidebar } from './components/Shop/FilterSidebar';
import { ProductGrid } from './components/Shop/ProductGrid';
import { MobileFilters } from './components/Shop/MobileFilters';
import { ProductDetail } from './components/ProductDetail/ProductDetail';
import { CartDrawer } from './components/Cart/CartDrawer';
import { WishlistDrawer } from './components/Cart/WishlistDrawer';
import { CheckoutModal } from './components/Cart/CheckoutModal';
import { SearchModal } from './components/Search/SearchModal';
import { QuickViewModal } from './components/QuickView/QuickViewModal';
import { ContactSection } from './components/Pages/ContactSection';
import { Footer } from './components/Footer/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { WhatsAppButton } from './components/WhatsAppButton';

import { MetaManager } from './components/SEO/MetaManager';
import { SearchX } from 'lucide-react';
import { Link } from './components/Link';
import { Route } from './seo/routes';
import { guides } from './guides/store';

// Only the shop's owner needs it, so visitors never download it
const AdminPanel = lazy(() => import('./components/Admin/AdminPanel').then(m => ({ default: m.AdminPanel })));

const AppContent: React.FC = () => {
  const { activeTab, selectedProduct, isAdminOpen, setIsAdminOpen, isLoading, setActiveTab, openGuide } = useShop();

  React.useEffect(() => {
    const checkAdminAccess = () => {
      const fullUrl = (window.location.pathname + window.location.search + window.location.hash).toLowerCase();
      if (fullUrl.includes('admin')) {
        // The Admin Panel edits the French shop
        if (isEnglish()) window.location.replace('/admin');
        else setIsAdminOpen(true);
      }
    };
    checkAdminAccess();
    window.addEventListener('hashchange', checkAdminAccess);
    window.addEventListener('popstate', checkAdminAccess);
    return () => {
      window.removeEventListener('hashchange', checkAdminAccess);
      window.removeEventListener('popstate', checkAdminAccess);
    };
  }, [setIsAdminOpen]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const GuidePage = activeTab === 'guide' ? guides()?.GuidePage : undefined; // loaded before this tab opens

  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans selection:bg-brand selection:text-black pb-14 sm:pb-0">
      
      {IS_PREVIEW && (
        <p className="bg-brand px-4 py-2 text-center text-xs font-bold text-black">
          {t('APERÇU : rien ici ne modifie la vraie boutique')}
          {' · '}<button type="button" onClick={() => openGuide(null)} className="underline underline-offset-2">{t('Guides d’achat')}</button>
        </p>
      )}

      {/* Dynamic SEO Meta Manager */}
      <MetaManager />

      {/* Header Bar */}
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <MobileNavDrawer isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* Main Dynamic View Controller */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <h1 className="sr-only">{t('Vente et location de matériel photo et vidéo à Marrakech')}</h1>
            {/* Kamerty E-Commerce 10-Step Layout */}
            <AnnouncementShowcase />
            <CategoryCarousel />
            <PromoBanners />
            <TrustBadges />
            <FeaturedProducts />
            <HeroCarousel />
            <RentalSection />
            <BrandSection />
            <BrandStory />
          </>
        )}

        {activeTab === 'shop' && (
          <div className="enter-fade py-6 sm:py-8 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="hidden lg:block">
                  <FilterSidebar />
                </div>
                <ProductGrid />
              </div>
            </div>
            <MobileFilters />
          </div>
        )}

        {activeTab === 'product' && selectedProduct && (
          <ProductDetail product={selectedProduct} />
        )}
        {activeTab === 'product' && !selectedProduct && !isLoading && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-mist p-10 sm:p-16 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-brand text-black flex items-center justify-center mx-auto">
                <SearchX className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold font-display text-black">{t('Produit introuvable')}</h1>
              <Link to="/boutique" onClick={() => setActiveTab('shop')} className="px-6 py-3 rounded-xl btn-k font-bold text-sm inline-block">
                {t('Voir toute la boutique')}
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <ContactSection />
        )}

        {GuidePage && <GuidePage />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Interactive Drawers & Overlays */}
      <CartDrawer />
      <WishlistDrawer />
      <CheckoutModal />
      <SearchModal />
      <QuickViewModal />
      {isAdminOpen && <Suspense fallback={null}><AdminPanel /></Suspense>}
      {!isAdminOpen && <WhatsAppButton />}
      {/* On phones, a product page shows its own buy bar in this place */}
      {!(activeTab === 'product' && selectedProduct) && <MobileBottomBar onOpenMenu={() => setIsMobileMenuOpen(true)} />}

    </div>
  );
};

export function App({ route }: { route?: Route }) {
  return (
    <ShopProvider route={route}>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </ShopProvider>
  );
}

export default App;
