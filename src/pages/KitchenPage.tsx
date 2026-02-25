import { useEffect, useState, useCallback } from "react";
import { useSocket } from "../hooks/useSocket";
import { useSelector, useDispatch } from "react-redux";
import { selectKitchenOrders } from "../redux/selectors";
import { setKitchenOrders } from "../redux/slices/orderSlice";
import { getOrders, updateOrderStatus } from "../api/orders";
import { ORDER_STATUS_BADGE_CLASSES } from "../constants/orderStatus";
import { formatPrice, shortOrderId } from "../utils/format";
import type { Order, OrderStatus } from "../types";
import { Spinner } from "../components/ui/Spinner";

const KitchenPage = () => {
  useSocket();
  const dispatch = useDispatch();
  const orders = useSelector(selectKitchenOrders);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoadError(null);
    });
    getOrders()
      .then((data) => {
        if (!cancelled) dispatch(setKitchenOrders(data));
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load orders. New orders will still appear in real time.");
          dispatch(setKitchenOrders([]));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [dispatch]);

  const handleStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        await updateOrderStatus(orderId, { status });
      } catch {
        // Error feedback could be added (e.g. toast)
      }
    },
    []
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">
            Kitchen Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time orders. Update status as you go.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading && (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        )}

        {loadError && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {loadError}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
            No orders yet. New orders will appear here when customers place them.
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onStatusChange={handleStatus}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

interface OrderCardProps {
  order: Order;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

const STATUS_BUTTONS: { status: OrderStatus; label: string; activeClass: string }[] = [
  { status: "PREPARING", label: "Preparing", activeClass: "bg-blue-600 text-white" },
  { status: "READY", label: "Ready", activeClass: "bg-green-600 text-white" },
  { status: "COMPLETED", label: "Completed", activeClass: "bg-gray-700 text-white" },
];

function OrderCard({ order, onStatusChange }: OrderCardProps) {
  const statusStyle = ORDER_STATUS_BADGE_CLASSES[order.status] ?? "bg-gray-100 text-gray-700";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-gray-900">
          #{shortOrderId(order._id)}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle}`}
        >
          {order.status}
        </span>
      </div>

      <ul className="mb-4 space-y-1 border-b border-gray-100 pb-3">
        {(order.items ?? []).map((item, idx) => (
          <li key={idx} className="flex justify-between text-sm">
            <span className="text-gray-700">
              {item.name ?? "Item"} × {item.quantity}
            </span>
            {item.price != null && (
              <span className="text-gray-500">
                {formatPrice(item.price * item.quantity)}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        {STATUS_BUTTONS.map(({ status, label, activeClass }) => (
          <button
            key={status}
            type="button"
            onClick={() => onStatusChange(order._id, status)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              order.status === status
                ? activeClass
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default KitchenPage;
