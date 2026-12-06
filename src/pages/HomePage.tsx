import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { HERO_CAMPAIGN_IMAGE, STUDIO_GALLERY_IMAGES } from '../data/seedData';
import { subscribeNewsletter } from '../services/firestoreService';

type CollectionTab = 'featured' | 'bestsellers' | 'newarrivals';

export function HomePage() {
  const { products, categories, reviews, navigate, storeSettings, notify, loadingCatalog } =
    useStore();
  const [activeTab, setActiveTab] = useState<CollectionTab>('featured');
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingEmail, setSubmittingEmail] = useState(false);
  const [subscribedDone, setSubscribedDone] = useState(false);

  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);

  const displayedProducts = useMemo(() => {
    if (activeTab === 'bestsellers') {
      const list = activeProducts.filter((p) => p.isBestSeller);
      return (list.length > 0 ? list : activeProducts).slice(0, 4);
    }
    if (activeTab === 'newarrivals') {
      const list = activeProducts.filter((p) => p.isNewArrival);
      return (list.length > 0 ? list : activeProducts).slice(0, 4);
    }
    const list = activeProducts.filter((p) => p.isFeatured);
    return (list.length > 0 ? list : activeProducts).slice(0, 4);
  }, [activeProducts, activeTab]);

  const testimonials = useMemo(() => {
    const featured = reviews.filter((r) => r.isFeaturedTestimonial);
    return featured.length > 0 ? featured : reviews;
  }, [reviews]);

  const currentTestimonial = testimonials[testimonialIdx % Math.max(1, testimonials.length)];

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingEmail(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setSubscribedDone(true);
      setNewsletterEmail('');
      notify('Welcome to the VIRSA Style Family.', 'success');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Subscription failed.', 'error');
    } finally {
      setSubmittingEmail(false);
    }
  };

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="relative bg-[#14110F] overflow-hidden">
        <div className="relative max-w-[1440px] mx-auto min-h-[500px] lg:min-h-[580px] flex items-center">
          <img
            src={HERO_CAMPAIGN_IMAGE}
            alt="VIRSA Luxury Handmade Ivory Crochet Bag with Botanical Silk Scarf"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14110F]/90 via-[#14110F]/55 to-[#14110F]/15" />

          <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.26em] text-[#E6C78E] font-medium mb-4">
                Atelier Collection · {storeSettings.tagline}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#FAF6F0] leading-[1.12]">
                Carry <span className="italic text-[#E6C78E] font-normal">Elegance</span> Everywhere
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#E8DDD0] leading-relaxed max-w-md">
                Discover small-batch handmade crochet totes, mini crossbodies, and evening shoulder bags crafted stitch by stitch with enduring grace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('#/shop')}
                  className="px-7 py-3.5 rounded-lg bg-[#C89B54] text-[#14110F] text-sm font-semibold hover:bg-[#D8AE68] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Shop the Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('#/story')}
                  className="px-6 py-3.5 rounded-lg border border-[#E6DAC8]/40 text-[#FAF6F0] text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Our Craftsmanship
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Categories */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-1.5">
              Curated Silhouettes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F]">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('#/shop')}
            className="text-sm font-medium text-[#3D2B1F] hover:text-[#9C6B29] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {loadingCatalog
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={`cat-skel-${idx}`}
                  className="bg-white rounded-2xl border border-[#E8DDD0] p-4 flex flex-col items-center animate-pulse"
                >
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#EFE6D8] mb-3.5" />
                  <div className="h-4 w-24 rounded bg-[#EFE6D8]" />
                </div>
              ))
            : categories
                .filter((c) => c.isActive)
                .map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() =>
                      navigate(`#/shop?category=${encodeURIComponent(category.name)}`)
                    }
                    className="group bg-white rounded-2xl border border-[#E8DDD0] p-4 flex flex-col items-center text-center hover:border-[#C89B54] hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#F5EFE6] border border-[#E6DAC8] mb-3.5">
                      <img
                        src={category.image}
                        alt={category.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className="font-display text-sm font-semibold text-[#14110F] group-hover:text-[#9C6B29] transition-colors">
                      {category.name}
                    </span>
                  </button>
                ))}
        </div>
      </section>

      {/* 3. Featured / Best Sellers / New Arrivals Collection */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-[#E6DAC8]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-1.5">
              Timeless Pieces
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F]">
              Our Signature Collection
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex p-1 bg-[#EFE6D8] rounded-lg">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'bestsellers', label: 'Best Sellers' },
                  { id: 'newarrivals', label: 'New Arrivals' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#14110F] shadow-xs'
                      : 'text-[#5C4B3E] hover:text-[#14110F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('#/shop')}
              className="px-4 py-2 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-medium hover:bg-[#3D2B1F] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C89B54]" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loadingCatalog
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={`prod-skel-${idx}`}
                  className="bg-white rounded-2xl border border-[#E8DDD0] overflow-hidden animate-pulse"
                >
                  <div className="aspect-square w-full bg-[#EFE6D8]" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 rounded bg-[#EFE6D8]" />
                    <div className="h-5 w-3/4 rounded bg-[#EFE6D8]" />
                    <div className="h-9 w-full rounded-lg bg-[#EFE6D8]" />
                  </div>
                </div>
              ))
            : displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>

        {/* Service Guarantees Bar */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white rounded-2xl border border-[#E8DDD0] p-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#14110F]">Nationwide Delivery</p>
              <p className="text-xs text-[#7D6B5D] mt-0.5">
                Free over Rs. {storeSettings.freeShippingThreshold.toLocaleString('en-US')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#14110F]">Cash on Delivery</p>
              <p className="text-xs text-[#7D6B5D] mt-0.5">COD & verified bank options</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#14110F]">Small-Batch Craft</p>
              <p className="text-xs text-[#7D6B5D] mt-0.5">Hand-finished stitch by stitch</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#14110F]">Easy Exchanges</p>
              <p className="text-xs text-[#7D6B5D] mt-0.5">7-day boutique care guarantee</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. About VIRSA Editorial Split */}
      <section className="bg-[#F3ECE1] border-y border-[#E6DAC8] py-14 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-white border border-[#E6DAC8]">
            <img
              src={STUDIO_GALLERY_IMAGES.daisyIvory}
              alt="Handcrafted ivory crochet VIRSA tote bag"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[320px] object-cover"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-2">
              The Atelier Heritage
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F] leading-tight">
              About <span className="italic text-[#9C6B29] font-normal">VIRSA</span>
            </h2>
            <p className="mt-4 text-base text-[#4A3B30] leading-relaxed max-w-xl">
              At VIRSA, a crochet bag is more than an accessory—it is an heirloom of craft, patience, and heritage. Every hand-knotted stitch and structured silhouette is thoughtfully made by skilled women artisans, pairing timeless Pakistani needlework with modern everyday poise.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#FAF6F0] rounded-xl p-4 border border-[#E6DAC8] flex items-start gap-3">
                <Award className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#14110F]">Artisan-Grade Materials</p>
                  <p className="text-xs text-[#6E5D4F] mt-0.5">
                    High-twist cotton cords, brushed brass hardware, and durable canvas linings.
                  </p>
                </div>
              </div>
              <div className="bg-[#FAF6F0] rounded-xl p-4 border border-[#E6DAC8] flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#B88642] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#14110F]">Ethical Craftsmanship</p>
                  <p className="text-xs text-[#6E5D4F] mt-0.5">
                    Fair artisan compensation and sustainable small-batch runs.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigate('#/story')}
                className="px-6 py-3 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4 text-[#C89B54]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials & Newsletter */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
        {currentTestimonial && (
          <div className="bg-[#14110F] text-[#FAF6F0] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="lg:max-w-xs">
              <p className="text-xs uppercase tracking-[0.22em] text-[#C89B54] font-semibold mb-2">
                Client Notes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                What Our <span className="italic text-[#E6C78E] font-normal">Clients</span> Say
              </h2>
              <p className="mt-2 text-sm text-[#B7A99A]">
                Verified voices from women carrying VIRSA across Pakistan.
              </p>
            </div>

            <div className="flex-1 bg-[#1F1A16] border border-[#322923] rounded-xl p-6 w-full">
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: currentTestimonial.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-[#C89B54] text-[#C89B54]" />
                ))}
              </div>
              <p className="font-display italic text-lg text-[#FAF6F0] leading-relaxed">
                “{currentTestimonial.comment}”
              </p>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-xs text-[#C89B54]">
                  <span className="font-semibold text-[#FAF6F0]">
                    {currentTestimonial.authorName}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{currentTestimonial.authorCity || 'Pakistan'}</span>
                </div>

                {testimonials.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialIdx(
                          (prev) => (prev - 1 + testimonials.length) % testimonials.length,
                        )
                      }
                      aria-label="Previous testimonial"
                      className="w-8 h-8 rounded-full border border-[#3D3129] flex items-center justify-center text-[#E6DAC8] hover:border-[#C89B54] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialIdx((prev) => (prev + 1) % testimonials.length)
                      }
                      aria-label="Next testimonial"
                      className="w-8 h-8 rounded-full border border-[#3D3129] flex items-center justify-center text-[#E6DAC8] hover:border-[#C89B54] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Newsletter */}
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14110F]">
              Join Our <span className="italic text-[#9C6B29] font-normal">Style Family</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#6E5D4F]">
              Receive early access to small-batch crochet drops, seasonal edits, and private offers.
            </p>
          </div>

          {subscribedDone ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F3ECE1] text-[#3D2B1F] text-sm font-medium">
              <Check className="w-4 h-4 text-[#9C6B29]" />
              <span>You are subscribed to VIRSA updates.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="sm:w-72 px-4 py-3 text-sm bg-[#FAF6F0] border border-[#DFD2C0] rounded-lg text-[#14110F] placeholder:text-[#8E7D6F] focus:outline-none focus:border-[#B88642]"
              />
              <button
                type="submit"
                disabled={submittingEmail}
                className="px-6 py-3 rounded-lg bg-[#C89B54] text-[#14110F] text-sm font-semibold hover:bg-[#B88642] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <span>{submittingEmail ? 'Subscribing...' : 'Subscribe'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
