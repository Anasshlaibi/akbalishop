import React, { useEffect, useRef, useState } from 'react';
import { t, isEnglish } from '../../i18n';
import { Link } from '../Link';
import { getInitialData } from '../../seo/initialData';
import { categoryPath, guidePath } from '../../seo/routes';
import { useShop } from '../../context/ShopContext';
import { MENU } from '../../data/categories';
import { sections } from '../../seo/content';
import { startFooterPlay } from './footerPlay';
import { Phone, Mail, MapPin, Instagram, MessageCircle, ShieldCheck, Truck, CreditCard, Database } from 'lucide-react';

export const Footer: React.FC = () => {
  const { openGuide, setActiveTab, setSelectedCategory, setConditionFilter, setIsAdminOpen, resetFilters } = useShop();

  const [year, setYear] = useState(() => getInitialData()?.year || new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);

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

  const title = 'footer-title mb-2 font-display text-sm sm:text-base font-bold leading-snug text-black';
  const link = 'block w-fit max-w-full rounded py-1.5 text-left leading-6 text-black/80 hover:text-black hover:underline decoration-brand decoration-2 underline-offset-4 lg:py-[3px]';
  const row = 'flex w-fit max-w-full items-start gap-2.5 rounded py-1.5 leading-6 lg:py-[3px]';
  const social = 'flex h-10 w-10 items-center justify-center rounded-full bg-brand text-black lg:h-9 lg:w-9';
  const star = 'khatam flex h-10 w-10 flex-shrink-0 items-center justify-center bg-black text-brand sm:h-11 sm:w-11';
  const guarantee = 'flex flex-col items-center gap-1.5 rounded-xl border border-transparent px-1 py-1.5 text-center md:flex-row md:gap-2.5 md:px-2 md:text-left';

  return (
    <footer ref={footer} className="footer-play ramparts relative mt-6 bg-white text-sm text-black">
      {/* Zellige background: drawn pattern, with the touched tiles on top */}
      <div ref={tiles} className="footer-tiles" aria-hidden="true" />
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-6 sm:px-6 lg:px-8 lg:pt-7">

        {/* Top Banner Guarantees */}
        <div className="grid grid-cols-3 gap-x-1 rounded-2xl bg-brand p-2 md:gap-x-2 lg:p-2.5">
          <div data-play="card" className={guarantee}>
            <div className={star}><Truck className="h-5 w-5" /></div>
            <div>
              <h3 className="text-xs font-bold leading-tight text-black md:text-base">{t('Livraison partout au Maroc')}</h3>
              <p className="hidden text-sm leading-snug text-black/80 [text-wrap:balance] md:block">{t('Casablanca, Rabat, Marrakech, Agadir, Tanger...')}</p>
            </div>
          </div>

          <div data-play="card" className={guarantee}>
            <div className={star}><ShieldCheck className="h-5 w-5" /></div>
            <div>
              <h3 className="text-xs font-bold leading-tight text-black md:text-base">{t('Produits 100% certifiés')}</h3>
              <p className="hidden text-sm leading-snug text-black/80 [text-wrap:balance] md:block">{t('Sony, Nikon, Canon, Røde, Godox, DJI d\'origine')}</p>
            </div>
          </div>

          <div data-play="card" className={guarantee}>
            <div className={star}><CreditCard className="h-5 w-5" /></div>
            <div>
              <h3 className="text-xs font-bold leading-tight text-black md:text-base">{t('Paiement sécurisé')}</h3>
              <p className="hidden text-sm leading-snug text-black/80 [text-wrap:balance] md:block">{t('Paiement à la livraison ou virement bancaire')}</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="mt-6 grid grid-cols-[1.16fr_1fr] gap-x-3 gap-y-5 md:grid-cols-[1fr_.9fr_1.35fr] md:gap-x-8 lg:mt-7 lg:grid-cols-[1.25fr_1fr_.85fr_1.3fr]">

          {/* Column 1: Brand Info */}
          <div className="footer-veil col-span-2 grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-3 md:col-span-3 lg:col-span-1 lg:grid-cols-1 lg:content-start">
            <div data-play="text" className="flex w-fit items-center gap-3 rounded max-[359px]:gap-2">
              <div className="h-11 w-11 rounded-xl bg-brand p-1.5">
                <div className="flex h-full w-full items-center justify-center p-1"><img src="/logo-icon.png" alt="AKABLISHOP" className="h-full w-full object-contain" /></div>
              </div>
              <span className="font-display wide text-xl font-extrabold max-[359px]:text-lg">AKABLI<span className="font-medium">SHOP</span></span>
            </div>

            <div className="flex items-center gap-2 lg:order-last">
              <a
                data-play="icon"
                href="https://wa.me/+212701896033"
                target="_blank"
                rel="noopener noreferrer"
                className={social}
                title={t('WhatsApp Direct')}
                aria-label={t('WhatsApp Direct')}
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                data-play="icon"
                href="https://www.instagram.com/akablishopmarrakech/"
                target="_blank"
                rel="noopener noreferrer"
                className={social}
                title="Instagram"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>

            <p className="col-span-2 leading-relaxed text-black/80 lg:col-span-1">
              {t('Révélez le potentiel de vos créations audiovisuelles. Vente et location de matériel vidéo, photo, éclairage studio et microphones professionnels à Marrakech.')}
            </p>
          </div>

          {/* Column 2: Categories */}
          <div className="footer-veil min-w-0">
            <h3 className={title}><span>{t('Matériel et équipement')}</span></h3>
            <ul>
              {MENU.slice(0, 6).map(slug => (
                <li key={slug}>
                  <Link to={categoryPath(slug)} data-play="text" onClick={() => handleNavClick(slug)} className={link}>{sections()[slug].name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services & Navigation */}
          <div className="footer-veil min-w-0">
            <h3 className={title}><span>{t('Navigation')}</span></h3>
            <ul>
              <li>
                <Link to="/" data-play="text" onClick={() => { resetFilters(); setActiveTab('home'); }} className={link}>{t('Accueil')}</Link>
              </li>
              <li>
                <Link to="/boutique" data-play="text" onClick={() => { resetFilters(); setActiveTab('shop'); }} className={link}>{t('Toute la boutique')}</Link>
              </li>
              <li>
                <Link to="/boutique/occasions" data-play="text" onClick={() => handleNavClick(undefined, 'occasion')} className={link}>{t('Occasions certifiées')}</Link>
              </li>
              {!isEnglish() && <li>
                <Link to="/location-materiel" data-play="text" onClick={() => handleNavClick(undefined, 'location')} className={link}>{t('Location de matériel')}</Link>
              </li>}
              <li>
                <Link to={guidePath(null)} data-play="text" onClick={() => openGuide(null)} className={link}>{t('Guides d’achat')}</Link>
              </li>
              <li>
                <Link to="/contact" data-play="text" onClick={() => setActiveTab('contact')} className={link}>{t('Contact et showroom')}</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact et showroom */}
          <div className="footer-veil col-span-2 md:col-span-1">
            <h3 className={title}><span>{t('Showroom Marrakech')}</span></h3>
            <div data-play="text" className={row}>
              <MapPin className="mt-[3px] h-[18px] w-[18px] flex-shrink-0" />
              <span>{t('Magasin N°7, Imm. E, Bayt Elkheir 2-177,')}{' '}<span className="block">{t('Azli, Marrakech, Maroc')}</span></span>
            </div>
            <div data-play="text" className={row}>
              <Phone className="mt-[3px] h-[18px] w-[18px] flex-shrink-0" />
              <a href="tel:+212701896033" className="font-bold">+212 701896033</a>
            </div>
            <div data-play="text" className={row}>
              <Mail className="mt-[3px] h-[18px] w-[18px] flex-shrink-0" />
              <a href="mailto:akablishopmarrakech@gmail.com" className="min-w-0 [overflow-wrap:anywhere]">akablishopmarrakech<wbr />@gmail.com</a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="relative border-t-2 border-brand bg-white pb-6 pt-3 text-sm text-black/80 md:pb-3">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-x-6 gap-y-0.5 pl-4 pr-24 sm:flex-row sm:items-center sm:pl-6 lg:pl-8 min-[1440px]:pr-8">
          <span>{t('akablishop.ma –')}{' '}{year}{' '}{t('– Tous droits réservés')}</span>
          <span>{t('Matériel audiovisuel professionnel au Maroc')}</span>
        </div>
      </div>

    </footer>
  );
};
