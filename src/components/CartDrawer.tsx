import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    shippingCost,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    storeSettings,
    formatPrice,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const freeThreshold = storeSettings.freeShippingThreshold;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progressPct =
    freeThreshold > 0 ? Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100)) : 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-[#14110F]/55 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#FAF6F0] h-full flex flex-col shadow-2xl border-l border-[#E6DAC8]">
        <div className="px-6 py-5 border-b border-[#E6DAC8] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B88642]" />
            <h2 className="font-display text-xl font-semibold text-[#14110F]">
              Your Shopping Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4A3B30] hover:bg-[#F3ECE1] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cart.length > 0 && freeThreshold > 0 && (
          <div className="px-6 py-3 bg-[#F3ECE1] border-b border-[#E6DAC8]">
            <p className="text-xs text-[#3D2B1F] mb-1.5">
              {remainingForFree === 0
                ? 'You have unlocked complimentary nationwide shipping.'
                : `Add ${formatPrice(remainingForFree)} more for complimentary shipping.`}
            </p>
            <div className="w-full h-1.5 bg-[#DFD2C0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#B88642] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F3ECE1] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#B88642]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#14110F] mb-1">
                Your bag is empty
              </h3>
              <p className="text-sm text-[#7D6B5D] mb-6 max-w-xs">
                Explore our handcrafted crochet totes, mini crossbodies, and evening silhouettes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('#/shop');
                }}
                className="px-6 py-2.5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex gap-4 bg-white p-3.5 rounded-xl border border-[#E8DDD0]"
              >
                <img
                  src={item.image}
                  alt={item.productName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover bg-[#F5EFE6] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4
                      onClick={() => {
                        setCartOpen(false);
                        navigate(`#/product/${item.productSlug}`);
                      }}
                      className="font-display text-sm font-semibold text-[#14110F] truncate cursor-pointer hover:text-[#B88642]"
                    >
                      {item.productName}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      aria-label={`Remove ${item.productName}`}
                      className="text-[#8E7D6F] hover:text-[#991B1B] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 mt-1 text-xs text-[#6E5D4F]">
                    <span
                      className="w-3 h-3 rounded-full border border-[#C9B9A4]"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>{item.colorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.sku}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DFD2C0] rounded-lg bg-[#FAF6F0]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#14110F] tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E6DAC8] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C4B3E]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#14110F]">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5C4B3E]">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-[#14110F]">
                  {shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F1E8DC] text-base font-semibold text-[#14110F]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('#/cart');
                }}
                className="py-3 px-4 rounded-lg border border-[#14110F] text-[#14110F] text-xs font-semibold hover:bg-[#F3ECE1] transition-colors cursor-pointer"
              >
                View Full Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('#/checkout');
                }}
                className="py-3 px-4 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-semibold hover:bg-[#3D2B1F] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C89B54]" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
