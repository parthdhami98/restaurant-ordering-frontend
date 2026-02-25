import { describe, it, expect } from "vitest";
import cartReducer, {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from "./cartSlice";

describe("cartSlice", () => {
  const itemA = {
    menuItemId: "id-a",
    name: "Item A",
    price: 100,
    quantity: 1,
  };
  const itemB = {
    menuItemId: "id-b",
    name: "Item B",
    price: 200,
    quantity: 2,
  };

  it("has empty initial state", () => {
    expect(cartReducer(undefined, { type: "unknown" })).toEqual({ items: [] });
  });

  it("addToCart adds new item", () => {
    const state = cartReducer(undefined, addToCart(itemA));
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual(itemA);
  });

  it("addToCart increases quantity when item exists", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(state, addToCart({ ...itemA, quantity: 2 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3);
  });

  it("addToCart keeps separate items", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(state, addToCart(itemB));
    expect(state.items).toHaveLength(2);
    expect(state.items.map((i) => i.menuItemId)).toContain("id-a");
    expect(state.items.map((i) => i.menuItemId)).toContain("id-b");
  });

  it("updateQuantity updates existing item", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(
      state,
      updateQuantity({ menuItemId: "id-a", quantity: 5 })
    );
    expect(state.items[0].quantity).toBe(5);
  });

  it("updateQuantity removes item when quantity <= 0", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(
      state,
      updateQuantity({ menuItemId: "id-a", quantity: 0 })
    );
    expect(state.items).toHaveLength(0);
  });

  it("updateQuantity does nothing for unknown menuItemId", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    const before = state.items.length;
    state = cartReducer(
      state,
      updateQuantity({ menuItemId: "unknown", quantity: 2 })
    );
    expect(state.items).toHaveLength(before);
  });

  it("removeFromCart removes item by menuItemId", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(state, addToCart(itemB));
    state = cartReducer(state, removeFromCart("id-a"));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].menuItemId).toBe("id-b");
  });

  it("clearCart empties items", () => {
    let state = cartReducer(undefined, addToCart(itemA));
    state = cartReducer(state, addToCart(itemB));
    state = cartReducer(state, clearCart());
    expect(state.items).toHaveLength(0);
  });
});
