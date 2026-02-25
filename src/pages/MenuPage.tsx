import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { selectCartTotalCount } from "../redux/selectors";
import { getMenu } from "../api/menu";
import type { MenuItem } from "../types";
import MenuItemCard from "../components/MenuItemCard";
import CartSidebar from "../components/CartSidebar";
import { Spinner } from "../components/ui/Spinner";
import { APP_TITLE } from "../config";

const MenuPage = () => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = useSelector(selectCartTotalCount);

  useEffect(() => {
    getMenu()
      .then(setMenu)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load menu. Try again.")
      )
      .finally(() => setLoading(false));
  }, []);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <h1 className="text-lg font-semibold text-gray-900">
            {APP_TITLE}
          </h1>
          <button
            type="button"
            onClick={openCart}
            className="relative rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-700"
          >
            Cart
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading && (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {menu.map((item) => (
              <MenuItemCard key={item._id} item={item} onAfterAdd={openCart} />
            ))}
          </div>
        )}

        {!loading && !error && menu.length === 0 && (
          <p className="py-12 text-center text-gray-500">No menu items yet.</p>
        )}
      </main>

      {/* Cart drawer */}
      {cartOpen && (
        <>
          <div
            className="fixed inset-0 z-30 bg-black/40"
            onClick={closeCart}
            onKeyDown={(e) => e.key === "Escape" && closeCart()}
            role="button"
            tabIndex={0}
            aria-label="Close cart"
          />
          <aside className="fixed right-0 top-0 z-40 h-full w-full max-w-md overflow-y-auto border-l border-gray-200 bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-4">
              <h2 className="text-lg font-semibold">Cart</h2>
              <button
                type="button"
                onClick={closeCart}
                className="rounded p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <CartSidebar onCloseDrawer={closeCart} />
            </div>
          </aside>
        </>
      )}
    </div>
  );
};

export default MenuPage;
