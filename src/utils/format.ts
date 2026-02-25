export function formatPrice(amount: number): string {
  return `₹${amount}`;
}

export function shortOrderId(id: string, length = 6): string {
  return id.slice(-length).toUpperCase();
}
