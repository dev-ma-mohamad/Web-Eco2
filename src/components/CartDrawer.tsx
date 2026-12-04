import { Anchor, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function CartDrawer() {
  const {
    t,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    navigate,
  } = useApp();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-[#0B172B] dark:border-s dark:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0A192F] dark:text-[#D4AF37]" />
            <h2 className="font-display text-base font-bold text-[#0A192F] dark:text-white">
              {t.checkout.cartTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close Acquisition List"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Brokerage Handover Note */}
        {cart.length > 0 && (
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-6 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            <Anchor className="h-3.5 w-3.5 shrink-0 text-[#B48A3E]" />
            <span>
              Pre-buy survey, registry clearance &amp; ferry delivery coordinated by our brokerage desk.
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                {t.checkout.emptyCart}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('fleet');
                }}
                className="mt-4 rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                {t.hero.ctaFleet}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(({ listing, quantity }) => (
                <div
                  key={listing.id}
                  className="flex gap-4 border-b border-slate-100 pb-4 dark:border-slate-800"
                >
                  <img
                    src={listing.imageUrl}
                    alt={listing.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {listing.manufacturer} · {listing.domain}
                      </p>
                      <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {listing.name}
                      </h3>
                      <p className="font-mono-num mt-0.5 text-sm font-semibold text-[#0A192F] dark:text-sky-300">
                        ${listing.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(listing.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-num px-2.5 text-xs font-semibold text-slate-900 dark:text-white">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(listing.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(listing.id)}
                        aria-label="Remove item"
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">{t.checkout.subtotal}</span>
              <span className="font-mono-num text-base font-bold text-slate-900 dark:text-white">
                ${cartSubtotal.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('checkout');
              }}
              className="mt-4 w-full rounded-lg bg-[#0A192F] py-3 text-sm font-semibold text-white hover:bg-[#132C50] transition-colors dark:bg-[#D4AF37] dark:text-[#081224] dark:hover:bg-[#E2BE4C]"
            >
              {t.checkout.proceedCheckout}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
