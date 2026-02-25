import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "../test/test-utils";
import MenuPage from "./MenuPage";
import { getMenu } from "../api/menu";

vi.mock("../api/menu", () => ({
  getMenu: vi.fn(),
}));

const mockMenu = [
  {
    _id: "1",
    name: "Pizza",
    category: "Main",
    price: 299,
    image: "/pizza.jpg",
  },
];

describe("MenuPage", () => {
  beforeEach(() => {
    vi.mocked(getMenu).mockReset();
  });

  it("shows loading then menu items after fetch", async () => {
    vi.mocked(getMenu).mockResolvedValueOnce(mockMenu);

    render(<MenuPage />);

    expect(screen.getByText("Restaurant Ordering")).toBeInTheDocument();
    await waitFor(() => {
      expect(getMenu).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(screen.getByText("Pizza")).toBeInTheDocument();
      expect(screen.getByText("Main")).toBeInTheDocument();
      expect(screen.getByText("₹299")).toBeInTheDocument();
    });
  });

  it("shows error when getMenu fails", async () => {
    vi.mocked(getMenu).mockRejectedValueOnce(new Error("Network error"));

    render(<MenuPage />);

    await waitFor(() => {
      expect(screen.getByText(/network error|failed to load menu/i)).toBeInTheDocument();
    });
  });

  it("shows empty message when menu is empty", async () => {
    vi.mocked(getMenu).mockResolvedValueOnce([]);

    render(<MenuPage />);

    await waitFor(() => {
      expect(screen.getByText("No menu items yet.")).toBeInTheDocument();
    });
  });

  it("opens cart drawer when Cart button is clicked", async () => {
    vi.mocked(getMenu).mockResolvedValueOnce(mockMenu);
    const user = userEvent.setup();

    render(<MenuPage />);
    await waitFor(() => {
      expect(screen.getByText("Pizza")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /^cart$/i }));

    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
  });
});
