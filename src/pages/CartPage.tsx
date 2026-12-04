import React from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    shippingCost,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    storeSettings,
    formatPrice,
    navigate,
  } = useStore();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#E6DAC8] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-1.5">
            VIRSA Atelier Bag
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F]">
            Shopping Bag
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('#/shop')}
          className="text-sm font-medium text-[#4A3B30] hover:text-[#14110F] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-14 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-10 h-10 text-[#B88642] mx-auto mb-4" />
          <h2 className="font-display text-2xl font-semibold text-[#14110F] mb-2">
            Your shopping bag is currently empty
          </h2>
          <p className="text-sm text-[#6E5D4F] mb-6">
            Explore our latest handmade crochet totes, mini crossbodies, and evening shoulder silhouettes.
          </p>
          <button
            type="button"
            onClick={() => navigate('#/shop')}
            className="px-7 py-3 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] cursor-pointer"
          >
            Shop the Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Line Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="bg-white rounded-2xl border border-[#E6DAC8] p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
              >
                <img
                  src={item.image}
                  alt={item.productName}
                  referrerPolicy="no-referrer"
                  onClick={() => navigate(`#/product/${item.productSlug}`)}
                  className="w-24 h-24 rounded-xl object-cover bg-[#F5EFE6] cursor-pointer shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#7D6B5D]">{item.category}</p>
                  <h3
                    onClick={() => navigate(`#/product/${item.productSlug}`)}
                    className="font-display text-lg font-semibold text-[#14110F] cursor-pointer hover:text-[#9C6B29]"
                  >
                    {item.productName}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[#5C4B3E]">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#C9B9A4]"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>{item.colorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.sku}</span>
                  </div>
                </div>

                <div className="flex items-center gap-5 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="inline-flex items-center border border-[#DFD2C0] rounded-lg bg-[#FAF6F0]">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#EFE6D8] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-base font-semibold text-[#14110F]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    <p className="text-xs text-[#7D6B5D]">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label="Remove item"
                    className="p-2 text-[#8E7D6F] hover:text-[#991B1B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E6DAC8] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#14110F] pb-3 border-b border-[#F1E8DC]">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm">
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
              {shippingCost > 0 && storeSettings.freeShippingThreshold > 0 && (
                <p className="text-xs text-[#9C6B29]">
                  Add {formatPrice(storeSettings.freeShippingThreshold - cartSubtotal)} more for free delivery.
                </p>
              )}
              <div className="flex justify-between pt-3 border-t border-[#F1E8DC] text-base font-semibold text-[#14110F]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('#/checkout')}
              className="w-full py-3.5 px-6 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 text-[#C89B54]" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
