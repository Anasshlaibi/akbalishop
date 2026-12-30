import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { setInitialData } from './seo/initialData';
import { parseRoute } from './seo/routes';
import './index.css';

// Dynamically inject Google Search Console verification tag for SEO
if (typeof document !== 'undefined') {
  const codes = ['koj9qyb3-MhN6eOLvz06NUHiACUkJlf5ZWP1OmycCPA', 'googlef500946794c8c9e8'];
  codes.forEach(code => {
    if (!document.querySelector(`meta[content="${code}"]`)) {
      const meta = document.createElement('meta');
      meta.name = 'google-site-verification';
      meta.content = code;
      document.head.appendChild(meta);
    }
  });
}

const root = document.getElementById('root')!;
const app = <React.StrictMode><App /></React.StrictMode>;

// Ready-made page: keep what is already on screen and make it interactive.
// Any other address (admin, a product added since the last update) is built here.
const made = root.dataset.path;
const here = parseRoute(window.location.pathname, window.location.search);
const same = made !== undefined && JSON.stringify(parseRoute(made)) === JSON.stringify(here);
if (window.__CATALOG__) {
  setInitialData({ ...window.__CATALOG__, full: window.__PRODUCT__ });
}
if (same && window.__CATALOG__) {
  ReactDOM.hydrateRoot(root, app);
} else {
  root.replaceChildren();
  ReactDOM.createRoot(root).render(app);
}
