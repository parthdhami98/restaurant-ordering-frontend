import { describe, it, expect } from "vitest";
import { formatPrice, shortOrderId } from "./format";

describe("formatPrice", () => {
  it("formats number with rupee symbol", () => {
    expect(formatPrice(100)).toBe("₹100");
    expect(formatPrice(0)).toBe("₹0");
    expect(formatPrice(99.5)).toBe("₹99.5");
  });
});

describe("shortOrderId", () => {
  it("returns last 6 chars uppercase by default", () => {
    expect(shortOrderId("abc123def456")).toBe("DEF456");
  });

  it("uses custom length", () => {
    expect(shortOrderId("xyz789", 4)).toBe("Z789");
  });

  it("handles short ids", () => {
    expect(shortOrderId("ab", 6)).toBe("AB");
  });
});
