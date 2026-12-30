// Used only while building: turns each page into ready-made HTML (see scripts/build-pages.mjs)
import { renderToString } from 'react-dom/server';
import App from './App';
import { InitialData, setInitialData } from './seo/initialData';
import { getPageMeta, schemaJson } from './seo/pageMeta';
import { BRANDS } from './data/brands';
import { CATEGORY_SLUGS, SITE_DOMAIN, brandPath, categoryPath, findProduct, parseRoute, productPath, slugify } from './seo/routes';
import { productService } from './services/productService';
import { categoryService } from './services/categoryService';
import { filterCatalogue } from './hooks/useProducts';
import { generateSitemapXml } from './utils/sitemapGenerator';
import { generateGoogleMerchantXml } from './utils/googleMerchantFeed';

export { SITE_DOMAIN, CATEGORY_SLUGS, brandPath, categoryPath, productPath, slugify, BRANDS, generateSitemapXml, generateGoogleMerchantXml, schemaJson };
export const toProduct = (row: any) => productService.mapRowToProduct(row);
export const toCategories = (rows: any[]) => categoryService.mergeCategories(rows);

export function renderPage(path: string, data: InitialData) {
  setInitialData(data);
  const route = parseRoute(path);
  const products = data.products.map(row => toProduct(data.full?.id === row.id ? data.full : row));
  const product = findProduct(route.product, products);
  const list = filterCatalogue(products, route.category, route.brand, route.condition);
  return { html: renderToString(<App route={route} />), meta: getPageMeta(route, product, list), count: list.length };
}
