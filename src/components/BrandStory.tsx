import React from 'react';
import { MedinaStage } from './MedinaStage';
import { useShop } from '../context/ShopContext';
import { Sparkles, MapPin, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export const BrandStory: React.FC = () => {
  const { setActiveTab } = useShop();

  return (
    <section className="pb-12 sm:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div data-story className="story relative overflow-hidden rounded-3xl bg-brand lg:min-h-[640px]">
          {/* Background: zellige, then the Atlas in two layers that follow the pointer */}
          <div className="story-tiles" />
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true" className="story-far absolute inset-x-0 bottom-0 h-40 w-full lg:h-60">
            <path d="M-40 200V184L70 170L150 180L280 156L370 172L500 122L580 146L700 70L780 104L890 26L980 76L1080 40L1240 104V200Z" fill="#fff" />
          </svg>
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true" className="story-near absolute inset-x-0 bottom-0 h-24 w-full lg:h-36">
            <path d="M-60 200V172L120 150L260 174L430 128L600 162L780 90L930 140L1090 80L1260 134V200Z" fill="#E0B32D" />
          </svg>

          <div className="relative grid grid-cols-1 lg:min-h-[640px] lg:grid-cols-2">
            <div className="relative z-10 flex flex-col items-start justify-center px-6 pt-8 sm:px-10 sm:pt-12 lg:pb-16 lg:pt-12 lg:pl-14 lg:pr-0">
              <div className="reveal inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-black text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>À propos d'AKABLISHOP</span>
              </div>

              <h2 className="reveal mt-5 text-[2rem] leading-[1.2] sm:text-4xl sm:leading-[1.2] lg:text-[2.75rem] lg:leading-[1.2] font-extrabold font-display text-black">
                Révélez le potentiel de vos{' '}
                <span className="underline decoration-white decoration-[6px] underline-offset-[6px]">
                  créations audiovisuelles
                </span>.
              </h2>

              <p className="reveal mt-5 text-base text-black max-w-xl leading-relaxed">
                Trouvez l'introuvable, découvrez l'inédit. Basé à Marrakech, <strong>AKABLISHOP</strong> est le partenaire incontournable des vidéastes, photographes, réalisateurs et créateurs de contenu au Maroc. Nous sélectionnons les meilleurs équipements vidéo, optiques cinéma, éclairages studio et systèmes audio professionnels.
              </p>

              <ul className="mt-5 space-y-2 text-sm font-semibold text-black">
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-11 w-11 flex-shrink-0 items-center justify-center bg-black text-brand"><MapPin className="w-[18px] h-[18px]" /></span>
                  <span>Showroom Marrakech (31.614086, -8.066086)</span>
                </li>
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-11 w-11 flex-shrink-0 items-center justify-center bg-black text-brand"><ShieldCheck className="w-[18px] h-[18px]" /></span>
                  <span>Produits 100% Authentiques</span>
                </li>
                <li className="reveal flex items-center gap-3">
                  <span className="khatam flex h-11 w-11 flex-shrink-0 items-center justify-center bg-black text-brand"><Award className="w-[18px] h-[18px]" /></span>
                  <span>SAV & Support Technique Expert</span>
                </li>
              </ul>

              <button
                onClick={() => setActiveTab('contact')}
                className="reveal mt-6 px-7 py-4 rounded-xl bg-black text-white hover:bg-white hover:text-black font-bold text-sm transition-colors inline-flex items-center space-x-2"
              >
                <span>Visiter notre showroom</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <MedinaStage className="relative h-[380px] sm:h-[480px] lg:h-auto" />
          </div>
        </div>

      </div>
    </section>
  );
};


