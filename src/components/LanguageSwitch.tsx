import React from 'react';
import { isEnglish, preview } from '../i18n';
import { otherLanguagePath } from '../seo/routes';
import { useShop } from '../context/ShopContext';
import { Globe } from 'lucide-react';

// Opens the same page in the other language, named in that language
export const LanguageSwitch: React.FC<{ className?: string; short?: boolean }> = ({ className = '', short }) => {
  const { currentRoute, selectedProduct } = useShop();
  const next = isEnglish() ? 'fr' : 'en';
  const label = next === 'en' ? 'English' : 'Français';
  return (
    <a
      href={otherLanguagePath(currentRoute, selectedProduct)}
      hrefLang={next}
      lang={next}
      aria-label={short ? label : undefined}
      className={className}
      onClick={e => {
        if (!preview.switchTo) return;
        e.preventDefault();
        preview.switchTo(next, currentRoute);
      }}
    >
      {!short && <Globe className="h-4 w-4 flex-shrink-0" />}
      <span>{short ? next.toUpperCase() : label}</span>
    </a>
  );
};
