import React, { useState, useEffect, useRef } from 'react';
import { Category } from '../../data/categories';
import { uploadProductImage } from '../../services/storageService';
import {
  X,
  Save,
  Image as ImageIcon,
  Upload,
  Link as LinkIcon,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Zap,
  Camera,
  Aperture,
  Sun,
  Mic,
  Video,
  Calendar,
  Sliders,
  Package,
  Tag,
  Sparkles,
  Film,
  Star,
  Grid,
  Shield,
  Plus
} from 'lucide-react';

export const AVAILABLE_ICONS = [
  { name: 'Camera', icon: <Camera className="w-4 h-4" />, label: 'Caméra' },
  { name: 'Aperture', icon: <Aperture className="w-4 h-4" />, label: 'Objectif' },
  { name: 'Sun', icon: <Sun className="w-4 h-4" />, label: 'Éclairage' },
  { name: 'Mic', icon: <Mic className="w-4 h-4" />, label: 'Audio' },
  { name: 'Video', icon: <Video className="w-4 h-4" />, label: 'Vidéo' },
  { name: 'RefreshCw', icon: <RefreshCw className="w-4 h-4" />, label: 'Occasion' },
  { name: 'Calendar', icon: <Calendar className="w-4 h-4" />, label: 'Location' },
  { name: 'Sliders', icon: <Sliders className="w-4 h-4" />, label: 'Accessoires' },
  { name: 'Package', icon: <Package className="w-4 h-4" />, label: 'Pack' },
  { name: 'Tag', icon: <Tag className="w-4 h-4" />, label: 'Étiquette' },
  { name: 'Sparkles', icon: <Sparkles className="w-4 h-4" />, label: 'Premium' },
  { name: 'Film', icon: <Film className="w-4 h-4" />, label: 'Cinéma' },
  { name: 'Star', icon: <Star className="w-4 h-4" />, label: 'Favori' },
  { name: 'Zap', icon: <Zap className="w-4 h-4" />, label: 'Électronique' },
  { name: 'Grid', icon: <Grid className="w-4 h-4" />, label: 'Divers' },
  { name: 'Shield', icon: <Shield className="w-4 h-4" />, label: 'Garantie' }
];

interface CategoryEditorModalProps {
  category: Category | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (categoryData: Partial<Category>) => void;
  isCreateMode?: boolean;
}

export const CategoryEditorModal: React.FC<CategoryEditorModalProps> = ({
  category,
  isOpen,
  onClose,
  onSave,
  isCreateMode = false
}) => {
  const [formData, setFormData] = useState<Partial<Category>>({
    name: '',
    slug: '',
    description: '',
    image: '/wp-content/uploads/electronics-store-55.png',
    iconName: 'Tag'
  });
  const [isUploading, setIsUploading] = useState(false);
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('file');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadStats, setUploadStats] = useState<{
    originalKb: number;
    compressedKb: number;
    seoFilename: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setUploadNotice(null);
      setUploadStats(null);
      if (category && !isCreateMode) {
        setFormData({ ...category });
      } else {
        setFormData({
          name: '',
          slug: '',
          description: '',
          image: '/wp-content/uploads/electronics-store-55.png',
          iconName: 'Tag'
        });
      }
    }
  }, [category, isOpen, isCreateMode]);

  if (!isOpen) return null;

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setErrorMessage(null);
    setUploadNotice(null);

    try {
      const res = await uploadProductImage(file, formData.name || 'category');
      if (res.success && res.url) {
        setFormData(prev => ({ ...prev, image: res.url }));
        setUploadStats({
          originalKb: res.originalSizeKb,
          compressedKb: res.compressedSizeKb,
          seoFilename: res.seoFilename
        });
        if (res.error) setUploadNotice(res.error);
      } else {
        setErrorMessage(res.error || 'Erreur lors du chargement de l\'image de catégorie');
      }
    } catch (err: any) {
      console.error('Category image upload error:', err);
      setErrorMessage(err?.message || 'Échec du traitement de l\'image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      setErrorMessage('Le nom de la catégorie est obligatoire.');
      return;
    }
    const slug = formData.slug || formData.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    onSave({
      ...formData,
      slug,
      image: formData.image || '/wp-content/uploads/electronics-store-55.png',
      iconName: formData.iconName || 'Tag'
    });
    onClose();
  };

  const currentIconObj = AVAILABLE_ICONS.find(i => i.name === formData.iconName) || AVAILABLE_ICONS[0];

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto p-4 flex items-center justify-center font-sans">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white border border-black/10 rounded-3xl p-6 shadow-2xl z-50 text-black overflow-hidden">
        
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/10">
          <div className="flex items-center space-x-2">
            {isCreateMode ? (
              <Plus className="w-5 h-5 text-black" />
            ) : (
              <ImageIcon className="w-5 h-5 text-black" />
            )}
            <h3 className="text-base font-bold">
              {isCreateMode ? 'Créer une Nouvelle Catégorie' : `Modifier la Catégorie: ${category?.name || ''}`}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 text-black/60 hover:text-black transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1">Nom de la Catégorie *</label>
            <input
              type="text"
              required
              placeholder="Ex: Instax mini, Drones, Cartes Mémoire..."
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1">Description</label>
            <textarea
              rows={2}
              placeholder="Description courte de la catégorie..."
              value={formData.description || ''}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none font-medium"
            />
          </div>

          {/* ICON PICKER */}
          <div>
            <label className="block text-xs font-semibold text-black/80 mb-1.5">
              Icône de la Catégorie (Affichée sur les menus & carrousels)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 bg-mist border border-black/10 p-2.5 rounded-2xl max-h-36 overflow-y-auto">
              {AVAILABLE_ICONS.map(item => {
                const isSelected = formData.iconName === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setFormData({ ...formData, iconName: item.name })}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                      isSelected 
                        ? 'bg-black text-brand border-black font-extrabold shadow-sm scale-105' 
                        : 'bg-white text-black/70 border-black/10 hover:border-black hover:text-black'
                    }`}
                    title={item.label}
                  >
                    {item.icon}
                    <span className="text-2xs mt-1 truncate w-full text-center">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* IMAGE UPLOADER & PREVIEW */}
          <div className="border border-brand bg-brand-soft rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-black uppercase tracking-wide">
                Image / Photo de la Catégorie
              </span>

              <div className="flex items-center bg-white border border-black/10 rounded-lg p-0.5 text-2xs font-bold">
                <button
                  type="button"
                  onClick={() => setImageInputMode('file')}
                  className={`px-2.5 py-1 rounded-md transition-colors flex items-center space-x-1 ${
                    imageInputMode === 'file' ? 'bg-black text-brand shadow-sm' : 'text-black/70 hover:text-black'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>Depuis PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2.5 py-1 rounded-md transition-colors flex items-center space-x-1 ${
                    imageInputMode === 'url' ? 'bg-black text-brand shadow-sm' : 'text-black/70 hover:text-black'
                  }`}
                >
                  <LinkIcon className="w-3 h-3" />
                  <span>URL</span>
                </button>
              </div>
            </div>

            {imageInputMode === 'file' ? (
              <div className="space-y-3">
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
                    accept="image/*"
                    onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
                    className="hidden"
                  />

                  {isUploading ? (
                    <div className="flex flex-col items-center justify-center space-y-2 py-2">
                      <RefreshCw className="w-6 h-6 text-black animate-spin" />
                      <p className="text-xs font-bold text-black/80">Conversion WebP en cours...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center space-y-1.5 py-1">
                      <div className="w-9 h-9 rounded-full bg-brand-soft flex items-center justify-center text-black">
                        <Upload className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-bold text-black">
                        Cliquez ou glissez une image pour cette catégorie
                      </p>
                      <p className="text-2xs text-black/70">
                        Optimisation WebP automatique + CDN
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <input
                  type="url"
                  placeholder="https://.../category-image.webp"
                  value={formData.image || ''}
                  onChange={e => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-mist border border-black/10 text-xs text-black focus:border-black focus:outline-none"
                />
              </div>
            )}

            {/* Preview Box */}
            <div className="flex items-center space-x-3 p-2.5 bg-white rounded-xl border border-black/10">
              <div className="w-14 h-14 rounded-xl bg-mist border border-black/10 p-2 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                <img
                  src={formData.image || '/wp-content/uploads/electronics-store-55.png'}
                  alt={formData.name || 'Aperçu'}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/wp-content/uploads/electronics-store-55.png';
                  }}
                />
                <span className="absolute bottom-1 right-1 p-1 bg-black text-brand rounded-md shadow-sm">
                  {currentIconObj.icon}
                </span>
              </div>
              <div className="flex-1 overflow-hidden">
                <span className="text-2xs font-bold text-black/60 uppercase tracking-wider block">Aperçu en Direct</span>
                <p className="text-xs font-bold text-black truncate">{formData.name || 'Nom de la Catégorie'}</p>
                <p className="text-2xs text-black font-semibold truncate">Icône: {currentIconObj.label}</p>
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
              disabled={isUploading}
              className="px-5 py-2 rounded-xl bg-brand hover:bg-brand font-bold text-black text-xs flex items-center space-x-1.5 shadow-md disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isCreateMode ? 'Créer la Catégorie' : 'Enregistrer la Catégorie'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};