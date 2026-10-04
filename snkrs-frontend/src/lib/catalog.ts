import data from '../data/catalog.json';

export interface Product {
  id: string;
  brand: string;
  name: string;
  colorway: string;
  price: number;
  originalPrice: number | null;
  sku: string;
  color: string;
  silhouette: string;
  tags: string[];
  description: string;
  material: string;
  cushion: string;
  badge: string;
  sizes: number[];
  unavailableSizes: number[];
  image: string;
  imageSource: string;
  sourceUrl: string;
  featured: boolean;
}
export const products: Product[] = data;
export const productById = new Map(products.map((product) => [product.id, product]));
export const brands = [...new Set(products.map((product) => product.brand))];
export const money = (cents: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
export const imageUrl = (product: Product) => `${import.meta.env.BASE_URL}${product.image}`;
export const available = (product: Product, size: number) =>
  product.sizes.includes(size) && !product.unavailableSizes.includes(size);
export const productText = (product: Product) =>
  `${product.brand} ${product.name} ${product.colorway} ${product.color} ${product.silhouette} ${product.tags.join(' ')} ${product.description} ${product.cushion}`;

export function filterProducts(params: URLSearchParams, source = products) {
  const terms = (params.get('q') || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  const brand = params.get('brand');
  const style = params.get('style');
  const max = Number(params.get('max'));
  const size = Number(params.get('size'));
  const filtered = source.filter((product) => {
    const text = productText(product).toLowerCase();
    return (
      terms.every((term) => text.includes(term)) &&
      (!brand || product.brand === brand) &&
      (!style || product.silhouette === style || product.tags.includes(style)) &&
      (!max || product.price <= max * 100) &&
      (!size || available(product, size)) &&
      (params.get('sale') !== 'true' || product.originalPrice !== null)
    );
  });
  switch (params.get('sort')) {
    case 'price-asc':
      return filtered.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return filtered.sort((a, b) => b.price - a.price);
    case 'name':
      return filtered.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return filtered;
  }
}
