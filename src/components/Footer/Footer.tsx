import React, { useEffect, useRef } from 'react';
import { useShop } from '../../context/ShopContext';
import { CATEGORIES } from '../../data/categories';
import { startFooterPlay } from './footerPlay';
import { Phone, Mail, MapPin, Instagram, MessageCircle, ShieldCheck, Truck, CreditCard, Database } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveTab, setSelectedCategory, setConditionFilter, setIsAdminOpen, resetFilters } = useShop();

  const footer = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tiles = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!footer.current || !canvas.current || !tiles.current) return undefined;
    return startFooterPlay(footer.current, canvas.current, tiles.current);
  }, []);

  const handleNavClick = (categorySlug?: string, condition?: 'occasion' | 'location') => {
    resetFilters();
    setActiveTab('shop');
    if (categorySlug) setSelectedCategory(categorySlug);
    if (condition) setConditionFilter(condition);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={footer} className="footer-play ramparts on-dark relative mt-6 bg-black text-white/75 text-sm">
      {/* Zellige background: drawn pattern, with the touched tiles on top */}
      <div ref={tiles} className="footer-tiles" aria-hidden="true" />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* Top Banner Guarantees */}
      <div className="relative border-b border-white/15 py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-5 text-left">
          
          <div data-play="card" className="flex items-center justify-start space-x-3 rounded-2xl border border-white/15 bg-coal p-4 lg:p-5">
            <div className="khatam p-3.5 bg-brand text-black flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base leading-snug">Livraison Partout au Maroc</h4>
              <p className="text-xs text-white/75">Casablanca, Rabat, Marrakech, Agadir, Tanger...</p>
            </div>
          </div>

          <div data-play="card" className="flex items-center justify-start space-x-3 rounded-2xl border border-white/15 bg-coal p-4 lg:p-5">
            <div className="khatam p-3.5 bg-brand text-black flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base leading-snug">Produits 100% Certifiés</h4>
              <p className="text-xs text-white/75">Sony, Nikon, Canon, Røde, Godox, DJI d'origine</p>
            </div>
          </div>

          <div data-play="card" className="flex items-center justify-start space-x-3 rounded-2xl border border-white/15 bg-coal p-4 lg:p-5">
            <div className="khatam p-3.5 bg-brand text-black flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-base leading-snug">Paiement Sécurisé</h4>
              <p className="text-xs text-white/75">Paiement à la livraison ou virement bancaire</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Links */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div data-play="text" className="flex w-fit items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-brand p-1.5">
                <div className="w-full h-full flex items-center justify-center p-1"><img src="/logo-icon.png" alt="AKABLISHOP" className="w-full h-full object-contain" /></div>
              </div>
              <span className="font-display font-extrabold text-2xl text-white">AKABLI<span className="text-brand">SHOP</span></span>
            </div>

            <p className="text-white/75 text-sm leading-relaxed max-w-sm">
              Révélez le potentiel de vos créations audiovisuelles. Vente et location de matériel vidéo, photo, éclairage studio et microphones professionnels à Marrakech.
            </p>

            <div className="flex items-center space-x-3 pt-2">
              <a
                data-play="icon"
                href="https://wa.me/+212701896033"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-brand hover:text-black transition-colors"
                title="WhatsApp Direct"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                data-play="icon"
                href="https://www.instagram.com/akablishopmarrakech/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-brand hover:text-black transition-colors"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>

            </div>
          </div>

          {/* Column 2: Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-bold text-white text-base font-display border-l-[3px] border-brand pl-3 leading-tight mb-4">Matériel & Équipement</h4>
            <ul className="space-y-2.5 text-white/75">
              {CATEGORIES.slice(0, 6).map(cat => (
                <li key={cat.id}>
                  <button data-play="text" 
                    onClick={() => handleNavClick(cat.slug)}
                    className="hover:text-brand transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services & Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-bold text-white text-base font-display border-l-[3px] border-brand pl-3 leading-tight mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-white/75">
              <li>
                <button data-play="text" onClick={() => { resetFilters(); setActiveTab('home'); }} className="hover:text-brand transition-colors">Accueil</button>
              </li>
              <li>
                <button data-play="text" onClick={() => { resetFilters(); setActiveTab('shop'); }} className="hover:text-brand transition-colors">Toute la Boutique</button>
              </li>
              <li>
                <button data-play="text" onClick={() => handleNavClick(undefined, 'occasion')} className="hover:text-brand transition-colors">Occasions Certifiées</button>
              </li>
              <li>
                <button data-play="text" onClick={() => handleNavClick(undefined, 'location')} className="hover:text-brand transition-colors">Location Matériel</button>
              </li>
              <li>
                <button data-play="text" onClick={() => setActiveTab('contact')} className="hover:text-brand transition-colors">Contact & Showroom</button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Showroom */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-bold text-white text-base font-display border-l-[3px] border-brand pl-3 leading-tight mb-4">Showroom Marrakech</h4>
            
            <div className="space-y-2.5 text-white/70">
              <div data-play="text" className="flex w-fit items-start space-x-2">
                <MapPin className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                <span>Quartier Socoma, Ménara, 40150 Marrakech, Maroc</span>
              </div>
              <div data-play="text" className="flex w-fit max-w-full items-center space-x-2">
                <Phone className="w-4 h-4 text-brand flex-shrink-0" />
                <a href="tel:+212701896033" className="hover:text-white font-bold text-white">+212 701896033</a>
              </div>
              <div data-play="text" className="flex w-fit max-w-full items-center space-x-2">
                <Mail className="w-4 h-4 text-brand flex-shrink-0" />
                <a href="mailto:akablishopmarrakech@gmail.com" className="min-w-0 [overflow-wrap:anywhere] hover:text-white">akablishopmarrakech@gmail.com</a>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="relative border-t border-white/15 bg-black/70 py-6 text-center text-xs text-white/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>akablishop.ma – {new Date().getFullYear()} – Tous droits réservés</span>
          <span>Matériel Audiovisuel Professionnel au Maroc</span>
        </div>
      </div>

    </footer>
  );
};


