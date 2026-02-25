import { formatPrice } from "../utils/format";
import type { CartItem } from "../types";

interface PayModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  items: CartItem[];
  total: number;
  placing: boolean;
}

export function PayModal({
  open,
  onClose,
  onConfirm,
  items,
  total,
  placing,
}: PayModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="border-b border-gray-100 p-4">
          <h2
            id="pay-modal-title"
            className="text-xl font-semibold text-gray-900"
          >
            Pay
          </h2>
        </div>

        <div className="max-h-64 overflow-y-auto p-4">
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.menuItemId}
                className="flex justify-between text-sm text-gray-700"
              >
                <span className="truncate">
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0 text-gray-600">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-gray-100 pt-3 text-lg font-semibold">
            <span>Amount</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <div className="flex gap-3 border-t border-gray-100 p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={placing}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={placing}
            className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            {placing ? "Placing…" : "Pay"}
          </button>
        </div>
      </div>
    </div>
  );
}
