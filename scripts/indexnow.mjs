// Run by .github/workflows/indexnow.yml once the site is live: sends the changed pages to IndexNow (Bing…).
// The list is made by scripts/build-pages.mjs. The key is public: it only proves the site is ours.
import { readdir, readFile } from 'node:fs/promises';

const site = 'https://www.akablishop.ma';
const key = (await readdir('public')).find(f => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
if ((await readFile(`public/${key}.txt`, 'utf8')).trim() !== key) throw new Error('The key file must contain its own name');
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));

let pages;
for (let i = 0; i < 20; i++) { // visitors may get the old version for a few seconds
  const res = await fetch(`${site}/indexnow.json?${Date.now()}`).catch(() => null);
  if (res?.ok) pages = await res.json().catch(() => null);
  if (pages?.commit === process.env.COMMIT) break;
  pages = null;
  await wait(10);
}
if (!pages) { console.log('This version is not online (a newer one may be): nothing sent'); process.exit(0); }
console.log(`${pages.changed.length} pages changed\n${pages.changed.slice(0, 50).join('\n')}`);
if (!pages.changed.length) process.exit(0);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: pages.changed.slice(0, 10000).map(path => encodeURI(site + path)) })
});
console.log(`IndexNow answered ${res.status} ${await res.text()}`);
if (!res.ok) process.exit(1);
