import React, { useState } from 'react';
import { Eye, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getVariationLiveStock } from '../services/firestoreService';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, setQuickViewProduct, navigate, formatPrice, setCartOpen } = useStore();
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const activeVariation = product.variations[selectedVariantIndex] || product.variations[0];
  const displayImage = activeVariation?.images[0] || '';
  const liveStock = activeVariation ? getVariationLiveStock(product, activeVariation) : 0;
  const totalLiveStock = product.variations.reduce(
    (sum, v) => sum + getVariationLiveStock(product, v),
    0,
  );
  const isOutOfStock = !product.isActive || totalLiveStock <= 0;
  const isVariantOutOfStock = !product.isActive || liveStock <= 0;

  const editorialLabel = product.isBestSeller
    ? 'Best Seller'
    : product.isNewArrival
      ? 'New Arrival'
      : product.originalPrice > product.price
        ? 'Limited Offer'
        : null;

  const handleOpenProduct = () => {
    navigate(`#/product/${product.slug}`);
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#E8DDD0] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(20,17,15,0.06)] flex flex-col">
      {/* 1:1 Image Frame */}
      <div className="relative aspect-square w-full bg-[#F5EFE6] overflow-hidden">
        {!imageError && displayImage ? (
          <img
            src={displayImage}
            alt={`${product.name} in ${activeVariation?.colorName || 'classic'}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            onClick={handleOpenProduct}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03] cursor-pointer"
          />
        ) : (
          <div
            onClick={handleOpenProduct}
            className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3ECE1] to-[#E6DAC8] p-6 text-center cursor-pointer"
          >
            <ShoppingBag className="w-8 h-8 text-[#B88642] mb-2" />
            <span className="font-display text-sm text-[#3D2B1F]">{product.name}</span>
          </div>
        )}

        {/* Quiet Single Editorial Tag (Zero Pill Spam) */}
        {editorialLabel && (
          <span className="absolute top-3 left-3 bg-[#FAF6F0]/92 backdrop-blur-sm text-[#3D2B1F] text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded">
            {editorialLabel}
          </span>
        )}

        {/* Quick View Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setQuickViewProduct(product);
          }}
          aria-label={`Quick view ${product.name}`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm text-[#14110F] flex items-center justify-center shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#14110F] hover:text-white transition-all cursor-pointer"
        >
          <Eye className="w-4 h-4" />
        </button>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-[#14110F]/45 flex items-center justify-center">
            <span className="bg-[#FAF6F0] text-[#14110F] text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Unboxed Metadata */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#7D6B5D] mb-1.5">
            <span className="truncate">{product.category}</span>
            <span className="flex items-center gap-1 shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#C89B54] text-[#C89B54]" />
              <span className="font-medium text-[#3D2B1F]">{product.rating.toFixed(1)}</span>
              <span>({product.reviewCount})</span>
            </span>
          </div>

          <h3
            onClick={handleOpenProduct}
            className="font-display text-[17px] font-semibold text-[#14110F] leading-snug cursor-pointer hover:text-[#9C6B29] transition-colors line-clamp-2"
          >
            {product.name}
          </h3>

          {/* Interactive Color Swatches */}
          {product.variations.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              {product.variations.map((variation, idx) => {
                const isSelected = idx === selectedVariantIndex;
                return (
                  <button
                    key={variation.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIndex(idx);
                      setImageError(false);
                    }}
                    title={variation.colorName}
                    aria-label={`Select color ${variation.colorName}`}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-[#B88642] ring-offset-2 border-[#14110F] scale-110'
                        : 'border-[#C9B9A4] hover:scale-105'
                    }`}
                    style={{ backgroundColor: variation.colorHex }}
                  />
                );
              })}
              <span className="text-xs text-[#7D6B5D] ml-1 truncate">
                {activeVariation?.colorName}
              </span>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#F1E8DC]">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-semibold text-[#14110F]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-[#9C8D7E] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#7D6B5D] tabular-nums">
              {isVariantOutOfStock ? 'Out of stock' : `${liveStock} left`}
            </span>
          </div>

          <button
            type="button"
            disabled={isVariantOutOfStock}
            onClick={() => {
              if (!activeVariation) return;
              const ok = addToCart(product, activeVariation, 1);
              if (ok) setCartOpen(true);
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-medium tracking-wide hover:bg-[#3D2B1F] disabled:bg-[#D5C9B8] disabled:text-[#7D6B5D] disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#C89B54]" />
            <span>{isVariantOutOfStock ? 'Unavailable' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
