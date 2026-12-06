import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

type SortOption = 'featured' | 'newest' | 'popular' | 'price-asc' | 'price-desc';
type PriceBucket = 'all' | 'under-3000' | '3000-4500' | 'over-4500';

export function ShopPage() {
  const { products, categories, route, navigate, loadingCatalog } = useStore();
  const categoryNames = useMemo(
    () => categories.filter((c) => c.isActive).map((c) => c.name),
    [categories],
  );

  const queryParams = useMemo(() => {
    const idx = route.indexOf('?');
    return new URLSearchParams(idx >= 0 ? route.slice(idx + 1) : '');
  }, [route]);

  const [searchTerm, setSearchTerm] = useState(queryParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    queryParams.get('category') || 'All',
  );
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    const paramCat = queryParams.get('category');
    const paramSearch = queryParams.get('search');
    if (paramCat) setSelectedCategory(paramCat);
    if (paramSearch !== null) setSearchTerm(paramSearch);
  }, [queryParams]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (inStockOnly && p.totalStock <= 0) return false;
      if (priceBucket === 'under-3000' && p.price >= 3000) return false;
      if (priceBucket === '3000-4500' && (p.price < 3000 || p.price > 4500)) return false;
      if (priceBucket === 'over-4500' && p.price <= 4500) return false;

      if (q) {
        const hay = `${p.name} ${p.description} ${p.category} ${p.variations
          .map((v) => v.colorName)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }
    return sorted;
  }, [products, searchTerm, selectedCategory, priceBucket, sortBy, inStockOnly]);

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setPriceBucket('all');
    setSortBy('featured');
    setInStockOnly(false);
    navigate('#/shop');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Page Header */}
      <div className="border-b border-[#E6DAC8] pb-8 mb-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[#9C6B29] font-semibold mb-2">
          Handcrafted Collection
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14110F]">
              {selectedCategory === 'All' ? 'All Crochet Bags' : selectedCategory}
            </h1>
            <p className="mt-2 text-sm text-[#6E5D4F]">
              Showing <span className="tabular-nums font-medium text-[#14110F]">{filteredProducts.length}</span>{' '}
              handcrafted {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7D6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search bags or colors..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg text-[#14110F] placeholder:text-[#8E7D6F] focus:outline-none focus:border-[#B88642]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-4 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg text-[#14110F] focus:outline-none focus:border-[#B88642] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category & Price Filters */}
      <div className="space-y-4 mb-10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#14110F] text-[#FAF6F0]'
                : 'bg-white border border-[#E6DAC8] text-[#4A3B30] hover:border-[#B88642]'
            }`}
          >
            All Categories
          </button>
          {categoryNames.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#14110F] text-[#FAF6F0]'
                  : 'bg-white border border-[#E6DAC8] text-[#4A3B30] hover:border-[#B88642]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#F3ECE1] px-4 py-3 rounded-xl border border-[#E6DAC8]">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3D2B1F]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#B88642]" />
              Price Range:
            </span>
            {(
              [
                { id: 'all', label: 'All Prices' },
                { id: 'under-3000', label: 'Under Rs. 3,000' },
                { id: '3000-4500', label: 'Rs. 3,000 – 4,500' },
                { id: 'over-4500', label: 'Rs. 4,500+' },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setPriceBucket(b.id)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  priceBucket === b.id
                    ? 'bg-white text-[#14110F] shadow-xs'
                    : 'text-[#5C4B3E] hover:text-[#14110F]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#3D2B1F] font-medium">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#14110F] w-4 h-4 rounded"
              />
              In Stock Only
            </label>

            {(selectedCategory !== 'All' ||
              priceBucket !== 'all' ||
              searchTerm ||
              inStockOnly) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-[#9C6B29] hover:text-[#14110F] font-medium cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loadingCatalog ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={`shop-skel-${idx}`}
              className="bg-white rounded-2xl border border-[#E8DDD0] overflow-hidden animate-pulse"
            >
              <div className="aspect-square w-full bg-[#EFE6D8]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-20 rounded bg-[#EFE6D8]" />
                <div className="h-5 w-3/4 rounded bg-[#EFE6D8]" />
                <div className="h-9 w-full rounded-lg bg-[#EFE6D8]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6DAC8] p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#14110F] mb-2">
            No bags match your selection
          </h2>
          <p className="text-sm text-[#6E5D4F] mb-6">
            Try clearing your search or switching to another handcrafted category.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-6 py-2.5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] cursor-pointer"
          >
            View All Bags
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
