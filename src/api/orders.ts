import { api } from "./client";
import type {
  Order,
  CreateOrderPayload,
  UpdateOrderStatusPayload,
} from "../types";

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await api.post<Order>("/orders", payload);
  return data;
}

export async function getOrder(id: string): Promise<Order> {
  const { data } = await api.get<Order>(`/orders/${id}`);
  return data;
}

export async function getOrders(): Promise<Order[]> {
  const { data } = await api.get<Order[]>("/orders");
  return data;
}

export async function updateOrderStatus(
  id: string,
  payload: UpdateOrderStatusPayload
): Promise<Order> {
  const { data } = await api.patch<Order>(`/orders/${id}/status`, payload);
  return data;
}
