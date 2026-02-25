import { describe, it, expect, vi, beforeEach } from "vitest";
import { getMenu } from "./menu";

vi.mock("./client", () => ({
  api: {
    get: vi.fn(),
  },
}));

const { api } = await import("./client");

describe("getMenu", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
  });

  it("calls GET /menu and returns data", async () => {
    const menu = [
      { _id: "1", name: "Pizza", category: "Main", price: 299, image: "/pizza.jpg" },
    ];
    vi.mocked(api.get).mockResolvedValueOnce({ data: menu });

    const result = await getMenu();

    expect(api.get).toHaveBeenCalledWith("/menu");
    expect(result).toEqual(menu);
  });

  it("propagates errors", async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error("Network error"));

    await expect(getMenu()).rejects.toThrow("Network error");
  });
});
