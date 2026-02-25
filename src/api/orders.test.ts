import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createOrder,
  getOrder,
  getOrders,
  updateOrderStatus,
} from "./orders";

vi.mock("./client", () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const { api } = await import("./client");

const sampleOrder = {
  _id: "ord-1",
  status: "PENDING" as const,
  items: [{ menuItemId: "m1", quantity: 2 }],
};

describe("orders API", () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.patch).mockReset();
  });

  it("createOrder POSTs payload to /orders", async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: sampleOrder });
    const payload = { items: [{ menuItemId: "m1", quantity: 2 }] };

    const result = await createOrder(payload);

    expect(api.post).toHaveBeenCalledWith("/orders", payload);
    expect(result).toEqual(sampleOrder);
  });

  it("getOrder GETs /orders/:id", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: sampleOrder });

    const result = await getOrder("ord-1");

    expect(api.get).toHaveBeenCalledWith("/orders/ord-1");
    expect(result).toEqual(sampleOrder);
  });

  it("getOrders GETs /orders", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: [sampleOrder] });

    const result = await getOrders();

    expect(api.get).toHaveBeenCalledWith("/orders");
    expect(result).toEqual([sampleOrder]);
  });

  it("updateOrderStatus PATCHes /orders/:id/status", async () => {
    const updated = { ...sampleOrder, status: "PREPARING" as const };
    vi.mocked(api.patch).mockResolvedValueOnce({ data: updated });

    const result = await updateOrderStatus("ord-1", { status: "PREPARING" });

    expect(api.patch).toHaveBeenCalledWith("/orders/ord-1/status", {
      status: "PREPARING",
    });
    expect(result).toEqual(updated);
  });
});
