// Used only while building: turns each page into ready-made HTML (see scripts/build-pages.mjs)
import { renderToString } from 'react-dom/server';
import App from './App';
import { InitialData, setInitialData } from './seo/initialData';
import { getPageMeta, hreflang, schemaJson } from './seo/pageMeta';
import { BRANDS } from './data/brands';
import { CATEGORY_SLUGS, SITE_DOMAIN, brandPath, categoryPath, findProduct, guidePath, isEnglishPath, localPath, parseRoute, productPath, slugify } from './seo/routes';
import { productService } from './services/productService';
import { categoryService } from './services/categoryService';
import { filterCatalogue } from './hooks/useProducts';
import * as guides from './guides';
import { guidePicks, setGuides } from './guides/store';
import { Lang, missing, setLanguage } from './i18n';
import { EN } from './i18n/en';
import { stillFrench } from './i18n/names';
import { generateSitemapXml } from './utils/sitemapGenerator';
import { generateGoogleMerchantXml } from './utils/googleMerchantFeed';
import { generateMetaCatalogueXml } from './utils/metaCatalogue';

setGuides(guides);
const { GUIDES } = guides;
export { GUIDES, guidePicks, guidePath, missing, stillFrench, hreflang, localPath, SITE_DOMAIN, CATEGORY_SLUGS, brandPath, categoryPath, productPath, slugify, BRANDS, generateSitemapXml, generateGoogleMerchantXml, generateMetaCatalogueXml, schemaJson };
export const speak = (lang: Lang) => setLanguage(lang, lang === 'en' ? EN : null);
export const toProduct = (row: any) => productService.mapRowToProduct(row);
export const toCategories = (rows: any[]) => categoryService.mergeCategories(rows);

export function renderPage(path: string, data: InitialData) {
  speak(isEnglishPath(path) ? 'en' : 'fr');
  setInitialData(data);
  const route = parseRoute(path);
  const products = data.products.map(row => toProduct(data.full?.id === row.id ? data.full : row));
  const product = findProduct(route.product, products);
  const list = filterCatalogue(products, route.category, route.brand, route.condition);
  return { html: renderToString(<App route={route} />), meta: getPageMeta(route, product, list), count: list.length };
}
