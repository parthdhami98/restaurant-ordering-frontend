import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "../test/test-utils";
import KitchenPage from "./KitchenPage";
import { getOrders, updateOrderStatus } from "../api/orders";
import { setKitchenOrders } from "../redux/slices/orderSlice";
import { store } from "../redux/store";

vi.mock("../api/orders", () => ({
  getOrders: vi.fn(),
  updateOrderStatus: vi.fn(),
}));

vi.mock("../hooks/useSocket", () => ({
  useSocket: vi.fn(),
}));

const mockOrders = [
  {
    _id: "ord-1",
    status: "PENDING" as const,
    items: [{ menuItemId: "m1", quantity: 2, name: "Pizza" }],
  },
];

describe("KitchenPage", () => {
  beforeEach(() => {
    vi.mocked(getOrders).mockReset();
    vi.mocked(updateOrderStatus).mockReset();
    store.dispatch(setKitchenOrders([]));
  });

  it("fetches orders on load and shows list", async () => {
    vi.mocked(getOrders).mockResolvedValueOnce(mockOrders);

    render(<KitchenPage />);

    await waitFor(() => {
      expect(getOrders).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(screen.getByText(/ord-1|#ORD-1/i)).toBeInTheDocument();
      expect(screen.getByText("PENDING")).toBeInTheDocument();
      expect(screen.getByText("Preparing")).toBeInTheDocument();
      expect(screen.getByText("Ready")).toBeInTheDocument();
      expect(screen.getByText("Completed")).toBeInTheDocument();
    });
  });

  it("shows empty state when no orders", async () => {
    vi.mocked(getOrders).mockResolvedValueOnce([]);

    render(<KitchenPage />);

    await waitFor(() => {
      expect(screen.getByText(/no orders yet/i)).toBeInTheDocument();
    });
  });

  it("calls updateOrderStatus when Preparing is clicked", async () => {
    vi.mocked(getOrders).mockResolvedValueOnce(mockOrders);
    vi.mocked(updateOrderStatus).mockResolvedValueOnce({
      ...mockOrders[0],
      status: "PREPARING",
    });

    render(<KitchenPage />);
    await waitFor(() => {
      expect(screen.getByText("Preparing")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: /preparing/i }));

    await waitFor(() => {
      expect(updateOrderStatus).toHaveBeenCalledWith("ord-1", {
        status: "PREPARING",
      });
    });
  });
});
