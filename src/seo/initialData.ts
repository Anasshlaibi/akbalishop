// Pages are generated with their content at build time. The browser starts from that same
// data (public/catalogue snapshot), then the live catalogue replaces it a moment later.
export interface InitialData {
  products: any[];   // database rows, without the long texts
  categories: any[];
  slides: any[];
  full?: any;        // complete row of the product shown on this page, with its English address (en_path)
  year: number;
}

declare global {
  interface Window { __CATALOG__?: InitialData; __PRODUCT__?: any; __NO_ROUTES__?: boolean }
}

let data: InitialData | null = null;
export const setInitialData = (next: InitialData | null) => { data = next; };
export const getInitialData = () => data;
