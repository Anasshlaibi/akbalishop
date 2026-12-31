import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { Product } from '../../types';
import { ProductEditorModal } from './ProductEditorModal';
import { CategoryEditorModal } from './CategoryEditorModal';
import { SlideEditorModal } from './SlideEditorModal';
import { HeroSlide } from '../../types';
import { Category } from '../../data/categories';
import { authService, AdminState, LoginResult } from '../../services/authService';
import { intelligentSearchService, SearchAnalyticsItem } from '../../services/intelligentSearchService';
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Lock, 
  ArrowLeft,
  DollarSign,
  Tag,
  CheckCircle,
  XCircle,
  AlertCircle,
  LogOut,
  Key,
  BarChart2,
  Sparkles,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

const LOGIN_ERRORS: Record<Exclude<LoginResult, 'ok'>, string> = {
  invalid: 'E-mail ou mot de passe incorrect.',
  not_admin: "Ce compte n'a pas accès à l'administration.",
  unavailable: 'Connexion impossible pour le moment. Réessayez.'
};

export const AdminPanel: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, categories, addCategory, updateCategory, slides, addSlide, updateSlide, deleteSlide, reorderSlides, isAdminOpen, setIsAdminOpen } = useShop();

  // All React Hooks MUST be called unconditionally at the top level
  const [admin, setAdmin] = useState<AdminState>(() => authService.getCurrentAdmin());

  useEffect(() => {
    setAdmin(authService.getCurrentAdmin());
    return authService.subscribe(setAdmin);
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const [adminTab, setAdminTab] = useState<'products' | 'categories' | 'search' | 'slides'>('products');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCategoryEditorOpen, setIsCategoryEditorOpen] = useState(false);
  const [isCreateCategoryMode, setIsCreateCategoryMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [slidesTabFilter, setSlidesTabFilter] = useState<'all' | 'main' | 'secondary' | 'announcement'>('all');
  const [isSlideEditorOpen, setIsSlideEditorOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);

  // Search Analytics Data State
  const [analyticsData, setAnalyticsData] = useState<{ topSearches: SearchAnalyticsItem[]; zeroResults: SearchAnalyticsItem[] }>({
    topSearches: [],
    zeroResults: []
  });

  useEffect(() => {
    if (adminTab === 'search') {
      const data = intelligentSearchService.getSearchAnalytics();
      setAnalyticsData(data);
    }
  }, [adminTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setAuthError(null);
    let result: LoginResult;
    try {
      result = await authService.login(email, password);
    } catch (err) {
      console.error('Admin login error:', err);
      result = 'unavailable';
    }
    setIsLoggingIn(false);
    if (result === 'ok') {
      setPassword('');
    } else {
      setAuthError(LOGIN_ERRORS[result]);
    }
  };

  const handleLogout = () => {
    setPassword('');
    authService.logout().catch(err => console.error('Admin logout error:', err));
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setIsEditorOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    if (product.partial) return window.alert('La fiche complète se charge encore. Réessayez dans quelques secondes.');
    setEditingProduct(product);
    setIsEditorOpen(true);
  };

  const handleSaveProduct = async (productData: Product) => {
    if (editingProduct) {
      return await updateProduct(productData);
    } else {
      return await addProduct(productData);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      await deleteProduct(id);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Early exit only AFTER calling all hooks
  if (!isAdminOpen) return null;

  if (!admin) {
    return (
      <div className="fixed inset-0 z-[60] bg-black backdrop-blur-md flex items-center justify-center p-4 font-sans">
        <button
          onClick={() => setIsAdminOpen(false)}
          className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/10 rounded-xl border border-white/15 transition-colors"
          title="Fermer"
        >
          <XCircle className="w-6 h-6" />
        </button>
        <div className="bg-white/10 border border-white/15 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center relative overflow-hidden">
          <div className="w-16 h-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-brand border border-brand/20">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2 tracking-tight">AKABLISHOP CMS</h2>
          <p className="text-white/70 text-xs mb-6">Accès sécurisé à la gestion du catalogue & des catégories</p>
          
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-white/85 mb-1.5">E-mail</label>
              <input
                id="admin-email"
                type="email"
                required
                autoFocus
                autoComplete="username"
                placeholder="Votre e-mail administrateur"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setAuthError(null); }}
                className="w-full px-4 py-3 rounded-xl bg-coal border border-white/15 text-sm text-white placeholder-white/50 focus:outline-none focus:border-brand transition-colors"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-white/85 mb-1.5">Mot de Passe Administrateur</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Entrez votre mot de passe..."
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setAuthError(null); }}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-coal border text-sm text-white placeholder-white/50 focus:outline-none transition-colors ${
                    authError ? 'border-rose-500 focus:border-rose-500 bg-rose-950/20' : 'border-white/15 focus:border-brand'
                  }`}
                />
                <Key className="w-5 h-5 text-white/60 absolute left-3 top-3.5" />
              </div>
              {authError && (
                <p className="text-rose-400 text-xs mt-1.5 flex items-center">
                  <AlertCircle className="w-3.5 h-3.5 inline mr-1" /> {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || admin === undefined}
              className="w-full py-3.5 rounded-xl bg-brand hover:bg-white disabled:opacity-60 text-black font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-brand/20 mt-2"
            >
              {isLoggingIn || admin === undefined ? 'Vérification...' : 'Se Connecter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black text-white overflow-y-auto font-sans">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-coal backdrop-blur-md border-b border-white/15 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/20 text-2xs font-black uppercase tracking-wider">
                PostgreSQL & Supabase Sync
              </span>
            </div>
            <h1 className="text-xl font-black text-white tracking-tight mt-1">Panneau d'Administration AKABLISHOP</h1>
            <p className="text-xs text-white/70 mt-0.5">Gérez vos équipements, recherche intelligente & suggestions</p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-coal border border-white/15 p-1 rounded-2xl text-xs font-bold">
              <button
                onClick={() => setAdminTab('products')}
                className={`px-4 py-2 rounded-xl transition-all ${
                  adminTab === 'products' ? 'bg-brand text-black shadow-md' : 'text-white/70 hover:text-white'
                }`}
              >
                📦 Équipements ({products.length})
              </button>
              <button
                id="btn-tab-categories"
                onClick={() => setAdminTab('categories')}
                className={`px-4 py-2 rounded-xl transition-all ${
                  adminTab === 'categories' ? 'bg-brand text-black shadow-md' : 'text-white/70 hover:text-white'
                }`}
              >
                🏷️ Catégories ({categories ? categories.length : 8})
              </button>
              <button
                onClick={() => setAdminTab('slides')}
                className={'px-4 py-2 rounded-xl transition-all ' + (
                  adminTab === 'slides' ? 'bg-brand text-black shadow-md' : 'text-white/70 hover:text-white'
                )}
              >
                🖼️ Slides & Offres ({slides ? slides.length : 6})
              </button>
              <button
                onClick={() => setAdminTab('search')}
                className={`px-4 py-2 rounded-xl transition-all ${
                  adminTab === 'search' ? 'bg-brand text-black shadow-md' : 'text-white/70 hover:text-white'
                }`}
              >
                🔍 Recherche & Analytics
              </button>
            </div>

            <button
              onClick={() => setIsAdminOpen(false)}
              className="px-4 py-2 bg-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-white/85 flex items-center space-x-2 border border-white/15 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voir le Site</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 bg-rose-950/30 hover:bg-rose-900/50 text-rose-400 rounded-xl border border-rose-800/40 transition-colors"
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        {/* SEARCH ANALYTICS TAB */}
        {adminTab === 'search' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-coal border border-white/15 space-y-1">
                <div className="flex items-center justify-between text-xs text-white/70 font-bold uppercase tracking-wider">
                  <span>Recherches Enregistrées</span>
                  <BarChart2 className="w-4 h-4 text-brand" />
                </div>
                <div className="text-3xl font-black text-white">{analyticsData.topSearches.reduce((acc, i) => acc + i.count, 0)}</div>
                <p className="text-2xs text-white/60">Total des requêtes clients saisies</p>
              </div>

              <div className="p-5 rounded-2xl bg-coal border border-white/15 space-y-1">
                <div className="flex items-center justify-between text-xs text-white/70 font-bold uppercase tracking-wider">
                  <span>Recherches Sans Résultat</span>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-3xl font-black text-rose-400">{analyticsData.zeroResults.length}</div>
                <p className="text-2xs text-white/60">Mots-clés sans produit correspondant</p>
              </div>

              <div className="p-5 rounded-2xl bg-coal border border-white/15 space-y-1">
                <div className="flex items-center justify-between text-xs text-white/70 font-bold uppercase tracking-wider">
                  <span>Moteur Intelligent</span>
                  <Sparkles className="w-4 h-4 text-brand" />
                </div>
                <div className="text-xl font-black text-brand">Actif (Fuzzy + Specs)</div>
                <p className="text-2xs text-white/60">Normalisation 70-200, f/2.8 & Montures</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Searched Terms */}
              <div className="p-6 rounded-2xl bg-coal border border-white/15 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-brand" />
                  <span>Top Mots-Clés Recherchés</span>
                </h3>
                <div className="space-y-2">
                  {analyticsData.topSearches.length > 0 ? (
                    analyticsData.topSearches.map((item, i) => (
                      <div key={i} className="p-3 rounded-xl bg-black border border-white/15 flex items-center justify-between text-xs">
                        <div className="font-bold text-brand font-mono">"{item.query}"</div>
                        <div className="flex items-center space-x-3 text-white/70">
                          <span className="px-2 py-0.5 rounded bg-white/10 font-extrabold text-white">{item.count} recherche(s)</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-white/60 py-4 text-center">Aucune donnée de recherche encore enregistrée.</p>
                  )}
                </div>
              </div>

              {/* Zero Result Queries */}
              <div className="p-6 rounded-2xl bg-coal border border-white/15 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2 text-rose-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>Recherches à 0 Résultat (À ajouter)</span>
                </h3>
                <div className="space-y-2">
                  {analyticsData.zeroResults.length > 0 ? (
                    analyticsData.zeroResults.map((item, i) => (
                      <div key={i} className="p-3 rounded-xl bg-black border border-white/15 flex items-center justify-between text-xs">
                        <div className="font-bold text-rose-400 font-mono">"{item.query}"</div>
                        <span className="text-2xs text-white/60">Ajoutez un synonyme ou produit</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-white/60 py-4 text-center">Toutes les recherches ont retourné des produits !</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        
        {/* SLIDES & HERO BANNERS MANAGEMENT TAB */}
        {adminTab === 'slides' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSlidesTabFilter('all')}
                  className={'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' + (
                    slidesTabFilter === 'all' ? 'bg-brand text-black' : 'bg-coal border border-white/15 text-white/70 hover:text-white'
                  )}
                >
                  Tous ({(slides || []).length})
                </button>
                <button
                  onClick={() => setSlidesTabFilter('main')}
                  className={'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' + (
                    slidesTabFilter === 'main' ? 'bg-brand text-black' : 'bg-coal border border-white/15 text-white/70 hover:text-white'
                  )}
                >
                  Carrousel Principal ({(slides || []).filter(s => s.type === 'main').length})
                </button>
                <button
                  onClick={() => setSlidesTabFilter('secondary')}
                  className={'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' + (
                    slidesTabFilter === 'secondary' ? 'bg-brand text-black' : 'bg-coal border border-white/15 text-white/70 hover:text-white'
                  )}
                >
                  Bannières Droite ({(slides || []).filter(s => s.type === 'secondary').length})
                </button>
                <button
                  onClick={() => setSlidesTabFilter('announcement')}
                  className={'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' + (
                    slidesTabFilter === 'announcement' ? 'bg-brand text-black' : 'bg-coal border border-white/15 text-white/70 hover:text-white'
                  )}
                >
                  Annonces Haut de Page ({(slides || []).filter(s => s.type === 'announcement').length})
                </button>
              </div>

              <button
                onClick={() => { setEditingSlide(null); setIsSlideEditorOpen(true); }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand hover:bg-white text-black font-extrabold text-xs uppercase tracking-wider shadow-md transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau Slide / Bannière</span>
              </button>
            </div>

            {/* Slides Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(slides || [])
                .filter(s => slidesTabFilter === 'all' || s.type === slidesTabFilter)
                .map((slide, idx) => {
                  const linkedProd = slide.productId ? products.find(p => p.id === slide.productId) : null;
                  return (
                    <div key={slide.id} className="p-5 rounded-2xl bg-coal border border-white/15 space-y-4 flex flex-col justify-between hover:border-white/15 transition-all shadow-lg">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start space-x-3.5">
                          <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-16 h-16 rounded-xl object-contain bg-black p-1.5 border border-white/15 flex-shrink-0"
                          />
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className={'px-2 py-0.5 rounded text-2xs font-black uppercase ' + (
                                slide.type === 'main'
                                  ? 'bg-brand/10 border border-brand/20 text-brand'
                                  : slide.type === 'announcement'
                                    ? 'bg-white/10 border border-white/20 text-white'
                                    : 'bg-white/10 border border-white/20 text-white'
                              )}>
                                {slide.type === 'main' ? 'Carrousel Principal' : slide.type === 'announcement' ? 'Annonce Haut de Page' : 'Bannière Droite'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-white/10 text-white/85 text-2xs font-bold">
                                {slide.badge}
                              </span>
                            </div>

                            <h4 className="font-bold text-white text-sm line-clamp-1">{slide.title}</h4>
                            
                            {slide.subtitle && (
                              <p className="text-xs text-white/70 line-clamp-1">{slide.subtitle}</p>
                            )}

                            <div className="flex items-center space-x-2 text-xs pt-0.5">
                              <span className="font-extrabold text-brand">{slide.price}</span>
                              {slide.oldPrice && (
                                <span className="text-white/60 line-through text-2xs">{slide.oldPrice}</span>
                              )}
                              {linkedProd && (
                                <span className="px-2 py-0.5 rounded bg-brand/15 text-brand text-2xs font-bold border border-brand/50">
                                  📦 Lié: {linkedProd.name.slice(0, 20)}...
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <span className={'px-2 py-0.5 rounded text-2xs font-bold ' + (
                            slide.isActive !== false ? 'bg-brand/15 text-brand' : 'bg-white/10 text-white/60'
                          )}>
                            {slide.isActive !== false ? '● Actif' : '○ Masqué'}
                          </span>
                          <span className="text-white/60 text-2xs">Pos: #{idx + 1}</span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => { setEditingSlide(slide); setIsSlideEditorOpen(true); }}
                            className="p-1.5 bg-white/10 hover:bg-brand hover:text-black text-white/85 rounded-lg transition-colors flex items-center space-x-1 px-2.5 font-bold text-2xs"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Éditer</span>
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm('Supprimer ce slide ?')) deleteSlide(slide.id);
                            }}
                            className="p-1.5 bg-white/10 hover:bg-rose-500 hover:text-white text-white/70 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT TAB */}
        {adminTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <Search className="w-4 h-4 text-white/60 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Filtrer par nom ou marque..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-coal border border-white/15 text-xs text-white placeholder-white/50 focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <button
                onClick={handleCreateProduct}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand hover:bg-white text-black font-extrabold text-xs uppercase tracking-wider shadow-md transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau Produit</span>
              </button>
            </div>

            <div className="rounded-2xl bg-coal border border-white/15 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-white/85">
                  <thead className="bg-black text-white/70 font-bold uppercase tracking-wider text-2xs border-b border-white/15">
                    <tr>
                      <th className="px-4 py-3">Produit</th>
                      <th className="px-4 py-3">Marque / Catégorie</th>
                      <th className="px-4 py-3 text-right">Prix (DH)</th>
                      <th className="px-4 py-3 text-center">Stock</th>
                      <th className="px-4 py-3 text-center">Statut</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/15">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-white/10 transition-colors">
                        <td className="px-4 py-3 flex items-center space-x-3">
                          <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-contain bg-black p-1 border border-white/15 flex-shrink-0" />
                          <span className="font-bold text-white truncate max-w-xs">{product.name}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-brand uppercase text-2xs">{product.brand}</div>
                          <div className="text-white/70 capitalize">{product.category}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-white">
                          {product.price.toLocaleString('fr-FR')} DH
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-2xs font-extrabold ${
                            product.inStock ? 'bg-brand/15 text-brand border border-brand' : 'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}>
                            {product.inStock ? 'En Stock' : 'Rupture'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {product.isActive !== false ? (
                            <span className="text-brand font-bold text-2xs">Actif</span>
                          ) : (
                            <span className="text-white/60 font-bold text-2xs">Inactif</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleEditProduct(product)}
                              className="p-1.5 bg-white/10 hover:bg-brand hover:text-black text-white/85 rounded-lg transition-colors"
                              title="Éditer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1.5 bg-white/10 hover:bg-rose-500 hover:text-white text-white/70 rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        
        <SlideEditorModal
          isOpen={isSlideEditorOpen}
          slide={editingSlide}
          onClose={() => setIsSlideEditorOpen(false)}
          onSave={(slideData) => {
            if (editingSlide) {
              updateSlide(editingSlide.id, slideData);
            } else {
              addSlide(slideData);
            }
          }}
        />

        <CategoryEditorModal
          isOpen={isCategoryEditorOpen}
          category={editingCategory}
          isCreateMode={isCreateCategoryMode}
          onClose={() => setIsCategoryEditorOpen(false)}
          onSave={(catData) => {
            if (isCreateCategoryMode) {
              addCategory(catData);
            } else if (editingCategory) {
              updateCategory(editingCategory.id, catData);
            }
          }}
        />

        <ProductEditorModal
          isOpen={isEditorOpen}
          product={editingProduct}
          onClose={() => setIsEditorOpen(false)}
          onSave={handleSaveProduct}
        />
      </div>
    </div>
  );
};
