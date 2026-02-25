import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Order } from "../../types";

interface OrderState {
  currentOrder: Order | null;
  kitchenOrders: Order[];
}

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    currentOrder: null,
    kitchenOrders: [],
  } as OrderState,
  reducers: {
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    updateOrderStatus: (state, action: PayloadAction<Order>) => {
      state.currentOrder = action.payload;
    },
    setKitchenOrders: (state, action: PayloadAction<Order[]>) => {
      state.kitchenOrders = action.payload;
    },
    addKitchenOrder: (state, action: PayloadAction<Order>) => {
      state.kitchenOrders.unshift(action.payload);
    },
    updateKitchenOrder: (state, action: PayloadAction<Order>) => {
      const index = state.kitchenOrders.findIndex(
        (o) => o._id === action.payload._id
      );
      if (index !== -1) {
        state.kitchenOrders[index] = action.payload;
      } else {
        state.kitchenOrders.unshift(action.payload);
      }
    },
  },
});

export const {
  setCurrentOrder,
  clearCurrentOrder,
  updateOrderStatus,
  setKitchenOrders,
  addKitchenOrder,
  updateKitchenOrder,
} = orderSlice.actions;

export default orderSlice.reducer;
