import React from 'react';
import { Link } from './Link';
import { useShop } from '../context/ShopContext';
import { Calendar, ArrowRight, Video, CheckCircle2 } from 'lucide-react';

export const RentalSection: React.FC = () => {
  const { setActiveTab, setConditionFilter, resetFilters } = useShop();

  const handleRentalClick = () => {
    resetFilters();
    setActiveTab('shop');
    setConditionFilter('location');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="pb-12 sm:pb-16 bg-white text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="on-dark zellige zellige-gold rounded-3xl bg-black p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Text Info */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-brand text-black text-xs font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Service Spécialisé Marrakech & Maroc</span>
            </div>

            <h2 className="text-[2rem] leading-[1.06] sm:text-4xl lg:text-[2.75rem] font-extrabold font-display">
              Location de Matériel Audiovisuel Professionnel
            </h2>

            <p className="text-base text-white/80 max-w-xl leading-relaxed">
              Pour vos tournages de longs-métrages, publicités, clips vidéo et événements à Marrakech et partout au Maroc. Louez nos caméras cinéma Sony FX6 / FX3, boîtiers hybrides, zooms G Master, éclairages Godox et micros Røde.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 max-w-xl text-sm text-white font-medium">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Caméras Cinéma & Hybrides révisés</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Objectifs Cine & Zooms f/2.8</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Projecteurs LED Studio & HF Audio</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Tarifs dégressifs à la semaine</span>
              </div>
            </div>

            <div className="pt-4">
              <Link
                to="/location-materiel"
                onClick={handleRentalClick}
                className="px-7 py-4 rounded-xl btn-y font-bold text-sm hover:shadow-lg inline-flex items-center space-x-2"
              >
                <Video className="w-4 h-4" />
                <span>Découvrir le catalogue location</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>

          {/* Right Visual Image */}
          <div className="lg:col-span-5">
            <div className="group relative rounded-3xl bg-white p-4 overflow-hidden">
              <div className="vf aspect-[4/3] p-8 flex items-center justify-center">
                <img 
                  src="/wp-content/uploads/SONY-FX6-jpg-300x300.webp" 
                  alt="Caméra cinéma Sony FX6 en location à Marrakech"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-6 left-6 z-10 bg-black px-4 py-2 rounded-xl text-sm text-white font-semibold">
                  Location dès <span className="text-brand font-bold">200 DH/jour</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
