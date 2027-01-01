import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { isEnglish, language, num, t } from '../i18n';
import { useShop } from '../context/ShopContext';
import { Link } from '../components/Link';
import { sections } from '../seo/content';
import { categoryPath, guidePath, productPath } from '../seo/routes';
import { generateSeoAltText } from '../utils/seoGenerator';
import { GUIDES, HUB } from './content';
import { findGuide, guidePicks } from './store';
import type { Product } from '../types';

const say = (fr: string, en: string) => (isEnglish() ? en : fr);
const crumb = 'rounded underline decoration-black/25 underline-offset-4 hover:decoration-brand hover:decoration-2';

export const GuidePage: React.FC = () => {
  const { products, currentRoute, openGuide, setActiveTab, setSelectedProduct, resetFilters, setSelectedCategory } = useShop();
  const guide = findGuide(currentRoute.guide);
  const text = guide?.[language()];
  const head = text || HUB[language()];
  const others = GUIDES.filter(g => g !== guide);

  const openProduct = (p: Product) => { setSelectedProduct(p); setActiveTab('product'); };
  const openShelf = (slug: string) => { resetFilters(); setSelectedCategory(slug); setActiveTab('shop'); };
  const whatsapp = `https://wa.me/212701896033?text=${encodeURIComponent(say('Bonjour AKABLISHOP, j’ai lu votre guide', 'Hello AKABLISHOP, I read your guide') + (text ? ` « ${text.name} »` : '') + say(' et j’aimerais un conseil.', ' and I would like some advice.'))}`;

  return (
    <article className="enter-fade mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label={say('Fil d’Ariane', 'Breadcrumb')} className="mb-5 flex flex-wrap gap-x-2 gap-y-1 text-sm text-black/70">
        <Link to="/" onClick={() => { resetFilters(); setActiveTab('home'); }} className={crumb}>{t('Accueil')}</Link>
        <span aria-hidden="true">/</span>
        {text
          ? <Link to={guidePath(null)} onClick={() => openGuide(null)} className={crumb}>{HUB[language()].name}</Link>
          : <span>{HUB[language()].name}</span>}
      </nav>

      <h1 className="title title-bar font-display [text-wrap:balance]">{head.h1}</h1>

      <p className="mt-6 max-w-3xl border-l-4 border-brand pl-4 text-base font-medium leading-relaxed text-black sm:pl-5 sm:text-xl sm:leading-relaxed">{head.answer}</p>

      {guide && text && (
        <>
          {guide.products.length > 0 && (
            <section className="mt-10">
              <h2 className="title font-display">{say('Notre sélection', 'Our picks')}</h2>
              <p className="mt-2 text-sm text-black/70">{say('Prix en dirhams, TVA incluse. Livraison gratuite dès 2 000 DH.', 'Prices in Moroccan dirhams, VAT included. Free delivery from 2,000 MAD.')}</p>
              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {guidePicks(guide, products).map(({ i, product }) => (
                  <li key={product.id} className="card grid grid-cols-[104px_1fr] gap-4 rounded-2xl p-3 sm:grid-cols-[148px_1fr] sm:p-4">
                    <div className="flex aspect-square items-center justify-center self-start rounded-xl bg-mist p-2.5">
                      <img src={product.image} alt={generateSeoAltText(product)} width={148} height={148} loading="lazy" decoding="async" className="h-full w-full object-contain mix-blend-multiply" />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <p className="w-fit rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-black">{text.picks[i][0]}</p>
                      <h3 className="mt-2 text-base font-bold leading-snug text-black">
                        <Link to={productPath(product)} onClick={() => openProduct(product)} className="decoration-brand decoration-2 underline-offset-4 hover:underline">{product.name}</Link>
                      </h3>
                      <p className="mt-1 font-display text-xl font-extrabold text-black">{num(product.price)} <span className="text-sm font-semibold">{t('DH')}</span></p>
                      <p className="mt-1.5 text-sm leading-relaxed text-black/80">{text.picks[i][1]}</p>
                      <Link to={productPath(product)} onClick={() => openProduct(product)} aria-label={`${t('Voir le produit')} : ${product.name}`} className="btn-c mt-3 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl px-4 text-sm font-bold">
                        {t('Voir le produit')}<ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10">
            <h2 className="title font-display">{guide.products.length ? say('Avant d’acheter', 'Before you buy') : say('Comment acheter', 'How to buy')}</h2>
            <dl className="mt-5 grid gap-6 md:grid-cols-3">
              {text.advice.map(([name, body]) => (
                <div key={name} className="border-t-2 border-brand pt-3">
                  <dt className="text-base font-bold text-black">{name}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-black/80">{body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-10">
            <h2 className="title font-display">{say('Questions fréquentes', 'Common questions')}</h2>
            <div className="mt-4 max-w-3xl divide-y divide-black/10">
              {text.questions.map(([question, answer]) => (
                <div key={question} className="py-4">
                  <h3 className="text-base font-bold text-black">{question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-black/80 sm:text-base">{answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-2xl bg-mist p-5 sm:p-7">
            <h2 className="text-xl font-bold text-black">{say('Vous hésitez encore ?', 'Still not sure?')}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-black/80 sm:text-base">{say('Dites-nous ce que vous voulez filmer et votre budget. Nous vous répondons sur WhatsApp.', 'Tell us what you want to shoot and your budget. We will answer on WhatsApp, in English.')}</p>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-main btn-y mt-4"><MessageCircle className="h-4 w-4" />{say('Demander conseil', 'Ask for advice')}</a>
            <p className="mt-5 flex flex-wrap gap-2">
              {guide.shelves.map(slug => (
                <Link key={slug} to={categoryPath(slug)} onClick={() => openShelf(slug)} className="btn-o inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold">{sections()[slug].name}</Link>
              ))}
            </p>
          </section>
        </>
      )}

      <section className="mt-10">
        {text && <h2 className="title font-display">{say('Autres guides', 'More guides')}</h2>}
        {!text && <h2 className="sr-only">{say('Tous les guides', 'All guides')}</h2>}
        <ul className={`${text ? 'mt-4' : ''} divide-y divide-black/10 border-y border-black/10`}>
          {others.map(g => (
            <li key={g.key}>
              <Link to={guidePath(g.key)} onClick={() => openGuide(g.key)} className="group flex min-h-[56px] items-center justify-between gap-4 py-3 text-base font-semibold text-black">
                <span className="decoration-brand decoration-2 underline-offset-4 group-hover:underline">{g[language()].name}</span>
                <ArrowRight className="h-5 w-5 flex-shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
};
