import { useCallback, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectCartItems } from "../redux/selectors";
import {
  removeFromCart,
  clearCart,
  updateQuantity,
  updateCartPricesFromMenu,
  updateCartPricesFromPriceList,
} from "../redux/slices/cartSlice";
import { setCurrentOrder } from "../redux/slices/orderSlice";
import { createOrder } from "../api/orders";
import { putCart } from "../api/cart";
import { getMenu, getMenuPrices } from "../api/menu";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { getCreateOrderErrorMessage } from "../utils/apiErrors";
import { PayModal } from "./PayModal";
import type { CartItem } from "../types";
import type { MenuItem } from "../types";

interface CartSidebarProps {
  onCloseDrawer?: () => void;
}

function hasStaleFromMenu(items: CartItem[], menu: MenuItem[]): boolean {
  return items.some((item) => {
    const menuItem = menu.find((m) => m._id === item.menuItemId);
    return menuItem != null && menuItem.price !== item.price;
  });
}

function hasStaleFromPrices(
  items: CartItem[],
  prices: { id: string; price: number }[]
): boolean {
  return items.some((item) => {
    const p = prices.find((x) => x.id === item.menuItemId);
    return p != null && p.price !== item.price;
  });
}

const CartSidebar = ({ onCloseDrawer }: CartSidebarProps) => {
  const items = useSelector(selectCartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [currentMenu, setCurrentMenu] = useState<MenuItem[] | null>(null);
  const [currentPrices, setCurrentPrices] = useState<
    { id: string; price: number }[] | null
  >(null);
  const [stalePricesChecked, setStalePricesChecked] = useState(false);

  const hasStale =
    (currentMenu != null && hasStaleFromMenu(items, currentMenu)) ||
    (currentPrices != null && hasStaleFromPrices(items, currentPrices));

  useEffect(() => {
    if (items.length === 0) {
      setCurrentMenu(null);
      setCurrentPrices(null);
      setStalePricesChecked(false);
      return;
    }
    let cancelled = false;
    const ids = [...new Set(items.map((i) => i.menuItemId))];
    getMenuPrices(ids)
      .then((prices) => {
        if (!cancelled) {
          setCurrentPrices(prices);
          setCurrentMenu(null);
          setStalePricesChecked(true);
        }
      })
      .catch(() => {
        getMenu()
          .then((menu) => {
            if (!cancelled) {
              setCurrentMenu(menu);
              setCurrentPrices(null);
              setStalePricesChecked(true);
            }
          })
          .catch(() => {
            if (!cancelled) setStalePricesChecked(true);
          });
      });
    return () => {
      cancelled = true;
    };
  }, [items.length, items.map((i) => i.menuItemId).join(",")]);

  const handleUpdatePrices = useCallback(() => {
    if (currentPrices && currentPrices.length > 0) {
      dispatch(updateCartPricesFromPriceList(currentPrices));
      setError(null);
    } else if (currentMenu) {
      dispatch(updateCartPricesFromMenu(currentMenu));
      setError(null);
    }
  }, [currentPrices, currentMenu, dispatch]);

  const handleRemove = useCallback(
    (menuItemId: string) => {
      dispatch(removeFromCart(menuItemId));
    },
    [dispatch]
  );

  const handleQuantityChange = useCallback(
    (item: CartItem, delta: number) => {
      const next = item.quantity + delta;
      if (next <= 0) {
        dispatch(removeFromCart(item.menuItemId));
      } else {
        dispatch(updateQuantity({ menuItemId: item.menuItemId, quantity: next }));
      }
    },
    [dispatch]
  );

  const placeOrder = useCallback(async () => {
    if (items.length === 0) return;
    setError(null);
    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({
          menuItemId: i.menuItemId,
          quantity: i.quantity,
          ...(i.customizations && { customizations: i.customizations }),
        })),
      };
      const order = await createOrder(payload);
      dispatch(setCurrentOrder(order));
      dispatch(clearCart());
      await putCart([]).catch(() => {}); // clear server cart so it stays empty
      setShowPayModal(false);
      onCloseDrawer?.();
      navigate(`/order/${order._id}`);
    } catch (err) {
      setError(getCreateOrderErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  }, [items, dispatch, onCloseDrawer, navigate]);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="flex h-full flex-col">
      <h2 className="mb-4 text-xl font-semibold text-gray-900">Cart</h2>

      <div className="flex-1 overflow-y-auto">
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.menuItemId}
              className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 bg-gray-50/50 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-500">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(item, -1)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuantityChange(item, 1)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.menuItemId)}
                className="shrink-0 rounded p-1 text-red-600 transition hover:bg-red-50"
                aria-label="Remove"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>

      {stalePricesChecked && hasStale && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <p className="font-medium">Prices have changed since you added items.</p>
          <button
            type="button"
            onClick={handleUpdatePrices}
            className="mt-2 font-medium text-amber-700 underline hover:no-underline"
          >
            Update to current prices
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          <div className="mb-3 flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowPayModal(true)}
            disabled={placing}
            className="w-full rounded-lg bg-green-600 px-4 py-3 font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            Place Order
          </button>
          <PayModal
            open={showPayModal}
            onClose={() => setShowPayModal(false)}
            onConfirm={placeOrder}
            items={items}
            total={total}
            placing={placing}
          />
        </div>
      )}

      {items.length === 0 && !error && (
        <p className="mt-4 text-sm text-gray-500">Your cart is empty.</p>
      )}
    </div>
  );
};

export default CartSidebar;
