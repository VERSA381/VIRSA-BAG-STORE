import React, { useEffect, useMemo, useState } from 'react';
import { Check, Package, Search, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { lookupOrderTracking, subscribeUserOrders } from '../services/firestoreService';
import type { Order, OrderStatus, OrderTracking } from '../types';

const STATUS_TIMELINE: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

export function TrackOrderPage() {
  const { route, user, authReady, formatPrice, lastConfirmedOrder, loginWithGoogle } = useStore();

  const initialOrderNum = useMemo(() => {
    const idx = route.indexOf('?');
    const params = new URLSearchParams(idx >= 0 ? route.slice(idx + 1) : '');
    return params.get('order') || lastConfirmedOrder?.orderNumber || '';
  }, [route, lastConfirmedOrder]);

  const [orderInput, setOrderInput] = useState(initialOrderNum);
  const [trackingResult, setTrackingResult] = useState<OrderTracking | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (initialOrderNum) {
      setOrderInput(initialOrderNum);
      setSearching(true);
      lookupOrderTracking(initialOrderNum)
        .then((res) => {
          setTrackingResult(res);
          setNotFound(!res);
        })
        .catch(() => setNotFound(true))
        .finally(() => setSearching(false));
    }
  }, [initialOrderNum]);

  useEffect(() => {
    if (!authReady || !user) {
      setMyOrders([]);
      return;
    }
    const unsub = subscribeUserOrders(user.uid, (orders) => {
      setMyOrders(orders);
    });
    return () => unsub();
  }, [authReady, user]);

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderInput.trim()) return;
    setSearching(true);
    setNotFound(false);
    try {
      const res = await lookupOrderTracking(orderInput);
      setTrackingResult(res);
      setNotFound(!res);
    } catch {
      setTrackingResult(null);
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  };

  const activeStepIdx = trackingResult
    ? STATUS_TIMELINE.indexOf(trackingResult.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold">
          Live Dispatch Status
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#6E5D4F] max-w-md mx-auto">
          Enter your VIRSA order number (e.g., VRS-26-4812-ABC) to view real-time crafting and courier progress.
        </p>
      </div>

      <form
        onSubmit={handleTrackSubmit}
        className="max-w-xl mx-auto flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7D6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="Enter Order Number (e.g. VRS-26-...)"
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-[#DFD2C0] rounded-xl focus:outline-none focus:border-[#B88642] uppercase"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="px-6 py-3 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] cursor-pointer disabled:opacity-60"
        >
          {searching ? 'Checking...' : 'Track Status'}
        </button>
      </form>

      {notFound && (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-6 text-center text-sm text-[#6E5D4F]">
          No order found matching <strong>{orderInput.toUpperCase()}</strong>. Please double-check your order receipt.
        </div>
      )}

      {trackingResult && (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F1E8DC] pb-5">
            <div>
              <p className="text-xs text-[#7D6B5D]">Order Number</p>
              <p className="font-mono text-lg font-semibold text-[#14110F]">
                {trackingResult.orderNumber}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="text-[#5C4B3E]">
                City: <strong className="text-[#14110F]">{trackingResult.city}</strong>
              </span>
              <span className="text-[#5C4B3E] tabular-nums">
                Items: <strong className="text-[#14110F]">{trackingResult.itemCount}</strong>
              </span>
              <span className="text-[#5C4B3E] tabular-nums">
                Total:{' '}
                <strong className="text-[#14110F]">
                  {formatPrice(trackingResult.totalAmount)}
                </strong>
              </span>
            </div>
          </div>

          {trackingResult.status === 'Cancelled' ? (
            <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#842029] space-y-1">
              <p>
                This order has been marked as <strong>Cancelled</strong>. Contact our studio if you need assistance.
              </p>
              {trackingResult.cancellationReason && (
                <p className="text-xs">
                  <strong>Reason:</strong> {trackingResult.cancellationReason}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {STATUS_TIMELINE.map((stage, idx) => {
                const completed = activeStepIdx >= idx;
                return (
                  <div
                    key={stage}
                    className={`p-3.5 rounded-xl border text-center transition-colors ${
                      completed
                        ? 'bg-[#FAF6F0] border-[#C89B54] text-[#14110F]'
                        : 'bg-white border-[#ECE2D5] text-[#9C8D7E]'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full mx-auto mb-2 flex items-center justify-center ${
                        completed ? 'bg-[#14110F] text-[#C89B54]' : 'bg-[#F3ECE1] text-[#9C8D7E]'
                      }`}
                    >
                      {completed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : stage === 'Shipped' ? (
                        <Truck className="w-3.5 h-3.5" />
                      ) : (
                        <Package className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <p className="text-xs font-semibold">{stage}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Signed-in User Order History */}
      <div className="border-t border-[#E6DAC8] pt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-[#14110F]">
            Your Account Order History
          </h2>
          {!user && (
            <button
              type="button"
              onClick={loginWithGoogle}
              className="px-4 py-2 rounded-lg border border-[#14110F] text-xs font-semibold text-[#14110F] hover:bg-[#F3ECE1] cursor-pointer"
            >
              Sign In to View History
            </button>
          )}
        </div>

        {user && myOrders.length === 0 && (
          <p className="text-sm text-[#6E5D4F]">
            No orders placed under {user.email} yet.
          </p>
        )}

        {myOrders.length > 0 && (
          <div className="space-y-3">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-xl border border-[#E6DAC8] p-4 flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-mono font-semibold text-[#14110F]">{ord.orderNumber}</p>
                  <p className="text-xs text-[#7D6B5D]">
                    {ord.items.length} line item(s) · {ord.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="font-semibold text-[#14110F]">
                    {formatPrice(ord.totalAmount)}
                  </span>
                  <span className="text-xs font-semibold text-[#9C6B29]">{ord.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
