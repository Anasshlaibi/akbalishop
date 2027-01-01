import { dictionary, isEnglish } from '../i18n';
import React from 'react';
import { Enter } from './Enter';
import { Link } from './Link';
import { RentalWall } from './RentalWall';
import { useShop } from '../context/ShopContext';
import { Calendar, ArrowRight, Video, CheckCircle2 } from 'lucide-react';

// English visitors come to buy: they see how to order and be delivered in Morocco instead
export const RentalSection: React.FC = () => {
  const Visitors = isEnglish() ? dictionary().Visitors : null;
  return Visitors ? <Visitors /> : <Rental />;
};

const Rental: React.FC = () => {
  const { setActiveTab, setConditionFilter, resetFilters } = useShop();

  const handleRentalClick = () => {
    resetFilters();
    setActiveTab('shop');
    setConditionFilter('location');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="overflow-x-clip pb-8 sm:pb-10 bg-white text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="on-dark zellige zellige-gold rounded-3xl bg-black p-5 sm:p-8 lg:px-14 lg:py-9 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-14 items-center">
          
          {/* Left Text Info */}
          <Enter from="left" className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-md bg-brand text-black text-xs font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Location à Marrakech et partout au Maroc</span>
            </div>

            <h2 className="title !text-white font-display">
              Louez le matériel de votre prochain tournage
            </h2>

            <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
              Caméras cinéma, objectifs, filtres et micros sans fil pour vos films, clips, publicités et événements. Choisissez votre matériel, envoyez vos dates sur WhatsApp et recevez votre devis.
            </p>

            <div className="hidden sm:grid md:grid-cols-1 lg:grid-cols-2 sm:grid-cols-2 gap-3 pt-1 max-w-xl text-sm text-white font-medium">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Caméras Sony FX6, FX3 et a7S III</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Objectifs Sony G Master et 7Artisans</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Filtres et bagues d’adaptation</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-brand flex-shrink-0" />
                <span>Micros sans fil Røde</span>
              </div>
            </div>

            <div className="pt-1 sm:pt-2">
              <Link
                to="/location-materiel"
                onClick={handleRentalClick}
                className="btn-main btn-y"
              >
                <Video className="w-4 h-4" />
                <span>Voir le matériel à louer</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </Enter>

          {/* Right Visual Image */}
          <Enter from="right" delay={120} className="md:col-span-5">
            <RentalWall />
          </Enter>

        </div>
      </div>
    </section>
  );
};
