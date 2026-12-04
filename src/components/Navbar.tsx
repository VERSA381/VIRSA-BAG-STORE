import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Navbar() {
  const {
    storeSettings,
    cartCount,
    setCartOpen,
    route,
    navigate,
    isAdmin,
  } = useStore();

  const [bannerVisible, setBannerVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentPath = route.split('?')[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchOpen(false);
    if (q) {
      navigate(`#/shop?search=${encodeURIComponent(q)}`);
    } else {
      navigate('#/shop');
    }
  };

  const navLinks = [
    { label: 'Home', path: '#/' },
    { label: 'Shop', path: '#/shop' },
    { label: 'Our Story', path: '#/story' },
    { label: 'Track Order', path: '#/track-order' },
    { label: isAdmin ? 'Admin Panel' : 'Admin', path: '#/admin' },
  ];

  return (
    <div className="sticky top-0 z-40">
      {bannerVisible && (
        <div className="bg-[#14110F] text-[#F3ECE1] h-8 px-4 flex items-center justify-between text-xs border-b border-[#2C231D]">
          <div className="w-6 shrink-0" />
          <p className="truncate text-center tracking-wide">
            <span>{storeSettings.announcementText}</span>
            <span className="mx-2 text-[#C89B54]" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => navigate('#/track-order')}
              className="underline underline-offset-2 hover:text-[#C89B54] transition-colors cursor-pointer"
            >
              Track Order
            </button>
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="w-6 h-6 flex items-center justify-center text-[#A99B8D] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E6DAC8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigate('#/');
            }}
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-[0.14em] text-[#14110F] whitespace-nowrap shrink-0"
          >
            {storeSettings.storeName}
          </a>

          {/* Zone 2: Single-line Primary Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A3B30]">
            {navLinks.map((link) => {
              const active =
                link.path === '#/'
                  ? currentPath === '#/' || currentPath === ''
                  : currentPath.startsWith(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#14110F] border-[#C89B54]'
                      : 'border-transparent hover:text-[#14110F] hover:border-[#D6C6B2]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Search & Bag Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search collection"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#14110F] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14110F] text-[#FAF6F0] text-xs font-medium hover:bg-[#3D2B1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4 text-[#C89B54]" />
              <span>Bag</span>
              <span className="tabular-nums text-[#C89B54] font-semibold">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-11 h-11 rounded-lg flex items-center justify-center text-[#14110F] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6DAC8] bg-[#FAF6F0] px-4 sm:px-6 lg:px-8 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#7D6B5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search crochet totes, mini bags, shoulder bags..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DFD2C0] rounded-lg text-[#14110F] placeholder:text-[#8E7D6F] focus:outline-none focus:border-[#B88642]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#14110F] text-[#FAF6F0] text-sm font-medium hover:bg-[#3D2B1F] transition-colors whitespace-nowrap cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E6DAC8] bg-[#FAF6F0] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(link.path);
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14110F] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('#/cart');
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#14110F] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
            >
              Shopping Bag ({cartCount})
            </button>
          </div>
        )}
      </header>
    </div>
  );
}
