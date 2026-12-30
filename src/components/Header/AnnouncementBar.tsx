import React from 'react';
import { Truck, MessageCircle, Phone, Tag } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  return (
    <div className="bg-white text-black text-2xs sm:text-2xs font-semibold py-2 px-3 sm:px-6 border-b border-black/10 relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Left: Brand Tag & Free Delivery Notice */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 text-black font-extrabold flex-shrink-0 bg-brand-soft px-2 py-0.5 rounded-md border border-brand">
            <Tag className="w-3 h-3 duo" />
            <span>AKABLISHOP MAROC</span>
          </span>

          <span className="hidden sm:inline text-black/20">•</span>

          <span className="text-black/80 truncate flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 flex-shrink-0 duo" />
            <span>
              <strong className="text-black font-bold">Livraison express</strong>
              <span className="hidden sm:inline"> partout au Maroc</span> | Offerte dès <strong className="text-black font-extrabold">2 000 DH</strong>
            </span>
          </span>
        </div>

        {/* Right: Phone & WhatsApp Direct */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <a
            href="tel:+212701896033"
            className="hidden md:flex items-center gap-1.5 text-black/80 font-bold hover:text-black transition-colors"
          >
            <Phone className="w-3 h-3 text-black/70" />
            <span>+212 701896033</span>
          </a>

          <a
            href="https://wa.me/+212701896033?text=Bonjour AKABLISHOP"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-soft border border-brand text-black font-extrabold hover:bg-brand-soft transition-colors text-2xs"
          >
            <MessageCircle className="w-3 h-3 duo" />
            <span>WhatsApp</span>
          </a>
        </div>

      </div>
    </div>
  );
};
