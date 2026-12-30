import React from 'react';
import { MarrakechSkyline } from './Marrakech';
import { useShop } from '../context/ShopContext';
import { Sparkles, MapPin, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export const BrandStory: React.FC = () => {
  const { setActiveTab } = useShop();

  return (
    <section className="pb-12 sm:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="relative overflow-hidden rounded-3xl bg-brand p-6 pb-44 sm:p-10 sm:pb-56 lg:p-14 lg:pb-64">
          

          <MarrakechSkyline className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-48 lg:h-60" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-black text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>À propos d'AKABLISHOP</span>
              </div>

              <h2 className="max-w-3xl text-[2rem] leading-[1.06] sm:text-4xl lg:text-[2.75rem] font-extrabold font-display text-black">
                Révélez le potentiel de vos{' '}
                <span className="underline decoration-white decoration-[6px] underline-offset-[6px]">
                  créations audiovisuelles
                </span>.
              </h2>

              <p className="text-base text-black max-w-2xl leading-relaxed">
                Trouvez l'introuvable, découvrez l'inédit. Basé à Marrakech, **AKABLISHOP** est le partenaire incontournable des vidéastes, photographes, réalisateurs et créateurs de contenu au Maroc. Nous sélectionnons les meilleurs équipements vidéo, optiques cinéma, éclairages studio et systèmes audio professionnels.
              </p>

              <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm font-semibold text-black">
                <div className="flex items-center space-x-1.5">
                  <MapPin className="w-5 h-5 text-black" />
                  <span>Showroom Marrakech (31.614086, -8.066086)</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-5 h-5 text-black" />
                  <span>Produits 100% Authentiques</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Award className="w-5 h-5 text-black" />
                  <span>SAV & Support Technique Expert</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 text-left lg:text-right">
              <button
                onClick={() => setActiveTab('contact')}
                className="px-7 py-4 rounded-xl bg-black text-white hover:bg-white hover:text-black font-bold text-sm transition-colors inline-flex items-center space-x-2"
              >
                <span>Visiter notre showroom</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};


