import { describe, it, expect } from "vitest";
import orderReducer, {
  setCurrentOrder,
  updateOrderStatus,
  setKitchenOrders,
  addKitchenOrder,
  updateKitchenOrder,
} from "./orderSlice";

const order1 = {
  _id: "order-1",
  status: "PENDING" as const,
  items: [{ menuItemId: "m1", quantity: 2 }],
};
const order2 = {
  _id: "order-2",
  status: "PREPARING" as const,
  items: [{ menuItemId: "m2", quantity: 1 }],
};
const order1Updated = { ...order1, status: "READY" as const };

describe("orderSlice", () => {
  it("has correct initial state", () => {
    expect(orderReducer(undefined, { type: "unknown" })).toEqual({
      currentOrder: null,
      kitchenOrders: [],
    });
  });

  it("setCurrentOrder sets current order", () => {
    const state = orderReducer(undefined, setCurrentOrder(order1));
    expect(state.currentOrder).toEqual(order1);
  });

  it("updateOrderStatus updates current order", () => {
    let state = orderReducer(undefined, setCurrentOrder(order1));
    state = orderReducer(state, updateOrderStatus(order1Updated));
    expect(state.currentOrder?.status).toBe("READY");
  });

  it("setKitchenOrders replaces kitchen list", () => {
    const state = orderReducer(
      undefined,
      setKitchenOrders([order1, order2])
    );
    expect(state.kitchenOrders).toHaveLength(2);
    expect(state.kitchenOrders[0]._id).toBe("order-1");
  });

  it("addKitchenOrder prepends to kitchen list", () => {
    let state = orderReducer(undefined, setKitchenOrders([order2]));
    state = orderReducer(state, addKitchenOrder(order1));
    expect(state.kitchenOrders).toHaveLength(2);
    expect(state.kitchenOrders[0]._id).toBe("order-1");
  });

  it("updateKitchenOrder updates existing order in list", () => {
    let state = orderReducer(undefined, setKitchenOrders([order1, order2]));
    state = orderReducer(state, updateKitchenOrder(order1Updated));
    expect(state.kitchenOrders).toHaveLength(2);
    expect(state.kitchenOrders.find((o) => o._id === "order-1")?.status).toBe(
      "READY"
    );
  });

  it("updateKitchenOrder adds order if not in list", () => {
    let state = orderReducer(undefined, setKitchenOrders([order2]));
    state = orderReducer(state, updateKitchenOrder(order1));
    expect(state.kitchenOrders).toHaveLength(2);
    expect(state.kitchenOrders[0]._id).toBe("order-1");
  });
});
