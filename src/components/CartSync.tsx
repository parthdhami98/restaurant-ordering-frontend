import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCartItems } from "../redux/selectors";
import { setCartItems } from "../redux/slices/cartSlice";
import { getCart } from "../api/cart";
import { putCart } from "../api/cart";
import { getMenu } from "../api/menu";
import type { CartItem } from "../types";

const PUT_CART_DEBOUNCE_MS = 500;

/**
 * Hydrates cart from GET /cart on mount (when backend supports session cart).
 * Syncs cart to PUT /cart when it changes (debounced).
 * If GET /cart fails or returns empty, existing state (e.g. from localStorage) is kept.
 */
export function CartSync() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const putTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    if (hasHydratedRef.current) return;
    hasHydratedRef.current = true;

    getCart()
      .then((res) => {
        if (!res.items?.length) return;
        return getMenu().then((menu) => {
          const merged: CartItem[] = res.items.map((serverItem) => {
            const m = menu.find((x) => x._id === serverItem.menuItemId);
            return {
              menuItemId: serverItem.menuItemId,
              name: m?.name ?? "Item",
              price: m?.price ?? 0,
              quantity: serverItem.quantity,
              ...(serverItem.customizations && {
                customizations: serverItem.customizations,
              }),
            };
          });
          dispatch(setCartItems(merged));
        });
      })
      .catch(() => {
        // No session cart or backend doesn't support /cart; keep localStorage/state
      });
  }, [dispatch]);

  useEffect(() => {
    if (putTimeoutRef.current) clearTimeout(putTimeoutRef.current);
    if (items.length === 0) return;

    putTimeoutRef.current = setTimeout(() => {
      putTimeoutRef.current = null;
      putCart(
        items.map((i) => ({
          menuItemId: i.menuItemId,
          quantity: i.quantity,
          ...(i.customizations && { customizations: i.customizations }),
        }))
      ).catch(() => {});
    }, PUT_CART_DEBOUNCE_MS);

    return () => {
      if (putTimeoutRef.current) clearTimeout(putTimeoutRef.current);
    };
  }, [items]);

  return null;
}
