import React from 'react';

const STEPS = [
  ['Choisissez votre matériel', 'Les tarifs affichés sont à la journée.'],
  ['Touchez « Louer »', 'Envoyez vos dates de tournage sur WhatsApp.'],
  ['Recevez votre devis', 'Notre équipe confirme la disponibilité et le prix.']
];

export const RentalGuide: React.FC = () => (
  <ol className="grid gap-4 rounded-2xl bg-mist p-5 sm:grid-cols-3 sm:gap-6 sm:p-6" aria-label="Comment louer">
    {STEPS.map(([title, text], i) => (
      <li key={title} className="flex items-start gap-3">
        <span className="khatam flex h-10 w-10 flex-shrink-0 items-center justify-center bg-brand text-sm font-extrabold text-black">{i + 1}</span>
        <span>
          <strong className="block text-sm font-bold text-black">{title}</strong>
          <span className="mt-0.5 block text-sm text-black/70">{text}</span>
        </span>
      </li>
    ))}
  </ol>
);
