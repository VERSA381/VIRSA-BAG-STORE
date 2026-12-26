import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { getVariationLiveStock, submitProductReview } from '../services/firestoreService';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    reviews,
    addToCart,
    setCartOpen,
    navigate,
    formatPrice,
    storeSettings,
    user,
    notify,
    loadingCatalog,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug],
  );

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedImageIdx(0);
    setQuantity(1);
  }, [product?.id]);

  if (loadingCatalog && !product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
        <div className="lg:col-span-6 aspect-square rounded-2xl bg-[#EFE6D8]" />
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E6DAC8] p-8 space-y-5">
          <div className="h-4 w-28 rounded bg-[#EFE6D8]" />
          <div className="h-9 w-3/4 rounded bg-[#EFE6D8]" />
          <div className="h-7 w-40 rounded bg-[#EFE6D8]" />
          <div className="h-24 w-full rounded bg-[#EFE6D8]" />
          <div className="h-12 w-full rounded-xl bg-[#EFE6D8]" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#14110F] mb-3">
          Piece Not Found
        </h1>
        <p className="text-sm text-[#6E5D4F] mb-6">
          This crochet bag may have sold out or moved to a seasonal archive.
        </p>
        <button
          type="button"
          onClick={() => navigate('#/shop')}
          className="px-6 py-3 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const activeVariation =
    product.variations[selectedVariantIdx] || product.variations[0];
  const galleryImages = activeVariation?.images || [];
  const mainImage = galleryImages[selectedImageIdx] || galleryImages[0] || '';
  const liveStock = activeVariation
    ? getVariationLiveStock(product, activeVariation)
    : 0;
  const isUnavailable = !product.isActive || liveStock <= 0;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.isActive)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category))
    .slice(0, 4);

  const savingsPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleSelectVariation = (idx: number) => {
    setSelectedVariantIdx(idx);
    setSelectedImageIdx(0);
    setQuantity(1);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      notify('Please enter your name and review message.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitProductReview({
        productId: product.id,
        authorName,
        authorCity: authorCity || 'Pakistan',
        rating,
        comment,
        userId: user?.emailVerified ? user.uid : 'guest',
      });
      setAuthorName('');
      setAuthorCity('');
      setComment('');
      setRating(5);
      notify('Thank you for sharing your review.', 'success');
    } catch (error) {
      notify(
        error instanceof Error ? error.message : 'Unable to submit review right now.',
        'error',
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#7D6B5D]">
        <button
          type="button"
          onClick={() => navigate('#/shop')}
          className="inline-flex items-center gap-1 hover:text-[#14110F] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Shop
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() =>
            navigate(`#/shop?category=${encodeURIComponent(product.category)}`)
          }
          className="hover:text-[#14110F] cursor-pointer"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#14110F] font-medium truncate">{product.name}</span>
      </div>

      {/* Main PDP Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#E6DAC8]">
            <img
              src={mainImage}
              alt={`${product.name} in ${activeVariation?.colorName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-opacity duration-200"
            />
            {isUnavailable && (
              <div className="absolute inset-0 bg-[#14110F]/40 flex items-center justify-center pointer-events-none">
                <span className="bg-[#351201] text-[#F3D4AF] text-sm font-semibold uppercase tracking-widest px-5 py-2 rounded shadow-sm">
                  Coming Soon
                </span>
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={`${activeVariation.id}-img-${i}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-white transition-all cursor-pointer ${
                    i === selectedImageIdx
                      ? 'border-[#B88642] shadow-xs'
                      : 'border-[#E6DAC8] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E6DAC8] p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#7D6B5D] mb-2">
              <span className="uppercase tracking-widest font-medium text-[#9C6B29]">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#3D2B1F]">
                <Star className="w-4 h-4 fill-[#C89B54] text-[#C89B54]" />
                <strong>{product.rating.toFixed(1)}</strong>
                <span className="text-[#7D6B5D]">
                  ({product.reviewCount + productReviews.length} reviews)
                </span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl sm:text-3xl font-semibold text-[#14110F]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#9C8D7E] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#9C6B29]">
                    Save {savingsPct}%
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#4A3B30] leading-relaxed border-t border-[#F1E8DC] pt-5">
            {product.description}
          </p>

          {/* Dynamic Color Variations */}
          <div className="border-t border-[#F1E8DC] pt-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5C4B3E]">
                Selected Color:{' '}
                <strong className="text-[#14110F]">{activeVariation?.colorName}</strong>
              </span>
              <span className="text-[#7D6B5D] tabular-nums">
                SKU: {activeVariation?.sku} ·{' '}
                {isUnavailable ? (
                  <span className="inline-block bg-[#351201] text-[#F3D4AF] text-[11px] font-semibold px-2 py-0.5 rounded">
                    Coming Soon
                  </span>
                ) : (
                  <span className="text-[#2D6A4F] font-semibold">
                    {liveStock} available
                  </span>
                )}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {product.variations.map((v, idx) => {
                const vStock = getVariationLiveStock(product, v);
                const selected = idx === selectedVariantIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVariation(idx)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? 'border-[#14110F] bg-[#FAF6F0] text-[#14110F] shadow-xs'
                        : 'border-[#E6DAC8] bg-white text-[#5C4B3E] hover:border-[#B88642]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#C9B9A4]"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{v.colorName}</span>
                    {vStock === 0 && (
                      <span className="text-[10px] text-[#351201] font-semibold">(Coming Soon)</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="border-t border-[#F1E8DC] pt-5 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-medium text-[#5C4B3E]">Quantity</span>
              <div className="inline-flex items-center border border-[#DFD2C0] rounded-lg bg-[#FAF6F0]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, liveStock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#14110F] hover:bg-[#EFE6D8] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isUnavailable}
                onClick={() => {
                  if (!activeVariation) return;
                  const ok = addToCart(product, activeVariation, quantity);
                  if (ok) setCartOpen(true);
                }}
                className="py-3.5 px-6 rounded-xl bg-[#14110F] text-[#FAF6F0] text-sm font-semibold hover:bg-[#3D2B1F] disabled:bg-[#351201] disabled:text-[#F3D4AF] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className={`w-4 h-4 ${isUnavailable ? 'text-[#F3D4AF]' : 'text-[#C89B54]'}`} />
                <span>{isUnavailable ? 'Coming Soon' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                disabled={isUnavailable}
                onClick={() => {
                  if (!activeVariation) return;
                  const ok = addToCart(product, activeVariation, quantity);
                  if (ok) navigate('#/checkout');
                }}
                className="py-3.5 px-6 rounded-xl bg-[#C89B54] text-[#14110F] text-sm font-semibold hover:bg-[#B88642] disabled:bg-[#E6DAC8] disabled:text-[#8E7D6F] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Guarantees */}
          <div className="border-t border-[#F1E8DC] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#5C4B3E]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#B88642] shrink-0" />
              <span>
                Free shipping above {formatPrice(storeSettings.freeShippingThreshold)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B88642] shrink-0" />
              <span>Includes cotton dust bag & care card</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B88642] shrink-0" />
              <span>Cash on Delivery & Bank Transfer</span>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="border-t border-[#E6DAC8] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9C6B29] font-semibold mb-1">
              Verified Feedback
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F]">
              Customer Reviews ({productReviews.length})
            </h2>
          </div>

          {productReviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6DAC8] p-6 text-sm text-[#6E5D4F]">
              Be the first to review the {product.name}.
            </div>
          ) : (
            <div className="space-y-4">
              {productReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl border border-[#E6DAC8] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#C89B54] text-[#C89B54]"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#7D6B5D]">
                      {rev.authorName} · {rev.authorCity}
                    </span>
                  </div>
                  <p className="text-sm text-[#3D2B1F] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Write a Review */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DAC8] p-6">
          <h3 className="font-display text-xl font-semibold text-[#14110F] mb-4">
            Share Your Experience
          </h3>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g., Hira Mansoor"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={authorCity}
                  onChange={(e) => setAuthorCity(e.target.value)}
                  placeholder="Islamabad"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                  Rating
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
                >
                  <option value={5}>5 Stars — Exceptional</option>
                  <option value={4}>4 Stars — Lovely</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Needs Care</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C4B3E] mb-1">
                Review
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about the crochet weave, finish, or color..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 px-5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] disabled:opacity-60 cursor-pointer"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E6DAC8] pt-12">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F] mb-8">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
