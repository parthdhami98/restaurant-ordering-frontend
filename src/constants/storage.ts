import type { CartItem } from "../types";

const CART_STORAGE_KEY = "restaurant_cart";
const CART_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours – treat as session boundary for stale cart

interface StoredCart {
  items: CartItem[];
  savedAt: number;
}

export function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: StoredCart = JSON.parse(raw);
    if (!Array.isArray(parsed?.items)) return [];
    if (Date.now() - (parsed.savedAt ?? 0) > CART_TTL_MS) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return [];
    }
    return parsed.items;
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }
    const payload: StoredCart = { items, savedAt: Date.now() };
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota or serialization errors
  }
}
