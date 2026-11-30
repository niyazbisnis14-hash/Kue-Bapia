import { useCallback, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, type Product } from '../data/products';

const STORAGE_KEY = 'toko_kue_bakpia_cart_v1';

interface StoredCartItem {
  productId: string;
  quantity: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

function loadCartFromStorage(): StoredCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    return parsed
      .filter(
        (entry): entry is StoredCartItem =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof (entry as StoredCartItem).productId === 'string' &&
          validIds.has((entry as StoredCartItem).productId) &&
          typeof (entry as StoredCartItem).quantity === 'number' &&
          Number.isInteger((entry as StoredCartItem).quantity) &&
          (entry as StoredCartItem).quantity > 0
      )
      .map((entry) => ({
        productId: entry.productId,
        quantity: Math.min(entry.quantity, 99),
      }));
  } catch {
    return [];
  }
}

export function useCart() {
  const [storedItems, setStoredItems] = useState<StoredCartItem[]>(() => loadCartFromStorage());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedItems));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [storedItems]);

  const items = useMemo<CartItem[]>(() => {
    return storedItems
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          subtotal: product.price * entry.quantity,
        };
      })
      .filter((item): item is CartItem => item !== null);
  }, [storedItems]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.subtotal, 0),
    [items]
  );

  const addItem = useCallback((productId: string, amount = 1) => {
    setStoredItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(item.quantity + amount, 99) }
            : item
        );
      }
      return [...prev, { productId, quantity: Math.min(amount, 99) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setStoredItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setStoredItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(nextQuantity, 99) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setStoredItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setStoredItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => {
      const found = storedItems.find((item) => item.productId === productId);
      return found ? found.quantity : 0;
    },
    [storedItems]
  );

  return {
    items,
    totalItems,
    totalPrice,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemQuantity,
  };
}
