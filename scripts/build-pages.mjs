// Runs after `vite build`. Writes a ready-made HTML file for every page of the shop, from the live
// public catalogue: Google, WhatsApp and visitors get the full content without waiting for JavaScript.
// If the catalogue can't be read the build stops, and the site already online stays as it is.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';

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
async function page(path, full) {
  const { html, meta, count } = app.renderPage(path, { ...data, full });
  let out = withMeta(shell, meta);
  out = out.replace(/(<script type="module")/, () => `<script defer src="${catalogFile}"></script>\n    <script type="module"`);
  out = out.replace('<div id="root"></div>', () => `<div id="root" data-path="${esc(path)}">${html}</div>${full ? `\n    <script>window.__PRODUCT__=${safe(full)}</script>` : ''}`);
  await save(path, out);
  const h1 = (html.match(/<h1[ >]/g) || []).length;
  if (h1 !== 1) problems.push(`${path}: ${h1} H1`);
  if (meta.canonical?.endsWith(path) && meta.robots.startsWith('index')) {
    if (titles.has(meta.title)) problems.push(`Same title: ${titles.get(meta.title)} and ${path}`);
    titles.set(meta.title, path);
  }
  return count;
}

const listPaths = ['/boutique', ...app.CATEGORY_SLUGS.map(app.categoryPath), '/boutique/occasions', '/location-materiel'];
const brands = [...new Set(rows.map(r => r.brand).filter(b => b && b !== 'AKABLISHOP'))].sort();
const paths = ['/', '/contact'];
await page('/');
await page('/contact');
for (const path of [...listPaths, ...brands.map(app.brandPath)]) if (await page(path) > 0) paths.push(path);
await page(app.brandPath('AKABLISHOP')); // unbranded products: linked in the filters, but /boutique is the page for Google
const products = rows.map(app.toProduct);
const productPaths = new Set();
for (let i = 0; i < rows.length; i++) {
  const path = app.productPath(products[i]);
  if (productPaths.has(path)) throw new Error(`Two products share the address ${path}`);
  productPaths.add(path);
  await page(path, rows[i]);
}

// Pages built in the browser: the admin, and products or brands added since the last update
await writeFile(`${dist}/app.html`, shell);
await writeFile(`${dist}/404.html`, put(shell, /(<meta name="robots" content=")[^"]*(")/, 'noindex'));
await writeFile(`${dist}/sitemap.xml`, app.generateSitemapXml(products, paths));
await writeFile(`${dist}/google-merchant-feed.xml`, app.generateGoogleMerchantXml(products));
await rm(ssr, { recursive: true, force: true });
console.log(`✓ ${paths.length + productPaths.size} pages generated (${productPaths.size} products, ${brands.length} brands), sitemap and Google Merchant feed updated`);
if (problems.length) console.warn(`To review:\n- ${problems.join('\n- ')}`);
process.exit(0);
