import { useEffect } from "react";
import { socket } from "../socket/socket";
import { useDispatch } from "react-redux";
import {
  addKitchenOrder,
  updateKitchenOrder,
  updateOrderStatus,
} from "../redux/slices/orderSlice";
import type { AppDispatch } from "../redux/store";
import type { Order } from "../types";

/**
 * Subscribes to Socket.IO order events.
 * - Without orderId (e.g. on /kitchen): listens for order_created (append) and order_status_updated (update list).
 * - With orderId (e.g. on /order/:id): also joins the order room and updates currentOrder on order_status_updated.
 */
export function useSocket(orderId?: string) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const handleOrderCreated = (order: Order) => {
      dispatch(addKitchenOrder(order));
    };

    const handleOrderStatusUpdated = (order: Order) => {
      dispatch(updateKitchenOrder(order));
      if (orderId && order._id === orderId) {
        dispatch(updateOrderStatus(order));
      }
    };

    socket.on("order_created", handleOrderCreated);
    socket.on("order_status_updated", handleOrderStatusUpdated);

    if (orderId) {
      socket.emit("join_order_room", orderId);
    }

    return () => {
      socket.off("order_created", handleOrderCreated);
      socket.off("order_status_updated", handleOrderStatusUpdated);
    };
  }, [dispatch, orderId]);
}
