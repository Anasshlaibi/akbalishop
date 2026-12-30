import { HeroSlide } from '../types';

// Banner slides being tried on the preview only. The live site keeps reading its slides from the
// database. When the owner approves: save these as the "announcement" slides there, then delete this file.

const slide = (sortOrder: number, id: string, productId: string, badge: string, title: string, subtitle: string, image: string): HeroSlide => ({
  id, productId, badge, title, subtitle, image, sortOrder,
  type: 'announcement', price: '', ctaText: 'Découvrir maintenant', isActive: true
});

export const PREVIEW_ANNOUNCEMENTS: HeroSlide[] = [
  slide(1, 'announcement-sony-a7v', 'prod-1786663909701', 'Hybride plein format', 'Sony Alpha 7 V', 'Un seul boîtier pour vos photos et vos vidéos.', 'https://rnngcrvefxfbbnamkfkc.supabase.co/storage/v1/object/public/products/products/sony-alpha-7-mark-v-boitier-nu-899103.webp'),
  slide(2, 'announcement-canon-c50', 'prod-1786886195469', 'Caméra cinéma', 'Canon EOS C50', 'Le cinéma 7K plein format, dans la main.', 'https://rnngcrvefxfbbnamkfkc.supabase.co/storage/v1/object/public/products/products/canon-eos-c50-7k-full-frame-188923.webp'),
  slide(3, 'announcement-osmo-pocket-4', 'nd-filtre-sony-62mm', 'Caméra de poche', 'DJI Osmo Pocket 4', 'Des images stables, partout où vous allez.', 'https://rnngcrvefxfbbnamkfkc.supabase.co/storage/v1/object/public/products/products/dji-osmo-pocket-4-standard-combo-715230.webp'),
  slide(4, 'announcement-lenses', 'prod-1787012912202', 'Flash extérieur', 'Godox AD600Pro TTL', 'La puissance du studio, même en extérieur.', 'https://rnngcrvefxfbbnamkfkc.supabase.co/storage/v1/object/public/products/products/godox-flash-exterieur-ad600pro-ttl-909620.webp'),
  slide(5, 'announcement-canon', 'prod-1786885798092', 'Nouveauté', 'Godox ML100R', 'Toutes les couleurs, dans un projecteur compact.', 'https://rnngcrvefxfbbnamkfkc.supabase.co/storage/v1/object/public/products/products/projecteur-led-godox-ml100r-110-w-rgbww-783249.webp')
];
