import { useParams } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import { useOrderById } from "../hooks/useOrderById";
import { OrderStatusStepper } from "../components/OrderStatusStepper";
import { Spinner } from "../components/ui/Spinner";
import { shortOrderId } from "../utils/format";

const OrderTrackingPage = () => {
  const { id } = useParams<{ id: string }>();
  useSocket(id);
  const { order, loading, error } = useOrderById(id);

  if (!id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">Missing order ID.</p>
      </div>
    );
  }

  if (loading && !order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <Spinner size="md" />
        <p className="text-gray-600">Loading order…</p>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">{error}</p>
          <p className="mt-2 text-sm text-gray-500">
            If you just placed the order, wait a moment and refresh.
          </p>
        </div>
      </div>
    );
  }

  if (!order || order._id !== id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">Loading order…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-lg px-4">
        <div className="rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 p-6 text-center">
            <h1 className="text-xl font-semibold text-gray-900">
              Order Tracking
            </h1>
            <p className="mt-1 font-mono text-sm text-gray-500">
              Order #{shortOrderId(order._id)}
            </p>
          </div>

          <div className="p-6">
            <OrderStatusStepper status={order.status} />

            <div className="mt-6 border-t border-gray-100 pt-6 text-center">
              <p className="mb-3 text-sm text-gray-600">
                Kitchen has received your order and is preparing it.
              </p>
              <a
                href="/kitchen"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-gray-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
              >
                Go to Kitchen
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
