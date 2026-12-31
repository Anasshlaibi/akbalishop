export interface Brand {
  id: string;
  name: string;
  logo: string;
  /** Size on a computer, in pixels: chosen so that every logo looks equally big */
  width: number;
  height: number;
}

const brand = (id: string, name: string, logo: string, width: number, height: number): Brand => ({ id, name, logo, width, height });

// Black logos on a transparent background, in the order they pass on the homepage
export const BRANDS: Brand[] = [
  brand('sony', 'Sony', '/wp-content/uploads/brands/sony.webp', 153, 27),
  brand('canon', 'Canon', '/wp-content/uploads/brands/canon.webp', 139, 29),
  brand('nikon', 'Nikon', '/wp-content/uploads/brands/nikon.webp', 118, 33),
  brand('fujifilm', 'Fujifilm', '/wp-content/uploads/brands/fujifilm.webp', 94, 49),
  brand('dji', 'DJI', '/wp-content/uploads/brands/dji.webp', 76, 45),
  brand('godox', 'Godox', '/wp-content/uploads/brands/godox.webp', 118, 33),
  brand('rode', 'Røde', '/wp-content/uploads/brands/rode.webp', 118, 33),
  brand('insta360', 'Insta360', '/wp-content/uploads/brands/insta360.webp', 139, 29),
  brand('aputure', 'Aputure', '/wp-content/uploads/brands/aputure.webp', 126, 31),
  brand('lexar', 'Lexar', '/wp-content/uploads/brands/lexar.webp', 116, 33),
  brand('audio-technica', 'Audio-Technica', '/wp-content/uploads/brands/audio-technica.webp', 184, 40),
  brand('hollyland', 'Hollyland', '/wp-content/uploads/brands/hollyland.webp', 139, 29),
  brand('kfconcept', 'K&F Concept', '/wp-content/uploads/brands/kfconcept.webp', 44, 47),
  brand('sandisk', 'SanDisk', '/wp-content/uploads/brands/sandisk.webp', 142, 28),
  brand('manfrotto', 'Manfrotto', '/wp-content/uploads/brands/manfrotto.webp', 147, 28),
  brand('shure', 'Shure', '/wp-content/uploads/brands/shure.webp', 153, 27),
  brand('kodak', 'Kodak', '/wp-content/uploads/brands/kodak.webp', 50, 43),
  brand('sigma', 'Sigma', '/wp-content/uploads/brands/sigma.webp', 137, 29),
  brand('gopro', 'GoPro', '/wp-content/uploads/brands/gopro.webp', 116, 33),
  brand('tamron', 'Tamron', '/wp-content/uploads/brands/tamron.webp', 156, 27)
];
