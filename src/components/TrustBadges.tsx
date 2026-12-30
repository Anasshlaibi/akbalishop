import React from 'react';
import { ShieldCheck, Truck, MapPin, Camera } from 'lucide-react';

export const TrustBadges: React.FC = () => {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-9 reveal">
          <div className="text-sm font-semibold text-black/70 mb-2">
            Pourquoi Choisir AKABLISHOP
          </div>
          <h2 className="mx-auto max-w-2xl text-[1.75rem] leading-[1.1] sm:text-4xl font-extrabold font-display text-black title-bar title-bar-center">
            La Référence Matériel Audiovisuel au Maroc
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          
          <div className="reveal group rounded-2xl card p-6 lg:p-7 space-y-3 hover:border-black">
            <div className="w-12 h-12 rounded-xl bg-brand text-black flex items-center justify-center mb-5 transition-colors group-hover:bg-black group-hover:text-brand">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg leading-tight font-bold text-black">Équipement Pro Garanti</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Matériel neuf certifié d'origine et occasions révisées rigoureusement dans notre atelier technique.
            </p>
          </div>

          <div className="reveal group rounded-2xl card p-6 lg:p-7 space-y-3 hover:border-black">
            <div className="w-12 h-12 rounded-xl bg-brand text-black flex items-center justify-center mb-5 transition-colors group-hover:bg-black group-hover:text-brand">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-lg leading-tight font-bold text-black">Livraison Partout au Maroc</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Expédition rapide et sécurisée vers toutes les villes du Royaume : Casablanca, Rabat, Marrakech, Agadir, Tanger.
            </p>
          </div>

          <div className="reveal group rounded-2xl card p-6 lg:p-7 space-y-3 hover:border-black">
            <div className="w-12 h-12 rounded-xl bg-brand text-black flex items-center justify-center mb-5 transition-colors group-hover:bg-black group-hover:text-brand">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-lg leading-tight font-bold text-black">Service de Location</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Louez des caméras cinéma, objectifs et kits d'éclairage pour vos projets vidéo et shootings photo.
            </p>
          </div>

          <div className="reveal group rounded-2xl card p-6 lg:p-7 space-y-3 hover:border-black">
            <div className="w-12 h-12 rounded-xl bg-brand text-black flex items-center justify-center mb-5 transition-colors group-hover:bg-black group-hover:text-brand">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg leading-tight font-bold text-black">Showroom à Marrakech</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Venez tester le matériel sur place : 31.614086, -8.066086, Marrakech. Équipe passionnée à votre service.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};

