import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { storeSettings, categories, navigate } = useStore();
  const activeCategories = categories.filter((c) => c.isActive);

  return (
    <footer className="bg-[#14110F] text-[#E6DAC8] border-t border-[#2E251F]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <p className="font-display text-3xl tracking-[0.14em] text-[#FAF6F0] font-semibold">
              {storeSettings.storeName}
            </p>
            <p className="mt-2 font-display italic text-[#C89B54] text-base">
              {storeSettings.tagline}
            </p>
            <p className="mt-4 text-sm text-[#B7A99A] leading-relaxed max-w-sm">
              Artisanal crochet handbags hand-knotted in small batches, blending timeless heirloom silhouettes with effortless modern grace.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-base font-semibold text-[#FAF6F0] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B7A99A]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('#/')}
                  className="hover:text-[#C89B54] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('#/shop')}
                  className="hover:text-[#C89B54] transition-colors cursor-pointer"
                >
                  Shop Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('#/story')}
                  className="hover:text-[#C89B54] transition-colors cursor-pointer"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('#/track-order')}
                  className="hover:text-[#C89B54] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('#/admin')}
                  className="hover:text-[#C89B54] transition-colors cursor-pointer"
                >
                  Atelier Admin
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-base font-semibold text-[#FAF6F0] mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-[#B7A99A]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C89B54] shrink-0" />
                <span>{storeSettings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C89B54] shrink-0" />
                <span className="break-all">{storeSettings.contactEmail}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#C89B54] shrink-0" />
                <span>{storeSettings.contactCity}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#2E251F] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C8D7E]">
          <p>© {new Date().getFullYear()} {storeSettings.storeName}. All Rights Reserved.</p>
          <p>Handcrafted in Pakistan · Nationwide Delivery</p>
        </div>
      </div>
    </footer>
  );
}
