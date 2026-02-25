import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { render } from "@testing-library/react";
import OrderTrackingPage from "./OrderTrackingPage";
import { getOrder } from "../api/orders";
import { clearCurrentOrder } from "../redux/slices/orderSlice";
import { store } from "../redux/store";

vi.mock("../api/orders", () => ({
  getOrder: vi.fn(),
}));

vi.mock("../hooks/useSocket", () => ({
  useSocket: vi.fn(),
}));

const mockOrder = {
  _id: "ord-123",
  status: "PREPARING" as const,
  items: [{ menuItemId: "m1", quantity: 1 }],
};

function renderWithRoute(id: string) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/order/${id}`]}>
        <Routes>
          <Route path="/order/:id" element={<OrderTrackingPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe("OrderTrackingPage", () => {
  beforeEach(() => {
    vi.mocked(getOrder).mockReset();
    store.dispatch(clearCurrentOrder());
  });

  it("shows missing order ID when id param is missing", () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/order/"]}>
          <Routes>
            <Route path="/order/:id?" element={<OrderTrackingPage />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText(/missing order id/i)).toBeInTheDocument();
  });

  it("fetches order and shows stepper", async () => {
    vi.mocked(getOrder).mockResolvedValueOnce(mockOrder);
    renderWithRoute("ord-123");

    expect(await screen.findByText("Go to Kitchen")).toBeInTheDocument();
    expect(getOrder).toHaveBeenCalledWith("ord-123");
    expect(screen.getByText("Order Tracking")).toBeInTheDocument();
    expect(screen.getByText("Preparing")).toBeInTheDocument();
  });

  it("shows error when getOrder fails", async () => {
    vi.mocked(getOrder).mockRejectedValueOnce(new Error("Not found"));
    renderWithRoute("ord-123");

    await waitFor(() => {
      expect(screen.getByText(/order not found|not yet available/i)).toBeInTheDocument();
    });
  });
});
