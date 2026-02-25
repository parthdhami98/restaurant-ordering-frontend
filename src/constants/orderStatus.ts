import type { OrderStatus } from "../types";

export const ORDER_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: "PENDING", label: "Received", description: "Order received" },
  { status: "PREPARING", label: "Preparing", description: "In the kitchen" },
  { status: "READY", label: "Ready", description: "Ready to pick up" },
  { status: "COMPLETED", label: "Completed", description: "Enjoy your meal!" },
];

const STATUS_STEP_INDEX: Record<string, number> = {
  PENDING: 0,
  RECEIVED: 0,
  PREPARING: 1,
  READY: 2,
  COMPLETED: 3,
};

export function getOrderStepIndex(status: string): number {
  return STATUS_STEP_INDEX[status] ?? 0;
}

export const ORDER_STATUS_BADGE_CLASSES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PREPARING: "bg-blue-100 text-blue-800",
  READY: "bg-green-100 text-green-800",
  COMPLETED: "bg-gray-100 text-gray-700",
};
