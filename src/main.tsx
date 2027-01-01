import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { setInitialData } from './seo/initialData';
import { Route, isEnglishPath, parseRoute } from './seo/routes';
import { loadGuides } from './guides/store';
import { language, preview, setLanguage } from './i18n';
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
const app = (route?: Route) => <React.StrictMode><App key={language()} route={route} /></React.StrictMode>;
const english = () => import('./i18n/en').then(m => m.EN);

// Ready-made page: keep what is already on screen and make it interactive.
// Any other address (admin, a product added since the last update) is built here.
const made = root.dataset.path;
const here = parseRoute(window.location.pathname, window.location.search);
const same = made !== undefined && isEnglishPath(made) === isEnglishPath(window.location.pathname) && JSON.stringify(parseRoute(made)) === JSON.stringify(here);
if (window.__CATALOG__) {
  setInitialData({ ...window.__CATALOG__, full: window.__PRODUCT__ });
}

const start = () => {
  if (same && window.__CATALOG__) {
    ReactDOM.hydrateRoot(root, app());
    return;
  }
  root.replaceChildren();
  let page = ReactDOM.createRoot(root);
  page.render(app());
  // The private preview has one address, so its language changes in place
  if (window.__NO_ROUTES__) preview.switchTo = async (next, route) => {
    setLanguage(next, next === 'en' ? await english() : null);
    document.documentElement.lang = next;
    page.unmount();
    page = ReactDOM.createRoot(root);
    page.render(app(route as Route));
    window.scrollTo(0, 0);
  };
};

const guide = here.tab === 'guide' ? loadGuides() : Promise.resolve();
if (isEnglishPath(window.location.pathname)) {
  // The page is already readable: its words are only needed to make it interactive
  Promise.all([english(), guide]).then(([words]) => {
    setLanguage('en', words);
    document.documentElement.lang = 'en';
    start();
  }, error => console.error('English words not loaded:', error));
} else if (here.tab === 'guide') guide.then(start, error => console.error('Guides not loaded:', error));
else start();
