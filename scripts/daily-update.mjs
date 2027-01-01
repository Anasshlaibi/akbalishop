// Run every night by .github/workflows/daily-update.yml, after a complete build.
// Writes catalogue-update.json when the shop's pages differ from the version online: saving that file
// to main makes Vercel publish a new version. Nothing changed: no file, no new version.
import { readFile, writeFile } from 'node:fs/promises';

const MOST_REMOVED = 50; // more pages gone in one day looks like a mistake: stop, a person must look
const { changed, marks } = JSON.parse(await readFile('dist/indexnow.json', 'utf8'));
const removed = changed.filter(path => !marks[path]);
console.log(`${changed.length} pages to refresh, ${removed.length} of them removed\n${changed.slice(0, 50).join('\n')}`);
if (removed.length > MOST_REMOVED) throw new Error(`${removed.length} pages would disappear: the site stays as it is`);
if (changed.length) await writeFile('catalogue-update.json', JSON.stringify({ date: new Date().toISOString().slice(0, 16), pages: changed.length }) + '\n');
