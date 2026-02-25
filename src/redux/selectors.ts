import type { RootState } from "./store";

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartTotalCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCurrentOrder = (state: RootState) => state.orders.currentOrder;

export const selectKitchenOrders = (state: RootState) => state.orders.kitchenOrders;
