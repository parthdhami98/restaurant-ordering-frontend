/**
 * Map API errors to user-facing messages for concurrent orders, stock, and stale data.
 */

const MESSAGES = {
  unavailable:
    "Some items are no longer available or stock is limited. Please review your cart and try again.",
  priceChanged:
    "Some prices have changed. Please review your cart and update before placing the order.",
  session:
    "Your session may have expired. Please refresh and try again.",
  generic: "Unable to place order. Please try again.",
} as const;

/** Backend error shape: { success: false, message: "Human-readable message" }. */
function getMessageFromResponse(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { success?: boolean; message?: string };
  if (typeof d.message === "string" && d.message.length > 0) return d.message;
  return null;
}

function isUnavailableOrStockError(data: unknown): boolean {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  const code = d.code ?? d.error;
  const msg = String(d.message ?? "").toLowerCase();
  return (
    msg.includes("unavailable") ||
    msg.includes("stock") ||
    msg.includes("insufficient") ||
    msg.includes("limit") ||
    code === "INSUFFICIENT_STOCK" ||
    code === "ITEM_UNAVAILABLE"
  );
}

function isPriceChangedError(data: unknown): boolean {
  if (!data || typeof data !== "object") return false;
  const msg = String((data as Record<string, unknown>).message ?? "").toLowerCase();
  return msg.includes("price") && (msg.includes("change") || msg.includes("updated"));
}

export function getCreateOrderErrorMessage(error: unknown): string {
  const err = error as { response?: { status: number; data?: unknown }; message?: string };
  const status = err.response?.status;
  const data = err.response?.data;

  if (status === 401 || status === 403) return MESSAGES.session;
  if (status === 409 || status === 422 || status === 400) {
    const serverMsg = getMessageFromResponse(data);
    if (isUnavailableOrStockError(data)) return serverMsg ?? MESSAGES.unavailable;
    if (isPriceChangedError(data)) return serverMsg ?? MESSAGES.priceChanged;
    if (serverMsg) return serverMsg;
  }

  return err.message && typeof err.message === "string"
    ? err.message
    : MESSAGES.generic;
}
