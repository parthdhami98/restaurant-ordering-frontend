import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentOrder } from "../redux/slices/orderSlice";
import { getOrder } from "../api/orders";
import type { RootState } from "../redux/store";

export function useOrderById(id: string | undefined) {
  const dispatch = useDispatch();
  const order = useSelector((state: RootState) => state.orders.currentOrder);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!id || order?._id === id) return;

    const rid = ++requestId.current;
    const isCurrent = () => requestId.current === rid;

    queueMicrotask(() => {
      if (isCurrent()) {
        setLoading(true);
        setError(null);
      }
    });

    getOrder(id)
      .then((data) => {
        if (isCurrent()) dispatch(setCurrentOrder(data));
      })
      .catch(() => {
        if (isCurrent()) setError("Order not found or not yet available.");
      })
      .finally(() => {
        if (isCurrent()) setLoading(false);
      });
  }, [id, order?._id, dispatch]);

  return { order, loading, error };
}
