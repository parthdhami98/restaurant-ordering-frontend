import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "../../types";
import type { MenuItem } from "../../types";

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find(
        (i) => i.menuItemId === action.payload.menuItemId
      );
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ menuItemId: string; quantity: number }>
    ) => {
      const item = state.items.find(
        (i) => i.menuItemId === action.payload.menuItemId
      );
      if (!item) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter(
          (i) => i.menuItemId !== action.payload.menuItemId
        );
      } else {
        item.quantity = action.payload.quantity;
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (i) => i.menuItemId !== action.payload
      );
    },
    clearCart: (state) => {
      state.items = [];
    },
    /** Replace cart with items (e.g. after GET /cart + menu merge). */
    setCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    /** Update cart item prices from current menu (handles stale prices). */
    updateCartPricesFromMenu: (state, action: PayloadAction<MenuItem[]>) => {
      const menu = action.payload;
      for (const item of state.items) {
        const menuItem = menu.find((m) => m._id === item.menuItemId);
        if (menuItem != null && menuItem.price !== item.price) {
          item.price = menuItem.price;
        }
      }
    },
    /** Update cart prices from POST /menu/prices response. */
    updateCartPricesFromPriceList: (
      state,
      action: PayloadAction<{ id: string; price: number }[]>
    ) => {
      const prices = action.payload;
      for (const item of state.items) {
        const p = prices.find((x) => x.id === item.menuItemId);
        if (p != null && p.price !== item.price) item.price = p.price;
      }
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  setCartItems,
  updateCartPricesFromMenu,
  updateCartPricesFromPriceList,
} = cartSlice.actions;
export default cartSlice.reducer;
