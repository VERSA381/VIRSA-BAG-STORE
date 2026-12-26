import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getVariationLiveStock } from '../services/firestoreService';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    setCartOpen,
    navigate,
    formatPrice,
  } = useStore();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedImageIdx(0);
    setQuantity(1);
  }, [quickViewProduct?.id]);

  if (!quickViewProduct) return null;

  const activeVariation =
    quickViewProduct.variations[selectedVariantIdx] || quickViewProduct.variations[0];
  const images = activeVariation?.images || [];
  const mainImage = images[selectedImageIdx] || images[0] || '';
  const liveStock = activeVariation
    ? getVariationLiveStock(quickViewProduct, activeVariation)
    : 0;
  const unavailable = !quickViewProduct.isActive || liveStock <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 bg-[#14110F]/60 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-3xl bg-[#FAF6F0] rounded-2xl border border-[#E6DAC8] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 text-[#14110F] flex items-center justify-center hover:bg-[#14110F] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image */}
        <div className="bg-[#F5EFE6] p-5 flex flex-col gap-3">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-white">
            <img
              src={mainImage}
              alt={`${quickViewProduct.name} - ${activeVariation?.colorName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {unavailable && (
              <div className="absolute inset-0 bg-[#14110F]/40 flex items-center justify-center pointer-events-none">
                <span className="bg-[#351201] text-[#F3D4AF] text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded shadow-sm">
                  Coming Soon
                </span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    i === selectedImageIdx ? 'border-[#B88642]' : 'border-transparent opacity-75'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-7 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#7D6B5D] mb-1">
              <span>{quickViewProduct.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#C89B54] text-[#C89B54]" />
                {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.reviewCount})
              </span>
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#14110F] mb-2">
              {quickViewProduct.name}
            </h2>

            <div className="flex items-baseline gap-2.5 tabular-nums mb-4">
              <span className="text-xl font-semibold text-[#14110F]">
                {formatPrice(quickViewProduct.price)}
              </span>
              {quickViewProduct.originalPrice > quickViewProduct.price && (
                <span className="text-sm text-[#9C8D7E] line-through">
                  {formatPrice(quickViewProduct.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-[#5C4B3E] leading-relaxed mb-5 line-clamp-3">
              {quickViewProduct.description}
            </p>

            {/* Color Selector */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#5C4B3E]">
                  Color: <strong className="text-[#14110F]">{activeVariation?.colorName}</strong>
                </span>
                <span className="text-[#7D6B5D] tabular-nums">
                  {unavailable ? 'Coming Soon' : `${liveStock} in stock · ${activeVariation?.sku}`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {quickViewProduct.variations.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setSelectedImageIdx(0);
                      setQuantity(1);
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      idx === selectedVariantIdx
                        ? 'border-[#14110F] bg-[#FAF6F0] text-[#14110F]'
                        : 'border-[#E6DAC8] text-[#5C4B3E] hover:border-[#B88642]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#C9B9A4]"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{v.colorName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#F1E8DC]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#DFD2C0] rounded-lg bg-[#FAF6F0]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-10 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, liveStock), q + 1))}
                  className="w-9 h-10 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={unavailable}
                onClick={() => {
                  if (!activeVariation) return;
                  const ok = addToCart(quickViewProduct, activeVariation, quantity);
                  if (ok) {
                    setQuickViewProduct(null);
                    setCartOpen(true);
                  }
                }}
                className="flex-1 h-10 px-5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] disabled:bg-[#351201] disabled:text-[#F3D4AF] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className={`w-4 h-4 ${unavailable ? 'text-[#F3D4AF]' : 'text-[#C89B54]'}`} />
                <span>{unavailable ? 'Coming Soon' : 'Add to Bag'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                setQuickViewProduct(null);
                navigate(`#/product/${slug}`);
              }}
              className="w-full py-2 text-xs font-medium text-[#5C4B3E] hover:text-[#14110F] inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View Full Details & Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
