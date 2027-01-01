// Runs after `vite build`. Writes a ready-made HTML file for every page of the shop, from the live
// public catalogue: Google, WhatsApp and visitors get the full content without waiting for JavaScript.
// If the catalogue can't be read the build stops, and the site already online stays as it is.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';
import { metaPhotos } from './meta-photos.mjs';

const dist = 'dist';
const ssr = 'node_modules/.akabli-pages';
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: ssr, emptyOutDir: true, copyPublicDir: false } });
const app = await import(pathToFileURL(join(process.cwd(), ssr, 'entry-server.js')).href);

// --- Public catalogue
const source = await readFile('src/lib/supabase.ts', 'utf8');
const env = loadEnv('production', process.cwd(), 'VITE_');
const url = env.VITE_SUPABASE_URL || source.match(/defaultUrl = '([^']+)'/)[1];
const key = env.VITE_SUPABASE_ANON_KEY || source.match(/defaultKey = '([^']+)'/)[1];
async function readPage(table, offset) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${url}/rest/v1/${table}?select=*&order=${table === 'products' ? 'created_at.asc,id.asc' : 'id.asc'}&limit=1000&offset=${offset}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(done => setTimeout(done, 1500 * attempt));
    }
  }
}
async function read(table) { // the database answers 1,000 rows at a time
  const rows = [];
  for (;;) {
    const page = await readPage(table, rows.length);
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}
const [allRows, categoryRows] = await Promise.all([read('products'), read('categories')]);
// Products waiting for the owner's yes: shown on the private preview only, never on the live site
if (process.env.VERCEL_ENV === 'preview') {
  const known = new Set(allRows.map(r => r.id));
  const waiting = JSON.parse(await readFile('catalogue-import/products.json', 'utf8').catch(() => '[]'));
  allRows.push(...waiting.filter(r => !known.has(r.id)));
}
const config = allRows.find(r => r.id === '__hero_slides_config__');
const rows = allRows.filter(r => r.id !== '__hero_slides_config__' && r.name);
if (rows.length < 20) throw new Error(`Only ${rows.length} products received, pages not generated`);

// The lists only need the short facts of each product
const FIELDS = ['id', 'slug', 'name', 'brand', 'category', 'price', 'old_price', 'rating', 'review_count', 'in_stock', 'is_active', 'is_new', 'is_occasion', 'is_rental', 'rental_price_per_day', 'image', 'short_description', 'seo_alt_text', 'seo_noindex', 'updated_at'];
const lean = rows.map(row => Object.fromEntries(FIELDS.filter(f => row[f] !== null && row[f] !== undefined && row[f] !== false || f === 'in_stock').map(f => [f, f === 'short_description' ? String(row[f] || '').slice(0, 170) : row[f]])));
const data = {
  products: lean,
  categories: app.toCategories(categoryRows),
  slides: config ? JSON.parse(config.description) : [],
  year: new Date().getFullYear()
};
const safe = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
const catalog = `window.__CATALOG__=${safe(data)}`;
const catalogFile = `/assets/catalogue-${createHash('sha256').update(catalog).digest('hex').slice(0, 8)}.js`;
await writeFile(dist + catalogFile, catalog);

// --- HTML
const template = await readFile(`${dist}/index.html`, 'utf8');
const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const font = (await readFile(dist + template.match(/href="(\/assets\/[^"]+\.css)"/)[1], 'utf8')).match(/\/assets\/archivo-latin-(?!ext)[\w-]+\.woff2/)?.[0];
if (!font) throw new Error('Font file not found');
const shell = template
  .replace('</title>', `</title>\n    <link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin />`);

// English pages: same shell, in English, with their dictionary loading early
const words = (await readdir(`${dist}/assets`)).find(f => /^en-[\w-]+\.js$/.test(f));
if (!words) throw new Error('English dictionary not found');
const ENGLISH = [
  ['<html lang="fr"', '<html lang="en"'],
  ['content="fr_MA"', 'content="en_US"'],
  ['"description": "Vente et location de matériel photo et vidéo professionnel à Marrakech : caméras, objectifs, éclairage studio, son et stabilisateurs."', '"description": "Camera store in Marrakech: cameras, lenses, studio lighting, audio and gimbals, with delivery anywhere in Morocco."'],
  ['"Paiement à la livraison, virement bancaire"', '"Cash on delivery, bank transfer"'],
  ['"name": "Maroc"', '"name": "Morocco"'],
  ['</title>', `</title>\n    <link rel="modulepreload" href="/assets/${words}" crossorigin />`]
];
const englishShell = ENGLISH.reduce((html, [fr, en]) => {
  if (!html.includes(fr)) throw new Error(`Missing in index.html: ${fr}`);
  return html.replace(fr, en);
}, shell);

function put(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`Missing in index.html: ${pattern}`);
  return html.replace(pattern, (_, a, b) => a + esc(value) + b);
}
function withMeta(html, meta) {
  html = put(html, /(<title>)[^<]*(<\/title>)/, meta.title);
  for (const [attr, name, value] of [
    ['name', 'description', meta.description], ['name', 'robots', meta.robots],
    ['property', 'og:type', meta.type], ['property', 'og:title', meta.title], ['property', 'og:description', meta.description], ['property', 'og:image', meta.image],
    ['name', 'twitter:title', meta.title], ['name', 'twitter:description', meta.description], ['name', 'twitter:image', meta.image]
  ]) html = put(html, new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), value);
  const extra = [];
  if (meta.canonical) extra.push(`<link rel="canonical" href="${esc(meta.canonical)}" />`, `<meta property="og:url" content="${esc(meta.canonical)}" />`);
  extra.push(...app.hreflang(meta).map(([lang, url]) => `<link rel="alternate" hreflang="${lang}" href="${esc(url)}" />`));
  if (meta.schema.length) extra.push(`<script id="page-schema" type="application/ld+json">${app.schemaJson(meta.schema)}</script>`);
  return html.replace('</head>', () => `  ${extra.join('\n    ')}\n  </head>`);
}
async function save(path, html) {
  const file = join(dist, path === '/' ? 'index.html' : `${path.slice(1)}/index.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const problems = [];
const titles = new Map();
const marks = {}; // what each page says to search engines, to know later which pages changed
const mark = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 8);
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
async function page(path, full) {
  const { html, meta, count } = app.renderPage(path, { ...data, full });
  app.speak('fr'); // the rest of this file works in French
  let out = withMeta(path.startsWith('/en') ? englishShell : shell, meta);
  out = out.replace(/(<script type="module")/, () => `<script defer src="${catalogFile}"></script>\n    <script type="module"`);
  out = out.replace('<div id="root"></div>', () => `<div id="root" data-path="${esc(path)}">${html}</div>${full ? `\n    <script>window.__PRODUCT__=${safe(full)}</script>` : ''}`);
  await save(path, out);
  if (meta.canonical?.endsWith(path) && meta.robots.startsWith('index')) marks[path] = mark(full ? [meta, full.specs] : [meta, text(html.slice(html.indexOf('<main'), html.indexOf('</main>')))]);
  const h1 = (html.match(/<h1[ >]/g) || []).length;
  if (h1 !== 1) problems.push(`${path}: ${h1} H1`);
  if (meta.canonical?.endsWith(path) && meta.robots.startsWith('index')) {
    const title = (path.startsWith('/en') ? 'en ' : '') + meta.title; // the two languages may share a product's name
    if (titles.has(title)) problems.push(`Same title: ${titles.get(title)} and ${path}`);
    titles.set(title, path);
  }
  return count;
}

app.speak('en');
const englishProducts = rows.map(app.toProduct);
const englishPaths = englishProducts.map(p => app.productPath(p));
const english = ['/', '/contact', '/boutique', ...app.CATEGORY_SLUGS, 'occasions'].map(p => p[0] === '/' ? app.localPath(p) : app.categoryPath(p));
app.speak('fr');

const listPaths = ['/boutique', ...app.CATEGORY_SLUGS.map(app.categoryPath), '/boutique/occasions', '/location-materiel'];
const brands = [...new Set(rows.map(r => r.brand).filter(b => b && b !== 'AKABLISHOP'))].sort();
const paths = ['/', '/contact'];
await page('/');
await page('/contact');
for (const path of [...listPaths, ...brands.map(app.brandPath)]) if (await page(path) > 0) paths.push(path);
for (const path of [...english, ...brands.map(b => app.brandPath(b, 'en'))]) if (await page(path) > 0 || /^\/en(\/contact)?$/.test(path)) paths.push(path);
await page(app.brandPath('AKABLISHOP', 'en'));
await page(app.brandPath('AKABLISHOP')); // unbranded products: linked in the filters, but /boutique is the page for Google
const products = rows.map(app.toProduct);
for (const lang of ['fr', 'en']) for (const guide of [null, ...app.GUIDES]) {
  const path = app.guidePath(guide && guide.key, lang);
  await page(path);
  paths.push(path);
  if (lang === 'fr' && guide && app.guidePicks(guide, products).length < guide.products.length) problems.push(`${path}: a product is missing, sold out or over budget`);
}
const productPaths = new Set();
for (let i = 0; i < rows.length; i++) {
  const path = app.productPath(products[i], 'fr');
  if (productPaths.has(path)) throw new Error(`Two products share the address ${path}`);
  productPaths.add(path);
  const full = { ...rows[i], en_path: englishPaths[i], en_index: !englishProducts[i].seoNoindex };
  await page(path, full);
  await page(englishPaths[i], full);
}

// Pages built in the browser: the admin, and products or brands added since the last update
await writeFile(`${dist}/app.html`, shell);
await writeFile(`${dist}/404.html`, put(shell, /(<meta name="robots" content=")[^"]*(")/, 'noindex'));
await writeFile(`${dist}/sitemap.xml`, app.generateSitemapXml(products, paths, englishProducts));
await writeFile(`${dist}/google-merchant-feed.xml`, app.generateGoogleMerchantXml(products));
const { photos, failed } = await metaPhotos(products.filter(p => p.isActive !== false && !p.seoNoindex), app.SITE_DOMAIN, dist);
await writeFile(`${dist}/meta-catalogue.xml`, app.generateMetaCatalogueXml(products, photos));
problems.push(...failed.map(text => `Photo missing for Facebook: ${text}`));

// Compared with the version online now: new, changed and removed pages, for scripts/indexnow.mjs
const before = process.env.VERCEL_ENV === 'preview' ? null
  : await fetch(`${app.SITE_DOMAIN}/indexnow.json`, { signal: AbortSignal.timeout(20000) }).then(r => (r.ok ? r.json() : r.status === 404 ? { first: true } : null)).catch(() => null);
const changed = before?.marks ? [...new Set([...Object.keys(marks), ...Object.keys(before.marks)])].filter(path => marks[path] !== before.marks[path])
  : before?.first ? paths : []; // the first time: the main pages, Bing already has the products from the sitemap
await writeFile(`${dist}/indexnow.json`, JSON.stringify({ commit: process.env.VERCEL_GIT_COMMIT_SHA || '', changed, marks }));
await rm(ssr, { recursive: true, force: true });
app.missing.forEach(text => problems.push(`No English for: ${text}`));
englishProducts.forEach(p => { if (app.stillFrench(p.name)) problems.push(`French words in an English name: ${p.name}`); });
console.log(`${changed.length} pages changed since the version online`);
console.log(`✓ ${paths.length + productPaths.size * 2} pages generated (${productPaths.size} products in two languages, ${brands.length} brands), sitemap and Google Merchant feed updated`);
if (problems.length) console.warn(`To review:\n- ${problems.join('\n- ')}`);
process.exit(0);
