import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./slices/cartSlice";
import orderReducer from "./slices/orderSlice";
import { loadCartFromStorage, saveCartToStorage } from "../constants/storage";

const preloadedState = {
  cart: { items: loadCartFromStorage() },
};

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    orders: orderReducer,
  },
  preloadedState,
});

store.subscribe(() => {
  saveCartToStorage(store.getState().cart.items);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
