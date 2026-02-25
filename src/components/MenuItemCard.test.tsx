import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "../test/test-utils";
import MenuItemCard from "./MenuItemCard";
import type { MenuItem } from "../types";

const mockItem: MenuItem = {
  _id: "item-1",
  name: "Margherita Pizza",
  category: "Main",
  price: 299,
  image: "https://example.com/pizza.jpg",
};

describe("MenuItemCard", () => {
  it("renders item name, category, and price", () => {
    render(<MenuItemCard item={mockItem} />);
    expect(screen.getByText("Margherita Pizza")).toBeInTheDocument();
    expect(screen.getByText("Main")).toBeInTheDocument();
    expect(screen.getByText("₹299")).toBeInTheDocument();
  });

  it("renders Add button", () => {
    render(<MenuItemCard item={mockItem} />);
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });

  it("dispatches addToCart and calls onAfterAdd when Add is clicked", async () => {
    const onAfterAdd = vi.fn();
    const user = userEvent.setup();
    const { store } = render(<MenuItemCard item={mockItem} onAfterAdd={onAfterAdd} />);

    await user.click(screen.getByRole("button", { name: /add/i }));

    const state = store.getState();
    expect(state.cart.items).toHaveLength(1);
    expect(state.cart.items[0]).toMatchObject({
      menuItemId: "item-1",
      name: "Margherita Pizza",
      price: 299,
      quantity: 1,
    });
    expect(onAfterAdd).toHaveBeenCalledTimes(1);
  });

  it("shows image with correct alt", () => {
    render(<MenuItemCard item={mockItem} />);
    const img = screen.getByRole("img", { name: /margherita pizza/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", mockItem.image);
  });
});
