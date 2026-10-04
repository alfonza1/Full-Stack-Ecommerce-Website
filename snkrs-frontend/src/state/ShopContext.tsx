import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  addItem,
  emptyStore,
  loadStore,
  MAX_QUANTITY,
  MAX_COMPARISON,
  MAX_ORDERS,
  sanitizeStore,
  STORAGE_KEY,
  totals,
  type Store,
} from '../lib/store';
import { available, productById } from '../lib/catalog';

function useShopState() {
  const [initial] = useState(loadStore);
  const [state, setState] = useState<Store>(initial.state);
  const [warning, setWarning] = useState(initial.warning);
  const [toast, setToast] = useState('');
  const stateRef = useRef(state);
  stateRef.current = state;
  const update = (transform: (current: Store) => Store) => {
    const next = transform(stateRef.current);
    stateRef.current = next;
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setWarning(
        'Your browser could not save this change. Keep this tab open or download your collection from Saved.',
      );
    }
  };
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const next = event.newValue ? sanitizeStore(JSON.parse(event.newValue)) : emptyStore();
        stateRef.current = next;
        setState(next);
      } catch {
        setWarning('A saved update could not be read. This tab still has your current collection.');
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(''), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  const toggle = (key: 'saved' | 'compare', id: string) => {
    if (!productById.has(id)) return;
    const list = stateRef.current[key];
    if (key === 'compare' && !list.includes(id) && list.length >= MAX_COMPARISON) {
      setToast(`Compare up to ${MAX_COMPARISON} pairs. Remove a pair to add another.`);
      return;
    }
    update((current) => ({
      ...current,
      [key]: list.includes(id) ? list.filter((value) => value !== id) : [...list, id],
    }));
    setToast(
      list.includes(id)
        ? 'Pair removed.'
        : key === 'saved'
          ? 'Saved to your rotation.'
          : 'Added to comparison.',
    );
  };
  const add = (id: string, size: number) => {
    const product = productById.get(id);
    if (!product || !available(product, size)) return;
    const existing = stateRef.current.cart.find(
      (item) => item.productId === id && item.size === size,
    );
    if (existing && existing.quantity >= MAX_QUANTITY) {
      setToast(`Limit of ${MAX_QUANTITY} per size in the demo.`);
      return;
    }
    update((current) => ({ ...current, cart: addItem(current.cart, id, size) }));
    setToast('Added to your bag.');
  };
  const quantity = (id: string, size: number, value: number) => {
    if (!Number.isInteger(value) || value < 0 || value > MAX_QUANTITY) return;
    update((current) => ({
      ...current,
      cart: current.cart.flatMap((item) =>
        item.productId === id && item.size === size
          ? value
            ? [{ ...item, quantity: value }]
            : []
          : [item],
      ),
    }));
  };
  const checkout = (code: string) => {
    const current = stateRef.current;
    if (!current.cart.length) return null;
    const order = {
      id: `SNK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: [...current.cart],
      ...totals(current.cart, code),
    };
    update((value) => ({
      ...value,
      cart: [],
      orders: [order, ...value.orders].slice(0, MAX_ORDERS),
    }));
    return order.id;
  };
  return {
    state,
    warning,
    toast,
    toggle,
    add,
    quantity,
    checkout,
    setToast,
    reset: () => update(() => emptyStore()),
  };
}
const ShopContext = createContext<ReturnType<typeof useShopState> | null>(null);
export function ShopProvider({ children }: { children: ReactNode }) {
  const value = useShopState();
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error('ShopProvider is required');
  return value;
}
