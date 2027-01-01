import React from 'react';
import { t, isEnglish } from '../i18n';
import { ShieldCheck, Truck, MapPin, Camera } from 'lucide-react';

const REASONS = [
  { Icon: ShieldCheck, title: 'Équipement pro garanti', text: 'Neuf d’origine, occasions révisées' },
  { Icon: Truck, title: 'Livraison offerte dès 2 000 DH', text: 'Partout au Maroc' },
  { Icon: Camera, title: 'Service de location', text: 'Caméras, objectifs et micros' },
  { Icon: MapPin, title: 'Showroom à Marrakech', text: 'Venez tester le matériel à Azli' }
];

const VISITORS = { Icon: Camera, title: 'Livraison à l’hôtel ou sur le tournage', text: 'À Marrakech et partout au Maroc' };

// One slim row: why buy here
export const TrustBadges: React.FC = () => (
  <section className="bg-white pb-2">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="sr-only">{t('Pourquoi choisir AKABLISHOP')}</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-4 lg:gap-6 border-y border-black/10 py-4 lg:py-5">
        {(isEnglish() ? REASONS.map(r => (r.Icon === Camera ? VISITORS : r)) : REASONS).map(({ Icon, title, text }) => (
          <div key={title} className="flex items-center gap-2.5 lg:gap-3.5">
            <span className="khatam w-10 h-10 lg:w-12 lg:h-12 flex-none bg-brand text-black flex items-center justify-center">
              <Icon className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-xs lg:text-sm leading-tight font-bold text-black">{t(title)}</h3>
              <p className="mt-1 hidden sm:block text-xs leading-snug text-black/70">{t(text)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
