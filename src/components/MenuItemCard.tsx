import { memo, useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../redux/slices/cartSlice";
import { formatPrice } from "../utils/format";
import type { MenuItem } from "../types";

interface MenuItemCardProps {
  item: MenuItem;
  onAfterAdd?: () => void;
}

const MenuItemCard = memo(function MenuItemCard({ item, onAfterAdd }: MenuItemCardProps) {
  const dispatch = useDispatch();
  const [imageError, setImageError] = useState(false);

  const handleAddToCart = useCallback(() => {
    dispatch(
      addToCart({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
      })
    );
    onAfterAdd?.();
  }, [dispatch, item._id, item.name, item.price, onAfterAdd]);

  const handleImageError = useCallback(() => setImageError(true), []);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="h-40 shrink-0 overflow-hidden bg-gray-100">
        {imageError || !item.image ? (
          <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
            No image
          </div>
        ) : (
          <img
            alt={item.name}
            src={item.image}
            className="h-full w-full object-cover object-center"
            loading="lazy"
            decoding="async"
            onError={handleImageError}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-gray-900" title={item.name}>
            {item.name}
          </h3>
          <span className="shrink-0 rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {item.category}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-bold text-gray-900">{formatPrice(item.price)}</span>
          <button
            type="button"
            onClick={handleAddToCart}
            className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-green-700"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
});

export default MenuItemCard;
