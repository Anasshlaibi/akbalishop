import React from 'react';
import { t } from '../i18n';
import { Link } from './Link';
import { MedinaStage } from './MedinaStage';
import { useShop } from '../context/ShopContext';
import { Sparkles, MapPin, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export const BrandStory: React.FC = () => {
  const { setActiveTab } = useShop();

  return (
    <section className="py-8 sm:py-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-story className="story relative overflow-hidden rounded-3xl bg-brand md:min-h-[500px]">
          {/* Background: a quiet zellige wall, lit from the top left */}
          <div className="story-tiles" />

          <div className="relative grid grid-cols-1 md:min-h-[500px] md:grid-cols-2">
            <div className="relative z-10 flex flex-col items-start justify-center px-5 pt-6 sm:px-8 sm:pt-9 md:py-9 md:pr-0 lg:pl-14">
              <div className="reveal inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-black text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>{t('À propos d\'AKABLISHOP')}</span>
              </div>

              <h2 className="reveal mt-4 text-2xl leading-[1.25] sm:text-3xl sm:leading-[1.25] font-extrabold font-display text-black">
                {t('Révélez le potentiel de vos')}{' '}
                <span className="underline decoration-white decoration-[6px] underline-offset-[6px]">
                  {t('créations audiovisuelles')}
                </span>.
              </h2>

              <p className="reveal mt-3 text-sm sm:text-base text-black max-w-xl leading-relaxed">
                {t('Trouvez l\'introuvable, découvrez l\'inédit. Basé à Marrakech,')}{' '}<strong>AKABLISHOP</strong>{' '}{t('équipe les vidéastes, photographes, réalisateurs et créateurs de contenu au Maroc : vidéo, optiques cinéma, éclairage studio et audio.')}
              </p>

              <ul className="mt-4 space-y-1.5 text-sm font-semibold text-black">
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-10 w-10 flex-shrink-0 items-center justify-center bg-black text-brand"><MapPin className="w-[18px] h-[18px]" /></span>
                  <span>{t('Showroom Marrakech (Bayt Elkheir 2, Azli)')}</span>
                </li>
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-10 w-10 flex-shrink-0 items-center justify-center bg-black text-brand"><ShieldCheck className="w-[18px] h-[18px]" /></span>
                  <span>{t('Produits 100% authentiques')}</span>
                </li>
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-10 w-10 flex-shrink-0 items-center justify-center bg-black text-brand"><Award className="w-[18px] h-[18px]" /></span>
                  <span>{t('SAV & support technique expert')}</span>
                </li>
              </ul>

              <Link
                to="/contact"
                onClick={() => setActiveTab('contact')}
                className="reveal mt-5 px-7 py-4 rounded-xl bg-black text-white hover:bg-white hover:text-black font-bold text-sm transition-colors inline-flex items-center space-x-2"
              >
                <span>{t('Visiter notre showroom')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <MedinaStage className="relative h-[310px] sm:h-[420px] md:h-auto" />
          </div>
        </div>

      </div>
    </section>
  );
};


