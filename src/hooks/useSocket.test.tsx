import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { Provider } from "react-redux";
import { useSocket } from "./useSocket";
import { store } from "../redux/store";

const mockOn = vi.fn();
const mockOff = vi.fn();
const mockEmit = vi.fn();

vi.mock("../socket/socket", () => ({
  socket: {
    on: (...args: unknown[]) => mockOn(...args),
    off: (...args: unknown[]) => mockOff(...args),
    emit: (...args: unknown[]) => mockEmit(...args),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}

describe("useSocket", () => {
  beforeEach(() => {
    mockOn.mockClear();
    mockOff.mockClear();
    mockEmit.mockClear();
  });

  it("registers order_created and order_status_updated listeners", () => {
    renderHook(() => useSocket(), { wrapper });

    expect(mockOn).toHaveBeenCalledWith("order_created", expect.any(Function));
    expect(mockOn).toHaveBeenCalledWith(
      "order_status_updated",
      expect.any(Function)
    );
  });

  it("emits join_order_room when orderId is provided", () => {
    renderHook(() => useSocket("ord-123"), { wrapper });

    expect(mockEmit).toHaveBeenCalledWith("join_order_room", "ord-123");
  });

  it("does not emit join_order_room when orderId is undefined", () => {
    renderHook(() => useSocket(), { wrapper });

    expect(mockEmit).not.toHaveBeenCalled();
  });

  it("cleans up listeners on unmount", () => {
    const { unmount } = renderHook(() => useSocket(), { wrapper });
    const orderCreatedHandler = mockOn.mock.calls.find(
      (c: unknown[]) => c[0] === "order_created"
    )?.[1];
    const orderStatusHandler = mockOn.mock.calls.find(
      (c: unknown[]) => c[0] === "order_status_updated"
    )?.[1];

    unmount();

    expect(mockOff).toHaveBeenCalledWith("order_created", orderCreatedHandler);
    expect(mockOff).toHaveBeenCalledWith(
      "order_status_updated",
      orderStatusHandler
    );
  });
});
