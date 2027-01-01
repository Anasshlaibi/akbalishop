// Facebook and Instagram only accept JPEG or PNG photos of at least 500 x 500 pixels, and ours are WebP.
// Writes one white square JPEG of each product's main photo in dist/meta/, for the Meta catalogue file.
// The file name follows the content: Meta only notices a new photo when its address changes.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

async function load(image, site, dist) {
  const url = new URL(image, site);
  if (url.hostname.replace(/^www\./, '') === new URL(site).hostname.replace(/^www\./, '')) return readFile(join(dist, decodeURIComponent(url.pathname)));
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(done => setTimeout(done, 1000 * attempt));
    }
  }
}

// A photo that fails only leaves its own product out of the file, it never stops the build
export async function metaPhotos(products, site, dist) {
  await mkdir(join(dist, 'meta'), { recursive: true });
  const photos = {};
  const failed = [];
  const queue = [...products];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      try {
        const source = await load(p.image, site, dist);
        const { width, height } = await sharp(source).metadata();
        const side = Math.min(1000, Math.max(600, width, height));
        const jpeg = await sharp(source).rotate().flatten({ background: '#fff' })
          .resize(side, side, { fit: 'contain', background: '#fff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
        const path = `/meta/${createHash('sha256').update(jpeg).digest('hex').slice(0, 16)}.jpg`;
        await writeFile(join(dist, path), jpeg);
        photos[p.id] = path;
      } catch (error) {
        failed.push(`${p.name}: ${error.message}`);
      }
    }
  }));
  return { photos, failed };
}
