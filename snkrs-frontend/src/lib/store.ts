import { available, productById } from './catalog';

export const STORAGE_KEY = 'snkrs.showcase.v1';
export const MAX_QUANTITY = 5;
export const MAX_COMPARISON = 3;
export const MAX_ORDERS = 30;
export const MAX_CART_LINES = 100;
export const FREE_SHIPPING_THRESHOLD = 15000;
export const SHIPPING_COST = 800;
export const DISCOUNT_CODE = 'ROTATION10';
export const DISCOUNT_RATE = 0.1;
export interface CartItem {
  productId: string;
  size: number;
  quantity: number;
}
export interface Order {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}
export interface Store {
  version: 1;
  cart: CartItem[];
  saved: string[];
  compare: string[];
  orders: Order[];
}
export const emptyStore = (): Store => ({
  version: 1,
  cart: [],
  saved: [],
  compare: [],
  orders: [],
});

function validItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as CartItem;
  const product = productById.get(item.productId);
  return (
    !!product &&
    available(product, item.size) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    item.quantity <= MAX_QUANTITY
  );
}
function cleanItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value
    .filter(validItem)
    .filter((item) => {
      const key = `${item.productId}:${item.size}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, MAX_CART_LINES)
    .map(({ productId, size, quantity }) => ({ productId, size, quantity }));
}
const validIds = (value: unknown) =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter((id): id is string => typeof id === 'string' && productById.has(id)),
        ),
      ]
    : [];

export function sanitizeStore(value: unknown): Store {
  const fallback = emptyStore();
  if (!value || typeof value !== 'object' || (value as Store).version !== 1) return fallback;
  const state = value as Store;
  const orders = Array.isArray(state.orders)
    ? state.orders
        .filter(
          (order) =>
            order &&
            typeof order.id === 'string' &&
            /^SNK-/.test(order.id) &&
            order.id.length < 60 &&
            typeof order.createdAt === 'string' &&
            Number.isFinite(Date.parse(order.createdAt)) &&
            ['subtotal', 'discount', 'shipping', 'total'].every(
              (key) =>
                Number.isSafeInteger(order[key as keyof Order]) &&
                Number(order[key as keyof Order]) >= 0,
            ) &&
            Array.isArray(order.items) &&
            order.items.length > 0 &&
            order.items.every(validItem) &&
            order.total === order.subtotal - order.discount + order.shipping,
        )
        .slice(0, MAX_ORDERS)
        .map((order) => ({
          id: order.id,
          createdAt: order.createdAt,
          items: cleanItems(order.items),
          subtotal: order.subtotal,
          discount: order.discount,
          shipping: order.shipping,
          total: order.total,
        }))
    : [];
  return {
    version: 1,
    cart: cleanItems(state.cart),
    saved: validIds(state.saved),
    compare: validIds(state.compare).slice(0, MAX_COMPARISON),
    orders,
  };
}

export function loadStore(): { state: Store; warning: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { state: raw ? sanitizeStore(JSON.parse(raw)) : emptyStore(), warning: '' };
  } catch {
    return {
      state: emptyStore(),
      warning:
        'Browser storage is unavailable or damaged. You can still explore; changes may last only for this visit.',
    };
  }
}

export function addItem(cart: CartItem[], productId: string, size: number): CartItem[] {
  const product = productById.get(productId);
  if (!product || !available(product, size)) return cart;
  const existing = cart.find((item) => item.productId === productId && item.size === size);
  if (existing)
    return cart.map((item) =>
      item === existing ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) } : item,
    );
  return [...cart, { productId, size, quantity: 1 }];
}
export function totals(cart: CartItem[], code = '') {
  const subtotal = cart.reduce(
    (sum, item) => sum + (productById.get(item.productId)?.price || 0) * item.quantity,
    0,
  );
  const discount =
    code.toUpperCase().trim() === DISCOUNT_CODE ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function downloadJson(value: unknown, filename: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
