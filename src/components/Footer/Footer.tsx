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
    <footer ref={footer} className="footer-play ramparts on-dark relative mt-6 bg-black text-white/90 text-base">
      {/* Zellige background: drawn pattern, with the touched tiles on top */}
      <div ref={tiles} className="footer-tiles" aria-hidden="true" />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* One solid sheet for the text, framed by the zellige */}
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div data-play="sheet" className="rounded-3xl border border-brand/40 bg-black px-5 sm:px-8 lg:px-12">

          {/* Top Banner Guarantees */}
          <div className="py-8 lg:py-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-6">

              <div data-play="card" className="flex flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-5 text-center">
                <div className="khatam p-5 bg-brand text-black flex-shrink-0">
                  <Truck className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg leading-snug">Livraison Partout au Maroc</h4>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/80 [text-wrap:balance]">Casablanca, Rabat, Marrakech, Agadir, Tanger...</p>
                </div>
              </div>

              <div data-play="card" className="flex flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-5 text-center">
                <div className="khatam p-5 bg-brand text-black flex-shrink-0">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg leading-snug">Produits 100% Certifiés</h4>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/80 [text-wrap:balance]">Sony, Nikon, Canon, Røde, Godox, DJI d'origine</p>
                </div>
              </div>

              <div data-play="card" className="flex flex-col items-center gap-4 rounded-2xl border border-transparent px-4 py-5 text-center">
                <div className="khatam p-5 bg-brand text-black flex-shrink-0">
                  <CreditCard className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-lg leading-snug">Paiement Sécurisé</h4>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-white/80 [text-wrap:balance]">Paiement à la livraison ou virement bancaire</p>
                </div>
              </div>

            </div>
          </div>

          {/* Main Footer Links */}
          <div className="border-t border-brand py-10 lg:py-14">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.15fr_1fr_.8fr_1.3fr] gap-x-8 gap-y-10">

              {/* Column 1: Brand Info */}
              <div className="space-y-5">
                <div data-play="text" className="flex w-fit items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-brand p-1.5">
                    <div className="w-full h-full flex items-center justify-center p-1"><img src="/logo-icon.png" alt="AKABLISHOP" className="w-full h-full object-contain" /></div>
                  </div>
                  <span className="font-display font-extrabold text-2xl text-white">AKABLI<span className="text-brand">SHOP</span></span>
                </div>

                <p className="text-white/85 text-base leading-relaxed max-w-md">
                  Révélez le potentiel de vos créations audiovisuelles. Vente et location de matériel vidéo, photo, éclairage studio et microphones professionnels à Marrakech.
                </p>

                <div className="flex items-center gap-3 pt-1">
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
              <div>
                <h4 className="font-bold text-white text-lg font-display leading-tight mb-3">Matériel & Équipement</h4>
                <ul className="text-white/90">
                  {CATEGORIES.slice(0, 6).map(cat => (
                    <li key={cat.id}>
                      <button data-play="text" 
                        onClick={() => handleNavClick(cat.slug)}
                        className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand"
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Services & Navigation */}
              <div>
                <h4 className="font-bold text-white text-lg font-display leading-tight mb-3">Navigation</h4>
                <ul className="text-white/90">
                  <li>
                    <button data-play="text" onClick={() => { resetFilters(); setActiveTab('home'); }} className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand">Accueil</button>
                  </li>
                  <li>
                    <button data-play="text" onClick={() => { resetFilters(); setActiveTab('shop'); }} className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand">Toute la Boutique</button>
                  </li>
                  <li>
                    <button data-play="text" onClick={() => handleNavClick(undefined, 'occasion')} className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand">Occasions Certifiées</button>
                  </li>
                  <li>
                    <button data-play="text" onClick={() => handleNavClick(undefined, 'location')} className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand">Location Matériel</button>
                  </li>
                  <li>
                    <button data-play="text" onClick={() => setActiveTab('contact')} className="block w-fit max-w-full py-2 text-left leading-6 hover:text-brand">Contact & Showroom</button>
                  </li>
                </ul>
              </div>

              {/* Column 4: Contact & Showroom */}
              <div>
                <h4 className="font-bold text-white text-lg font-display leading-tight mb-3">Showroom Marrakech</h4>

                <div className="text-white/90">
                  <div data-play="text" className="flex w-fit max-w-full items-start gap-3 py-2 leading-6">
                    <MapPin className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
                    <span>Quartier Socoma, Ménara, <span className="whitespace-nowrap">40150 Marrakech, Maroc</span></span>
                  </div>
                  <div data-play="text" className="flex w-fit max-w-full items-start gap-3 py-2 leading-6">
                    <Phone className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
                    <a href="tel:+212701896033" className="hover:text-white font-bold text-white">+212 701896033</a>
                  </div>
                  <div data-play="text" className="flex w-fit max-w-full items-start gap-3 py-2 leading-6">
                    <Mail className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
                    <a href="mailto:akablishopmarrakech@gmail.com" className="min-w-0 [overflow-wrap:anywhere] hover:text-white">akablishopmarrakech<wbr />@gmail.com</a>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="relative border-t border-white/15 bg-black py-6 text-center text-sm text-white/80 [text-wrap:balance]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-1.5">
          <span>akablishop.ma – {new Date().getFullYear()} – Tous droits réservés</span>
          <span>Matériel Audiovisuel Professionnel au Maroc</span>
        </div>
      </div>

    </footer>
  );
};
