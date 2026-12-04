import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, PackageCheck, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { placeOrderTransaction } from '../services/firestoreService';
import type { Order, PaymentMethod } from '../types';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    shippingCost,
    cartTotal,
    clearCart,
    storeSettings,
    formatPrice,
    navigate,
    user,
    lastConfirmedOrder,
    setLastConfirmedOrder,
    notify,
  } = useStore();

  const availableMethods = useMemo<PaymentMethod[]>(() => {
    const methods: PaymentMethod[] = [];
    if (storeSettings.codEnabled) methods.push('Cash on Delivery');
    if (storeSettings.bankTransferEnabled) methods.push('Bank Transfer');
    if (storeSettings.mobileWalletEnabled) methods.push('JazzCash / EasyPaisa');
    return methods.length > 0 ? methods : ['Cash on Delivery'];
  }, [storeSettings]);

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(availableMethods[0]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const displayOrder = confirmedOrder || (cart.length === 0 ? lastConfirmedOrder : null);

  if (displayOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-7 sm:p-10 space-y-8 shadow-sm">
          <div className="text-center space-y-3 border-b border-[#F1E8DC] pb-7">
            <div className="w-14 h-14 rounded-full bg-[#F3ECE1] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#9C6B29]" />
            </div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold">
              Order Confirmed
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F]">
              Thank You, {displayOrder.customerName}
            </h1>
            <p className="text-sm text-[#5C4B3E]">
              Your handcrafted order has been recorded and our atelier is preparing it for dispatch.
            </p>
            <div className="inline-block px-5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E6DAC8] text-sm">
              Order Number:{' '}
              <strong className="font-mono text-[#14110F] tracking-wide">
                {displayOrder.orderNumber}
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-wider text-[#7D6B5D] font-semibold">
                Delivery Details
              </p>
              <p className="font-medium text-[#14110F]">{displayOrder.customerName}</p>
              <p className="text-[#5C4B3E]">{displayOrder.phone}</p>
              <p className="text-[#5C4B3E]">{displayOrder.email}</p>
              <p className="text-[#5C4B3E]">
                {displayOrder.address}, {displayOrder.city}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-wider text-[#7D6B5D] font-semibold">
                Payment & Status
              </p>
              <p className="font-medium text-[#14110F]">{displayOrder.paymentMethod}</p>
              <p className="text-[#5C4B3E]">Status: {displayOrder.status}</p>
              <p className="text-base font-semibold text-[#14110F] tabular-nums pt-1">
                Total: {formatPrice(displayOrder.totalAmount)}
              </p>
            </div>
          </div>

          <div className="border-t border-[#F1E8DC] pt-6 space-y-3">
            <p className="text-xs uppercase tracking-wider text-[#7D6B5D] font-semibold">
              Ordered Items
            </p>
            {displayOrder.items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.variantId}-${idx}`}
                className="flex items-center justify-between gap-4 text-sm py-2 border-b border-[#F7F1E8] last:border-0"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.productName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover bg-[#F5EFE6]"
                  />
                  <div>
                    <p className="font-medium text-[#14110F]">{item.productName}</p>
                    <p className="text-xs text-[#7D6B5D]">
                      {item.colorName} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold tabular-nums text-[#14110F]">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `#/track-order?order=${encodeURIComponent(displayOrder.orderNumber)}`,
                )
              }
              className="flex-1 py-3 px-5 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] cursor-pointer"
            >
              Track This Order
            </button>
            <button
              type="button"
              onClick={() => {
                setLastConfirmedOrder(null);
                setConfirmedOrder(null);
                navigate('#/shop');
              }}
              className="flex-1 py-3 px-5 rounded-xl border border-[#14110F] text-[#14110F] text-sm font-semibold hover:bg-[#F3ECE1] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#14110F] mb-3">
          Your bag is empty
        </h1>
        <p className="text-sm text-[#6E5D4F] mb-6">
          Add at least one crochet bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('#/shop')}
          className="px-6 py-3 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] cursor-pointer"
        >
          Browse Crochet Bags
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s()-]{7,25}$/.test(phone.trim())) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (address.trim().length < 5) {
      setFormError('Please provide your complete street delivery address.');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('Please specify your delivery city.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrderTransaction({
        customerName,
        phone,
        email,
        address,
        city,
        notes,
        paymentMethod,
        items: cart,
        userId: user?.emailVerified ? user.uid : 'guest',
      });
      clearCart();
      setConfirmedOrder(order);
      setLastConfirmedOrder(order);
      notify(`Order ${order.orderNumber} placed successfully.`, 'success');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to place order. Please try again.';
      setFormError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => navigate('#/cart')}
          className="text-xs font-medium text-[#5C4B3E] hover:text-[#14110F] inline-flex items-center gap-1.5 mb-3 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Shopping Bag
        </button>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F]">
          Checkout
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Customer & Delivery Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#14110F]">
              Contact & Delivery Information
            </h2>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#842029]"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Siddiqui"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 324 5048205"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Islamabad"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                Complete Delivery Address *
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House 14, Street 22, Sector F-7/2"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1.5">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift wrap request or delivery timing preference"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#14110F]">
              Payment Method
            </h2>
            <div className="space-y-3">
              {availableMethods.map((method) => {
                const selected = paymentMethod === method;
                return (
                  <label
                    key={method}
                    className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#14110F] bg-[#FAF6F0]'
                        : 'border-[#E6DAC8] hover:border-[#B88642]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={selected}
                        onChange={() => setPaymentMethod(method)}
                        className="accent-[#14110F]"
                      />
                      <span className="text-sm font-semibold text-[#14110F]">{method}</span>
                    </div>

                    {selected && method === 'Cash on Delivery' && (
                      <p className="mt-2 ml-6 text-xs text-[#5C4B3E]">
                        Pay in cash directly to the courier when your VIRSA parcel arrives at your doorstep.
                      </p>
                    )}
                    {selected && method === 'Bank Transfer' && (
                      <p className="mt-2 ml-6 text-xs text-[#5C4B3E] leading-relaxed">
                        {storeSettings.bankTransferDetails}
                      </p>
                    )}
                    {selected && method === 'JazzCash / EasyPaisa' && (
                      <p className="mt-2 ml-6 text-xs text-[#5C4B3E] leading-relaxed">
                        {storeSettings.mobileWalletDetails}
                      </p>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold text-[#14110F] pb-3 border-b border-[#F1E8DC]">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.productName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-lg object-cover bg-[#F5EFE6] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-[#14110F] truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#7D6B5D]">
                      {item.colorName} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold tabular-nums text-[#14110F] shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#F1E8DC] pt-4 space-y-2 text-sm">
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
            <div className="flex justify-between pt-3 border-t border-[#F1E8DC] text-lg font-semibold text-[#14110F]">
              <span>Final Total</span>
              <span className="tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <PackageCheck className="w-4 h-4 text-[#C89B54]" />
            <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-[#7D6B5D]">
            <Lock className="w-3.5 h-3.5 text-[#B88642]" />
            <span>Verified real-time inventory & secure checkout</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#B88642]" />
          </div>
        </aside>
      </form>
    </div>
  );
}
