import { originalName } from '../i18n';
import type { Product } from '../types';

// The database only knows 14 brands: other makers are stored as "AKABLISHOP" or as the brand
// of the camera they fit (a Sigma lens for Sony). Their real maker is in the product's name.
const MAKERS: [string, RegExp][] = ([
  ['7Artisans', '7 ?artisans'], ['Agfaphoto', 'agfaphoto'], ['Atomos', 'atomos'], ['Audio-Technica', 'audio[- ]?technica'], ['BOYA', 'boya'], ['Cayer', 'cayer'], ['Desview', 'desview'], ['E-Image', 'e-image'],
  ['Falcon Eyes', 'falcon eyes'], ['Focusrite', 'focusrite'], ['GVM', 'gvm'], ['JOBY', 'joby'], ['Lenovo', 'lenovo'], ['Movmax', 'movmax'], ['Nanlite', 'nanlite'], ['NiSi', 'nisi'], ['PNY', 'pny'],
  ['Samsung', 'samsung'], ['Samark', 'samark'], ['Seagate', 'seagate'], ['Shure', 'shure'], ['Synco', 'synco'], ['Tilta', 'tilta'], ['Transcend', 'transcend'], ['WD', 'wd'], ['Zoom', 'zoom h\\d'],
  ['Aparo', 'aparo'], ['Aputure', 'aputure|apture'], ['Amaran', 'amaran'], ['Blackmagic Design', 'blackmagic|atem'],
  ['Colbor', 'colbor'], ['Cudy', 'cudy'], ['Feelworld', 'feelworld'], ['Goui', 'goui'], ['Hollyland', 'hollyland'],
  ['Jmary', 'jmary'], ['Kodak', 'kodak'], ['Laowa', 'laowa'], ['Lolobo', 'lolobo'], ['Manfrotto', 'manfrotto'],
  ['NiceFoto', 'nicefoto'], ['Nitze', 'nitze'], ['Pixel', 'pixel'], ['Puluz', 'puluz'], ['Relaxweex', 'relaxweex'],
  ['Sigma', 'sigma'], ['SmallRig', 'small ?rig'], ['Smriti', 'smriti'], ['Tamron', 'tamron'], ['Tolifo', 'tolifo'],
  ['Triopo', 'triopo'], ['Ulanzi', 'ulanzi|vijim|uurig'], ['Viltrox', 'viltrox'], ['Weifeng', 'weifeng'], ['ZGCine', 'zgcine']
] as [string, string][]).map(([name, words]) => [name, new RegExp(`(^|[^a-z0-9])(${words})([^a-z0-9]|$)`, 'i')]);

const known = new Map<string, string>();

// The maker to show to customers. Empty when the shop does not know it.
export const makerOf = (p: Pick<Product, 'name' | 'nameFr' | 'brand'>): string => {
  const name = originalName(p);
  const key = `${p.brand}|${name}`;
  let maker = known.get(key);
  if (maker === undefined) {
    maker = MAKERS.find(([, words]) => words.test(name))?.[0] ?? (p.brand === 'AKABLISHOP' ? '' : p.brand || '');
    known.set(key, maker);
  }
  return maker;
};
