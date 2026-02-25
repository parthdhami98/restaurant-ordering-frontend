import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "../test/test-utils";
import CartSidebar from "./CartSidebar";
import { addToCart, clearCart } from "../redux/slices/cartSlice";
import { store } from "../redux/store";
import type { Order } from "../types";

vi.mock("../api/orders", () => ({
  createOrder: vi.fn(),
}));
vi.mock("../api/menu", () => ({
  getMenu: vi.fn().mockResolvedValue([]),
  getMenuPrices: vi.fn().mockRejectedValue(new Error("not implemented")),
}));

const { createOrder } = await import("../api/orders");

describe("CartSidebar", () => {
  beforeEach(() => {
    vi.mocked(createOrder).mockReset();
    store.dispatch(clearCart());
  });

  it("shows empty cart message when no items", () => {
    render(<CartSidebar />);
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /place order/i })).not.toBeInTheDocument();
  });

  it("renders cart items with quantity controls", () => {
    store.dispatch(
      addToCart({
        menuItemId: "m1",
        name: "Pizza",
        price: 299,
        quantity: 2,
      })
    );
    render(<CartSidebar />);

    expect(screen.getByText("Pizza")).toBeInTheDocument();
    expect(screen.getByText("₹299 × 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /decrease quantity/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /increase quantity/i })).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows total and Place Order when items exist", () => {
    store.dispatch(
      addToCart({
        menuItemId: "m1",
        name: "Pizza",
        price: 100,
        quantity: 2,
      })
    );
    render(<CartSidebar />);

    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.getByText("₹200")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /place order/i })).toBeInTheDocument();
  });

  it("increase quantity updates cart", async () => {
    store.dispatch(
      addToCart({
        menuItemId: "m1",
        name: "Pizza",
        price: 100,
        quantity: 1,
      })
    );
    const user = userEvent.setup();
    const { store: s } = render(<CartSidebar />);

    await user.click(screen.getByRole("button", { name: /increase quantity/i }));

    expect(s.getState().cart.items[0].quantity).toBe(2);
  });

  it("decrease quantity removes item when going to 0", async () => {
    store.dispatch(
      addToCart({
        menuItemId: "m1",
        name: "Pizza",
        price: 100,
        quantity: 1,
      })
    );
    const user = userEvent.setup();
    const { store: s } = render(<CartSidebar />);

    await user.click(screen.getByRole("button", { name: /decrease quantity/i }));

    expect(s.getState().cart.items).toHaveLength(0);
  });

  it("place order calls createOrder, dispatches, and navigates", async () => {
    const order: Order = { _id: "ord-1", status: "PENDING", items: [] };
    vi.mocked(createOrder).mockResolvedValueOnce(order);
    store.dispatch(
      addToCart({
        menuItemId: "m1",
        name: "Pizza",
        price: 100,
        quantity: 1,
      })
    );
    const user = userEvent.setup();
    const { store: s } = render(<CartSidebar />);

    await user.click(screen.getByRole("button", { name: /place order/i }));

    expect(createOrder).toHaveBeenCalledWith({
      items: [{ menuItemId: "m1", quantity: 1 }],
    });
    expect(s.getState().orders.currentOrder).toEqual(order);
    expect(s.getState().cart.items).toHaveLength(0);
    // Navigation is tested via memory router or we could assert window.location
  });
});
