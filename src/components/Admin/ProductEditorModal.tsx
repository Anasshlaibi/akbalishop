import { generateSeoTitle, generateSeoDescription, generateSeoH1, generateSeoKeywords, generateSeoAltText, generateCanonicalUrl, generateOpenGraph } from '../../utils/seoGenerator';
import { calculateProductSeoScore } from '../../utils/seoScoreCalculator';
import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../../types';
import { productService, MutationResult } from '../../services/productService';
import { uploadProductImage } from '../../services/storageService';
import { CategoryEditorModal } from './CategoryEditorModal';
import { useShop } from '../../context/ShopContext';
import { 
  X, 
  Save, 
  Settings, 
  AlertCircle, 
  Upload, 
  Image as ImageIcon, 
  CheckCircle, 
  RefreshCw, 
  Link as LinkIcon, 
  Zap, 
  ChevronDown, 
  Plus, 
  Star, 
  Trash2 
} from 'lucide-react';

const DEFAULT_BRANDS = [
  '7Artisans',
  'AKABLISHOP',
  'Canon',
  'DJI',
  'Fujifilm',
  'Godox',
  'GoPro',
  'Hollyland',
  'Insta360',
  'K&F Concept',
  'Lexar',
  'Nikon',
  'Røde',
  'Sony',
  'Ulanzi'
];

const DEFAULT_CATEGORIES = [
  'accessoires',
  'appareils-photo',
  'audio',
  'cameras',
  'eclairage',
  'lenses',
  'location',
  'objectifs',
  'occasions',
  'stabilisateurs',
  'Son'
];

interface ProductEditorModalProps {
  product?: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (productData: Product) => Promise<MutationResult<Product> | void>;
}

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  product,
  isOpen,
  onClose,
  onSave
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dynamic Brands & Categories state with instant default options
  const [brandsOptions, setBrandsOptions] = useState<string[]>(DEFAULT_BRANDS);
  const [categoriesOptions, setCategoriesOptions] = useState<string[]>(DEFAULT_CATEGORIES);
  const [isCustomBrand, setIsCustomBrand] = useState<boolean>(false);
  const [isCustomCategory, setIsCustomCategory] = useState<boolean>(false);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState<boolean>(false);
  const { categories, addCategory } = useShop();

  // Image Upload state & Gallery manager
  const [isUploading, setIsUploading] = useState(false);
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('file');
  const [urlInput, setUrlInput] = useState('');
  const [uploadStats, setUploadStats] = useState<{
    originalKb: number;
    compressedKb: number;
    seoFilename: string;
  } | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    brand: 'Sony',
    category: 'cameras',
    price: 10000,
    oldPrice: undefined,
    inStock: true,
    condition: 'new',
    commercialMode: 'sale',
    isNew: true,
    isOccasion: false,
    isRental: false,
    rentalPricePerDay: undefined,
    image: '/public/placeholder-gear.jpg',
    gallery: [],
    shortDescription: '',
    description: ''
  });

  // Synchronize form state whenever target product or modal visibility changes
  useEffect(() => {
    setErrorMessage(null);
    setUploadNotice(null);
    setUploadStats(null);
    setIsCustomBrand(false);
    setIsCustomCategory(false);
    setUrlInput('');

    if (isOpen) {
      const currentBrand = product?.brand || 'Sony';
      const currentCategory = product?.category || 'cameras';

      let defaultGallery: string[] = [];
      if (product?.gallery && Array.isArray(product.gallery) && product.gallery.length > 0) {
        defaultGallery = [...product.gallery];
        if (product.image && !defaultGallery.includes(product.image)) {
          defaultGallery.unshift(product.image);
        }
      } else if (product?.image) {
        defaultGallery = [product.image];
      }

      if (product) {
        setFormData({
          ...product,
          image: product.image || defaultGallery[0] || '/public/placeholder-gear.jpg',
          gallery: defaultGallery
        });
      } else {
        setFormData({
          name: '',
          brand: 'Sony',
          category: 'cameras',
          price: 10000,
          oldPrice: undefined,
          inStock: true,
          condition: 'new',
          commercialMode: 'sale',
          isNew: true,
          isOccasion: false,
          isRental: false,
          rentalPricePerDay: undefined,
          image: '/public/placeholder-gear.jpg',
          gallery: [],
          shortDescription: '',
          description: ''
        });
      }

      // Immediately initialize options including current product values
      setBrandsOptions(prev => {
        const set = new Set([...DEFAULT_BRANDS, ...prev]);
        if (currentBrand) set.add(currentBrand);
        return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
      });

      setCategoriesOptions(prev => {
        const set = new Set([...DEFAULT_CATEGORIES, ...prev]);
        if (currentCategory) set.add(currentCategory);
        return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
      });

      // Fetch dynamic unique brands and categories from Supabase products table
      const loadDynamicOptions = async () => {
        try {
          const [fetchedBrands, fetchedCategories] = await Promise.all([
            productService.getUniqueBrands(),
            productService.getUniqueCategories()
          ]);

          setBrandsOptions(prev => {
            const set = new Set([...DEFAULT_BRANDS, ...fetchedBrands, ...prev]);
            if (currentBrand) set.add(currentBrand);
            return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
          });

          setCategoriesOptions(prev => {
            const set = new Set([...DEFAULT_CATEGORIES, ...fetchedCategories, ...prev]);
            if (currentCategory) set.add(currentCategory);
            return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
          });
        } catch (err) {
          console.error('Failed to load dynamic options from Supabase:', err);
        }
      };

      loadDynamicOptions();
    }
  }, [product, isOpen]);

  if (!isOpen) return null;

  // Process file upload(s), WebP compression & SEO renaming
  const handleFilesChange = async (filesList?: FileList | File[] | null) => {
    if (!filesList || filesList.length === 0) return;
    const files = Array.from(filesList);
    setIsUploading(true);
    setErrorMessage(null);
    setUploadNotice(null);

    try {
      const uploadResults = await Promise.all(
        files.map(file => uploadProductImage(file, formData.name || 'product'))
      );

      const newUrls: string[] = [];
      let lastStats = null;
      let noticeMsg: string | null = null;

      for (const res of uploadResults) {
        if (res.success && res.url) {
          newUrls.push(res.url);
          lastStats = {
            originalKb: res.originalSizeKb,
            compressedKb: res.compressedSizeKb,
            seoFilename: res.seoFilename
          };
          if (res.error) noticeMsg = res.error;
        }
      }

      if (newUrls.length > 0) {
        setFormData(prev => {
          const existingGallery = prev.gallery || [];
          const combinedGallery = Array.from(new Set([...existingGallery, ...newUrls]));
          const isCoverPlaceholder = !prev.image || prev.image === '/public/placeholder-gear.jpg';
          const coverImage = isCoverPlaceholder ? newUrls[0] : (prev.image || newUrls[0]);

          return {
            ...prev,
            image: coverImage,
            gallery: combinedGallery
          };
        });

        if (lastStats) setUploadStats(lastStats);
        if (noticeMsg) setUploadNotice(noticeMsg);
      } else {
        setErrorMessage('Échec de l\'importation des images');
      }
    } catch (err: any) {
      console.error('File upload handler error:', err);
      setErrorMessage(err?.message || 'Échec du traitement des images');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesChange(e.dataTransfer.files);
    }
  };

  const handleAddUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const url = urlInput.trim();
    if (!url) return;

    setFormData(prev => {
      const existing = prev.gallery || [];
      if (existing.includes(url)) return prev;
      const combined = [...existing, url];
      const isCoverPlaceholder = !prev.image || prev.image === '/public/placeholder-gear.jpg';
      const coverImage = isCoverPlaceholder ? url : prev.image;

      return {
        ...prev,
        image: coverImage,
        gallery: combined
      };
    });

    setUrlInput('');
  };

  const handleRemoveImage = (imgUrl: string) => {
    setFormData(prev => {
      const currentGallery = prev.gallery || [];
      const updatedGallery = currentGallery.filter(url => url !== imgUrl);
      let newCover = prev.image;
      if (prev.image === imgUrl) {
        newCover = updatedGallery.length > 0 ? updatedGallery[0] : '/public/placeholder-gear.jpg';
      }
      return {
        ...prev,
        image: newCover,
        gallery: updatedGallery
      };
    });
  };

  const handleSetCoverImage = (imgUrl: string) => {
    setFormData(prev => ({
      ...prev,
      image: imgUrl
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.price === undefined) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const currentGallery = formData.gallery || [];
      const galleryFinal = currentGallery.length > 0
        ? currentGallery
        : (formData.image ? [formData.image] : ['/public/placeholder-gear.jpg']);

      const imageFinal = formData.image && formData.image !== '/public/placeholder-gear.jpg'
        ? formData.image
        : (galleryFinal[0] || '/public/placeholder-gear.jpg');

      const p: Product = {
        id: product?.id || `prod-${Date.now()}`,
        name: formData.name,
        brand: productService.normalizeBrand(formData.brand || 'Sony'),
        category: formData.category || 'cameras',
        price: Number(formData.price),
        oldPrice: formData.oldPrice ? Number(formData.oldPrice) : undefined,
        rating: product?.rating || 5.0,
        reviewCount: product?.reviewCount || 0,
        inStock: formData.inStock ?? true,
        stockCount: formData.stockCount ? Number(formData.stockCount) : 1,
        condition: formData.condition || 'new',
        commercialMode: formData.commercialMode || 'sale',
        isNew: formData.isNew ?? true,
        isOccasion: formData.isOccasion ?? false,
        isRental: formData.isRental ?? false,
        rentalPricePerDay: formData.rentalPricePerDay ? Number(formData.rentalPricePerDay) : undefined,
        image: imageFinal,
        gallery: galleryFinal,
        shortDescription: formData.shortDescription || '',
        description: formData.description || '',
        specs: formData.specs || { 'Garantie': 'AKABLISHOP 1 An' },
        whatsInTheBox: formData.whatsInTheBox || ['Matériel principal', 'Accessoires inclus']
      };

      const res: any = await onSave(p);
      if (res && res.error) {
        setErrorMessage(res.error);
      } else {
        onClose();
      }
    } catch (err: any) {
      console.error('Save product error:', err);
      setErrorMessage(err?.message || 'Erreur de connexion à Supabase');
    } finally {
      setIsSubmitting(false);
    }
  };

  const savingsPercent = uploadStats
    ? Math.round(((uploadStats.originalKb - uploadStats.compressedKb) / uploadStats.originalKb) * 100)
    : 0;

  const currentGallery = formData.gallery || [];

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto p-4 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-white border border-black/10 rounded-3xl p-6 shadow-2xl z-50 text-black overflow-hidden">
        
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/10">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-black" />
            <h3 className="text-base font-bold font-display">
              {product ? `Éditer: ${product.name}` : 'Nouveau Produit AKABLISHOP'}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 text-black/60 hover:text-black transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Erreur Supabase : {errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[78vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1">Nom de l'Équipement *</label>
            <input
              type="text"
              required
              placeholder="Ex: Sony FX3 Cinema Line"
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* MARQUE SELECTOR / DROPDOWN */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-black/80">Marque</label>
                {isCustomBrand && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomBrand(false);
                      setFormData(prev => ({ ...prev, brand: brandsOptions[0] || 'Sony' }));
                    }}
                    className="text-2xs text-black font-bold hover:underline"
                  >
                    Choisir de la liste
                  </button>
                )}
              </div>

              {!isCustomBrand ? (
                <div className="relative">
                  <select
                    required
                    value={brandsOptions.includes(formData.brand || '') ? formData.brand : (formData.brand ? formData.brand : (brandsOptions[0] || 'Sony'))}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__NEW_BRAND__') {
                        setIsCustomBrand(true);
                        setFormData(prev => ({ ...prev, brand: '' }));
                      } else {
                        setFormData(prev => ({ ...prev, brand: val }));
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold appearance-none cursor-pointer pr-8"
                  >
                    {formData.brand && !brandsOptions.includes(formData.brand) && (
                      <option value={formData.brand}>{formData.brand}</option>
                    )}
                    {brandsOptions.map(b => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    <option value="__NEW_BRAND__" className="font-extrabold text-black bg-brand-soft">
                      + Ajouter une nouvelle marque...
                    </option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-black/70">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              ) : (
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Saisir nouvelle marque..."
                  value={formData.brand || ''}
                  onChange={e => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-brand-soft border border-black text-xs text-black focus:border-black focus:outline-none font-semibold"
                />
              )}
            </div>

            {/* CATÉGORIE SELECTOR / DROPDOWN */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-black/80">Catégorie</label>
                {isCustomCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomCategory(false);
                      setFormData(prev => ({ ...prev, category: categoriesOptions[0] || 'cameras' }));
                    }}
                    className="text-2xs text-black font-bold hover:underline"
                  >
                    Choisir de la liste
                  </button>
                )}
              </div>

              {!isCustomCategory ? (
                <div className="relative">
                  <select
                    required
                    value={categoriesOptions.includes(formData.category || '') ? formData.category : (formData.category ? formData.category : (categoriesOptions[0] || 'cameras'))}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__NEW_CATEGORY__') {
                        setIsNewCategoryModalOpen(true);
                        setIsCustomCategory(true);
                        setFormData(prev => ({ ...prev, category: '' }));
                      } else {
                        setFormData(prev => ({ ...prev, category: val }));
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold appearance-none cursor-pointer pr-8"
                  >
                    {formData.category && !categoriesOptions.includes(formData.category) && (
                      <option value={formData.category}>{formData.category}</option>
                    )}
                    {(categories ? categories.map(c => c.name) : categoriesOptions).map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__NEW_CATEGORY__" className="font-extrabold text-black bg-brand-soft">
                      + Ajouter une nouvelle catégorie...
                    </option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-black/70">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              ) : (
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Saisir nouvelle catégorie..."
                  value={formData.category || ''}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-brand-soft border border-black text-xs text-black focus:border-black focus:outline-none font-semibold"
                />
              )}
            </div>
          </div>

          <div className="bg-mist border border-black/10 rounded-2xl p-4 space-y-3">
            <span className="block text-2xs font-extrabold uppercase tracking-wide text-black/80">
              💰 Tarification Vente & Location
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">Prix de Vente (DH) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="69900"
                  value={formData.price !== undefined ? formData.price : ''}
                  onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">Ancien Prix / Promo (DH)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="Laisser vide si pas de promo"
                  value={formData.oldPrice !== undefined && formData.oldPrice !== null ? formData.oldPrice : ''}
                  onChange={e => setFormData({ ...formData, oldPrice: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isRental ?? false}
                    onChange={e => setFormData({ ...formData, isRental: e.target.checked })}
                    className="rounded border-black/10 text-black focus:ring-black w-4 h-4"
                  />
                  <span>Disponible en Location (Renting)</span>
                </label>

                <label className="flex items-center space-x-2 text-xs font-bold text-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isOccasion ?? false}
                    onChange={e => setFormData({ ...formData, isOccasion: e.target.checked, isNew: !e.target.checked })}
                    className="rounded border-black/10 text-black focus:ring-black w-4 h-4"
                  />
                  <span>Matériel d'Occasion (Seconde main)</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/80 mb-1">
                  Prix Location (DH / Jour)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="Ex: 850 (Vide = Demander le prix)"
                  value={formData.rentalPricePerDay !== undefined && formData.rentalPricePerDay !== null ? formData.rentalPricePerDay : ''}
                  onChange={e => setFormData({ ...formData, rentalPricePerDay: e.target.value ? Number(e.target.value) : undefined, isRental: true })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold"
                />
                <span className="block text-2xs text-black/60 mt-1">
                  💡 Si vide, affichera automatiquement « Demander le prix »
                </span>
              </div>
            </div>
          </div>

          {/* MULTI-PICTURE & GALLERY MANAGER SECTION */}
          <div className="border border-brand bg-brand-soft rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-black" />
                <span className="text-xs font-extrabold text-black uppercase tracking-wide">
                  Photos du Produit (${currentGallery.length} ${currentGallery.length > 1 ? 'photos' : 'photo'})
                </span>
              </div>
              
              <div className="flex items-center bg-white border border-black/10 rounded-lg p-0.5 text-2xs font-bold">
                <button
                  type="button"
                  onClick={() => setImageInputMode('file')}
                  className={`px-2.5 py-1 rounded-md transition-colors flex items-center space-x-1 ${
                    imageInputMode === 'file' ? 'bg-black text-brand shadow-sm' : 'text-black/70 hover:text-black'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>Importer du PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2.5 py-1 rounded-md transition-colors flex items-center space-x-1 ${
                    imageInputMode === 'url' ? 'bg-black text-brand shadow-sm' : 'text-black/70 hover:text-black'
                  }`}
                >
                  <LinkIcon className="w-3 h-3" />
                  <span>Ajouter URL</span>
                </button>
              </div>
            </div>

            {imageInputMode === 'file' ? (
              <div className="space-y-3">
                {/* Multi File Drag & Drop Zone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    isUploading
                      ? 'border-black bg-brand-soft'
                      : 'border-black/10 hover:border-black hover:bg-white bg-mist'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFilesChange(e.target.files)}
                    className="hidden"
                  />

                  {isUploading ? (
                    <div className="flex flex-col items-center justify-center space-y-2 py-2">
                      <RefreshCw className="w-6 h-6 text-black animate-spin" />
                      <p className="text-xs font-bold text-black/80">
                        Conversion WebP & Renommage SEO en cours...
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-1.5 py-1">
                      <div className="w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center text-black">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-black">
                        Cliquez ou glissez une ou plusieurs photos depuis votre PC
                      </p>
                      <p className="text-2xs text-black/70 font-medium">
                        Vous pouvez sélectionner plusieurs images simultanément (Optimisation WebP automatique + SEO)
                      </p>
                    </div>
                  )}
                </div>

                {/* Upload Metrics Badge */}
                {uploadStats && (
                  <div className="p-2.5 rounded-xl bg-brand-soft border border-brand text-black text-2xs font-semibold flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-black flex-shrink-0" />
                      <span>
                        Image optimisée WebP & SEO : <b>{uploadStats.seoFilename}</b>
                      </span>
                    </div>
                    {savingsPercent > 0 && (
                      <span className="px-2 py-0.5 bg-brand text-black rounded-md font-bold text-2xs flex items-center space-x-1">
                        <Zap className="w-3 h-3 text-black" />
                        <span>-{savingsPercent}% ({uploadStats.originalKb}KB → {uploadStats.compressedKb}KB)</span>
                      </span>
                    )}
                  </div>
                )}

                {uploadNotice && (
                  <div className="p-2 text-2xs rounded-lg bg-brand-soft border border-brand text-black font-medium">
                    ℹ️ {uploadNotice}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <input
                  type="url"
                  placeholder="https://.../photo.webp"
                  value={urlInput}
                  onChange={e => setUrlInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddUrl(); } }}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-medium"
                />
                <button
                  type="button"
                  onClick={() => handleAddUrl()}
                  className="px-4 py-2 bg-brand hover:bg-brand font-bold text-black rounded-xl text-xs flex items-center space-x-1 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter</span>
                </button>
              </div>
            )}

            {/* VISUAL MULTI-PHOTO GALLERY MANAGEMENT GRID */}
            {currentGallery.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-brand">
                <div className="flex items-center justify-between text-2xs font-bold text-black/80">
                  <span>Galerie de photos du produit ({currentGallery.length})</span>
                  <span className="text-2xs text-black/70 font-normal">⭐ Cliquez sur une photo pour la définir comme image principale</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {currentGallery.map((imgUrl, idx) => {
                    const isCover = formData.image === imgUrl;

                    return (
                      <div
                        key={idx}
                        className={`relative group rounded-xl bg-white border p-1.5 flex flex-col items-center justify-between transition-all overflow-hidden shadow-sm ${
                          isCover ? 'border-black ring-2 ring-brand bg-brand-soft' : 'border-black/10 hover:border-black'
                        }`}
                      >
                        {/* Cover badge */}
                        {isCover && (
                          <div className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-black text-brand font-extrabold text-2xs flex items-center space-x-0.5 shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>Couverture</span>
                          </div>
                        )}

                        {/* Image Preview */}
                        <div className="w-full aspect-square bg-mist rounded-lg overflow-hidden flex items-center justify-center p-1 my-1">
                          <img
                            src={imgUrl}
                            alt={`Photo ${idx + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/public/placeholder-gear.jpg';
                            }}
                          />
                        </div>

                        {/* Thumbnail controls */}
                        <div className="w-full flex items-center justify-between gap-1 pt-1 border-t border-black/[0.07] text-2xs">
                          {!isCover ? (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(imgUrl)}
                              className="flex-1 py-1 px-1 rounded bg-mist hover:bg-brand-soft text-black/80 hover:text-black font-semibold text-2xs text-center transition-colors truncate"
                              title="Définir comme photo principale"
                            >
                              Faire Cover
                            </button>
                          ) : (
                            <span className="flex-1 text-2xs font-bold text-black text-center truncate">Principale</span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(imgUrl)}
                            className="p-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors flex-shrink-0"
                            title="Supprimer cette photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1">Description Courte</label>
            <textarea
              rows={2}
              placeholder="Aperçu des caractéristiques principales..."
              value={formData.shortDescription || ''}
              onChange={e => setFormData({ ...formData, shortDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1">Description Complète</label>
            <textarea
              rows={4}
              placeholder="Description détaillée de l'équipement..."
              value={formData.description || ''}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none"
            />
          </div>

                    {/* ── Advanced SEO & Metadata Section ── */}
          <div className="border border-brand rounded-2xl bg-brand-soft p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-black" />
                <h4 className="text-xs font-extrabold text-black uppercase tracking-wider">
                  Référencement & SEO (Google & Réseaux)
                </h4>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    seoTitle: generateSeoTitle(prev),
                    seoDescription: generateSeoDescription(prev),
                    seoH1: generateSeoH1(prev),
                    seoKeywords: generateSeoKeywords(prev),
                    seoAltText: generateSeoAltText(prev),
                    canonicalUrl: generateCanonicalUrl(prev),
                    ...generateOpenGraph(prev)
                  }));
                }}
                className="px-3 py-1 rounded-lg bg-brand hover:bg-brand text-black font-extrabold text-2xs uppercase tracking-wider flex items-center space-x-1 shadow transition-all"
              >
                <Zap className="w-3 h-3" />
                <span>Générer Automatiquement le SEO</span>
              </button>
            </div>

            {/* Real-time SEO Score Card */}
            {(() => {
              const seoAudit = calculateProductSeoScore(formData);
              const isExcellent = seoAudit.score >= 90;
              const isGood = seoAudit.score >= 75;
              const badgeClass = isExcellent ? 'bg-brand text-black' : isGood ? 'bg-black text-brand' : 'bg-rose-700 text-white';
              const barClass = isExcellent ? 'bg-brand' : isGood ? 'bg-brand' : 'bg-rose-500';
              return (
                <div className="bg-white border border-black/10 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-black">Score de Qualité SEO :</span>
                    <span className={'px-2.5 py-0.5 rounded-full text-xs font-black ' + badgeClass}>
                      {seoAudit.score} / 100 ({seoAudit.rating})
                    </span>
                  </div>
                  <div className="w-full bg-mist rounded-full h-2 overflow-hidden">
                    <div
                      className={'h-full transition-all ' + barClass}
                      style={{ width: seoAudit.score + '%' }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 text-2xs">
                    {seoAudit.checks.map((check, idx) => (
                      <div key={idx} className="flex items-center space-x-1">
                        {check.passed ? (
                          <CheckCircle className="w-3 h-3 text-black flex-shrink-0" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-black flex-shrink-0" />
                        )}
                        <span className={check.passed ? 'text-black/80' : 'text-black font-semibold'}>
                          {check.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-2xs font-bold text-black/80 mb-1">
                  Titre SEO (Meta Title)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Sony FX3 – Caméra Cinéma Full Frame | Prix au Maroc | AKABLISHOP"
                  value={formData.seoTitle || ''}
                  onChange={e => setFormData({ ...formData, seoTitle: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-2xs font-bold text-black/80 mb-1">
                  Méta-description (SERP Snippet)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Achetez Sony FX3 au meilleur prix au Maroc (40000 DH)..."
                  value={formData.seoDescription || ''}
                  onChange={e => setFormData({ ...formData, seoDescription: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-black/80 mb-1">Titre H1 Produit</label>
                  <input
                    type="text"
                    placeholder="Ex: Sony FX3 Caméra Cinéma"
                    value={formData.seoH1 || ''}
                    onChange={e => setFormData({ ...formData, seoH1: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold text-black/80 mb-1">Texte Alternatif Image (Alt)</label>
                  <input
                    type="text"
                    placeholder="Ex: Sony FX3 caméra cinéma full frame Maroc"
                    value={formData.seoAltText || ''}
                    onChange={e => setFormData({ ...formData, seoAltText: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-2xs font-bold text-black/80 mb-1">Mots-clés SEO (Keywords)</label>
                <input
                  type="text"
                  placeholder="Sony FX3, caméra cinéma Maroc, FX3 prix Marrakech"
                  value={formData.seoKeywords || ''}
                  onChange={e => setFormData({ ...formData, seoKeywords: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="seoNoindex"
                  checked={Boolean(formData.seoNoindex)}
                  onChange={e => setFormData({ ...formData, seoNoindex: e.target.checked })}
                  className="rounded text-black focus:ring-black"
                />
                <label htmlFor="seoNoindex" className="text-xs font-semibold text-black/80 cursor-pointer">
                  Masquer du référencement (robots noindex)
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-black/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-black/10 text-black/70 text-xs font-bold hover:bg-brand-soft"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="px-5 py-2 rounded-xl bg-brand hover:bg-brand font-bold text-black text-xs flex items-center space-x-1.5 shadow-md disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Enregistrement...' : 'Enregistrer dans Supabase'}</span>
            </button>
          </div>
        </form>
        <CategoryEditorModal
          isOpen={isNewCategoryModalOpen}
          category={null}
          isCreateMode={true}
          onClose={() => setIsNewCategoryModalOpen(false)}
          onSave={(catData) => {
            addCategory(catData);
            if (catData.name) {
              setFormData(prev => ({ ...prev, category: catData.name }));
            }
          }}
        />
      </div>
    </div>
  );
};
