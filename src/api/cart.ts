import { api } from "./client";
import type { ServerCartItem } from "../types";

export interface CartResponse {
  items: ServerCartItem[];
}

/** GET /cart – session cart (requires credentials). Returns empty after session timeout. */
export async function getCart(): Promise<CartResponse> {
  const { data } = await api.get<CartResponse>("/cart");
  return data;
}

/** PUT /cart – save cart to session (requires credentials). */
export async function putCart(items: ServerCartItem[]): Promise<CartResponse> {
  const { data } = await api.put<CartResponse>("/cart", { items });
  return data;
}
