import React, { useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import { getPageMeta, hreflang, schemaJson } from '../../seo/pageMeta';

const setTag = (tag: 'meta' | 'link', key: string, name: string, attr: string, value: string | null) => {
  let el = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (value === null) { el?.remove(); return; }
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

// Keeps the title, description, official address and structured data right on every page
export const MetaManager: React.FC = () => {
  const { currentRoute, selectedProduct, filteredProducts, isLoading } = useShop();
  const { tab, category, brand, condition, guide } = currentRoute;

  useEffect(() => {
    if (isLoading && filteredProducts.length === 0) return;
    if (tab === 'product' && !selectedProduct && isLoading) return;
    const meta = getPageMeta(currentRoute, selectedProduct, filteredProducts);
    document.title = meta.title;
    setTag('meta', 'name', 'description', 'content', meta.description);
    setTag('meta', 'name', 'robots', 'content', meta.robots);
    setTag('link', 'rel', 'canonical', 'href', meta.canonical);
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
    hreflang(meta).forEach(([lang, url]) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = lang;
      link.href = url;
      document.head.appendChild(link);
    });
    setTag('meta', 'property', 'og:type', 'content', meta.type);
    setTag('meta', 'property', 'og:url', 'content', meta.canonical);
    setTag('meta', 'property', 'og:title', 'content', meta.title);
    setTag('meta', 'property', 'og:description', 'content', meta.description);
    setTag('meta', 'property', 'og:image', 'content', meta.image);
    setTag('meta', 'name', 'twitter:title', 'content', meta.title);
    setTag('meta', 'name', 'twitter:description', 'content', meta.description);
    setTag('meta', 'name', 'twitter:image', 'content', meta.image);

    let script = document.getElementById('page-schema') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'page-schema';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = schemaJson(meta.schema);
  }, [tab, category, brand, condition, guide, selectedProduct, filteredProducts, isLoading]);

  return null;
};
